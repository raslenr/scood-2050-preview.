import { useMemo, useState } from 'react';
import {
  BellRing,
  Bell,
  Clock,
  Heart,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  UserRound,
} from 'lucide-react';
import type { Category, CategoryId, LanguageCode, NavTab, NotificationItem, Product, Strings } from '../types';
import { LANGUAGES } from '../data';
import { ProductGrid } from './ProductSections';

interface GridProps {
  products: Product[];
  language: LanguageCode;
  strings: Strings;
  favorites: string[];
  cart: Record<string, number>;
  onOpen: (product: Product) => void;
  onToggleFavorite: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function DiscoverPanel({
  products,
  categories,
  language,
  strings,
  favorites,
  cart,
  onOpen,
  onToggleFavorite,
  onAddToCart,
  onSelectCategory,
}: GridProps & {
  categories: Category[];
  onSelectCategory: (id: CategoryId) => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CategoryId | 'all'>('all');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesFilter = filter === 'all' || product.categoryId === filter;
      const matchesQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        product.nameAr.includes(needle) ||
        product.description.toLowerCase().includes(needle);
      return matchesFilter && matchesQuery;
    });
  }, [products, filter, query]);

  return (
    <div className="sc-panel">
      <h2 className="sc-panel__title">{strings.nav.discover}</h2>
      <p className="sc-panel__sub">{strings.pricesInDt}</p>

      <label className="sc-search">
        <Search size={17} strokeWidth={2.2} color="#8a6a44" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={strings.searchPlaceholder}
          aria-label={strings.searchPlaceholder}
        />
      </label>

      <div style={{ display: 'flex', gap: 7, overflowX: 'auto', paddingBottom: 12, marginBottom: 4 }}>
        <button
          type="button"
          className="sc-chip"
          data-active={filter === 'all'}
          style={{ flex: '0 0 auto', height: 34, padding: '0 14px' }}
          onClick={() => setFilter('all')}
        >
          {strings.menuTitle}
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className="sc-chip"
            data-active={filter === category.id}
            style={{ flex: '0 0 auto', height: 34, padding: '0 14px' }}
            onClick={() => {
              setFilter(category.id);
              onSelectCategory(category.id);
            }}
          >
            {category.label[language]}
          </button>
        ))}
      </div>

      <ProductGrid
        products={visible}
        language={language}
        strings={strings}
        favorites={favorites}
        cart={cart}
        onOpen={onOpen}
        onToggleFavorite={onToggleFavorite}
        onAddToCart={onAddToCart}
      />
    </div>
  );
}

export function FavoritesPanel({
  products,
  language,
  strings,
  favorites,
  cart,
  onOpen,
  onToggleFavorite,
  onAddToCart,
  onDiscover,
}: GridProps & { onDiscover: () => void }) {
  const visible = products.filter((product) => favorites.includes(product.id));

  return (
    <div className="sc-panel">
      <h2 className="sc-panel__title">{strings.favoritesTitle}</h2>
      <p className="sc-panel__sub">
        {visible.length} {strings.itemsCount}
      </p>
      {visible.length === 0 ? (
        <div className="sc-empty">
          <span className="sc-empty__icon">
            <Heart size={24} strokeWidth={2} />
          </span>
          <span className="sc-empty__title">{strings.favoritesEmpty}</span>
          <span className="sc-empty__hint">{strings.favoritesEmptyHint}</span>
          <button type="button" className="sc-cta" onClick={onDiscover}>
            {strings.seeMenu}
          </button>
        </div>
      ) : (
        <ProductGrid
          products={visible}
          language={language}
          strings={strings}
          favorites={favorites}
          cart={cart}
          onOpen={onOpen}
          onToggleFavorite={onToggleFavorite}
          onAddToCart={onAddToCart}
        />
      )}
    </div>
  );
}

export function NotificationsPanel({
  notifications,
  language,
  strings,
  onOpenBasket,
}: {
  notifications: NotificationItem[];
  language: LanguageCode;
  strings: Strings;
  onOpenBasket: () => void;
}) {
  return (
    <div className="sc-panel">
      <h2 className="sc-panel__title">{strings.notificationsTitle}</h2>
      <p className="sc-panel__sub">{strings.pricesInDt}</p>
      {notifications.length === 0 ? (
        <div className="sc-empty">
          <span className="sc-empty__icon">
            <Bell size={24} strokeWidth={2} />
          </span>
          <span className="sc-empty__title">{strings.notificationsEmpty}</span>
        </div>
      ) : (
        notifications.map((item) => (
          <div className="sc-notif" key={item.id} data-unread={item.unread}>
            <span className="sc-notif__dot">
              <BellRing size={15} strokeWidth={2.2} />
            </span>
            <div>
              <div className="sc-notif__title">{item.title[language]}</div>
              <div className="sc-notif__body">{item.body[language]}</div>
              <div className="sc-notif__time">{item.time[language]}</div>
            </div>
          </div>
        ))
      )}
      <button type="button" className="sc-cta" onClick={onOpenBasket} style={{ marginTop: 6, animation: 'none' }}>
        <ShoppingBag size={16} strokeWidth={2.4} />
        <span>
          {strings.openBasket} ({strings.itemsCount})
        </span>
      </button>
    </div>
  );
}

export function ProfilePanel({
  language,
  strings,
  favoriteCount,
  cartCount,
  onChangeLanguage,
  onNavigate,
}: {
  language: LanguageCode;
  strings: Strings;
  favoriteCount: number;
  cartCount: number;
  onChangeLanguage: (language: LanguageCode) => void;
  onNavigate: (tab: NavTab) => void;
}) {
  return (
    <div className="sc-panel sc-profile">
      <div className="sc-profile__hero">
        <span className="sc-profile__avatar">
          <UserRound size={26} strokeWidth={2} />
        </span>
        <div>
          <div className="sc-profile__name">{strings.profileGuest}</div>
          <div className="sc-profile__hint">{strings.profileGuestHint}</div>
        </div>
      </div>

      <div className="sc-profile__stats">
        <button type="button" className="sc-stat" onClick={() => onNavigate('favorites')}>
          <div className="sc-stat__num">{favoriteCount}</div>
          <div className="sc-stat__label">{strings.profileFavorites}</div>
        </button>
        <button type="button" className="sc-stat" onClick={() => onNavigate('home')}>
          <div className="sc-stat__num">{cartCount}</div>
          <div className="sc-stat__label">{strings.profileItems}</div>
        </button>
      </div>

      <div className="sc-profile__card">
        <div className="sc-profile__label">{strings.profileLanguage}</div>
        <div className="sc-profile__langs">
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              className="sc-chip"
              data-active={language === item.code}
              onClick={() => onChangeLanguage(item.code)}
            >
              {item.short}
            </button>
          ))}
        </div>
      </div>

      <div className="sc-profile__card">
        <div className="sc-profile__about">
          <Sparkles size={14} strokeWidth={2.2} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
          {strings.profileAboutTitle}
        </div>
        <div className="sc-profile__body">{strings.profileAboutBody}</div>
        <div className="sc-profile__row">
          <Clock size={15} strokeWidth={2.1} />
          <span>{strings.profileHours}</span>
        </div>
        <div className="sc-profile__row">
          <MapPin size={15} strokeWidth={2.1} />
          <span>{strings.profileAddress}</span>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontFamily: "'Cairo', sans-serif", fontSize: 10.5, fontWeight: 600, color: '#94795c' }}>
        {strings.profileVersion}
      </div>
    </div>
  );
}
