import { useEffect, useId, useRef } from 'react';
import './coffee-motion.css';

/** Motion follows the cup and splash in the original hero artwork. */
export function CoffeeSteam() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const flowRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const flow = flowRef.current;
    const hero = flow?.closest('.sc-hero');
    const scroll = flow?.closest('.sc-scroll');
    if (!flow || !hero || !scroll) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (reduced.matches) {
        flow.style.setProperty('--sc-flow-shift', '0px');
        return;
      }
      const bounds = hero.getBoundingClientRect();
      const top = scroll.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(1, (top - bounds.top) / Math.max(1, bounds.height)));
      flow.style.setProperty('--sc-flow-shift', `${progress * 9}px`);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    const observer = new IntersectionObserver(([entry]) => {
      flow.dataset.visible = String(entry.isIntersecting);
    }, { root: scroll });
    observer.observe(hero);
    scroll.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    schedule();
    return () => {
      observer.disconnect();
      scroll.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <svg ref={flowRef} className="sc-hero__flow" viewBox="0 0 262 256" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-bean`} cx=".3" cy=".22" r=".82">
          <stop stopColor="#e5a46c" />
          <stop offset=".25" stopColor="#a75529" />
          <stop offset=".65" stopColor="#643016" />
          <stop offset="1" stopColor="#2b130b" />
        </radialGradient>
        <radialGradient id={`${id}-drop`} cx=".28" cy=".22" r=".8">
          <stop stopColor="#fff2b4" />
          <stop offset=".34" stopColor="#ffc46b" />
          <stop offset=".76" stopColor="#b65b15" />
          <stop offset="1" stopColor="#693011" />
        </radialGradient>
        <linearGradient id={`${id}-vapor`} x1="0" y1="1" x2="0" y2="0">
          <stop stopColor="#fff8e8" stopOpacity="0" />
          <stop offset=".3" stopColor="#fff8e8" stopOpacity=".65" />
          <stop offset=".72" stopColor="#fff8e8" stopOpacity=".34" />
          <stop offset="1" stopColor="#fff8e8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#ffdf92" stopOpacity=".1" />
          <stop offset=".5" stopColor="#fff1b9" />
          <stop offset="1" stopColor="#ffc75c" stopOpacity=".2" />
        </linearGradient>
      </defs>
      <g className="sc-flow-particles">
        {[
          { x: 52, y: 23, delay: '-.5s' },
          { x: 67, y: 16, delay: '-2s' },
          { x: 79, y: 25, delay: '-3.4s' },
        ].map((bean, index) => (
          <g key={index} transform={`translate(${bean.x} ${bean.y})`}>
            <g className="sc-flow-tumble" style={{ animationDelay: bean.delay }}>
              <ellipse rx="5.6" ry="3.6" fill={`url(#${id}-bean)`} stroke="#4b230f" strokeWidth=".55" />
              <path d="M-4.5 1 C-2 -2 1 2 4.5 -1" fill="none" stroke="#321609" strokeWidth=".9" />
            </g>
          </g>
        ))}
        {[
          { x: 28, y: 34, r: -36, delay: '-1s' },
          { x: 62, y: 15, r: 26, delay: '-2.8s' },
          { x: 210, y: 31, r: 48, delay: '-4.5s' },
          { x: 238, y: 68, r: -30, delay: '-6.2s' },
        ].map((bean, index) => (
          <g key={index} transform={`translate(${bean.x} ${bean.y}) rotate(${bean.r})`}>
            <g className={`sc-flow-bean sc-flow-bean--${index % 2}`} style={{ animationDelay: bean.delay }}>
              <ellipse rx="7.5" ry="4.8" fill={`url(#${id}-bean)`} stroke="#4b230f" strokeWidth=".65" />
              <path d="M-6 1 C-2 -3 1 3 6 -1" fill="none" stroke="#321609" strokeWidth="1.15" strokeLinecap="round" />
              <path d="M-5 -2 Q-2 -4 1 -3" fill="none" stroke="#f2bd85" strokeWidth=".65" strokeLinecap="round" opacity=".8" />
            </g>
          </g>
        ))}
        {[
          [25, 123, 2.5, '-.4s'], [38, 143, 1.7, '-1.3s'],
          [49, 157, 2.1, '-2.2s'], [63, 173, 1.4, '-3.1s'],
          [208, 169, 1.8, '-1.8s'], [221, 155, 1.5, '-2.7s'],
        ].map(([x, y, radius, delay], index) => (
          <g key={index} transform={`translate(${x} ${y})`}>
            <ellipse className={`sc-flow-drop ${index > 3 ? 'sc-flow-drop--right' : ''}`}
              style={{ animationDelay: String(delay) }} rx={Number(radius)} ry={Number(radius) * 1.3}
              fill={`url(#${id}-drop)`} />
          </g>
        ))}
      </g>
      <g fill="none" stroke={`url(#${id}-shine)`} strokeLinecap="round">
        <path className="sc-flow-ribbon" d="M20 124 Q32 164 72 186 Q89 197 104 197" />
        <path className="sc-flow-ribbon sc-flow-ribbon--two" d="M68 200 Q113 219 161 204 Q194 197 213 181" />
      </g>
      <g fill={`url(#${id}-vapor)`}>
        <path className="sc-vapor sc-vapor--one" d="M118 104 C94 84 131 72 113 53 C97 34 113 21 124 8 C109 31 110 38 124 53 C142 75 106 87 121 104Z" />
        <path className="sc-vapor sc-vapor--two" d="M125 103 C151 81 114 68 136 45 C151 30 140 20 138 4 C154 24 154 33 141 49 C123 72 153 84 128 103Z" />
        <path className="sc-vapor sc-vapor--three" d="M131 102 C118 86 155 72 151 54 C148 41 158 29 169 20 C155 41 164 50 157 62 C149 79 129 89 134 102Z" />
      </g>
      <g fill="none" stroke={`url(#${id}-shine)`} strokeWidth="1.7" strokeLinecap="round">
        <path className="sc-coffee-glint" d="M69 192 Q38 175 19 124 Q30 171 83 195" />
        <path className="sc-coffee-glint sc-coffee-glint--two" d="M160 199 Q194 200 216 181" />
        <path className="sc-coffee-glint sc-coffee-glint--three" d="M96 106 Q122 113 150 103" />
      </g>
    </svg>
  );
}
