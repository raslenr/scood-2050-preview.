import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BadgeCheck, Check, X } from 'lucide-react';
import type { LanguageCode, Strings } from '../types';
import { formatPrice } from '../data';
import type { CartLine } from './CartSheet';

type OrderType = 'dine-in' | 'takeaway';
type PaymentType = 'cash' | 'card';

interface CheckoutSheetProps {
  lines: CartLine[];
  total: number;
  count: number;
  language: LanguageCode;
  strings: Strings;
  onClose: () => void;
  onConfirm: (orderNumber: string) => void;
  onDone: () => void;
}

export function CheckoutSheet({
  lines,
  total,
  count,
  language,
  strings,
  onClose,
  onConfirm,
  onDone,
}: CheckoutSheetProps) {
  const [orderType, setOrderType] = useState<OrderType>('dine-in');
  const [payment, setPayment] = useState<PaymentType>('cash');
  const [name, setName] = useState('');
  const [table, setTable] = useState('');
  const [notes, setNotes] = useState('');
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const noted = useRef(false);

  useEffect(() => {
    if (orderNumber && !noted.current) {
      noted.current = true;
      onConfirm(orderNumber);
    }
  }, [orderNumber, onConfirm]);

  const orderNumberPlaceholder = useMemo(() => `SC-${2050 + Math.floor(Math.random() * 900)}`, []);

  const handleConfirm = () => {
    setOrderNumber(`SC-${2050 + (parseInt(orderNumberPlaceholder.slice(3), 10) % 900)}`);
  };

  return (
    <>
      <div className="sc-scrim" onClick={onClose} aria-hidden="true" />
      <div className="sc-modal" role="dialog" aria-modal="true" aria-label={strings.orderTitle} style={{ maxHeight: '90%' }}>
        <div className="sc-modal__handle" aria-hidden="true" />
        <div className="sc-modal__body">
          {orderNumber ? (
            <div className="sc-success">
              <span className="sc-success__badge">
                <BadgeCheck size={32} strokeWidth={2.2} />
              </span>
              <div className="sc-success__title">{strings.orderSuccessTitle}</div>
              <p className="sc-success__body">{strings.orderSuccessBody}</p>
              <div className="sc-success__no">
                {strings.orderSuccessOrderNo} · {orderNumber}
              </div>
              <button type="button" className="sc-checkout-btn" onClick={onDone}>
                <span>{strings.orderBackHome}</span>
                <ArrowRight size={18} strokeWidth={2.4} />
              </button>
            </div>
          ) : (
            <>
              <div className="sc-modal__top">
                <span className="sc-modal__title">{strings.orderTitle}</span>
                <button type="button" className="sc-modal__close" aria-label={strings.close} onClick={onClose}>
                  <X size={18} strokeWidth={2.4} />
                </button>
              </div>

              <div className="sc-segment" role="group" aria-label={strings.orderTitle}>
                <button
                  type="button"
                  data-active={orderType === 'dine-in'}
                  aria-pressed={orderType === 'dine-in'}
                  onClick={() => setOrderType('dine-in')}
                >
                  {strings.orderTypeDineIn}
                </button>
                <button
                  type="button"
                  data-active={orderType === 'takeaway'}
                  aria-pressed={orderType === 'takeaway'}
                  onClick={() => setOrderType('takeaway')}
                >
                  {strings.orderTypeTakeaway}
                </button>
              </div>

              <div className="sc-field">
                <label htmlFor="sc-order-name">{strings.orderName}</label>
                <input
                  id="sc-order-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={strings.orderNamePlaceholder}
                  autoComplete="given-name"
                />
              </div>

              {orderType === 'dine-in' && (
                <div className="sc-field">
                  <label htmlFor="sc-order-table">{strings.orderTable}</label>
                  <input
                    id="sc-order-table"
                    value={table}
                    onChange={(event) => setTable(event.target.value)}
                    placeholder={strings.orderTablePlaceholder}
                    inputMode="numeric"
                  />
                </div>
              )}

              <div className="sc-field">
                <label htmlFor="sc-order-notes">{strings.orderNotes}</label>
                <textarea
                  id="sc-order-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder={strings.orderNotesPlaceholder}
                />
              </div>

              <div className="sc-field">
                <label>{strings.orderPayment}</label>
                <div className="sc-segment" role="group" aria-label={strings.orderPayment} style={{ marginBottom: 0 }}>
                  <button
                    type="button"
                    data-active={payment === 'cash'}
                    aria-pressed={payment === 'cash'}
                    onClick={() => setPayment('cash')}
                  >
                    {strings.orderPaymentCash}
                  </button>
                  <button
                    type="button"
                    data-active={payment === 'card'}
                    aria-pressed={payment === 'card'}
                    onClick={() => setPayment('card')}
                  >
                    {strings.orderPaymentCard}
                  </button>
                </div>
              </div>

              <div className="sc-order-summary">
                {lines.map(({ product, quantity }) => (
                  <div className="sc-order-summary__row" key={product.id}>
                    <span>
                      {language === 'ar' ? product.nameAr : product.name} × {quantity}
                    </span>
                    <span>{formatPrice(product.price * quantity)}</span>
                  </div>
                ))}
                <div className="sc-order-summary__row" data-total="true">
                  <span>
                    {strings.total} ({count})
                  </span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <button type="button" className="sc-checkout-btn" onClick={handleConfirm}>
                <Check size={19} strokeWidth={2.6} />
                <span>{strings.orderConfirm}</span>
                <ArrowRight size={18} strokeWidth={2.4} />
              </button>
              <div className="sc-order-note">{strings.orderPreviewNote}</div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
