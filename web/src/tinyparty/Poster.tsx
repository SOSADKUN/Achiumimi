import {art} from './Stage';

// The title is cut as two separate lines. The lettering stays sharp at TV sizes.
function Masthead(){
 return <h1 className="tp-logo" aria-label="TinyParty.">
  <svg viewBox="0 0 590 352" fill="currentColor" aria-hidden="true">
   <g transform="translate(45 9) skewX(-9)">
    <path fill="#110f14" d="M3 29L188 14L170 26L411 9L395 22L533 4L425 114L411 152L511 149L502 168L589 139L532 233L551 231L525 281L586 265L524 317L262 319L287 307L15 332L20 289L-17 311L-6 158L54 150L47 85L-6 90Z"/>
    <g stroke="#110f14" strokeWidth="10" strokeLinejoin="miter" paintOrder="stroke" fillRule="evenodd">
     <g fill="#fff5dc">
      <path d="M2 30L149 18L139 67L101 65L105 160L45 170L48 74L5 78Z"/>
      <path d="M161 31L215 25L196 165L140 157Z"/>
      <path d="M225 22L269 16L313 92L306 26L352 23L344 157L298 165L260 94L263 154L218 163Z"/>
      <path d="M351 30L409 21L423 73L458 13L525 10L446 109L435 163L377 159L391 106Z"/>
     </g>
     <g fill="#ffda17">
      <path d="M-6 161L62 155Q118 152 111 205Q107 244 51 249L49 309L-3 317ZM46 191L46 222Q70 220 70 203Q70 188 46 191"/>
      <path d="M78 309L139 166L192 161L211 307L161 310L161 280L128 285L123 310ZM157 208L140 255L161 253Z"/>
      <path d="M216 151L277 149Q339 148 333 199Q331 228 300 239L339 301L286 309L259 249L259 304L209 311ZM264 183L262 218Q286 217 287 198Q288 183 264 183Z"/>
      <path d="M324 165L439 149L436 197L399 197L405 305L351 303L354 206L324 211Z"/>
      <path d="M426 160L480 156L495 211L531 158L587 150L515 246L501 301L451 302L462 246Z"/>
     </g>
     <path fill="#fff5dc" d="M538 268L578 263L571 302L528 307Z"/>
    </g>
    <path fill="#110f14" d="M59 57L6 65L4 62ZM178 130L155 156H149ZM268 79L256 25L261 21ZM21 283L-2 303L-2 297ZM405 259L392 293L402 280ZM467 244L433 176L476 246Z"/>
   </g>
  </svg>
 </h1>
}

export function Poster(){
 return <>
  <div className="poster-burst" aria-hidden="true"/>
  <div className="poster-cast" aria-hidden="true">
   <svg className="poster-flash" viewBox="0 0 800 800" fill="currentColor">
    <path d="M-80 94L262 229L202 42L382 205L517 -60L482 178L806 16L594 256L990 225L688 376L858 482L649 501L850 773L553 616L521 929L355 653L32 812L201 566L-30 531L165 388Z"/>
   </svg>
   {(['kai','mimi','lulu','muaji'] as const).map(kind=>
    <img key={kind} className={'poster-'+kind} src={art(kind)} alt="" draggable={false} fetchPriority="high"/>)}
   <svg className="poster-ink" viewBox="0 0 800 800" strokeLinejoin="round" fill="none" strokeLinecap="round">
    <path stroke="#fff6db" strokeWidth="7" d="M78 385L25 382M86 362L32 337M96 341L70 307M741 322L772 299M750 346L799 338"/>
    <path fill="#ffdc17" stroke="#110f14" strokeWidth="6" d="M38 544L91 477L86 518L134 484L88 573L92 532ZM560 704L582 675L578 711L618 700L582 726L599 759L567 737L538 772L549 729L515 724Z"/>
    <path fill="#fff6db" d="M24 646L38 682L60 672L47 699L64 717L40 712L17 747L21 707L-5 705L26 688ZM719 159L732 186L767 169L748 200L765 223L730 211L710 237L715 203L682 198L716 186Z"/>
   </svg>
  </div>
  <Masthead/>
 </>
}
