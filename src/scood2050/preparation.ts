export const PREPARATIONS = ['Crêpe', 'Gaufre', 'Pancake'] as const;
export type Preparation = typeof PREPARATIONS[number];
export function needsPreparation(category: string, name: string) {
  return category === 'Sweet' && name.includes('(Crêpe / Gaufre / Pancake)');
}
export function preparationKey(id: number | string, preparation: Preparation) {
  return `preparation:${id}:${preparation}`;
}
