// Stable database keys keep existing products and orders connected.
export const MENU_CATEGORY_KEYS = [
  'Coffee', 'Drinks', 'Misto', 'Frappuccino', 'Café glacé', 'Dalgona', 'Hot drinks',
  'Juices', 'Smoothies', 'Sweet', 'Savory', 'French toast sucré', 'French toast salé', 'Spécialité'
] as const;
export const menuCategoryLabels: Record<string, { ar: string; fr: string; en: string }> = {
  Breakfast: { ar: 'فطور', fr: 'Petit-déjeuner', en: 'Breakfast' },
  Coffee: { ar: 'قهوة اليوم', fr: 'Café du jour', en: 'Coffee of the day' },
  Drinks: { ar: 'مشروبات', fr: 'Boisson', en: 'Drinks' },
  Misto: { ar: 'ميستو', fr: 'Misto', en: 'Misto' },
  Frappuccino: { ar: 'فرابتشينو', fr: 'Frappuccino', en: 'Frappuccino' },
  'Café glacé': { ar: 'قهوة مثلجة', fr: 'Café glacé', en: 'Iced coffee' },
  Dalgona: { ar: 'دالغونا', fr: 'Dalgona', en: 'Dalgona' },
  'Hot drinks': { ar: 'شوكولاتة سخونة', fr: 'Chocolat chaud', en: 'Hot chocolate' },
  Juices: { ar: 'عصائر', fr: 'Jus', en: 'Juices' },
  Smoothies: { ar: 'سموذي', fr: 'Smoothie', en: 'Smoothies' },
  Sweet: { ar: 'حلو', fr: 'Sucrée', en: 'Sweet' },
  Savory: { ar: 'مالح', fr: 'Salé', en: 'Savory' },
  'French toast sucré': { ar: 'فرنش توست حلو', fr: 'French toast sucré', en: 'Sweet French toast' },
  'French toast salé': { ar: 'فرنش توست مالح', fr: 'French toast salé', en: 'Savory French toast' },
  'Spécialité': { ar: 'اختصاصات', fr: 'Spécialité', en: 'Specialties' },
};
export function isMenuCategory(name: string) {
  return name === 'Breakfast' || (MENU_CATEGORY_KEYS as readonly string[]).includes(name);
}
export function categoryLabel(name: string) {
  return menuCategoryLabels[name]?.fr || name;
}
