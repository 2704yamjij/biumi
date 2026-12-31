export type Guide = {
  motion?: import('./motion').Motion;
  name: string;
  category: string;
  steps: string[];
  example?: boolean;
  source?: string;
  notes?: string[];
  refs?: {title:string;url:string}[];
};

export const samples: Guide[] = [
  [
    "플라스틱",
    "페트병",
    "내용물을 비우고 물로 헹궈요.",
    "라벨을 떼고 납작하게 눌러요.",
    "투명 음료용 페트병은 전용 수거함에 넣어요.",
  ],
  [
    "종이류",
    "택배 상자",
    "테이프와 송장을 떼어 내요.",
    "상자를 펼쳐 납작하게 접어요.",
    "젖지 않게 모아 종이류로 배출해요.",
  ],
  [
    "유리병",
    "음료수병",
    "뚜껑을 분리해요.",
    "내용물을 비우고 깨끗이 헹궈요.",
    "깨지지 않도록 유리병 수거함에 넣어요.",
  ],
  [
    "캔·고철",
    "음료 캔",
    "내용물을 비우고 헹궈요.",
    "플라스틱 등 다른 재질을 분리해요.",
    "캔 수거함에 넣어요.",
  ],
  [
    "비닐류",
    "비닐봉지",
    "내용물을 비워요.",
    "이물질을 씻고 말려요.",
    "깨끗한 비닐끼리 모아 배출해요.",
  ],
  [
    "음식물",
    "사과 껍질",
    "스티커를 떼어 내요.",
    "물기를 최대한 빼요.",
    "음식물 쓰레기 전용 용기나 봉투에 담아요.",
  ],
].map(([category, name, ...steps]) => ({
  category,
  name,
  steps,
  example: true,
}));

export type Choices = { items: {id:string;name:string}[] };
export async function findByName(name: string, id?:string): Promise<Guide | Choices | null> {
  const params = new URLSearchParams(id ? {id} : {q:name});
  const res = await fetch(`/api/disposal?${params}`);
  if (!res.ok) throw Error('lookup');
  const result: Guide | Choices = await res.json();
  return 'items' in result && !result.items.length ? null : result;
}

// 사진 담당: 선택한 사진 원본을 받아 같은 형식의 결과를 반환하세요. 인식 실패 시 null.
export async function findByPhoto(_photo: File): Promise<Guide | null> {
  return samples[0];
}
