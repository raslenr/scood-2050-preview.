import { useEffect, useId, useRef, useState } from "react";

/** Decorative, resolution-independent coffee illustration. */
export default function CoffeeScene() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg ref={ref} className={`coffee-scene ${inView ? '' : 'scene-paused'}`} viewBox="0 0 520 470" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-cup`} x1="0" x2="1" y1="0" y2=".8"><stop stopColor="#45634c"/><stop offset=".23" stopColor="#183c29"/><stop offset=".65" stopColor="#102a1c"/><stop offset="1" stopColor="#36533a"/></linearGradient>
        <linearGradient id={`${id}-gold`} x2=".8" y2="1"><stop stopColor="#fff0b4"/><stop offset=".35" stopColor="#df9c3b"/><stop offset=".7" stopColor="#a45e20"/><stop offset="1" stopColor="#f5c66e"/></linearGradient>
        <radialGradient id={`${id}-coffee`}><stop stopColor="#ecb369"/><stop offset=".72" stopColor="#b76a29"/><stop offset="1" stopColor="#713914"/></radialGradient>
        <linearGradient id={`${id}-bean`} x2="1" y2="1"><stop stopColor="#bd7844"/><stop offset=".48" stopColor="#693615"/><stop offset="1" stopColor="#321a10"/></linearGradient>
        <linearGradient id={`${id}-leaf`} x2="1" y2="1"><stop stopColor="#a1a74d"/><stop offset=".45" stopColor="#567638"/><stop offset="1" stopColor="#284726"/></linearGradient>
        <linearGradient id={`${id}-steam`} x1="0" y1="1" x2="0" y2="0"><stop stopColor="#fff8e7" stopOpacity="0"/><stop offset=".25" stopColor="#fff9ec" stopOpacity=".72"/><stop offset=".7" stopColor="#fff8ec" stopOpacity=".52"/><stop offset="1" stopColor="#fff8ec" stopOpacity="0"/></linearGradient>
        <radialGradient id={`${id}-shadow`}><stop stopColor="#50351d" stopOpacity=".42"/><stop offset="1" stopColor="#50351d" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="280" cy="405" rx="210" ry="38" fill={paint("shadow")}/>
      <g className="scene-leaf leaf-one"><path d="M65 344 Q18 310 24 266 Q65 270 78 326 Q86 287 110 279 Q114 318 72 344Z" fill={paint("leaf")}/><path d="M32 278 Q54 307 72 344 M103 287 L72 344" fill="none" stroke="#b1b36a" strokeWidth="1.5"/></g>
      <g className="scene-leaf leaf-two"><path d="M432 365 Q440 318 496 309 Q491 349 438 370Z" fill={paint("leaf")}/><path d="M439 364 L484 317" stroke="#a9ad67" fill="none"/></g>
      <g className="scene-cup">
        <ellipse cx="275" cy="378" rx="170" ry="36" fill={paint("gold")}/>
        <ellipse cx="275" cy="371" rx="169" ry="34" fill={paint("cup")} stroke="#e2b45e" strokeWidth="3"/>
        <ellipse cx="275" cy="369" rx="119" ry="22" fill="none" stroke="#c69b54" strokeWidth="1.5"/>
        <path d="M363 252 C436 224 438 298 369 321 L357 307 C407 288 414 247 365 269Z" fill={paint("cup")} stroke="#d8a24b" strokeWidth="3"/>
        <path d="M151 246 C156 318 178 359 270 365 C345 361 370 315 378 246Z" fill={paint("cup")} stroke="#29452f" strokeWidth="2"/>
        <path d="M167 267 Q175 323 203 337" fill="none" stroke="#96a487" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round"/>
        <ellipse cx="264" cy="246" rx="114" ry="36" fill={paint("gold")}/>
        <ellipse cx="264" cy="245" rx="106" ry="30" fill={paint("coffee")}/>
        <g fill="none" stroke="#ffe4b4" strokeWidth="3" strokeLinecap="round">
          <path d="M183 244 Q225 268 263 253 Q304 268 345 244 M193 237 Q232 260 263 248 Q298 260 334 237 M207 233 Q236 252 263 243 Q294 253 320 233 M222 231 Q243 246 263 239 Q284 247 304 231 M239 230 Q253 241 263 235 Q277 243 289 230"/>
          <path d="M265 224 Q258 246 271 265"/>
        </g>
        <text x="265" y="312" textAnchor="middle" fill="#e6b769" fontFamily="Georgia, serif" fontSize="24" letterSpacing="1">SCOOD.</text>
      </g>
      <g className="scene-steam" fill="none" stroke={paint("steam")} strokeLinecap="round">
        <path className="steam-strand strand-one" d="M253 218 C218 190 287 171 257 140 S231 95 264 58" strokeWidth="12"/>
        <path className="steam-strand strand-two" d="M267 220 C302 190 248 168 280 132 S305 88 284 43" strokeWidth="9"/>
        <path className="steam-strand strand-three" d="M279 214 C255 183 310 166 293 137 S272 95 311 67" strokeWidth="7"/>
        <path className="steam-strand strand-four" d="M244 209 C270 178 221 155 240 125 S253 93 242 74" strokeWidth="6"/>
      </g>
      {[[110,192,-32],[409,163,30],[453,335,-24],[111,367,18]].map(([x,y,angle], i) => <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}><g className={`scene-bean bean-${i}`}><ellipse rx="19" ry="11" fill={paint("bean")} stroke="#60361e" strokeWidth="1.5"/><path d="M-15 3 Q-5 -5 1 0 T15 -3" fill="none" stroke="#e4a362" strokeWidth="1.7"/></g></g>)}
      {[[144,216],[385,203],[126,231]].map(([x,y],i) => <g key={x} transform={`translate(${x} ${y})`}><path className={`scene-drop drop-${i}`} d="M0 -9 Q9 2 4 7 Q0 11 -4 7 Q-9 2 0 -9Z" fill={paint("gold")}/></g>)}
    </svg>
  );
}
