import { useState } from 'react';
import { MENU_CATEGORY_KEYS, categoryLabel } from '../lib/menu-categories';
import { productImageSrc } from '../lib/product-image';
import type { DbProduct } from '../lib/supabase';

type Props = {
  products: DbProduct[];
  busy: boolean;
  onCreate: (category: string) => void;
  onMove: (id: number, category: string) => Promise<boolean>;
  onUnpublish: (id: number) => Promise<boolean>;
};

export function CategoryManager({ products, busy, onCreate, onMove, onUnpublish }: Props) {
  const [selected, setSelected] = useState<string>(MENU_CATEGORY_KEYS[0]);
  const [candidate, setCandidate] = useState('');
  const [destinations, setDestinations] = useState<Record<number, string>>({});
  const eligible = products.filter(p => (MENU_CATEGORY_KEYS as readonly string[]).includes(p.category));
  const current = eligible.filter(p => p.category === selected && p.is_active);
  const candidates = eligible.filter(p => p.category !== selected || !p.is_active);
  return <div className="panel category-manager">
    <div className="panel-heading"><div><h2>Menu categories</h2><p>Manage products in each category. Breakfast stays separate.</p></div></div>
    <label>Category<select value={selected} onChange={e => { setSelected(e.target.value); setCandidate(''); setDestinations({}); }}>
      {MENU_CATEGORY_KEYS.map(key => <option key={key} value={key}>{categoryLabel(key)}</option>)}
    </select></label>
    <div className="category-manager__add">
      <label>Existing product<select value={candidate} onChange={e => setCandidate(e.target.value)}>
        <option value="">Select a product</option>
        {candidates.map(p => <option key={p.id} value={p.id}>{p.name} · {categoryLabel(p.category)}{!p.is_active ? ' · Draft' : ''}</option>)}
      </select></label>
      <button className="gold-button" disabled={busy || !candidate} onClick={async () => {
        if (await onMove(Number(candidate), selected)) setCandidate('');
      }}>Add to category</button>
      <button className="sound-button" disabled={busy} onClick={() => onCreate(selected)}>＋ New product</button>
    </div>
    <p className="admin-muted">A product belongs to one category. Adding an existing product moves it here and publishes it.</p>
    <h3>{categoryLabel(selected)} · {current.length} published</h3>
    {current.length === 0 && <p>No published products in this category.</p>}
    <div className="category-manager__list">{current.map(p => <div className="category-manager__row" key={p.id}>
      <img className="admin-product-thumb" src={productImageSrc(p.img, 160)} alt="" />
      <div><strong>{p.name}</strong><small>{Number(p.price).toFixed(3)} DT</small></div>
      <label>Move to<select value={destinations[p.id] || ''} onChange={e => setDestinations(d => ({ ...d, [p.id]: e.target.value }))}>
        <option value="">Choose category</option>
        {MENU_CATEGORY_KEYS.filter(key => key !== selected).map(key => <option key={key} value={key}>{categoryLabel(key)}</option>)}
      </select></label>
      <button className="sound-button" disabled={busy || !destinations[p.id]} onClick={async () => {
        if (await onMove(p.id, destinations[p.id])) setDestinations(d => ({ ...d, [p.id]: '' }));
      }}>Move</button>
      <button className="sound-button" disabled={busy} onClick={() => void onUnpublish(p.id)}>Unpublish</button>
    </div>)}</div>
    <p className="admin-muted">Unpublishing hides the product from the customer menu. It can be added again here.</p>
  </div>;
}
