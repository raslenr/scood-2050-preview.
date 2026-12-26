import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Coffee, GlassWater, Minus, Plus, Sparkles, Utensils, X } from 'lucide-react';
import type { LanguageCode } from '../types';
import { BREAKFAST_CHOICES, BREAKFAST_FORMULAS, breakfastPrice, validBreakfast,
  type BreakfastSelection, type BreakfastSize, type BreakfastTier } from '../breakfast';
import './breakfast-builder.css';

const copy = {
  fr: { title: 'Petit déj à la carte', intro: 'Composez votre petit déjeuner SCOOD', base: 'Café · Jus · Eau 0,5 L inclus',
    choose: 'Choisir', tier: 'Choisissez votre gamme', classic: 'Classique', premium: 'Premium',
    picks: 'Composez votre assiette', sweet: 'Sucré', savory: 'Salé', next: 'Voir le récapitulatif',
    review: 'Votre petit déjeuner', add: 'Ajouter au panier', back: 'Retour', close: 'Fermer',
    selected: 'sélectionnés', per: 'choix', repeat: 'Vous pouvez sélectionner plusieurs portions.',
    pending: 'Aperçu uniquement. SCOOD doit activer cette formule pour les commandes.', added: 'Ajouté au panier',
    brunchBase: '2 × café et jus · eau 1 L · 9laya', each: 'de chaque' },
  ar: { title: 'فطور على كيفك', intro: 'ركّب فطورك مع SCOOD', base: 'قهوة · عصير · ماء 0.5 ل مشمولين',
    choose: 'اختار', tier: 'اختار النوع', classic: 'كلاسيك', premium: 'بريميوم',
    picks: 'ركّب فطورك', sweet: 'حلو', savory: 'مالح', next: 'راجع الطلب',
    review: 'فطورك', add: 'زيد للسلة', back: 'ارجع', close: 'سكّر',
    selected: 'مختارين', per: 'اختيارات', repeat: 'تنجم تختار نفس الحاجة أكثر من مرة.',
    pending: 'معاينة فقط. يلزم SCOOD يفعّل الفورمول للطلبات.', added: 'تزاد للسلة',
    brunchBase: '2 × قهوة وعصير · ماء 1 ل · 9laya', each: 'من كل نوع' },
  en: { title: 'Build your breakfast', intro: 'Make your SCOOD breakfast your way', base: 'Coffee · Juice · Water 0.5 L included',
    choose: 'Choose', tier: 'Choose your range', classic: 'Classic', premium: 'Premium',
    picks: 'Build your plate', sweet: 'Sweet', savory: 'Savory', next: 'Review breakfast',
    review: 'Your breakfast', add: 'Add to basket', back: 'Back', close: 'Close',
    selected: 'selected', per: 'choices', repeat: 'You can select multiple portions of the same item.',
    pending: 'Preview only. SCOOD needs to activate this formula for ordering.', added: 'Added to basket',
    brunchBase: '2 × coffee and juice · water 1 L · 9laya', each: 'of each' },
};
const art: Record<string, string> = {
  mini: '☕', classique: '🥐', gourmand: '🍽️', brunch: '🍳',
  croissant: '🥐', cake: '🍰', muffin: '🧁', 'mini-omelette': '🍳', croque: '🥪', bruschetta: '🍞',
  'pancake-nutella': '🥞', 'pain-perdu': '🍞', 'bowl-energie': '🥣', tiramisu: '🍨',
  'crispy-potato': '🥔', 'pizza-gaufre': '🍕', 'pain-perdu-sale': '🥪', 'omelette-charcuterie': '🍳',
};
type Step = 'tier' | 'choices' | 'review';
export function BreakfastBuilder({ language, onAdd, isOrderable, getPrice }: {
  language: LanguageCode;
  onAdd: (selection: BreakfastSelection) => void;
  isOrderable: (selection: BreakfastSelection) => boolean;
  getPrice?: (selection: BreakfastSelection) => number | undefined;
}) {
  const [size, setSize] = useState<BreakfastSize>('mini');
  const [tier, setTier] = useState<BreakfastTier>('classic');
  const [choices, setChoices] = useState<string[]>([]);
  const [step, setStep] = useState<Step | null>(null);
  const [added, setAdded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const t = copy[language];
  const formula = BREAKFAST_FORMULAS[size];
  const options = BREAKFAST_CHOICES[tier];
  const selection = { size, tier, choices };
  const priceFor = (s: BreakfastSelection) => getPrice?.(s) ?? breakfastPrice(s);
  const brunch = size === 'brunch';
  const complete = validBreakfast(selection);
  useEffect(() => {
    const el = dialog.current;
    if (step && el && !el.open) el.showModal();
    if (!step && el?.open) el.close();
    if (body.current) body.current.scrollTop = 0;
  }, [step]);
  const start = (id: BreakfastSize) => {
    setSize(id); setTier(id === 'brunch' ? 'premium' : 'classic');
    setChoices([]); setAdded(false); setStep(id === 'brunch' ? 'choices' : 'tier');
  };
  const adjust = (id: string, delta: number) => {
    const option = options.find(c => c.id === id);
    if (!option) return;
    const groupCount = choices.filter(x => options.find(c => c.id === x)?.taste === option.taste).length;
    if (delta > 0 && (choices.length >= formula.count || (brunch && groupCount >= 4))) return;
    setChoices(old => {
      if (delta > 0) return [...old, id];
      const index = old.indexOf(id);
      return index < 0 ? old : old.filter((_, i) => i !== index);
    });
  };
  return <section className="sc-breakfast" dir={language === 'ar' ? 'rtl' : 'ltr'} aria-label={t.title}>
    <div className="sc-breakfast__intro">
      <span className="sc-breakfast__emblem"><Utensils size={22}/></span>
      <div><span className="sc-breakfast__eyebrow">SCOOD · BREAKFAST</span><h2>{t.title}</h2><p>{t.intro}</p></div>
    </div>
    <div className="sc-breakfast__base"><Coffee size={17}/><span>{t.base}</span></div>
    <div className="sc-breakfast__formula-grid">
      {(Object.keys(BREAKFAST_FORMULAS) as BreakfastSize[]).map(id => {
        const f = BREAKFAST_FORMULAS[id];
        return <button type="button" key={id} className="sc-breakfast__formula" onClick={() => start(id)}>
          <span className="sc-breakfast__art" aria-hidden="true">{art[id]}</span>
          <strong>{f.name[language]}</strong>
          <small>{id === 'brunch' ? `8 ${t.per}` : `${f.count} ${t.per}`}</small>
          <span className="sc-breakfast__formula-action">{t.choose} <ArrowRight size={15}/></span>
        </button>;
      })}
    </div>
    {added && <p className="sc-breakfast__success" role="status"><Check size={16}/> {t.added}</p>}
    <dialog ref={dialog} className="sc-breakfast-dialog" dir={language === 'ar' ? 'rtl' : 'ltr'}
      aria-label={t.title} onCancel={() => setStep(null)} onClick={e => { if (e.target === e.currentTarget) setStep(null); }}>
      {step && <div className="sc-breakfast-dialog__inner">
        <header className="sc-breakfast-dialog__header">
          <div><span className="sc-breakfast__eyebrow">SCOOD · {formula.name[language]}</span>
            <h2>{step === 'tier' ? t.tier : step === 'choices' ? t.picks : t.review}</h2></div>
          <button type="button" className="sc-breakfast__round" aria-label={t.close} onClick={() => setStep(null)}><X size={20}/></button>
        </header>
        <div className="sc-breakfast__steps" aria-hidden="true">
          {(brunch ? ['choices', 'review'] : ['tier', 'choices', 'review']).map(s =>
            <span key={s} data-current={s === step} data-done={s === 'tier' && step !== 'tier' || s === 'choices' && step === 'review'}/>)}
        </div>
        <div className="sc-breakfast-dialog__body" ref={body} key={step}>
          {step === 'tier' && <div className="sc-breakfast__tier-list">
            {(['classic', 'premium'] as BreakfastTier[]).map(id =>
              <button type="button" key={id} onClick={() => { setTier(id); setChoices([]); setStep('choices'); }}>
                <span className="sc-breakfast__tier-icon">{id === 'premium' ? <Sparkles size={23}/> : <Coffee size={23}/>}</span>
                <span><strong>{t[id]}</strong><small>{formula.count} {t.per}</small></span>
                <b>{priceFor({ size, tier: id, choices: [] })} DT</b><ArrowRight size={18}/>
              </button>)}
          </div>}
          {step === 'choices' && <>
            <div className="sc-breakfast__progress"><strong>{choices.length} / {formula.count} {t.selected}</strong>
              <span>{t[tier]} · {priceFor(selection)} DT</span></div>
            <div className="sc-breakfast__bar"><span style={{ width: `${choices.length / formula.count * 100}%` }}/></div>
            <div className="sc-breakfast__slots" aria-hidden="true">
              {Array.from({ length: formula.count }, (_, i) => <span key={i} data-filled={!!choices[i]}>{choices[i] ? art[choices[i]] : <Plus size={16}/>}</span>)}
            </div>
            <p className="sc-breakfast__hint">{t.repeat}</p>
            {(['sweet', 'savory'] as const).map(taste => {
              const groupCount = choices.filter(id => options.find(c => c.id === id)?.taste === taste).length;
              return <div key={taste} className="sc-breakfast__group">
                <h3>{t[taste]} {brunch && `· ${groupCount}/4`}</h3>
                <div className="sc-breakfast__options">
                  {options.filter(c => c.taste === taste).map(c => {
                    const count = choices.filter(id => id === c.id).length;
                    const full = choices.length >= formula.count || (brunch && groupCount >= 4);
                    return <div className="sc-breakfast__option" data-selected={count > 0} key={c.id}>
                      <button type="button" className="sc-breakfast__option-main" disabled={full}
                        onClick={() => adjust(c.id, 1)} aria-label={`+ ${c.name[language]}`}>
                        <span className="sc-breakfast__food-art" aria-hidden="true">{art[c.id]}</span><strong>{c.name[language]}</strong>
                      </button>
                      <div className="sc-breakfast__step">
                        {count > 0 && <><button type="button" aria-label={`− ${c.name[language]}`} onClick={() => adjust(c.id, -1)}><Minus size={16}/></button><b>{count}</b></>}
                        <button type="button" disabled={full} aria-label={`+ ${c.name[language]}`} onClick={() => adjust(c.id, 1)}><Plus size={16}/></button>
                      </div>
                    </div>;
                  })}
                </div>
              </div>;
            })}
          </>}
          {step === 'review' && <>
            <div className="sc-breakfast__base"><GlassWater size={18}/><span>{brunch ? t.brunchBase : t.base}</span></div>
            <div className="sc-breakfast__review-list">
              {options.filter(c => choices.includes(c.id)).map(c => <div key={c.id}>
                <span aria-hidden="true">{art[c.id]}</span><strong>{c.name[language]}</strong><b>× {choices.filter(id => id === c.id).length}</b>
              </div>)}
            </div>
            {!isOrderable(selection) && <p className="sc-breakfast__pending" role="status">{t.pending}</p>}
          </>}
        </div>
        <footer className="sc-breakfast-dialog__footer">
          <button type="button" className="sc-breakfast__back" onClick={() => {
            if (step === 'review') setStep('choices');
            else if (step === 'choices' && !brunch) setStep('tier');
            else setStep(null);
          }}><ArrowLeft size={17}/>{t.back}</button>
          {step !== 'tier' && <button type="button" className="sc-breakfast__submit" disabled={!complete || (step === 'review' && !isOrderable(selection))} onClick={() => {
            if (!complete) return;
            if (step === 'choices') { setStep('review'); return; }
            if (!isOrderable(selection)) return;
            onAdd({ ...selection, choices: [...choices] }); setAdded(true); setStep(null);
          }}>{step === 'review' ? t.add : t.next}<strong>{priceFor(selection)} DT</strong><ArrowRight size={16}/></button>}
        </footer>
      </div>}
    </dialog>
  </section>;
}

