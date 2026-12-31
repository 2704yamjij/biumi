import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm';
import wasmPath from '../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url';
import modulePath from '../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url';

// MobileNetV2 / TrashNet: RGB → 224 × 224, ImageNet mean/std, NCHW.
const order = ['cardboard', 'glass', 'metal', 'paper', 'plastic', 'trash'] as const;
export type Material = typeof order[number];
const size = 224;
const mean = [0.485, 0.456, 0.406];
const std = [0.229, 0.224, 0.225];
let loading: Promise<InferenceSession> | undefined;

function session() {
  env.wasm.numThreads = 1;
  env.wasm.wasmPaths = { wasm: new URL(wasmPath, location.href).href, mjs: new URL(modulePath, location.href).href };
  loading ??= InferenceSession.create(`${import.meta.env.BASE_URL}models/trashnet.onnx`, {
    executionProviders: ['wasm'],
  }).catch(error => { loading = undefined; throw error });
  return loading;
}

export async function classify(photo: HTMLCanvasElement) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const plane = size * size;
  const input = new Float32Array(3 * plane);
  let sum = 0, square = 0;
  for (let i = 0; i < plane; i++) {
    const brightness = (pixels[i*4] + pixels[i*4+1] + pixels[i*4+2]) / 3;
    sum += brightness;
    square += brightness * brightness;
    for (let c = 0; c < 3; c++) input[c * plane + i] = (pixels[4*i+c] / 255 - mean[c]) / std[c];
  }
  if (square / plane - (sum / plane) ** 2 < 36) return null;
  const model = await session();
  const tensor = new Tensor('float32', input, [1, 3, size, size]);
  const output = await model.run({ [model.inputNames[0]]: tensor });
  const logits = output[model.outputNames[0]].data as Float32Array;
  if (logits.length !== order.length || !logits.every(Number.isFinite)) throw Error('Invalid classifier output');
  const peak = Math.max(...logits);
  const ranked = order.map((material, i) => ({ material, weight: Math.exp(logits[i] - peak) }))
    .sort((a,b) => b.weight - a.weight);
  const total = ranked.reduce((n, item) => n + item.weight, 0);
  // Model scores rank suggestions; they are not calibrated probabilities of recyclability.
  return { materials: ranked.map(item => item.material), uncertain: ranked[0].weight / total < 0.65 };
}
