import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { DbProduct } from '../lib/supabase';
import type { ClubClaim, ClubOffer, ClubReward, ClubSettings } from './useClub';
import './club.css';

type Summary = {
  settings: ClubSettings; members: number; active_members: number; returning_members: number;
  spend: number; issued: number; redeemed: number; rewards: ClubReward[]; offers: ClubOffer[];
  claims: ClubClaim[]; payments: { order_id: string; order_number: number; total_amount: number }[];
  paid: { order_id: string; order_number: number }[];
  happy_hour_orders: number; offer_claims: number; top_rewards: { name: string; count: number }[];
  offer_conversion: number | null;
};
const switches: [keyof ClubSettings,string][] = [
  ['enabled','SCOOD Club'], ['joining','New free memberships'], ['earning','Earn points'],
  ['redemption','Redeem rewards'], ['happy_hour','Happy Hour'], ['member_offers','Member offers'],
  ['double_points','Double points'], ['birthdays','Birthday offers'],
  ['notifications','In-app promotional notifications'], ['tiers','Membership tiers'],
];
const localDate = (value: string) => new Date(value).toLocaleString('sv-SE',{timeZone:'Africa/Tunis'}).replace(' ','T').slice(0,16);
const tunisDate = (value: string) => `${value}:00+01:00`;
const emptyOffer = () => ({ title:'', kind:'happy_hour' as ClubOffer['kind'], product_ids:[] as number[],
  starts_at:'', ends_at:'', daily_start:'', daily_end:'', active:false, archived:false });

