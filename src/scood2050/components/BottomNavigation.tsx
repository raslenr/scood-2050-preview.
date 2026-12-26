import { Bell, Compass, Heart, House, UserRound } from 'lucide-react';
import type { LanguageCode, NavTab, Strings } from '../types';

interface BottomNavigationProps {
  active: NavTab;
  language: LanguageCode;
  strings: Strings;
  cartCount: number;
  favoriteCount: number;
  unreadCount: number;
  onChange: (tab: NavTab) => void;
}

const TABS: { id: NavTab; icon: typeof House }[] = [
  { id: 'home', icon: House },
  { id: 'discover', icon: Compass },
  { id: 'favorites', icon: Heart },
  { id: 'notifications', icon: Bell },
  { id: 'profile', icon: UserRound },
];

export function BottomNavigation({ active, language, strings, cartCount, favoriteCount, unreadCount, onChange }: BottomNavigationProps) {
  return (
    <nav className="sc-nav" aria-label="Main" lang={language}>
      {TABS.map(({ id, icon: Icon }) => {
        const isActive = active === id;
        const badge = id === 'favorites' ? favoriteCount : id === 'notifications' ? unreadCount : id === 'discover' ? cartCount : 0;
        return (
          <button key={id} type="button" className="sc-nav__item" data-active={isActive}
            aria-current={isActive ? 'page' : undefined} onClick={() => onChange(id)}>
            <span className="sc-nav__icon" style={{ position: 'relative' }}>
              <Icon size={20} strokeWidth={isActive ? 2.4 : 2} fill="none" />
              {badge > 0 && <span aria-hidden="true" style={{
                position: 'absolute', top: -3, right: 2, minWidth: 14, height: 14,
                padding: '0 3px', borderRadius: 999, background: '#e08e2f', color: '#2b1905',
                fontFamily: "'Manrope', sans-serif", fontSize: 8.5, fontWeight: 800,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}>{badge}</span>}
            </span>
            <span className="sc-nav__label">{strings.nav[id]}</span>
          </button>
        );
      })}
    </nav>
  );
}
