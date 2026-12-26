import { useEffect, useRef, useState } from 'react';
import { Check, Heart, Plus } from 'lucide-react';
import type { LanguageCode, Product } from '../types';
import { formatPrice } from '../data';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  language: LanguageCode;
  index: number;
  favorite: boolean;
  inCart: number;
  onOpen: (product: Product) => void;
  onToggleFavorite: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, language, index, favorite, inCart, onOpen, onToggleFavorite, onAddToCart }: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);
  const handleAdd = () => {
    if (product.requiresPreparation) { onOpen(product); return; }
    onAddToCart(product);
    setJustAdded(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJustAdded(false), 900);
  };
  const title = language === 'ar' ? product.nameAr : product.name;
  const tag = product.tag?.[language];
  return (
    <article className="sc-card" style={{ animationDelay: `${Math.min(index, 7) * 55}ms` }}>
      <ProductImage className="sc-card__photo" src={product.image} alt={product.name} loading="lazy" draggable={false} />
      <div className="sc-card__shade" aria-hidden="true" />
      <button type="button" className="sc-card__open" aria-label={title} onClick={() => onOpen(product)} />
      {tag && <span className="sc-card__tag">{tag}</span>}
      <button type="button" className="sc-card__fav" data-active={favorite} aria-pressed={favorite}
        aria-label={favorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
        onClick={() => onToggleFavorite(product)}>
        <Heart size={16} strokeWidth={2.3} />
      </button>
      <div className="sc-card__meta">
        <div className="sc-card__name">{title}</div>
        <div className="sc-card__price">{formatPrice(product.price)}</div>
      </div>
      <button type="button" className="sc-card__add" data-state={justAdded ? 'added' : 'idle'}
        data-in-cart={inCart > 0} aria-label={product.requiresPreparation ? product.name : `Add ${product.name} to basket`} onClick={handleAdd}>
        {justAdded ? <Check size={17} strokeWidth={2.8} /> : <Plus size={18} strokeWidth={2.6} />}
      </button>
    </article>
  );
}
