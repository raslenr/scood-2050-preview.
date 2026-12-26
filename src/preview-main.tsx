import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import SCOOD2050 from './scood2050/SCOOD2050';
import { designCategoryId, designCategoryImage, menuCategoryLabels } from './scood2050/designImages';
import { productImageSrc } from './lib/product-image';
import type { Category, Product } from './scood2050/types';
import { breakfastDesign, cartKey, makeBreakfastProduct } from './scood2050/breakfast-cart';
import type { BreakfastSelection } from './scood2050/breakfast';
import { needsPreparation, preparationKey, type Preparation } from './scood2050/preparation';
import menu from './preview-menu.json';

const products: Product[] = menu.map(p => ({
  id: String(p.id),
  name: p.name,
  nameAr: p.ar || p.name,
  price: Number(p.price),
  categoryId: designCategoryId(p.category),
  image: productImageSrc(p.img),
  description: '',
  requiresPreparation: needsPreparation(p.category, p.name),
}));
const categories: Category[] = [...new Set([...products.map(p => p.categoryId), 'Breakfast'])].map(id => ({
  id,
  label: menuCategoryLabels[id] || { ar: id, fr: id, en: id },
  icon: designCategoryImage(id) || '',
}));

function Preview() {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState(false);
  const [breakfasts, setBreakfasts] = useState<Record<string, Product>>({});
  const addBreakfast = (selection: BreakfastSelection) => {
    const item = makeBreakfastProduct([], selection);
    if (!item) return;
    const id = cartKey(item);
    setBreakfasts(old => ({ ...old, [id]: breakfastDesign(item) }));
    setQuantities(old => ({ ...old, [id]: (old[id] || 0) + 1 }));
  };
  const increment = (id: string, preparation?: Preparation) => {
    if (preparation) {
      const product = products.find(p => p.id === id && p.requiresPreparation);
      if (!product) return;
      const key = preparationKey(id, preparation);
      setBreakfasts(old => ({ ...old, [key]: { ...product, id: key,
        name: `${product.name} · ${preparation}`, nameAr: `${product.nameAr} · ${preparation}` } }));
      setQuantities(old => ({ ...old, [key]: (old[key] || 0) + 1 }));
      return;
    }
    setQuantities(old => ({ ...old, [id]: (old[id] || 0) + 1 }));
  };
  const decrement = (id: string) => setQuantities(old => ({ ...old, [id]: Math.max(0, (old[id] || 0) - 1) }));
  const remove = (id: string) => setQuantities(old => ({ ...old, [id]: 0 }));
  const lines = [...products, ...Object.values(breakfasts)].filter(p => quantities[p.id] > 0)
    .map(product => ({ product, quantity: quantities[product.id] }));
  return <>
    <SCOOD2050 products={products} categories={categories} lines={lines}
      loading={false} error="" onAdd={increment} onAddBreakfast={addBreakfast} onIncrement={increment}
      isBreakfastOrderable={() => true}
      onDecrement={decrement} onRemove={remove} onCheckout={() => setNotice(true)}
      onLanguage={() => {}} />
    {notice && <div role="dialog" aria-modal="true" aria-label="Preview"
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#20170b88', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ background: '#f6e7d6', color: '#183125', borderRadius: 24, padding: 24, maxWidth: 330, fontFamily: 'sans-serif' }}>
        <strong>SCOOD · Preview</strong>
        <p>This is a demonstration. No order will be sent.</p>
        <button type="button" onClick={() => setNotice(false)} style={{ padding: '10px 18px', borderRadius: 20, border: 0, background: '#e9a340' }}>OK</button>
      </div>
    </div>}
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Preview /></StrictMode>);
