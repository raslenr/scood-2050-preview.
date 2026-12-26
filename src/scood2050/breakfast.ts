import type { LanguageCode } from './types';

type Label = Record<LanguageCode, string>;
const label = (fr: string, ar: string, en: string): Label => ({ fr, ar, en });
export type BreakfastTier = 'classic' | 'premium';
export type BreakfastSize = 'mini' | 'classique' | 'gourmand' | 'brunch';
export interface BreakfastSelection {
  size: BreakfastSize;
  tier: BreakfastTier;
  choices: string[];
}
export const BREAKFAST_FORMULAS: Record<BreakfastSize, { name: Label; count: number; prices: Record<BreakfastTier, number> }> = {
  mini: { name: label('Mini', 'ميني', 'Mini'), count: 1, prices: { classic: 8, premium: 10 } },
  classique: { name: label('Classique', 'كلاسيك', 'Classic'), count: 2, prices: { classic: 11.5, premium: 14.5 } },
  gourmand: { name: label('Gourmand', 'ڨورمان', 'Gourmand'), count: 3, prices: { classic: 14.5, premium: 19.5 } },
  brunch: { name: label('Brunch', 'برانش', 'Brunch'), count: 8, prices: { classic: 56, premium: 56 } },
};
export const BREAKFAST_CHOICES: Record<BreakfastTier, { id: string; name: Label; taste: 'sweet' | 'savory' }[]> = {
  classic: [
    { id: 'croissant', name: label('Croissant', 'كرواسون', 'Croissant'), taste: 'sweet' },
    { id: 'cake', name: label('Cake', 'ڨاطو', 'Cake'), taste: 'sweet' },
    { id: 'muffin', name: label('Muffin', 'مافن', 'Muffin'), taste: 'sweet' },
    { id: 'mini-omelette', name: label('Mini omelette', 'أوملات صغيرة', 'Mini omelette'), taste: 'savory' },
    { id: 'croque', name: label('Croque', 'كروك', 'Croque'), taste: 'savory' },
    { id: 'bruschetta', name: label('Bruschetta', 'بروشيتا', 'Bruschetta'), taste: 'savory' },
  ],
  premium: [
    { id: 'pancake-nutella', name: label('Pancake Nutella', 'بانكيك نوتيلا', 'Nutella pancake'), taste: 'sweet' },
    { id: 'pain-perdu', name: label('Pain perdu', 'بان بيردو', 'French toast'), taste: 'sweet' },
    { id: 'bowl-energie', name: label('Bowl énergie', 'بول إنرجي', 'Energy bowl'), taste: 'sweet' },
    { id: 'tiramisu', name: label('Tiramisu', 'تيراميسو', 'Tiramisu'), taste: 'sweet' },
    { id: 'crispy-potato', name: label('Crispy potato & œuf', 'بطاطا مقرمشة وبيض', 'Crispy potato & egg'), taste: 'savory' },
    { id: 'pizza-gaufre', name: label('Pizza gaufre', 'بيتزا ڨوفر', 'Waffle pizza'), taste: 'savory' },
    { id: 'pain-perdu-sale', name: label('Pain perdu salé', 'بان بيردو مالح', 'Savory French toast'), taste: 'savory' },
    { id: 'omelette-charcuterie', name: label('Omelette charcuterie', 'أوملات شاركوتري', 'Charcuterie omelette'), taste: 'savory' },
  ],
};
export function breakfastPrice(s: BreakfastSelection) {
  return BREAKFAST_FORMULAS[s.size].prices[s.tier];
}
export function validBreakfast(s: BreakfastSelection) {
  const choices = BREAKFAST_CHOICES[s.tier];
  if (s.size === 'brunch' && s.tier !== 'premium') return false;
  if (s.choices.length !== BREAKFAST_FORMULAS[s.size].count) return false;
  if (!s.choices.every(id => choices.some(c => c.id === id))) return false;
  return s.size !== 'brunch' || s.choices.filter(id => choices.find(c => c.id === id)?.taste === 'sweet').length === 4;
}
export function breakfastDescription(s: BreakfastSelection, lang: LanguageCode) {
  const choices = BREAKFAST_CHOICES[s.tier];
  return s.choices.map(id => choices.find(c => c.id === id)?.name[lang] ?? id).join(' · ');
}
export function breakfastName(s: BreakfastSelection, lang: LanguageCode) {
  const tier = s.tier === 'premium' ? label('Premium', 'بريميوم', 'Premium') : label('Choix classique', 'اختيار كلاسيك', 'Classic choices');
  return s.size === 'brunch' ? 'Brunch' : `${BREAKFAST_FORMULAS[s.size].name[lang]} · ${tier[lang]}`;
}
export function breakfastKey(s: BreakfastSelection) {
  return `breakfast:${s.size}:${s.tier}:${[...s.choices].sort().join(',')}`;
}
