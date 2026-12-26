import { useMemo, useRef, useState, type ReactNode } from 'react';
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fontsource/cairo/800.css';
import '@fontsource/cairo/900.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/playfair-display/800.css';
import '@fontsource/italianno/400.css';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CategoryNavigation } from './components/CategoryNavigation';
import { ProductDetail, ProductGrid } from './components/ProductSections';
import { CartSheet, type CartLine } from './components/CartSheet';
import { BottomNavigation } from './components/BottomNavigation';
import { BreakfastBuilder } from './components/BreakfastBuilder';
import type { BreakfastSelection } from './breakfast';
import type { Preparation } from './preparation';
import { SideDrawer } from './components/SideDrawer';
import { DiscoverPanel, FavoritesPanel, ProfilePanel, NotificationsPanel } from './components/TabPanels';
import { STRINGS } from './data';
import type { Category, LanguageCode, NavTab, Product } from './types';
import { ClubPanel } from '../club/ClubPanel';
import type { ClubController } from '../club/useClub';
import './styles/scood2050.css';
import './styles/integration.css';

interface Props {
  club?: ClubController;
  products: Product[];
  categories: Category[];
  lines: CartLine[];
  loading: boolean;
  error: string;
  onAdd: (id: string, preparation?: Preparation) => void;
  onAddBreakfast: (selection: BreakfastSelection) => void;
  isBreakfastOrderable: (selection: BreakfastSelection) => boolean;
  breakfastMenuPrice?: (selection: BreakfastSelection) => number | undefined;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
  onLanguage: (language: LanguageCode) => void;
  trackingPanel?: (language: LanguageCode) => ReactNode;
}

export default function SCOOD2050({ club, products, categories, lines, loading, error, onAdd, onAddBreakfast, isBreakfastOrderable, breakfastMenuPrice, onIncrement, onDecrement, onRemove, onCheckout, onLanguage, trackingPanel }: Props) {
  const [language, setLanguage] = useState<LanguageCode>('ar');
  const [tab, setTab] = useState<NavTab>('home');
  const [category, setCategory] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [clubPage, setClubPage] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const strings = STRINGS[language];
  const activeCategory = categories.some(c => c.id === category) ? category : categories[0]?.id ?? '';
  const cart = useMemo(() => Object.fromEntries(lines.map(l => [l.product.id, l.quantity])), [lines]);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + line.quantity * line.product.price, 0);
  const visible = products.filter(p => p.categoryId === activeCategory);
  const currentDetail = detail ? products.find(p => p.id === detail.id) : undefined;
  const changeLanguage = (next: LanguageCode) => { setLanguage(next); onLanguage(next); };
  const navigate = (next: NavTab) => { setTab(next); setExpanded(false); if (next !== 'profile') setClubPage(false); };
  const toggleFavorite = (p: Product) => setFavorites(old => old.includes(p.id) ? old.filter(id => id !== p.id) : [...old, p.id]);
  const grid = { language, strings, favorites, cart, onOpen: setDetail, onToggleFavorite: toggleFavorite, onAddToCart: (p: Product) => { onAdd(p.id); } };
  const goToMenu = () => {
    setTab('home');
    setExpanded(false);
    window.requestAnimationFrame(() => menuRef.current?.scrollIntoView({
      block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    }));
  };
  const discover = () => { navigate('discover'); };
  return (
    <div className="sc-stage" lang={language}>
      <div className="sc-app">
        <div className="sc-scroll" data-basket={tab === 'home' && expanded}>
          <Header language={language} cartCount={count} strings={strings} onOpenMenu={() => setDrawer(true)}
            onOpenBasket={() => { setTab('home'); setExpanded(v => !v); }} onChangeLanguage={changeLanguage} />
          {tab === 'home' && <>
            <Hero language={language} onDiscover={goToMenu} />
            <CategoryNavigation categories={categories} activeId={activeCategory} language={language}
              onSelect={id => { setCategory(id); setExpanded(false); }} />
            <div ref={menuRef}>
              {activeCategory === 'Breakfast' && <BreakfastBuilder language={language} onAdd={onAddBreakfast} isOrderable={isBreakfastOrderable} getPrice={breakfastMenuPrice} />}
              {loading ? <p role="status">Loading…</p> : error ? <p role="alert">{error}</p> :
                (activeCategory !== 'Breakfast' || visible.length > 0) && <ProductGrid {...grid} products={visible} />}
            </div>
          </>}
          {tab === 'discover' && <DiscoverPanel {...grid} products={products} categories={categories} onSelectCategory={setCategory} />}
          {tab === 'favorites' && <FavoritesPanel {...grid} products={products} onDiscover={discover} />}
          {tab === 'notifications' && (trackingPanel ? trackingPanel(language) : <NotificationsPanel language={language} strings={strings} notifications={[]} onOpenBasket={() => { setTab('home'); setExpanded(true); }} />)}
          {tab === 'profile' && <>
            {club && clubPage ? <>
              <button type="button" className="club-back" onClick={()=>setClubPage(false)}>
                {language === 'ar' ? 'رجوع لحسابي' : language === 'fr' ? 'Retour à mon compte' : 'Back to account'}
              </button>
              <ClubPanel key={club.email} club={club} language={language}/>
            </> : <>
              {club && <button type="button" className="club-entry" onClick={()=>setClubPage(true)}>
                <strong>SCOOD Club</strong>
                <span>{language === 'ar' ? 'العضوية والنقاط · مجاناً' : language === 'fr' ? 'Adhésion gratuite et points' : 'Free membership and rewards'}</span>
                <span aria-hidden="true">→</span>
              </button>}
              <ProfilePanel language={language} strings={strings} favoriteCount={favorites.length} cartCount={count} onChangeLanguage={changeLanguage} onNavigate={navigate} />
            </>}
          </>}
          {tab === 'notifications' && club?.isMember && club.dashboard?.settings.notifications && club.dashboard.member?.promotions &&
            <div className="club-panel" dir={language === 'ar' ? 'rtl' : 'ltr'}>
              <h3>{language === 'ar' ? 'عروض SCOOD' : language === 'fr' ? 'Offres SCOOD' : 'SCOOD offers'}</h3>
              {club.dashboard.offers?.map(o=><div className="club-item" key={o.id}><b>{o.title}</b>
                <small>{new Date(o.ends_at).toLocaleString(language,{timeZone:'Africa/Tunis'})}</small></div>)}
            </div>}
        </div>
        {tab === 'home' && <CartSheet lines={lines} count={count} total={total} language={language} strings={strings}
          expanded={expanded} showCheckout onToggle={() => setExpanded(v => !v)} onOpenCheckout={onCheckout}
          onIncrement={onIncrement} onDecrement={onDecrement} onRemove={onRemove} onDiscover={goToMenu} />}
        <BottomNavigation active={tab} language={language} strings={strings} cartCount={count}
          favoriteCount={favorites.length} unreadCount={club?.dashboard?.settings.notifications && club.dashboard.member?.promotions ? club.dashboard.offers?.length || 0 : 0} onChange={navigate} />
        {drawer && <SideDrawer active={tab} language={language} strings={strings} onClose={() => setDrawer(false)} onNavigate={navigate} />}
        {currentDetail && <ProductDetail key={currentDetail.id} product={currentDetail} language={language} strings={strings} favorite={favorites.includes(currentDetail.id)}
          onClose={() => setDetail(null)} onToggleFavorite={toggleFavorite} onAddToCart={(p, preparation) => onAdd(p.id, preparation)} />}
      </div>
    </div>
  );
}
