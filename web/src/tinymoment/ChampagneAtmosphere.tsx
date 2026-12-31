// The animated accents are separate from the static, replaceable ocean image.
import type {CSSProperties} from 'react';
export default function ChampagneAtmosphere({celebrating,anticipating=false,intense=false,strength=1}:{celebrating:boolean;anticipating?:boolean;intense?:boolean;strength?:number}){
 return <div className={`champagne-atmosphere${celebrating?' is-celebrating':''}${anticipating?' is-anticipating':''}${intense?' is-intense':''}`} style={{'--celebration-strength':strength} as CSSProperties} aria-hidden="true">
  <div className="champagne-starlight"/><div className="champagne-ocean-shimmer"/>
  <svg className="champagne-firework champagne-firework-left" viewBox="0 0 280 340" fill="none"><g stroke="currentColor" strokeWidth=".9"><path d="M0 285 Q25 170 36 190 T72 328 M0 285 Q48 150 64 168 T121 331 M0 285 Q77 124 97 144 T164 334 M0 285 Q111 108 128 127 T208 336 M0 285 Q146 100 167 119 T250 330 M0 285 Q181 106 199 123 T280 290"/><path opacity=".45" d="M0 285 Q12 202 19 209 T41 328 M0 285 Q61 136 80 157 T145 340 M0 285 Q130 105 149 125 T231 340 M0 285 Q165 105 184 126 T270 321"/></g></svg>
  <svg className="champagne-firework champagne-firework-right" viewBox="0 0 280 340" fill="none"><g stroke="currentColor" strokeWidth=".9"><path d="M280 15 Q255 55 247 33 T208 183 M280 15 Q230 45 216 24 T162 210 M280 15 Q199 31 183 16 T117 230 M280 15 Q162 23 144 11 T68 246 M280 15 Q122 18 105 8 T23 250 M280 15 Q86 18 70 8 T0 204"/><path opacity=".45" d="M280 15 Q241 48 231 29 T184 195 M280 15 Q180 26 163 12 T93 241 M280 15 Q105 18 87 8 T0 235"/></g></svg>
 </div>
}
