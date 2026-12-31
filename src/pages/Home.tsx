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
import { samples, findByName, findByPhoto, type Guide } from "../lookup";
import "./home.css";

type Panel = "help" | "photo" | "loading" | "empty" | "error" | Guide;
const landscape = <Landscape />;
const ruined = <Landscape angry />;
export default function Home() {
  const [text, setText] = useState("");
  const [dark, setDark] = useState(() => localStorage.getItem('biumi:ruined') === '1');
  const [panel, setPanel] = useState<Panel>("help");
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [demo, setDemo] = useState(false);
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
    setDemo(false);
    setPanel(next);
    setError("");
    dialog.current?.showModal();
  }
  async function lookup(value: string | File) {
    if (!value) {
      setError("물품 이름을 입력해 주세요.");
      input.current?.focus();
      return;
    }
    const id = ++request.current;
    open("loading");
    try {
      const result = await (typeof value === "string"
        ? findByName(value)
        : findByPhoto(value));
      if (id === request.current) {
        setPanel(result ?? "empty");
        setDemo(!!result?.example);
      }
    } catch {
      if (id === request.current) setPanel("error");
    }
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
            "물품 이름이나 사진으로 분리배출 방법을 알아보세요."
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
            lookup(query);
          }}
        >
          <input
            ref={input}
            name="item"
            autoComplete="off"
            aria-label="물품 이름"
            placeholder="물품 이름을 입력해 주세요"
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
                onClick={() => {
                  setText(g.name);
                  open(g);
                }}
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
              onClick={() => open(g)}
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
                검색창에 물품 이름을 입력하고 돋보기를 누르세요. 사진으로
                찾으려면 카메라 버튼을 눌러 사진을 선택하세요.
              </p>
              <p>
                추천 검색어나 품목을 누르면 배출 방법 예시를 바로 볼 수 있어요.
              </p>
              <p>
                현재 이름 검색과 사진 인식은 시연용으로 페트병 예시를 보여줘요.
                사진은 전송하거나 저장하지 않아요.
              </p>
            </>
          ) : panel === "photo" ? (
            <>
              <h2 id="heading">사진으로 찾기</h2>
              <p>물품 하나가 선명하게 나온 사진을 선택해 주세요.</p>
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
          ) : typeof panel === "string" ? (
            <h2 role="status" id="heading">
              {panel === "loading"
                ? "찾고 있어요…"
                : panel === "empty"
                  ? "물품을 찾지 못했어요. 다른 이름이나 사진으로 시도해 주세요."
                  : "잠시 후 다시 시도해 주세요."}
            </h2>
          ) : (
            <>
              <h2 id="heading">{panel.name}</h2>
              <b className="text-emerald-700">
                {panel.category} {panel.example && "· 배출 방법 예시"}
              </b>
              {demo && (
                <p>
                  아직 {photo ? "사진 인식" : "이름 검색"}을 연결하기 전이라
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
              <p>지역별로 배출 방법이 다를 수 있어요.</p>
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