export function ClubAdmin({ products }: { products: DbProduct[] }) {
  const [data,setData] = useState<Summary | null>(null);
  const [settings,setSettings] = useState<ClubSettings | null>(null);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const [reward,setReward] = useState({id:0,product_id:0,points:100,limit_per_member:'',active:false});
  const [offer,setOffer] = useState(emptyOffer);
  const [offerId,setOfferId] = useState(0);
  const load = useCallback(async () => {
    const {data,error} = await supabase.rpc('club_admin_summary');
    if (error) { setMessage('Club database is not available. Apply the reviewed migration in a test environment first.'); return; }
    const result = data as Summary;
    setData(result); setSettings(result.settings);
  },[]);
  useEffect(()=>{ void load(); },[load]);
  async function perform(action: () => PromiseLike<{error: {message:string} | null}>) {
    setBusy(true); setMessage('');
    try {
      const {error} = await action();
      if (error) throw new Error(error.message);
      await load(); setMessage('Club updated.');
      return true;
    } catch(e) { setMessage(e instanceof Error ? e.message : 'Update failed.'); return false; }
    finally { setBusy(false); }
  }
  if (!data || !settings) return <div className="panel"><h2>SCOOD Club</h2><p role="status">{message || 'Loading Club…'}</p></div>;
  const productName = (id:number) => products.find(p=>p.id===id)?.name || `Product #${id}`;
  return <div className="club-admin">
    <section className="panel"><h2>SCOOD Club settings</h2><p>Membership is free. The main switch pauses all Club activity.</p>
      <div className="club-admin__grid">{switches.map(([key,label])=><label className="club-admin__toggle" key={key}>
        <input type="checkbox" checked={Boolean(settings[key])} onChange={e=>setSettings({...settings,[key]:e.target.checked})}/>{label}
      </label>)}</div>
      <div className="club-admin__grid">
        <label>Points per DT<input type="number" min="0" step=".01" value={settings.points_per_dt} onChange={e=>setSettings({...settings,points_per_dt:Math.max(0,Number(e.target.value))})}/></label>
        <label>Minimum spend (DT)<input type="number" min="0" step=".001" value={settings.minimum_spend} onChange={e=>setSettings({...settings,minimum_spend:Math.max(0,Number(e.target.value))})}/></label>
      </div>
      <h3>Membership tiers</h3>
      {settings.levels.map((level,i)=><div className="club-admin__row" key={i}>
        <input aria-label="Tier name" value={level.name} onChange={e=>setSettings({...settings,levels:settings.levels.map((l,n)=>n===i?{...l,name:e.target.value}:l)})}/>
        <input aria-label="Lifetime spend threshold" type="number" min="0" value={level.spend} onChange={e=>setSettings({...settings,levels:settings.levels.map((l,n)=>n===i?{...l,spend:Math.max(0,Number(e.target.value))}:l)})}/>
        <input aria-label="Tier benefits" placeholder="Benefits" value={level.benefits || ''} onChange={e=>setSettings({...settings,levels:settings.levels.map((l,n)=>n===i?{...l,benefits:e.target.value}:l)})}/>
      </div>)}
      <button className="gold-button" disabled={busy} onClick={()=>void perform(()=>supabase.from('club_settings').update({settings}).eq('id',1))}>Save settings</button>
    </section>
    <section className="panel"><h2>Club analytics</h2><div className="stat-grid">
      {[['Members',data.members],['Active · 30 days',data.active_members],['Returning members',data.returning_members],
        ['Paid spending · DT',Number(data.spend).toFixed(3)],['Points issued',data.issued],['Points redeemed',data.redeemed],
        ['Happy Hour orders',data.happy_hour_orders],['Offer reservations',data.offer_claims]].map(([label,value])=>
        <div className="stat-card" key={label}><span>{label}</span><strong>{value}</strong></div>)}
    </div><h3>Most redeemed rewards</h3>
      {data.top_rewards.length ? data.top_rewards.map(r=><p key={r.name}>{r.name} · {r.count}</p>) : <p>No rewards redeemed yet.</p>}
      <p>Offer redemption rate · {data.offer_conversion === null ? 'No recorded views yet' : `${data.offer_conversion}%`}</p>
      <p>Unique member offer views that led to a collected reward or a paid qualifying order.</p>
    </section>
    <section className="panel"><h2>Reward products</h2>
      {data.rewards.map(r=><div className="club-admin__row" key={r.id}><b>{productName(r.product_id)}</b><span>{r.points} pts · {r.active?'Active':'Paused'}</span>
        <button className="sound-button" onClick={()=>setReward({id:r.id,product_id:r.product_id,points:r.points,limit_per_member:r.limit_per_member?.toString() || '',active:r.active})}>Edit</button>
        <button className="sound-button" disabled={busy} onClick={()=>void perform(()=>supabase.from('club_rewards').update({active:!r.active}).eq('id',r.id))}>{r.active?'Pause':'Activate'}</button>
      </div>)}
      <form onSubmit={e=>{e.preventDefault(); const payload={product_id:reward.product_id,points:reward.points,limit_per_member:reward.limit_per_member?Number(reward.limit_per_member):null,active:reward.active};
        void perform(()=>reward.id?supabase.from('club_rewards').update(payload).eq('id',reward.id):supabase.from('club_rewards').insert(payload)).then(ok=>{if(ok)setReward({id:0,product_id:0,points:100,limit_per_member:'',active:false});});}}>
        <div className="club-admin__grid">
          <label>Product<select required value={reward.product_id || ''} onChange={e=>setReward({...reward,product_id:Number(e.target.value)})}><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label>Points required<input type="number" min="1" required value={reward.points} onChange={e=>setReward({...reward,points:Number(e.target.value)})}/></label>
          <label>Limit per member (optional)<input type="number" min="1" value={reward.limit_per_member} onChange={e=>setReward({...reward,limit_per_member:e.target.value})}/></label>
          <label className="club-admin__toggle"><input type="checkbox" checked={reward.active} onChange={e=>setReward({...reward,active:e.target.checked})}/> Active</label>
        </div><button className="gold-button" disabled={busy}>Save reward</button>
        {reward.id>0 && <button type="button" onClick={()=>setReward({id:0,product_id:0,points:100,limit_per_member:'',active:false})}>Cancel edit</button>}
      </form>
    </section>
    <section className="panel"><h2>Offers & Happy Hour</h2><p>Times are in Tunisia. Happy Hour and double-points offers award 2× points on qualifying orders. Member and birthday offers reserve one selected free product per offer.</p>
      {data.offers.map(o=><div className="club-admin__row" key={o.id}><b>{o.title}</b><span>{o.kind} · {o.archived?'Archived':o.active?'Active':'Paused'}</span>
        <button className="sound-button" onClick={()=>{setOfferId(o.id);setOffer({title:o.title,kind:o.kind,product_ids:o.product_ids,active:o.active,archived:o.archived,starts_at:localDate(o.starts_at),ends_at:localDate(o.ends_at),daily_start:o.daily_start?.slice(0,5)||'',daily_end:o.daily_end?.slice(0,5)||''});}}>Edit</button>
        <button className="sound-button" disabled={busy} onClick={()=>void perform(()=>supabase.from('club_offers').update({active:!o.active,archived:false}).eq('id',o.id))}>{o.active?'Pause':'Activate'}</button>
        <button className="sound-button" disabled={busy} onClick={()=>void perform(()=>supabase.from('club_offers').update({active:false,archived:true}).eq('id',o.id))}>Archive</button>
      </div>)}
      <form onSubmit={e=>{e.preventDefault(); if(Boolean(offer.daily_start)!==Boolean(offer.daily_end)){setMessage('Set both daily times or leave both empty.');return;}
        if((offer.kind==='member' || offer.kind==='birthday') && !offer.product_ids.length){setMessage('Choose at least one free product for this offer.');return;}
        if(new Date(tunisDate(offer.ends_at))<=new Date(tunisDate(offer.starts_at))){setMessage('End must follow start.');return;}
        const payload={...offer,starts_at:tunisDate(offer.starts_at),ends_at:tunisDate(offer.ends_at),daily_start:offer.daily_start||null,daily_end:offer.daily_end||null};
        void perform(()=>offerId?supabase.from('club_offers').update(payload).eq('id',offerId):supabase.from('club_offers').insert(payload)).then(ok=>{if(ok){setOffer(emptyOffer());setOfferId(0);}});
      }}>
        <div className="club-admin__grid">
          <label>Title<input required value={offer.title} onChange={e=>setOffer({...offer,title:e.target.value})}/></label>
          <label>Type<select value={offer.kind} onChange={e=>setOffer({...offer,kind:e.target.value as ClubOffer['kind']})}>
            <option value="happy_hour">Happy Hour · 2× points</option><option value="double_points">Double points</option>
            <option value="member">Member announcement</option><option value="birthday">Birthday announcement</option>
          </select></label>
          {(['starts_at','ends_at','daily_start','daily_end'] as const).map(key=><label key={key}>{key.replace('_',' ')}
            <input type={key.startsWith('daily')?'time':'datetime-local'} required={!key.startsWith('daily')} value={offer[key]} onChange={e=>setOffer({...offer,[key]:e.target.value})}/></label>)}
          <label>Products (none = all for points offers)<select multiple value={offer.product_ids.map(String)} onChange={e=>setOffer({...offer,product_ids:Array.from(e.target.selectedOptions,o=>Number(o.value))})}>
            {products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className="club-admin__toggle"><input type="checkbox" checked={offer.active} onChange={e=>setOffer({...offer,active:e.target.checked})}/> Active</label>
          {offerId>0 && <label className="club-admin__toggle"><input type="checkbox" checked={offer.archived} onChange={e=>setOffer({...offer,archived:e.target.checked})}/> Archived</label>}
        </div><button className="gold-button" disabled={busy}>Save offer</button>
        {offerId>0 && <button type="button" onClick={()=>{setOffer(emptyOffer());setOfferId(0);}}>Cancel edit</button>}
      </form>
    </section>
    <section className="panel"><h2>Payment confirmation</h2><p>Confirm only after the customer has paid. This issues eligible points.</p>
      {data.payments.map(p=><div className="club-admin__row" key={p.order_id}><b>#{p.order_number} · {Number(p.total_amount).toFixed(3)} DT</b>
        <button className="sound-button" disabled={busy} onClick={()=>void perform(()=>supabase.rpc('club_record_payment',{p_order:p.order_id}))}>Mark paid</button></div>)}
      {!data.payments.length && <p>No member orders awaiting confirmation.</p>}
      {data.paid.map(p=><div className="club-admin__row" key={p.order_id}>#{p.order_number} · Paid
        <button className="sound-button" disabled={busy} onClick={()=>{if(window.confirm('Reverse points for this refunded order?')) void perform(()=>supabase.rpc('club_reverse_payment',{p_order:p.order_id}));}}>Reverse points</button></div>)}
    </section>
    <section className="panel"><h2>Reward collection</h2>
      {data.claims.map(c=><div className="club-admin__row" key={c.id}><div><b>{c.name}</b><small>{c.id}</small></div>
        {[false,true].map(cancel=><button key={String(cancel)} className="sound-button" disabled={busy}
          onClick={()=>void perform(()=>supabase.rpc('club_resolve_claim',{p_claim:c.id,p_cancel:cancel}))}>{cancel?'Cancel & return points':'Mark collected'}</button>)}</div>)}
      {!data.claims.length && <p>No pending rewards.</p>}
    </section>
    {message && <p role="status">{message}</p>}
  </div>;
}
