import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CircleHelp,
  Recycle,
  Search,
  X,
  ChevronRight,
} from "lucide-react";
import { Item, Landscape } from "../Art";
import { everyday } from '../everyday';
import GuideMotion from '../GuideMotion';
import { sceneFor } from '../motion';
import { samples, findByName, findByPhoto, type Guide, type Choices } from "../lookup";
import "./home.css";

type Panel = "help" | "photo" | "loading" | "empty" | "error" | "parts" | "web" | "failed" | "limited" | Guide | Choices;
const labels:Record<string,string> = {과자:'남은 과자', 과자봉지:'비닐 과자봉지', 과자상자:'종이 상자', 음료수병:'유리병', '카페 일회용컵':'플라스틱 컵',비닐:'비닐 포장',라면:'남은 라면'};
const landscape = <Landscape />;
const ruined = <Landscape angry />;
export default function Home() {
  const [text, setText] = useState("");
  const [dark, setDark] = useState(() => localStorage.getItem('biumi:ruined') === '1');
  const [panel, setPanel] = useState<Panel>("help");
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [choices, setChoices] = useState<Choices>();
  const [parts, setParts] = useState<string[]>([]);
  const [part, setPart] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  function open(next: Panel) {
    if (dialog.current) dialog.current.scrollTop = 0;
    setPanel(next);
    setError("");
    dialog.current?.showModal();
  }
  async function research(query:string){
    if(!query) return lookup('');
    const id=++request.current;
    setText(query);
    setParts([]);
    setChoices(undefined);
    open('web');
    try {
      const res=await fetch('/api/identify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:query})});
      if(id!==request.current) return;
      if(res.status===429) return setPanel('limited');
      if(!res.ok) throw Error();
      const data=await res.json();
      if(id===request.current) setPanel(data.guide ?? 'empty');
    }catch{
      if(id===request.current) setPanel('failed');
    }
  }
  async function lookup(value: string | File, itemId?:string, selected?:string) {
    if (!value) {
      setError("물품 이름을 입력해 주세요.");
      input.current?.focus();
      return;
    }
    const id = ++request.current;
    if (!itemId) setChoices(undefined);
    let term = '';
    if (typeof value === 'string') {
      setText(value);
      const options = everyday(value);
      if (!selected && !itemId) setParts(options);
      term = selected ?? (itemId ? part : options[0]);
      setPart(term);
      if (!selected && !itemId && options.length > 1 && !['과자','과자봉지','과자상자'].includes(term) && !value.endsWith('캔')) {
        open('parts');
        return;
      }
    } else setParts([]);
    open("loading");
    try {
      const result = await (typeof value === "string"
        ? findByName(term,itemId)
        : findByPhoto(value));
      if (id === request.current) {
        setPanel(result ?? "empty");
        if (result && 'items' in result) setChoices(result);
      }
    } catch {
      if (id === request.current) setPanel("error");
    }
  }
  function partButtons(options:string[]) {
    return <div className="mt-3 flex flex-wrap gap-2">{options.map(option=><button key={option} className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-100" onClick={()=>lookup(text,undefined,option)}>{labels[option] ?? option}</button>)}</div>;
  }
  return (
    <main
      className={`bin min-h-screen bg-white text-[#173b32] ${dark ? "ruined" : ""}`}
    >
      <header className="wrap flex h-18 items-center justify-between sm:h-20">
        <div className="flex items-center gap-2 text-[26px] font-black tracking-[-.05em] text-[#008b58]">
          <Recycle size={34} strokeWidth={2.8} />
          비우미
        </div>
        <button
          onClick={() => open("help")}
          className="flex items-center gap-2 py-3 text-[15px] font-semibold text-[#425950] hover:text-emerald-700"
        >
          <CircleHelp size={19} />
          이용 안내
        </button>
      </header>
      <section className="hero relative isolate text-center">
        {dark ? ruined : landscape}
        <h1 aria-live="polite" className="font-[850] tracking-[-.045em]">
          {dark ? "이젠 하늘까지 버릴 거야?" : "어떻게 버릴까요?"}
        </h1>
        <p className="mt-3 tracking-[-.02em] text-[#496b60]">
          {dark ? (
            <>
              너희가 베어 낸 숲에서 우린 그늘을 잃었어.
              <br />
              오존층마저 찢어 놓고, 우린 어디로 피하라는 거야?
            </>
          ) : (
            "제품명이나 평소 부르는 이름으로 검색해 보세요."
          )}
        </p>
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            const query = text.trim();
            if (query === '흑화' || (dark && query.replace(/\s+/g, '') === '자연아미안해')) {
              const next = query === '흑화';
              if (next) localStorage.setItem('biumi:ruined', '1');
              else localStorage.removeItem('biumi:ruined');
              setDark(next);
              setText('');
              setError('');
              input.current?.focus();
              return;
            }
            if (dark && !query) return input.current?.focus();
            research(query);
          }}
        >
          <input
            ref={input}
            name="item"
            maxLength={80}
            autoComplete="off"
            aria-label="물품 이름"
            placeholder="예: 다 쓴 딱풀, 고장 난 무선 이어폰"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            className="min-w-0 flex-1"
          />
          <button
            type="button"
            title="사진으로 찾기"
            aria-label="사진으로 찾기"
            onClick={() => open("photo")}
            className="grid size-12 place-items-center text-[#47665c] hover:text-emerald-600"
          >
            <Camera size={27} />
          </button>
          <button
            aria-label="검색"
            className="grid size-11 place-items-center rounded-full bg-[#009862] text-white hover:bg-emerald-700 sm:size-14"
          >
            <Search size={26} strokeWidth={2.4} />
          </button>
        </form>
        {dark ? (
          <div className="mt-4 text-sm font-semibold text-white" role="status">
            숲을 되찾으려면 ‘자연아 미안해’를 검색해 줘.
          </div>
        ) : error && !dialog.current?.open ? (
          <p role="alert" className="mt-4 text-red-700">
            {error}
          </p>
        ) : (
          <div className="mt-5 flex items-center justify-center gap-2 text-[14px] font-medium text-[#426557]">
            <span className="mr-1 font-semibold">추천 검색어</span>
            {samples.slice(0, 3).map((g) => (
              <button
                className="chip"
                key={g.name}
                onClick={() => research(g.name)}
              >
                {g.name}
              </button>
            ))}
          </div>
        )}
      </section>
      <section className="wrap py-10 sm:py-14">
        <h2 className="mb-6 text-[24px] font-extrabold tracking-[-.035em] sm:text-[27px]">
          품목별 분리배출
        </h2>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-6 lg:gap-5">
          {samples.map((g, i) => (
            <button
              className="tile"
              style={{
                background: [
                  "#edf6ff",
                  "#fff5e5",
                  "#e7f9ef",
                  "#fff0ed",
                  "#f3efff",
                  "#fff5dc",
                ][i],
              }}
              key={g.category}
              onClick={() => lookup(i === 5 ? '음식물' : g.name)}
            >
              <Item index={i} />
              {g.category}
            </button>
          ))}
        </div>
      </section>
      <dialog
        ref={dialog}
        aria-labelledby="heading"
        onClose={() => {
          request.current++;
          setPhoto(undefined);
          setPreview("");
          setError("");
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="relative p-7 sm:p-9" aria-live="polite">
          <button
            className="absolute top-4 right-4 grid size-10 place-items-center rounded-full hover:bg-gray-100"
            aria-label="닫기"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {panel === "help" ? (
            <>
              <h2 id="heading">이용 안내</h2>
              <p>
                상품명이나 평소 쓰는 말로 검색하면 AI가 웹에서 물건을 찾고, 포장과 내용물을 어떻게 버릴지 알려드려요. 검색 결과에서 참고한 자료도 확인할 수 있어요.
              </p>
              <p>
                여러 품목이 나오면 버리려는 물품과 재질이 같은 항목을 골라 주세요.
              </p>
              <p>
                사진 인식은 시연용으로 페트병 예시를 보여줘요.
                사진은 전송하거나 저장하지 않아요.
              </p>
            </>
          ) : panel === "photo" ? (
            <>
              <h2 id="heading">사진으로 찾기</h2>
              <p>사진 인식은 시연용이에요. 어떤 사진을 선택해도 페트병 예시가 나와요.</p>
              <input
                type="file"
                aria-label="사진 파일"
                hidden
                ref={file}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  if (
                    !["image/jpeg", "image/png", "image/webp"].includes(
                      f.type,
                    ) ||
                    f.size > 10485760
                  ) {
                    setError(
                      "10MB 이하의 JPG, PNG, WebP 사진을 선택해 주세요.",
                    );
                    return;
                  }
                  setPhoto(f);
                  setError("");
                }}
              />
              <button
                className="mt-5 flex w-full flex-col items-center gap-3 rounded-xl border border-dashed border-emerald-400 bg-emerald-50 p-5 font-semibold text-emerald-800"
                onClick={() => file.current?.click()}
              >
                {preview ? (
                  <img
                    width={300}
                    height={160}
                    className="h-40 object-contain"
                    src={preview}
                    alt="선택한 사진"
                    onError={() => {
                      setPhoto(undefined);
                      setPreview("");
                      setError(
                        "사진을 열 수 없어요. 다른 사진을 선택해 주세요.",
                      );
                    }}
                  />
                ) : (
                  <Camera />
                )}
                {preview ? "사진 변경" : "사진 선택"}
              </button>
              {error && (
                <div role="alert" className="mt-2 text-sm text-red-700">
                  {error}
                </div>
              )}
              <button
                className="primary"
                disabled={!photo}
                onClick={() => photo && lookup(photo)}
              >
                배출 방법 보기
              </button>
            </>
          ) : panel === 'web' ? (
            <><h2 id="heading">‘{text}’ 검색 중…</h2><p role="status">웹에서 물건의 종류와 배출 방법을 확인하고 있어요.</p><div className="mt-6 space-y-3 motion-safe:animate-pulse" aria-hidden="true"><div className="h-3 rounded bg-emerald-100"/><div className="h-3 w-4/5 rounded bg-emerald-100"/></div></>
          ) : panel === 'failed' || panel === 'limited' ? (
            <><h2 id="heading">{panel==='limited'?'검색 요청이 많아요':'웹 검색을 마치지 못했어요'}</h2><p>{panel==='limited'?'몇 분 후 다시 시도해 주세요.':'다시 시도해 주세요. 계속되면 앱 관리자에게 알려 주세요.'}</p><button className="primary" onClick={()=>research(text)}>다시 검색하기</button><button className="mt-4 w-full font-semibold text-emerald-800" onClick={()=>lookup(text)}>품목사전에서 찾기</button></>
          ) : panel === 'parts' ? (
            <><h2 id="heading">{text}</h2><p>버리려는 부분이나 포장 재질을 골라 주세요.</p>{partButtons(parts)}</>
          ) : typeof panel === "string" ? (
            <><h2 role="status" id="heading">
              {panel === "loading"
                ? "찾고 있어요…"
                : panel === "empty"
                  ? "일치하는 물품이 없어요"
                  : "품목사전에 연결하지 못했어요"}
            </h2>
            {panel !== 'loading' && <>
              <p>{panel === 'empty' ? '버리려는 물품과 같은 종류나 재질을 골라 보세요.' : '잠시 후 다시 검색해 주세요.'}</p>
              {panel === 'empty' && partButtons(['과자봉지','과자','플라스틱','음료캔','무색페트병','유리병','종이','비닐'])}
              <a className="mt-4 block text-emerald-800 underline" href={'https://www.wasteguide.or.kr/front/search/search.do?searchWrd='+encodeURIComponent(text)} target="_blank" rel="noreferrer">분리배출 누리집에서 통합 검색</a>
              <button className="primary" onClick={()=>{dialog.current?.close();input.current?.select()}}>검색어 바꾸기</button>
            </>}
            </>
          ) : 'items' in panel ? (
            <><h2 id="heading">‘{text}’ 검색 결과</h2>
              <p>배출할 물품을 선택해 주세요.</p>
              <div className="mt-3 divide-y divide-emerald-100">{panel.items.map(item=><button key={item.id} className="flex w-full items-center justify-between py-3 text-left font-semibold hover:text-emerald-700" onClick={()=>lookup(text,item.id)}>{item.name}<ChevronRight size={18}/></button>)}</div>
            </>
          ) : (
            <>
              {parts.length>1 && <div className="mb-2 pr-9 text-sm font-semibold text-emerald-800">{text}</div>}
              <h2 id="heading">{parts.length>1 ? labels[panel.name] ?? panel.name : panel.name}</h2>
              <b className="text-emerald-700">
                {panel.category} {panel.example && "· 배출 방법 예시"}
              </b>
              <GuideMotion key={panel.name} kind={sceneFor(panel)} />
              {panel.example && (
                <p>
                  아직 사진 인식을 연결하기 전이라
                  페트병 예시를 보여드려요.
                </p>
              )}
              <ol className="mt-5 space-y-4">
                {panel.steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
              {!!panel.notes?.length && <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-950"><strong>배출 전 확인</strong><ul className="mt-1 list-disc space-y-1 pl-4">{panel.notes.map((note,i)=><li key={i}>{note}</li>)}</ul></div>}
              {parts.length>1 && <><p>다른 부분을 버리시나요?</p>{partButtons(parts.filter(p=>p!==part))}</>}
              <p>지역별로 배출 방법이 다를 수 있어요.</p>
              {panel.refs && <><p className="!mt-1 !text-sm">AI가 정리한 내용이라 틀릴 수 있어요.</p><details className="mt-4 border-t border-emerald-100 pt-3 text-sm"><summary className="cursor-pointer font-semibold text-emerald-800">참고한 자료 {panel.refs.length}개</summary>{panel.refs.map(ref=><a key={ref.url} className="mt-3 block text-emerald-800 underline underline-offset-4" href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a>)}</details></>}
              {panel.source && <a className="text-sm text-emerald-800 underline underline-offset-4" target="_blank" rel="noreferrer" href={panel.source}>출처: 생활폐기물 분리배출 누리집</a>}
              {choices && <button className="mt-4 block font-semibold text-emerald-800" onClick={()=>open(choices)}>검색 결과로 돌아가기</button>}
              <button
                className="primary"
                onClick={() => {
                  dialog.current?.close();
                  setText("");
                  input.current?.focus();
                }}
              >
                다른 물품 찾기
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>
      </dialog>
    </main>
  );
}
