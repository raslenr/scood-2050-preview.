import type { Category, CategoryId, LanguageCode } from '../types';
import { Coffee, Croissant, CakeSlice, Utensils, GlassWater, Sparkles, CupSoda as ColdDrink, Glasses } from 'lucide-react';

const categoryIcons = {
  Sweet: CakeSlice, Savory: Utensils, 'French toast sucré': Croissant, 'French toast salé': Utensils,
  'Spécialité': Sparkles, Misto: Coffee, Frappuccino: ColdDrink, 'Café glacé': ColdDrink,
  Dalgona: ColdDrink, 'Hot drinks': Coffee, Juices: GlassWater, Smoothies: Glasses, Drinks: GlassWater,
};

// Keys match the existing catalogue IDs used by filtering and selection.
const categoryImages: Record<string, string> = {
  Coffee: 'cafe-du-jour.png',
  Drinks: 'boisson.png',
  Misto: 'misto.png',
  Frappuccino: 'frappuccino.png',
  'Café glacé': 'cafe-glace.png',
  Dalgona: 'dalgona.png',
  'Hot drinks': 'chocolat-chaud.png',
  Juices: 'jus.png',
  Smoothies: 'smoothie.png',
  Sweet: 'sucree.png',
  Savory: 'sale.png',
  'French toast sucré': 'french-toast-sucre.png',
  'French toast salé': 'french-toast-sale.png',
  'Spécialité': 'specialite.png',
};

interface CategoryNavigationProps {
  categories: Category[];
  activeId: CategoryId;
  language: LanguageCode;
  onSelect: (id: CategoryId) => void;
}

export function CategoryNavigation({ categories, activeId, language, onSelect }: CategoryNavigationProps) {
  return (
    <nav className="sc-cats" aria-label="Categories" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {categories.map((category) => {
        const selected = category.id === activeId;
        const Icon = categoryIcons[category.id as keyof typeof categoryIcons] || Coffee;
        const image = categoryImages[category.id];
        return (
          <button key={category.id} type="button" className="sc-cat"
            data-selected={selected} aria-pressed={selected} onClick={() => onSelect(category.id)}>
            <span className="sc-cat__well">
              {image
                ? <img className="sc-cat__illustration" src={`/assets/scood/categories/${image}`} alt="" draggable={false} loading="lazy" decoding="async" />
                : category.icon ? <img src={category.icon} alt="" draggable={false} loading="lazy" /> : <Icon size={23} aria-hidden="true"/>}
            </span>
            <span className="sc-cat__label">{category.label[language]}</span>
          </button>
        );
      })}
    </nav>
  );
}
