const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
const base = '/assets/scood/';
const products: Record<string, string> = {
  'black tea': 'p-black-tea.jpg',
  'sfax breakfast': 'p-breakfast-plate.jpg',
  'cafe latte': 'p-cafe-latte.jpg',
  'latte': 'p-cafe-latte.jpg',
  'cafe mocha': 'p-cafe-mocha.jpg',
  'cappuccino': 'p-cappuccino.jpg',
  'cheesecake': 'p-cheesecake.jpg',
  'croissant': 'p-croissant.jpg',
  'butter croissant': 'p-croissant.jpg',
  'espresso': 'p-espresso.jpg',
  'express': 'p-espresso.jpg',
  'cafe express': 'p-espresso.jpg',
  'iced latte': 'p-iced-latte.jpg',
  'iced mocha': 'p-iced-mocha.jpg',
  'iced tea': 'p-iced-tea.jpg',
  'fresh lemonade': 'p-lemonade.jpg',
  'lemonade': 'p-lemonade.jpg',
  'citronnade': 'p-lemonade.jpg',
  'mint tea': 'p-mint-tea.jpg',
  'orange juice': 'p-orange-juice.jpg',
  "jus d'orange": 'p-orange-juice.jpg',
  'the noir': 'p-black-tea.jpg',
  'the a la menthe': 'p-mint-tea.jpg',
  'cafe turc': 'p-turkish-coffee.jpg',
  'gaufres': 'p-waffles.jpg',
  'turkish coffee': 'p-turkish-coffee.jpg',
  'tiramisu': 'p-tiramisu.jpg',
  'waffles': 'p-waffles.jpg',
};
const categories: Record<string, string> = {
  coffee: 'cat-coffee-icon.webp', cold: 'cat-cold-icon.webp', tea: 'cat-tea-icon.webp',
  sweet: 'cat-sweets-icon.webp', sweets: 'cat-sweets-icon.webp', desserts: 'cat-sweets-icon.webp', breakfast: 'cat-breakfast-icon.webp',
};
export function designProductImage(name: string) {
  const file = products[normalize(name)];
  return file ? base + file : undefined;
}
export function designCategoryImage(name: string) {
  const file = categories[normalize(name)];
  return file ? base + file : undefined;
}

// Preserve the menu's actual sections, including savory and breakfast separately.
export function designCategoryId(name: string) { return name; }

export { menuCategoryLabels } from '../lib/menu-categories';
