import { decodeHTML } from 'entities';
const base = 'https://www.wasteguide.or.kr/front/dischargeMethod/';
const compact = (s: string) => s.replace(/\s/g, '').toLowerCase();
const aliases = new Map(Object.entries({
  택배상자:'택배 상자', 택배박스:'택배 상자', 종이박스:'골판지 상자', 비닐봉지:'비닐', 비닐봉투:'비닐',
  생수병:'무색페트병', 패트병:'페트병', 플라스틱병:'페트병', 배터리:'전지', 폐건전지:'건전지',
  스티로폴:'스티로폼', 음식물:'음식물류폐기물', 사과껍질:'음식물류폐기물',
}));

async function read(path: string, parser: HTMLRewriter) {
  const res = await fetch(base + path, {signal: AbortSignal.timeout(8500), redirect:'manual'});
  if (!res.ok || !res.body) throw Error('dictionary unavailable');
  let size = 0;
  await parser.transform(res).body!.pipeTo(new WritableStream({write(chunk) {
    size += chunk.length;
    if (size > 1500000) throw Error('oversized page');
  }}));
}

export async function search(query: string, retry = true): Promise<Awaited<ReturnType<typeof detail>> | {items:{id:string;name:string}[]}> {
  const term = retry ? aliases.get(compact(query)) ?? query : query;
  const key = compact(term);
  const items: {id:string; name:string}[] = [];
  let valid = false;
  const parser = new HTMLRewriter().on('main.dictionary_wrap', {element(){valid = true}})
    .on('.dictionary_list a', {element(el){
      const id = el.getAttribute('onclick')?.match(/fnViewArticle\('(\d+)'/)?.[1];
      if (id) items.push({id,name:''});
    }}).on('.dictionary_list a .tit',{text(t){
      const item = items.at(-1);
      if (item) item.name += t.text;
    }});
  await read('dictionary.do?searchWrd='+encodeURIComponent(term),parser);
  if (!valid) throw Error('missing directory');
  const matches = items.map(item=>({...item,name:decodeHTML(item.name).trim()})).filter(item => compact(item.name).includes(key))
    .sort((a,b)=>a.name.length-b.name.length);
  const exact = matches.find(item=>compact(item.name)===key);
  if (exact) return detail(exact.id);
  if (!matches.length && retry && term.includes(' ')) return search(key,false);
  if (!matches.length && retry && key.length>=3) {
    const prefix = key.slice(0,2);
    const related = await search(prefix,false);
    if ('items' in related) {
      const found = related.items.find(item=>compact(item.name)===key);
      if (found) return detail(found.id);
      return {items:related.items.filter(item=>compact(item.name).includes(key))};
    }
  }
  return {items:matches};
}

export async function detail(id:string) {
  let name = '';
  const categories:string[] = [];
  const blocks:string[] = [];
  const newline = () => { if (blocks.length) blocks[blocks.length-1]+='\n' };
  const parser = new HTMLRewriter()
    .on('main .txt div.tit',{text(t){name+=t.text}})
    .on('.classification a',{element(){categories.push('')},text(t){categories[categories.length-1]+=t.text}})
    .on('.how > div',{element(){blocks.push('')},text(t){blocks[blocks.length-1]+=t.text}})
    .on('.how br',{element:newline}).on('.how p',{element:newline}).on('.how li',{element:newline});
  const path = 'dictionaryView.do?niIdx='+id;
  await read(path,parser);
  function lines(label:string) {
    const i = blocks.findIndex(s=>compact(s)===label);
    return i<0 ? [] : decodeHTML(blocks[i+1]??'').split(/\n|[·•]\s+/).map(s=>s.replace(/^[\s·•-]+/,'').trim()).filter(Boolean);
  }
  const steps = lines('배출방법');
  if (!name || !steps.length) throw Error('missing instructions');
  const category = [...new Set(categories.map(s=>decodeHTML(s).trim()))].join(' · ');
  return {name:decodeHTML(name).trim(),category,steps,notes:lines('유의사항'),source:base+path};
}
