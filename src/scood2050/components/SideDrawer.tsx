import { ArrowRight, Bell, Compass, Heart, House, UserRound, X } from 'lucide-react';
import type { LanguageCode, NavTab, Strings } from '../types';

interface SideDrawerProps {
  active: NavTab;
  language: LanguageCode;
  strings: Strings;
  onClose: () => void;
  onNavigate: (tab: NavTab) => void;
}

const LINKS: { id: NavTab; icon: typeof House }[] = [
  { id: 'home', icon: House },
  { id: 'discover', icon: Compass },
  { id: 'favorites', icon: Heart },
  { id: 'notifications', icon: Bell },
  { id: 'profile', icon: UserRound },
];

export function SideDrawer({ active, language, strings, onClose, onNavigate }: SideDrawerProps) {
  return (
    <>
      <div className="sc-scrim" onClick={onClose} aria-hidden="true" />
      <aside className="sc-drawer" role="dialog" aria-modal="true" aria-label={strings.openMenu} lang={language}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div className="sc-drawer__brand">SCOOD.</div>
            <div className="sc-drawer__sub">COFFEE SHOP</div>
          </div>
          <button type="button" className="sc-modal__close" aria-label={strings.close} onClick={onClose}>
            <X size={18} strokeWidth={2.4} />
          </button>
        </div>
        {LINKS.map(({ id, icon: Icon }) => (
          <button key={id} type="button" className="sc-drawer__link" data-active={active === id}
            onClick={() => { onNavigate(id); onClose(); }}>
            <Icon size={18} strokeWidth={2.2} />
            <span>{strings.nav[id]}</span>
            {active === id && <ArrowRight size={16} strokeWidth={2.4} style={{ marginLeft: 'auto' }} />}
          </button>
        ))}
        <div className="sc-drawer__foot">
          {strings.profileAddress}<br />
          {strings.profileHours}<br />
          <span style={{ opacity: 0.75 }}>{strings.profileVersion}</span>
        </div>
      </aside>
    </>
  );
}
