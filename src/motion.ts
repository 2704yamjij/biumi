import type { Guide } from './lookup';

export const scenes = {
  pet: ['투명 페트병','라벨 떼기','압착 후 뚜껑 닫기','#238ac6','#e9f7ff'],
  film: ['비닐류','부스러기 털기','깨끗한 비닐 모으기','#8860ce','#f5f0ff'],
  paper: ['종이류','테이프 떼기','납작하게 접기','#bc7026','#fff5e3'],
  metal: ['금속류','내용물 비우기','금속끼리 모으기','#dc5554','#fff0ed'],
  glass: ['유리병','뚜껑 분리하기','조심히 넣기','#139775','#e6faf3'],
  plastic: ['플라스틱','깨끗이 헹구기','물기 빼기','#267ac4','#edf6ff'],
  food: ['음식물','물기 빼기','따로 모으기','#b46d0d','#fff6dc'],
  special: ['전용 수거','수거 표시 확인','지정 장소 찾기','#3675ba','#eaf4ff'],
  trash: ['종량제','봉투에 담기','입구 묶기','#657187','#f0f4f8'],
  check: ['배출 안내','재질 확인','배출 방법 확인','#008b61','#e6faf3'],
} as const;
export type Motion = keyof typeof scenes;

export function sceneFor(guide:Guide): Motion {
  const name=guide.name.replace(/\s/g,'');
  const info=(guide.category+' '+guide.steps.join(' ')).replace(/\s/g,'');
  if (/깨진|파손|내열|도자기|형광등|부탄|가스통|스프레이|소화기|주사기|칼날/.test(name)) return 'check';
  if (guide.motion && Object.hasOwn(scenes,guide.motion)) return guide.motion;
  if (/폐건전지|배터리|건전지|무선이어폰|보조배터리/.test(name)) return 'special';
  if (/무색페트|투명페트|생수병|^페트병$/.test(name) || /라벨/.test(info)&&/압착/.test(info)) return 'pet';
  if (/과자봉지|비닐봉|^비닐$/.test(name)) return 'film';
  if (/택배상자|골판지|종이상자|종이박스/.test(name)) return 'paper';
  if (/음료캔|맥주캔|캔커피|통조림캔/.test(name)) return 'metal';
  if (/유리병|음료수병|소주병|맥주병/.test(name)) return 'glass';
  if (/음식물류폐기물로배출|음식물종량제|음식물쓰레기전용/.test(info)) return 'food';
  if (/플라스틱류?수거함/.test(info)) return 'plastic';
  if (/일반종량제폐기물|종량제봉투로배출/.test(info)&&!/재활용폐기물/.test(info)) return 'trash';
  return 'check';
}
