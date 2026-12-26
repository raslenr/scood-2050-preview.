import { useEffect, useRef } from 'react';
import { Check, Circle, Coffee, PackageCheck, ReceiptText } from 'lucide-react';
import type { LanguageCode } from '../types';
import { isClosed, ORDER_STAGES, stageIndex, type TrackedOrder } from '../order-tracking';
import './order-tracker.css';

const text = {
  en: { title: 'Order tracking', empty: 'Your orders will appear here after checkout.', live: 'Updates connected',
    offline: 'Updates unavailable. Showing the last known status.', order: 'Order', cancelled: 'Cancelled',
    stages: ['Received', 'Accepted', 'Preparing', 'Ready', 'Completed'],
    hints: ['SCOOD has received your order.', 'The café has accepted your order.', 'Your order is being prepared.',
      'Your order is ready. Please check with the team.', 'The team marked your order completed. Confirm payment with the café.'] },
  fr: { title: 'Suivi de commande', empty: 'Vos commandes apparaîtront ici après validation.', live: 'Suivi connecté',
    offline: 'Suivi indisponible. Dernier état connu affiché.', order: 'Commande', cancelled: 'Annulée',
    stages: ['Reçue', 'Acceptée', 'En préparation', 'Prête', 'Terminée'],
    hints: ['SCOOD a reçu votre commande.', 'Le café a accepté votre commande.', 'Votre commande est en préparation.',
      'Votre commande est prête. Voyez avec le personnel.', 'Votre commande est terminée. Vérifiez le paiement auprès du café.'] },
  ar: { title: 'متابعة الطلب', empty: 'طلباتك تظهر هنا بعد التأكيد.', live: 'المتابعة متصلة',
    offline: 'التحديث موش متوفر توّة. هذا آخر وضع معروف.', order: 'طلب', cancelled: 'ملغى',
    stages: ['وصل', 'تقبل', 'يتحضّر', 'حاضر', 'كمل'],
    hints: ['طلبك وصل لـ SCOOD.', 'الفريق قبل طلبك.', 'طلبك قاعد يتحضّر.',
      'طلبك حاضر. اسأل الفريق على الاستلام.', 'الفريق كمّل الطلب. تأكد من الخلاص مع الفريق.'] },
};
const icons = [ReceiptText, Check, Coffee, PackageCheck, Check];
export function OrderTracker({ orders, connected, language }: {
  orders: TrackedOrder[]; connected: Record<string, boolean>; language: LanguageCode;
}) {
  const t = text[language];
  return <section className="sc-tracking" dir={language === 'ar' ? 'rtl' : 'ltr'} aria-label={t.title}>
    <h2>{t.title}</h2>
    {orders.length === 0 && <p>{t.empty}</p>}
    {orders.map(order => {
      const index = stageIndex(order.status);
      const cancelled = index < 0 && isClosed(order.status);
      return <article className="sc-tracking__card" key={order.id}>
        <div className="sc-tracking__head"><strong>{t.order} #{order.number}</strong>
          <span className="sc-tracking__status" data-live={!!connected[order.id]}>
            <i aria-hidden="true"/>{connected[order.id] ? t.live : t.offline}
          </span></div>
        {cancelled ? <p role="status">{t.cancelled}</p> : <>
          <ol className="sc-tracking__steps">
            {ORDER_STAGES.map((stage, i) => {
              const Icon = icons[i] || Circle;
              return <li key={stage} data-reached={i <= index} aria-current={i === index ? 'step' : undefined}>
                <span><Icon size={17}/></span><small>{t.stages[i]}</small>
              </li>;
            })}
          </ol>
          <p role="status">{t.hints[index] || order.status}</p>
        </>}
      </article>;
    })}
  </section>;
}

export function OrderTrackingDialog({ orders, connected, language, onClose }: {
  orders: TrackedOrder[]; connected: Record<string, boolean>; language: LanguageCode; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} className="sc-tracking-dialog" onCancel={onClose}
    aria-label={text[language].title}>
    <OrderTracker orders={orders.slice(0, 1)} connected={connected} language={language}/>
    <button type="button" className="sc-tracking-overlay__close" onClick={onClose}>
      {language === 'ar' ? 'سكّر' : language === 'fr' ? 'Fermer' : 'Close'}
    </button>
  </dialog>;
}
