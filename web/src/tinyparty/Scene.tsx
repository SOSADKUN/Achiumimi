import {memo} from 'react';
export const themes = ['canteen','cloud','garden','sunset'] as const;
export type Theme = typeof themes[number];
const wood = {canteen:['#ffd597','#c37a48','#814338'],cloud:['#fff8ea','#c8b9ff','#9580c3'],garden:['#ffcf88','#c77c50','#935039'],sunset:['#ffd59c','#f48d60','#b84f48']};
const symbols={
 settings:'M3 6H9M15 6H21M3 18H5M11 18H21M15 6a3 3 0 1 0-6 0a3 3 0 1 0 6 0M11 18a3 3 0 1 0-6 0a3 3 0 1 0 6 0',
 home:'M3 11L12 3 21 11M6 10V21H10V15H14V21H18V10',
 back:'M20 12H4L11 5M4 12L11 19',
 next:'M4 12H20L13 5M20 12L13 19',
 sound:'M3 9V15H7L13 20V4L7 9ZM16 9Q20 12 16 15M19 5Q26 12 19 19',
 mute:'M3 9V15H7L13 20V4L7 9ZM17 10L22 15M22 10L17 15',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 exit:'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3',
 tick:'M4 12L10 18L21 5',plus:'M4 12H20M12 4V20',minus:'M4 12H20',
 play:'M6 3L21 12L6 21Z',copy:'M4 15H2V2H15V5M8 8H21V22H8Z',
 crown:'M2 6L7 11L12 3L17 11L22 6L19 20H5Z',
 heart:'M12 21C-10 6 6-2 12 7C19-2 34 6 12 21Z',
 bolt:'M12 2H20L14 10L21 9L7 23L10 14H4Z',
 star:'M12 1L15.6 8L23 9L17.5 14.5L19 22L12 18L5 22L6 15L1 9L8.5 8Z',
};
export function Icon({name}:{name:keyof typeof symbols}){
 return <svg aria-hidden="true" className={'tp-icon i-'+name} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"><path d={symbols[name]}/></svg>
}
export const World=memo(function World({theme}:{theme:Theme}){
 return <div className={'tp-world world-'+theme} aria-hidden="true">
  <img key={theme} src={'/tinyparty/'+theme+'.webp'} alt="" fetchPriority="high"/>
  {[0,1,2,3,4,5].map(i=><svg className="tp-float" key={i} viewBox="0 0 100 70">
   {theme==='canteen'?<path d="M49 22l5 9 12 4-11 3-6 12-3-12-11-3 11-4Z" fill="#fff2bb"/>:theme==='cloud'?i%2?<path d="M4 37Q1 17 25 23Q33-12 63 16Q83 9 83 30Q104 33 92 48Q78 58 24 53Q7 55 4 37" fill="#fffdf8" stroke="#d3bcf0" strokeWidth="2"/>:<path d="M50 0Q54 29 74 35Q54 38 50 69Q45 40 25 35Q45 28 50 0" fill="#fff786" stroke="#ec9569" strokeWidth="2"/>:theme==='garden'?<g stroke="#673d54" strokeWidth="3"><path d="M48 39Q10 56 12 3Q49 3 48 39" fill="#ffcb41"/><path d="M48 39Q54 0 88 13Q85 53 48 39" fill="#ff979a"/></g>:<path d="M0 31Q27 23 45 34T100 30M23 47H85" stroke="#fff" strokeWidth="5" fill="none"/>}
  </svg>)}
 </div>
})
export function Chair({theme}:{theme:Theme}){
 const [top,edge,dark]=wood[theme];
 return <svg className="tp-chair" viewBox="0 0 240 160" stroke="#513650" strokeWidth="5" strokeLinejoin="round" fill={edge} aria-hidden="true">
  <path d="M38 156L23 45Q16 11 72 17L171 16Q215 12 216 40L199 157Z" fill={dark}/>
  <path d={theme==='cloud'?'M29 99C-4 86 0 18 55 35C69 1 105 3 122 17Q157-7 185 37C243 20 246 88 207 105L205 150H32Z':'M25 137L12 41Q13 17 42 19L202 16Q232 17 227 47L213 139Z'}/>
  <path d="M38 126L33 59Q30 40 53 42H188Q211 42 206 60L201 126Z" fill={theme==='canteen'?'#b9653f':top}/>
  <path d="M11 155Q-1 114 20 111H219Q241 112 229 155Z"/>
 </svg>
}
export const Table=memo(function Table({theme}:{theme:Theme}){
 const [top,edge,dark]=wood[theme];
 return <svg className="tp-table" viewBox="0 0 1000 260" preserveAspectRatio="none" fill={top} stroke="#57354c" strokeWidth="5" strokeLinejoin="round" aria-hidden="true">
  <path d="M8 112L9 146C13 290 984 294 991 147L992 116Z" fill={dark}/>
  <path d="M7 114L10 135C4 272 992 283 992 135V115Z" fill={edge}/>
  <path d="M7 112C9-29 989-27 992 115C994 262 3 260 7 112Z"/>
  {theme==='cloud'?<>
   <path fill="none" stroke="#e5b4a2" strokeWidth="3" strokeDasharray="11 8" d="M40 113C35-13 958-12 960 115C964 242 41 242 40 113Z"/>
   {[83,187,308,691,806,909].map(x=><path key={x} transform={'translate('+x+' '+(208-((500-x)**2)*.00043)+')'} fill="#ffe075" strokeWidth="3" d="M0-14L6-5L17-4L9 4L11 13L0 9L-11 14L-8 4L-16-4L-5-6Z"/>)}
  </>:<g fill="none" stroke={dark} opacity=".54" strokeWidth="3">
   <path d="M102 47L873 43M15 93L976 89M19 139L973 142M118 184L855 190M144 108q58-25 101 0t145-1m-181 5q18-10 34 0t-34 0M640 65q108-15 163-4M727 159Q796 151 846 166"/>
   {theme==='sunset'?<path stroke="#fff9e2" strokeWidth="9" d="M243 27L134 184M264 25L156 190M736 26L844 190M757 29L866 182"/>:<path d="M30 121C22-18 969-10 969 110C986 243 51 245 30 121Z"/>}
  </g>}
  {theme==='canteen'&&<g fill="#fff8c7" stroke="none" opacity=".42"><path d="M115 46L333 211L280 204L83 60Z M223 23L488 220L392 218L160 35Z M323 11L593 219L547 220L277 17Z"/></g>}
  <path d="M76 79Q115 48 244 34M44 114l6-12" fill="none" stroke="white" opacity=".8" strokeWidth="8" strokeLinecap="round"/>
 </svg>
})
