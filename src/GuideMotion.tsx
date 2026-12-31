import {useState, type CSSProperties} from 'react';
import {Pause, Play, ChevronRight} from 'lucide-react';
import {scenes, type Motion} from './motion';
import './motion.css';

function Drops({crumbs=false}:{crumbs?:boolean}) {
  return <g className="gm-drops" fill={crumbs?'#e59731':'#47b3f0'}>{[-1,0,1].map(i=><path key={i} transform={`translate(${i*12} ${i===0?5:0})`} d={crumbs?'M-3 0L2 -3L4 2L0 5Z':'M0 -6 Q8 4 0 5 Q-8 4 0 -6'}/>)}</g>;
}

function ObjectArt({kind}:{kind:Motion}) {
  switch(kind){
    case 'pet':case 'glass':return <>
      <g className={kind==='pet'?'gm-press':''}>
        <path fill={kind==='pet'?'#8bd8fc':'#52c79a'} d="M-9 -34H9V-23C9 -16 21 -18 21 -6V29Q21 36 14 36H-14Q-21 36 -21 29V-6C-21 -18 -9 -16 -9 -23Z"/>
        <path d="M-13 -8V26M-7 -26V-22" stroke="white" opacity=".8" strokeWidth="4" strokeLinecap="round"/>
        {kind==='pet' && <g className="gm-peel"><rect x="-22" y="-3" width="44" height="22" rx="3" fill="#2785dd"/><path fill="white" d="M-22 9Q-12 2 0 9T22 8V13Q12 20 0 13T-22 14Z"/></g>}
      </g>
      <rect className={kind==='pet'?'gm-cap':'gm-off'} x="-12" y="-41" width="24" height="9" rx="3" fill={kind==='pet'?'#1668af':'#f4ae33'}/>
    </>;
    case 'paper':return <><g className="gm-fold"><path fill="#f6bd64" d="M-39 -22H39V32H-39Z"/><path fill="#e59236" d="M-39 -22H39L30 -34H-29Z"/><path d="M-34 19h16m-16 5h10" stroke="#a96421" strokeWidth="3"/><path fill="#ffdc92" d="M-39 -22H39V-18H-39Z"/></g><path className="gm-peel" fill="#b96b2c" d="M-6 -34H6L8 -21V8L3 5L0 8L-7 5V-21Z"/></>;
    case 'film':return <><g className="gm-shake"><path fill="#8360db" d="M-31 -31H31L26 0L31 31H-31L-26 0Z"/><path d="M-29 -25H29M-29 25H29" stroke="#b69cf4" strokeWidth="4"/><ellipse rx="19" ry="14" fill="#ffdc79" transform="rotate(-24)"/><path d="M-10 1Q-1 12 12 -5" fill="none" stroke="#e69b22" strokeWidth="4" strokeLinecap="round"/></g><g transform="translate(0 30)"><Drops crumbs/></g></>;
    case 'metal':return <><g className="gm-tip"><rect x="-23" y="-31" width="46" height="64" rx="9" fill="#ff6a56"/><path d="M-23 3Q-9 14 0 1T23 -6V4Q10 -2 0 11T-23 13Z" fill="white"/><path d="M-19 -31H19M-19 32H19" stroke="#9aafbd" strokeWidth="6" strokeLinecap="round"/><path d="M-15 -22v14" stroke="#ffb5a7" strokeWidth="5" strokeLinecap="round"/></g><g transform="translate(-35 20)"><Drops/></g></>;
    case 'plastic':case 'food':return <>
      {kind==='plastic'?<g className="gm-rinse"><path fill="#74c5fb" d="M-34 -18H34L28 23Q27 29 22 29H-22Q-27 29 -28 23Z"/><path stroke="#2c95db" strokeWidth="7" strokeLinecap="round" d="M-35 -18H35"/><path d="M-22 -7L-19 18" stroke="white" strokeWidth="5" strokeLinecap="round"/></g>:<g className="gm-shake"><path d="M-9 -17Q-31 -18 -28 -32Q-21 -39 -14 -33H14Q26 -38 29 -31Q30 -19 10 -17Q5 -2 12 10Q30 15 25 23Q20 29 0 25Q-22 31 -25 22Q-29 15 -12 10Q-6 -3 -9 -17" fill="#ff725a"/><path d="M0 -33Q5 -48 21 -42Q15 -29 0 -33" fill="#219857"/><path d="M-15 -20Q0 -14 15 -20L11 13Q0 18 -11 13Z" fill="#fff0ba"/><ellipse rx="2.5" ry="5" fill="#836033"/></g>}
      <g transform="translate(0 26)"><Drops/></g></>;
    case 'trash':return <g><path className="gm-in" d="M-13 -27L-3 -34L11 -27L16 -14L0 -9L-15 -14Z" fill="#8f9caf"/><path fill="#a3b4ca" d="M-23 -22H23L13 -8Q55 34 20 35H-20Q-55 34 -13 -8Z"/><path className="gm-tie" stroke="#54647b" strokeWidth="6" strokeLinecap="round" d="M-14 -8H14"/><path stroke="white" strokeWidth="4" strokeLinecap="round" d="M-15 10L-20 20"/></g>;
    default:return <g><rect x="-27" y="-34" width="54" height="70" rx="7" fill="white" stroke="currentColor" strokeWidth="3"/><path d="M-12 -33H12M-15 -12H13M-15 -2H4" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/><g className="gm-scan"><circle cx="13" cy="13" r="16" fill="#ddf6ff" stroke="currentColor" strokeWidth="5"/><path d="M25 25L38 38" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/></g></g>;
  }
}

