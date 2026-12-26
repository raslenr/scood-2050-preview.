import type { CSSProperties } from 'react';

interface Bean {
  left: string; top: string; r: number; dx: number; dy: number;
  delay: number; duration: number; scale: number; rotate?: boolean;
}

const BEANS: Bean[] = [
  { left: '4%', top: '8%', r: -24, dx: 8, dy: -12, delay: 0, duration: 6.4, scale: 1 },
  { left: '38%', top: '2%', r: 32, dx: -6, dy: -16, delay: 0.8, duration: 7.2, scale: 0.82 },
  { left: '62%', top: '30%', r: 12, dx: 10, dy: -10, delay: 1.6, duration: 6.8, scale: 0.9 },
  { left: '92%', top: '54%', r: -40, dx: -8, dy: -14, delay: 0.4, duration: 7.6, scale: 0.86 },
  { left: '8%', top: '62%', r: 55, dx: 10, dy: -12, delay: 2.1, duration: 6.2, scale: 0.74 },
  { left: '50%', top: '72%', r: -12, dx: 6, dy: -18, delay: 1.2, duration: 8.2, scale: 0.7 },
];

const LEAVES = [
  { left: '86%', top: '24%', r: -28, dx: -8, dy: -10, delay: 0.2, duration: 7.4, scale: 1.15 },
  { left: '2%', top: '42%', r: 12, dx: 8, dy: -12, delay: 1.4, duration: 8.4, scale: 0.95 },
  { left: '48%', top: '56%', r: -6, dx: -6, dy: -8, delay: 2.4, duration: 9, scale: 0.8 },
  { left: '90%', top: '70%', r: 30, dx: 2, dy: -10, delay: 0.9, duration: 7.8, scale: 0.72 },
];

const DROPS = [
  { left: '66%', top: '22%', dx: 4, dy: -16, delay: 0.1, duration: 5.4, scale: 1 },
  { left: '78%', top: '40%', dx: -5, dy: -20, delay: 1.1, duration: 6.1, scale: 0.8 },
  { left: '88%', top: '34%', dx: 4, dy: -14, delay: 2, duration: 5.8, scale: 0.7 },
  { left: '58%', top: '48%', dx: 6, dy: -18, delay: 0.6, duration: 6.4, scale: 0.9 },
  { left: '94%', top: '46%', dx: -3, dy: -12, delay: 1.6, duration: 5.2, scale: 0.66 },
  { left: '72%', top: '58%', dx: 3, dy: -16, delay: 2.6, duration: 6.8, scale: 0.75 },
  { left: '40%', top: '16%', dx: 5, dy: -12, delay: 3.2, duration: 7.1, scale: 0.62 },
  { left: '54%', top: '6%', dx: -4, dy: -14, delay: 0.9, duration: 5.9, scale: 0.58 },
  { left: '82%', top: '82%', dx: 4, dy: -12, delay: 2.2, duration: 6.6, scale: 0.72 },
];

const styleOf = (a: {
  left: string; top: string; r?: number; dx: number; dy: number;
  delay: number; duration: number; scale: number; rotate?: boolean;
}): CSSProperties => ({
  left: a.left, top: a.top,
  '--r': `${a.r ?? 0}deg`,
  '--dx': `${a.dx}px`,
  '--dy': `${a.dy}px`,
  animationDelay: `${a.delay}s`,
  animationDuration: `${a.duration}s`,
  transform: `scale(${a.scale}) rotate(${a.r ?? 0}deg)`,
}) as CSSProperties;

export function AnimatedDecorations() {
  return (
    <div className="sc-deco" aria-hidden="true">
      {LEAVES.map((leaf, i) => <span key={`leaf-${i}`} className="sc-leaf" style={styleOf(leaf)} />)}
      {BEANS.map((bean, i) => <span key={`bean-${i}`} className="sc-bean" style={styleOf(bean)} />)}
      {DROPS.map((drop, i) => <span key={`drop-${i}`} className="sc-drop" style={styleOf(drop)} />)}
    </div>
  );
}
