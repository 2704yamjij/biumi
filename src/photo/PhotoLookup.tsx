import { useEffect, useRef, useState } from 'react';
import { Camera, ChevronRight, ImagePlus, LoaderCircle, RefreshCcw, ScanLine, X } from 'lucide-react';
import type { Material } from './classify';
import './photo.css';

const groups = {
  cardboard: { title: '골판지·상자', items: ['택배 상자', '골판지 상자', '종이'] },
  glass: { title: '유리류', items: ['유리병', '유리컵', '깨진 유리'] },
  metal: { title: '금속류', items: ['음료캔', '통조림캔', '고철', '건전지'] },
  paper: { title: '종이류', items: ['종이', '종이컵', '우유팩', '택배 상자'] },
  plastic: { title: '플라스틱류', items: ['플라스틱', '무색페트병', '카페 일회용컵', '비닐'] },
  trash: { title: '기타 폐기물', items: ['물티슈', '화장지', '일회용 마스크', '음식물', '건전지'] },
} satisfies Record<Material, {title:string; items:string[]}>;

type Result = NonNullable<Awaited<ReturnType<typeof import('./classify').classify>>>;
type Mode = 'choose' | 'camera' | 'preview' | 'reading' | 'result';

function resize(source: HTMLImageElement | HTMLVideoElement, w: number, h: number) {
  if (!w || !h || w * h > 60_000_000) throw Error('size');
  const ratio = Math.min(1, 1280 / Math.max(w,h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * ratio));
  canvas.height = Math.max(1, Math.round(h * ratio));
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export default function PhotoLookup({ onSelect }: { onSelect: (term:string) => void }) {
  const [mode, setMode] = useState<Mode>('choose');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState<Result>();
  const [selected, setSelected] = useState<Material>();
  const [other, setOther] = useState(false);
  const [manual, setManual] = useState(false);
  const [query, setQuery] = useState('');
  const photo = useRef<HTMLCanvasElement | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const capture = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const operation = useRef(0);

  function stop() {
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }
  function clear() {
    operation.current++;
    stop();
    photo.current = null;
    setPreview(''); setMode('choose'); setError(''); setBusy(false); setReady(false);
    setSelected(undefined); setOther(false); setResult(undefined);
    setManual(false); setQuery('');
  }
  useEffect(() => {
    const hide = () => { if (document.hidden && stream.current) clear() };
    document.addEventListener('visibilitychange', hide);
    return () => { operation.current++; stop(); document.removeEventListener('visibilitychange', hide) };
  }, []);

  function show(canvas: HTMLCanvasElement) {
    stop();
    photo.current = canvas;
    setPreview(canvas.toDataURL('image/jpeg', 0.85));
    setMode('preview'); setError(''); setReady(false);
  }
  async function choose(input: HTMLInputElement) {
    const picked = input.files?.[0];
    input.value = '';
    if (!picked) return;
    clear();
    if (!['image/jpeg','image/png','image/webp'].includes(picked.type) || picked.size > 20 * 1024 * 1024) {
      setError('20MB 이하의 JPG, PNG, WebP 사진을 선택해 주세요.'); return;
    }
    const id = operation.current;
    const image = new Image();
    const url = URL.createObjectURL(picked);
    setBusy(true);
    try {
      image.src = url;
      await image.decode();
      if (id === operation.current) show(resize(image, image.naturalWidth, image.naturalHeight));
    } catch {
      if (id === operation.current) setError('사진을 열 수 없어요. 다른 사진을 선택해 주세요.');
    } finally {
      URL.revokeObjectURL(url);
      if (id === operation.current) setBusy(false);
    }
  }
  async function camera() {
    clear();
    if (!navigator.mediaDevices?.getUserMedia) { capture.current?.click(); return }
    const id = operation.current;
    setMode('camera');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      if (id !== operation.current || !video.current || document.hidden) {
        media.getTracks().forEach(track => track.stop());
        if (id === operation.current) clear();
        return;
      }
      stream.current = media;
      video.current.srcObject = media;
      await video.current.play();
    } catch {
      if (id !== operation.current) return;
      clear();
      setError('카메라를 열 수 없어요. 카메라 권한을 확인하거나 사진을 선택해 주세요.');
    }
  }
  function take() {
    const el = video.current;
    if (!el?.videoWidth || !el.videoHeight) return;
    try { show(resize(el, el.videoWidth, el.videoHeight)) }
    catch { clear(); setError('촬영하지 못했어요. 다시 시도해 주세요.') }
  }
  async function analyze() {
    const canvas = photo.current;
    if (!canvas) return;
    const id = ++operation.current;
    setError(''); setMode('reading');
    try {
      const { classify } = await import('./classify');
      if (id !== operation.current) return;
      const prediction = await classify(canvas);
      if (id !== operation.current) return;
      if (!prediction) {
        setMode('preview'); setError('물건이 잘 보이지 않아요. 밝은 곳에서 물건을 크게 찍어 주세요.'); return;
      }
      setResult(prediction);
      if (!prediction.uncertain) setSelected(prediction.materials[0]);
      setMode('result');
    } catch {
      if (id !== operation.current) return;
      setMode('preview'); setError('분류 모델을 열지 못했어요. 인터넷 연결을 확인하거나 이름으로 찾아보세요.');
    }
  }

  return <section className="photo-flow">
    <h2 id="heading">{mode === 'result' ? '사진 인식 결과' : mode === 'camera' ? '사진 찍기' : '사진으로 찾기'}</h2>
    <input ref={file} aria-label="사진 파일" type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={e => choose(e.currentTarget)} />
    <input ref={capture} aria-label="기기 카메라" type="file" hidden accept="image/*" capture="environment" onChange={e => choose(e.currentTarget)} />
    {mode === 'choose' && <>
      <p>밝은 곳에서 버릴 물건 하나를 화면에 크게 담아 주세요.</p>
      <div className="photo-actions">
        <button disabled={busy} onClick={camera}><Camera size={29} />사진 찍기</button>
        <button disabled={busy} onClick={() => file.current?.click()}><ImagePlus size={29} />사진 선택</button>
      </div>
      <small>{busy ? '사진을 준비하고 있어요…' : 'JPG, PNG, WebP · 최대 20MB'}</small>
      <p className="photo-info">사진은 이 기기에서만 분석해요. 배출 방법을 찾을 때 선택한 품목명만 전송해요.</p>
    </>}
    {mode === 'camera' && <>
      <video ref={video} muted autoPlay playsInline aria-label="카메라 화면" onPlaying={() => setReady(true)} />
      <button className="primary gap-2" disabled={!ready} onClick={take}><Camera size={20} />{ready ? '촬영하기' : '카메라 준비 중…'}</button>
      <button className="photo-secondary" onClick={clear}><X size={17}/>촬영 취소</button>
    </>}
    {preview && mode !== 'result' && <img className="photo-preview" src={preview} alt="분석할 사진" />}
    {mode === 'preview' && <button className="primary gap-2" onClick={analyze}><ScanLine size={20}/>사진 분석하기</button>}
    {mode === 'reading' && <div className="photo-pending" role="status"><LoaderCircle className="motion-safe:animate-spin"/>재질을 확인하고 있어요…<small>처음에는 분류 모델을 내려받아 시간이 걸릴 수 있어요.</small></div>}
    {mode === 'result' && result && <>
      <div className="photo-result" role="status"><img src={preview} alt="분석한 사진" /><div><small>AI 재질 추정</small>
        <strong>{result.uncertain ? '재질 확인이 필요해요' : groups[result.materials[0]].title}</strong></div></div>
      <p>실제 물건과 재질 표시를 확인한 뒤 품목을 골라 주세요.</p>
      <div className="photo-materials">{result.materials.slice(0, other ? 6 : 3).map(key => <button key={key} aria-pressed={key === selected} onClick={() => setSelected(key)}>{groups[key].title}</button>)}
        {!other && <button onClick={() => setOther(true)}>더 보기</button>}</div>
      {selected && <div className="photo-items">{groups[selected].items.map(term => <button key={term} onClick={() => onSelect(term)}>{term}<ChevronRight size={18}/></button>)}</div>}
    </>}
    {error && <div role="alert" className="mt-3 text-sm text-red-700">{error}</div>}
    {(mode === 'result' || error) && (manual ? <form className="mt-4 flex gap-2" onSubmit={event => {
      event.preventDefault();
      if (query.trim()) onSelect(query.trim());
    }}>
      <input autoFocus className="min-w-0 flex-1 rounded-lg border border-emerald-300 px-3" aria-label="품목사전 검색어" placeholder="예: 건전지" maxLength={20} value={query} onChange={e => setQuery(e.target.value)} />
      <button disabled={!query.trim()} className="rounded-lg bg-emerald-700 px-3 py-2 font-semibold text-white disabled:bg-gray-500">사전 검색</button>
    </form> : <button className="photo-secondary" onClick={() => setManual(true)}>물품 이름 직접 입력</button>)}
    {preview && <button className="photo-secondary" onClick={clear}><RefreshCcw size={16}/>{mode === 'reading' ? '분석 취소' : '다른 사진으로 다시 찾기'}</button>}
  </section>;
}
