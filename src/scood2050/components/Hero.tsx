import { ArrowRight } from 'lucide-react';
import type { LanguageCode } from '../types';
import { HERO_IMAGE, STRINGS } from '../data';
import { CoffeeSteam } from './CoffeeSteam';

interface HeroProps {
  language: LanguageCode;
  onDiscover: () => void;
}

export function Hero({ language, onDiscover }: HeroProps) {
  const t = STRINGS[language];
  return (
    <section className="sc-hero" aria-label="SCOOD">
      <div className="sc-hero__scene" aria-hidden="true">
        <img className="sc-hero__art" src={HERO_IMAGE} alt="" draggable={false} />
        <CoffeeSteam />
      </div>
      <div className="sc-hero__veil" aria-hidden="true" />
      <div className="sc-hero__fade" aria-hidden="true" />
      <div className="sc-hero__copy">
        <span className="sc-hero__eyebrow">{t.welcome}</span>
        <h1 className="sc-hero__headline" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          {language === 'ar' ? <>قهوة بنينة،<br />جوّ صفاقسي ♡</> : t.headline}
        </h1>
        <p className="sc-hero__sub" dir={language === 'ar' ? 'rtl' : 'ltr'}>{t.subline}</p>
        <button type="button" className="sc-cta" onClick={onDiscover}>
          <span>{t.seeMenu}</span>
          <ArrowRight size={16} strokeWidth={2.6} className={language === 'ar' ? 'sc-flip-rtl' : undefined} />
        </button>
      </div>
    </section>
  );
}
