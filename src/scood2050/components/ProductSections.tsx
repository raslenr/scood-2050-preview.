import { ArrowRight, Heart, ShoppingCart, X } from 'lucide-react';
import type { LanguageCode, Product, Strings } from '../types';
import { formatPrice } from '../data';
import { ProductCard } from './ProductCard';
import { ProductImage } from './ProductImage';
import { useState } from 'react';
import { PREPARATIONS, type Preparation } from '../preparation';

interface ProductGridProps {
  products: Product[];
  language: LanguageCode;
  strings: Strings;
  favorites: string[];
  cart: Record<string, number>;
  onOpen: (product: Product) => void;
  onToggleFavorite: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductGrid({ products, language, strings, favorites, cart, onOpen, onToggleFavorite, onAddToCart }: ProductGridProps) {
  return (
    <section className="sc-menu" aria-label={strings.menuTitle}>
      <div className="sc-menu__head">
        <h2 className="sc-menu__title">{strings.menuTitle}</h2>
        <span className="sc-menu__hint">{strings.pricesInDt}</span>
      </div>
      {products.length === 0 ? (
        <div className="sc-empty">
          <span className="sc-empty__icon"><ShoppingCart size={22} strokeWidth={2} /></span>
          <span className="sc-empty__title">{strings.searchNoResults}</span>
        </div>
      ) : (
        <div className="sc-grid">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} language={language} index={index}
              favorite={favorites.includes(product.id)} inCart={cart[product.id] ?? 0}
              onOpen={onOpen} onToggleFavorite={onToggleFavorite} onAddToCart={onAddToCart} />
          ))}
        </div>
      )}
      <div style={{ height: 8 }} />
    </section>
  );
}

interface ProductDetailProps {
  product: Product | null;
  language: LanguageCode;
  strings: Strings;
  favorite: boolean;
  onClose: () => void;
  onToggleFavorite: (product: Product) => void;
  onAddToCart: (product: Product, preparation?: Preparation) => void;
}

export function ProductDetail({ product, language, strings, favorite, onClose, onToggleFavorite, onAddToCart }: ProductDetailProps) {
  const [preparation, setPreparation] = useState<Preparation | null>(null);
  if (!product) return null;
  const title = language === 'ar' ? product.nameAr : product.name;
  return (
    <>
      <div className="sc-scrim" onClick={onClose} aria-hidden="true" />
      <div className="sc-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sc-modal__handle" aria-hidden="true" />
        <div className="sc-modal__body">
          <div className="sc-modal__top">
            <span className="sc-modal__title">{strings.viewItem}</span>
            <button type="button" className="sc-modal__close" aria-label={strings.close} onClick={onClose}><X size={18} strokeWidth={2.4} /></button>
          </div>
          <ProductImage className="sc-detail__photo" src={product.image} alt={title} draggable={false} />
          <div className="sc-detail__head">
            <div>
              <div className="sc-detail__name">{title}</div>
              {language !== 'ar' && <div className="sc-detail__ar">{product.nameAr}</div>}
            </div>
            <div className="sc-detail__price">{formatPrice(product.price)}</div>
          </div>
          <p className="sc-detail__desc">{product.description}</p>
          {product.requiresPreparation && <fieldset className="sc-preparation">
            <legend>{language === 'ar' ? 'اختار النوع' : language === 'fr' ? 'Choisissez la préparation' : 'Choose preparation'}</legend>
            <div>{PREPARATIONS.map(option => <button type="button" key={option} aria-pressed={preparation === option}
              onClick={() => setPreparation(option)}>{option}</button>)}</div>
          </fieldset>}
          <div className="sc-detail__actions">
            <button type="button" className="sc-checkout-btn" disabled={product.requiresPreparation && !preparation}
              onClick={() => { onAddToCart(product, preparation || undefined); onClose(); }}>
              <span>{strings.addToBasket}</span><ArrowRight size={18} strokeWidth={2.4} />
            </button>
            <button type="button" className="sc-detail__fav" data-active={favorite} aria-pressed={favorite}
              aria-label={favorite ? strings.removedFromFavorites : strings.addedToFavorites} onClick={() => onToggleFavorite(product)}>
              <Heart size={20} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
