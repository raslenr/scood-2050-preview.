import type { Product as MenuProduct } from '../catalogue';
import type { Product as DesignProduct } from './types';
import { BREAKFAST_FORMULAS, breakfastDescription, breakfastKey, breakfastName, breakfastPrice,
  validBreakfast, type BreakfastSelection, type BreakfastSize, type BreakfastTier } from './breakfast';
import { preparationKey, type Preparation } from './preparation';

export type BreakfastCartProduct = MenuProduct & { breakfast?: BreakfastSelection; preparation?: Preparation };
export const cartKey = (p: BreakfastCartProduct) => p.breakfast ? breakfastKey(p.breakfast) :
  p.preparation ? preparationKey(p.id, p.preparation) : String(p.id);
const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();

// A formula must have its own menu product at the printed price before it can be ordered.
export function findBreakfastProduct(products: MenuProduct[], s: BreakfastSelection) {
  const size = s.size;
  const tier = s.tier === 'classic' ? 'classique' : 'premium';
  const aliases = size === 'brunch' ? ['brunch', 'formule brunch'] :
    [`${size} ${tier}`, `petit dejeuner ${size} ${tier}`, `formule ${size} ${tier}`,
      `${tier} ${size}`, `${size} choix ${tier}`, `formule ${size} choix ${tier}`,
      `petit dejeuner ${size} choix ${tier}`];
  return products.find(p => p.category === 'Breakfast' && p.available !== false &&
    aliases.includes(normalize(p.name)));
}
export function isBreakfastFormula(p: MenuProduct) {
  if (p.category !== 'Breakfast') return false;
  return (Object.keys(BREAKFAST_FORMULAS) as BreakfastSize[]).some(size =>
    (['classic', 'premium'] as BreakfastTier[]).some(tier =>
      (size !== 'brunch' || tier === 'premium') &&
      findBreakfastProduct([p], { size, tier, choices: [] }) !== undefined));
}
export function makeBreakfastProduct(products: MenuProduct[], s: BreakfastSelection): BreakfastCartProduct | null {
  if (!validBreakfast(s)) return null;
  const match = findBreakfastProduct(products, s);
  const fallback: MenuProduct = {
    id: -1 - Object.keys(BREAKFAST_FORMULAS).indexOf(s.size) * 2 - (s.tier === 'premium' ? 1 : 0),
    name: breakfastName(s, 'fr'), ar: breakfastName(s, 'ar'), price: breakfastPrice(s),
    category: 'Breakfast', img: '/assets/scood/p-breakfast-plate.jpg', available: true,
  };
  return { ...(match || fallback), breakfast: { ...s, choices: [...s.choices].sort() } };
}
export function breakfastDesign(p: BreakfastCartProduct): DesignProduct {
  const s = p.breakfast!;
  return { id: cartKey(p), name: `${breakfastName(s, 'fr')} · ${breakfastDescription(s, 'fr')}`,
    nameAr: `${breakfastName(s, 'ar')} · ${breakfastDescription(s, 'ar')}`, price: p.price,
    categoryId: 'Breakfast', image: '/assets/scood/p-breakfast-plate.jpg', description: '' };
}
export function breakfastOrderNote(p: BreakfastCartProduct) {
  if (!p.breakfast) return '';
  const s = p.breakfast;
  const base = s.size === 'brunch' ? '2 × (café, jus), eau 1 L, 9laya' : 'café, jus, eau 0,5 L';
  return `${breakfastName(s, 'fr')} [${base}] : ${breakfastDescription(s, 'fr')}`;
}
