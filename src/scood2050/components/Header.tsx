import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, ShoppingCart } from 'lucide-react';
import type { LanguageCode } from '../types';
import { LANGUAGES } from '../data';

interface HeaderProps {
  language: LanguageCode;
  cartCount: number;
  strings: { openMenu: string; openBasket: string; languageLabel: string };
  onOpenMenu: () => void;
  onOpenBasket: () => void;
  onChangeLanguage: (language: LanguageCode) => void;
}

function TunisiaFlag() {
  return (
    <svg className="sc-flag" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" fill="#D3212C" />
      <circle cx="12" cy="12" r="7" fill="#fff" />
      <circle cx="13.2" cy="12" r="4.6" fill="#D3212C" />
      <circle cx="14.2" cy="12" r="3.2" fill="#fff" />
      <path d="M14.6 10.2l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="#D3212C" />
    </svg>
  );
}

export function Header({ language, cartCount, strings, onOpenMenu, onOpenBasket, onChangeLanguage }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const current = LANGUAGES.find((item) => item.code === language) ?? LANGUAGES[0];
  useEffect(() => {
    if (!open) return;
    const onDocClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);
  return (
    <header className="sc-header">
      <button type="button" className="sc-header__menu" aria-label={strings.openMenu} onClick={onOpenMenu}>
        <Menu size={22} strokeWidth={2.2} />
      </button>
      <div className="sc-header__brand">
        <span className="sc-header__logo">SCOOD.</span>
        <span className="sc-header__sub">COFFEE SHOP</span>
      </div>
      <div className="sc-header__right">
        <div className="sc-lang" ref={rootRef}>
          <button type="button" className="sc-lang__pill" aria-label={strings.languageLabel} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            <TunisiaFlag /><span>{current.short}</span><ChevronDown size={12} strokeWidth={2.6} />
          </button>
          {open && (
            <div className="sc-lang__menu" role="listbox" aria-label={strings.languageLabel}>
              {LANGUAGES.map((item) => (
                <button key={item.code} type="button" role="option" aria-selected={item.code === language} data-active={item.code === language} className="sc-lang__opt" onClick={() => { onChangeLanguage(item.code); setOpen(false); }}>
                  <span>{item.label}</span><span>{item.short}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <button type="button" className="sc-header__cart" aria-label={strings.openBasket} onClick={onOpenBasket}>
          <ShoppingCart size={21} strokeWidth={2.2} />
          {cartCount > 0 && <span className="sc-cart-badge" key={cartCount}>{cartCount}</span>}
        </button>
      </div>
    </header>
  );
}