export default function GuideMotion({kind}:{kind:Motion}){
  const [paused,setPaused]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [title,first,last,color,bg]=scenes[kind];
  const symbol=kind==='special'||kind==='check';
  return <figure className={'gm'+(paused?' gm-paused':'')} style={{'--ink':color,'--sky':bg} as CSSProperties} aria-label={`${title} 대표 동작: ${first}, ${last}`}>
    <button type="button" aria-label={paused?'모션 재생':'모션 일시정지'} onClick={()=>setPaused(!paused)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>
    <svg viewBox="0 0 320 126" aria-hidden="true">
      <ellipse cx="80" cy="109" rx="41" ry="5" fill="currentColor" opacity=".12"/>
      <ellipse cx="240" cy="109" rx="47" ry="6" fill="currentColor" opacity=".14"/>
      <path d="M137 65H177M169 57L177 65L169 73" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 7 4 7 30" fill="none" opacity=".6"/>
      <g transform="translate(80 62)"><g className={symbol?'gm-fade':kind==='glass'?'gm-gentle':'gm-fly'}><ObjectArt kind={kind}/></g></g>
      <g transform="translate(240 76)"><g className="gm-bounce">
        {symbol?<><rect x="-39" y="-39" width="78" height="72" rx="13" fill="currentColor"/><path d={kind==='special'?'M0 2Q-26 -27 0 -30Q26 -27 0 2M0 -14v-1':'M-14 -15L-4 -5L16 -25'} stroke="white" strokeWidth="5" fill="none" strokeLinecap="round"/></>:<><path fill="currentColor" d="M-40 -27H40L34 27Q33 33 27 33H-27Q-33 33 -34 27Z"/><rect x="-45" y="-34" width="90" height="10" rx="5" fill="currentColor"/><path d="M-39 -24H39" stroke="#123" opacity=".12" strokeWidth="5"/><path d="M-11 -11v2M11 -11v2M-4 -7Q0 -1 4 -7" stroke="white" strokeWidth="3.5" fill="none" strokeLinecap="round"/></>}
        <text y="19" textAnchor="middle" fontSize="12" fontWeight="800" fill="white">{title}</text>
      </g><path className="gm-stars" fill="#f9b41a" d="M-45 -58l3 9 9 3-9 3-3 9-3-9-9-3 9-3ZM-17 -68l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></g>
    </svg>
    <figcaption>{first}<ChevronRight size={15} aria-hidden="true"/>{last}</figcaption>
  </figure>;
}
