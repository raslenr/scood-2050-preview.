import { useEffect, useRef } from 'react';
import { ChevronUp, Minus, Plus, ShoppingBag, ShoppingCart, Trash2 } from 'lucide-react';
import type { LanguageCode, Product, Strings } from '../types';
import { formatPrice } from '../data';
import { ProductImage } from './ProductImage';

export interface CartLine {
  product: Product;
  quantity: number;
}

interface CartSheetProps {
  lines: CartLine[];
  count: number;
  total: number;
  language: LanguageCode;
  strings: Strings;
  expanded: boolean;
  showCheckout: boolean;
  onToggle: () => void;
  onOpenCheckout: () => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
  onDiscover: () => void;
}

export function CartSheet({
  lines,
  count,
  total,
  language,
  strings,
  expanded,
  showCheckout,
  onToggle,
  onOpenCheckout,
  onIncrement,
  onDecrement,
  onRemove,
  onDiscover,
}: CartSheetProps) {
  const prevTotal = useRef(total);
  const totalRef = useRef<HTMLSpanElement | null>(null);
  const prevQty = useRef<Record<string, number>>({});

  useEffect(() => {
    if (prevTotal.current !== total && totalRef.current) {
      totalRef.current.removeAttribute('data-bump');
      // restart the bump animation on the next frame
      void totalRef.current.offsetWidth;
      totalRef.current.setAttribute('data-bump', 'true');
    }
    prevTotal.current = total;
  }, [total]);

  if (!expanded) {
    return (
      <div className="sc-basket-dock">
        <button type="button" className="sc-basket-pill" onClick={onToggle} aria-expanded={false}>
          <span className="sc-basket-pill__icon">
            <ShoppingBag size={17} strokeWidth={2.3} />
          </span>
          <span className="sc-basket-pill__title">
            {strings.basketTitle} ({count})
          </span>
          <span className="sc-basket-pill__total">{formatPrice(total)}</span>
          <ChevronUp size={18} strokeWidth={2.4} />
        </button>
      </div>
    );
  }

  return (
    <section className="sc-basket" aria-label={strings.basketTitle}>
      <div className="sc-basket__handle" aria-hidden="true" />
      <button type="button" className="sc-basket__head" onClick={onToggle} aria-expanded>
        <ShoppingCart size={18} strokeWidth={2.3} />
        <span className="sc-basket__head-title">
          {strings.basketTitle} ({count})
        </span>
        <span className="sc-basket__head-total">{formatPrice(total)}</span>
        <ChevronUp size={18} strokeWidth={2.4} style={{ transform: 'rotate(180deg)' }} />
      </button>

      {lines.length === 0 ? (
        <div className="sc-basket__empty">
          <div className="sc-basket__empty-title">{strings.basketEmpty}</div>
          <div className="sc-basket__empty-hint">{strings.pricesInDt}</div>
          <button type="button" className="sc-cta" onClick={onDiscover}>
            {strings.basketEmptyCta}
          </button>
        </div>
      ) : (
        <>
          <div className="sc-items">
            {lines.map(({ product, quantity }) => {
              const bumped = prevQty.current[product.id] !== undefined && prevQty.current[product.id] !== quantity;
              prevQty.current[product.id] = quantity;
              const name = language === 'ar' ? product.nameAr : product.name;
              return (
                <div className="sc-item" key={product.id}>
                  <ProductImage className="sc-item__thumb" src={product.image} alt={name} loading="lazy" draggable={false} />
                  <div>
                    <div className="sc-item__name">{name}</div>
                    <div className="sc-item__price">{formatPrice(product.price)}</div>
                  </div>
                  <div className="sc-stepper">
                    <button
                      type="button"
                      aria-label={`${strings.close} - ${name}`}
                      onClick={() => onDecrement(product.id)}
                    >
                      <Minus size={14} strokeWidth={2.6} />
                    </button>
                    <span className="sc-stepper__qty" data-bump={bumped}>
                      {quantity}
                    </span>
                    <button type="button" aria-label={`+ ${name}`} onClick={() => onIncrement(product.id)}>
                      <Plus size={14} strokeWidth={2.6} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="sc-item__remove"
                    aria-label={`Remove ${name}`}
                    onClick={() => onRemove(product.id)}
                  >
                    <Trash2 size={16} strokeWidth={2} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="sc-basket__total">
            <span className="sc-basket__total-label">{strings.total}</span>
            <span className="sc-basket__total-value" ref={totalRef} data-bump="false">
              {formatPrice(total)}
            </span>
          </div>

          {showCheckout && (
            <button type="button" className="sc-checkout-btn" onClick={onOpenCheckout}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="2.5" y="5" width="19" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
                <path d="M2.5 10h19" stroke="currentColor" strokeWidth="2" />
              </svg>
              <span>{strings.checkout}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m0 0-5.5-5.5M19 12l-5.5 5.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </>
      )}
    </section>
  );
}
