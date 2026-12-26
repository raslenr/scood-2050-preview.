import { useEffect, useRef, useState, type ReactNode } from "react";

export function RevealProduct({ children, index }: { children: ReactNode; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.08 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <article ref={ref} className={`product motion-product ${visible ? 'is-visible' : 'awaiting-reveal'}`} style={{ transitionDelay: `${(index % 3) * 65}ms` }}>{children}</article>;
}

export function MotionValue({ value }: { value: string | number }) {
  return <span className="motion-value" key={value}>{value}</span>;
}

export function MotionTotal({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = value;
      setDisplay(value);
      return;
    }
    const from = current.current;
    if (from === value) return;
    let frame = 0;
    let start: number | undefined;
    const tick = (time: number) => {
      start ??= time;
      const progress = Math.min(1, (time - start) / 260);
      const next = from + (value - from) * (1 - Math.pow(1 - progress, 3));
      current.current = next;
      setDisplay(next);
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [value]);
  return <span className="motion-total" aria-label={`${value.toFixed(3)} DT`}>{display.toFixed(3)} DT</span>;
}

export function CustomerIcon({ name, filled = false }: { name: 'heart' | 'cart' | 'home' | 'check'; filled?: boolean }) {
  return <svg className="customer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'heart' && <path d="M20.8 8.6c0 4.5-8.8 10-8.8 10s-8.8-5.5-8.8-10a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z" fill={filled ? 'currentColor' : 'none'}/>}
    {name === 'cart' && <><path d="M2 3h3l2.4 12h12l2-9H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></>}
    {name === 'home' && <><path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/></>}
    {name === 'check' && <path d="m5 12 5 5L19 7"/>}
  </svg>;
}
