import { useEffect, useRef, useState } from 'react';
import { Gift, Sparkles } from 'lucide-react';
import { productImageSrc } from '../lib/product-image';
import type { LanguageCode } from '../scood2050/types';
import type { ClubController } from './useClub';
import { memberTier, nextReward, offerRemainingSeconds } from './clubPresentation';
import './club.css';

const copy = {
  ar: {
    free: 'نادي SCOOD · الانضمام مجاني', join: 'انضم للنادي', signin: 'دخول',
    email: 'الإيميل', password: 'كلمة السر', confirmPassword: 'عاود كلمة السر',
    createAccount: 'اعمل حساب', forgotPassword: 'نسيت كلمة السر؟', resetTitle: 'بدّل كلمة السر',
    resetHint: 'اكتب الإيميل ونبعثولك رابط آمن لتبديل كلمة السر.', sendReset: 'ابعث رابط التبديل',
    backToSignIn: 'ارجع للدخول', haveAccount: 'عندك حساب؟ ادخل', needAccount: 'أول مرة؟ اعمل حساب',
    signinHint: 'ادخل لحسابك الموجود في SCOOD Club.', newPasswordTitle: 'اختار كلمة سر جديدة',
    newPasswordHint: 'بدّل كلمة السر متاع حسابك الحالي.', savePassword: 'احفظ كلمة السر',
    passwordTooShort: 'كلمة السر لازمها 8 حروف على الأقل.', passwordMismatch: 'كلمتا السر موش كيف كيف.',
    resendConfirmation: 'عاود ابعث رابط التأكيد', resetPassword: 'بدّل كلمة السر',
    name: 'اسمك الكامل', birthday: 'تاريخ الميلاد (اختياري)', promo: 'نحب نوصلني عروض SCOOD',
    verified: 'الإيميل متأكد', accountTitle: 'اعمل حسابك في SCOOD Club', accountHint: 'الانضمام مجاني. اعمل حساب بالإيميل وكلمة السر وبعد أكّد الإيميل.',
    codeHint: 'بعثنالك رمز من 6 أرقام. تفقد صندوق الوارد والرسائل غير المرغوب فيها.', changeEmail: 'بدّل الإيميل',
    save: 'احفظ التفضيلات', points: 'نقاطك', next: 'للمكافأة الجاية', rewards: 'المكافآت',
    redeem: 'استعمل النقاط', offers: 'العروض الحصرية', history: 'تاريخ الطلبات',
    ledger: 'حركة النقاط', claims: 'مكافآتك', out: 'خروج', unavailable: 'النادي موش متوفر توّة.',
    empty: 'ما فماش بيانات توّة.', member: 'عضو في النادي', spend: 'المشتريات المدفوعة',
    claim: 'ورّي الرمز للكاشي', confirm: 'تأكد تحب تستعمل النقاط؟',
  },
  fr: {
    free: 'SCOOD Club · Adhésion gratuite', join: 'Rejoindre le Club', signin: 'Se connecter',
    email: 'E-mail', password: 'Mot de passe', confirmPassword: 'Confirmer le mot de passe',
    createAccount: 'Créer un compte', forgotPassword: 'Mot de passe oublié ?', resetTitle: 'Réinitialiser le mot de passe',
    resetHint: 'Saisissez votre e-mail pour recevoir un lien sécurisé.', sendReset: 'Envoyer le lien',
    backToSignIn: 'Retour à la connexion', haveAccount: 'Déjà membre ? Se connecter',
    needAccount: 'Nouveau sur SCOOD Club ? Créer un compte', signinHint: 'Connectez-vous à votre compte SCOOD Club.',
    newPasswordTitle: 'Choisir un nouveau mot de passe', newPasswordHint: 'Définissez un nouveau mot de passe pour votre compte existant.',
    savePassword: 'Enregistrer le mot de passe', passwordTooShort: 'Utilisez au moins 8 caractères.', passwordMismatch: 'Les mots de passe ne correspondent pas.',
    resendConfirmation: 'Renvoyer le lien de confirmation', resetPassword: 'Réinitialiser le mot de passe',
    name: 'Nom complet', birthday: 'Date de naissance (facultatif)', promo: 'Recevoir les offres SCOOD',
    verified: 'E-mail vérifié', accountTitle: 'Créer votre compte SCOOD Club', accountHint: 'Adhésion gratuite. Créez votre compte avec votre e-mail et un mot de passe, puis confirmez votre e-mail.',
    codeHint: 'Nous avons envoyé un code à 6 chiffres. Vérifiez aussi vos courriers indésirables.', changeEmail: 'Changer d’e-mail',
    save: 'Enregistrer', points: 'Vos points', next: 'avant la prochaine récompense', rewards: 'Récompenses',
    redeem: 'Utiliser mes points', offers: 'Offres exclusives', history: 'Historique des commandes',
    ledger: 'Historique des points', claims: 'Vos récompenses réservées', out: 'Déconnexion',
    unavailable: 'Le Club est temporairement indisponible.', empty: 'Aucune donnée pour le moment.',
    member: 'Membre du Club', spend: 'Achats payés', claim: 'Présentez ce code au comptoir',
    confirm: 'Confirmer l’utilisation de vos points ?',
  },
  en: {
    free: 'SCOOD Club · Free membership', join: 'Join the Club', signin: 'Sign in',
    email: 'Email address', password: 'Password', confirmPassword: 'Confirm password',
    createAccount: 'Create account', forgotPassword: 'Forgot password?', resetTitle: 'Reset your password',
    resetHint: 'Enter your email and we will send a secure reset link.', sendReset: 'Send reset link',
    backToSignIn: 'Back to sign in', haveAccount: 'Already have an account? Sign in',
    needAccount: 'New to SCOOD Club? Create an account', signinHint: 'Sign in to your existing SCOOD Club account.',
    newPasswordTitle: 'Choose a new password', newPasswordHint: 'Set a new password for your existing account.',
    savePassword: 'Save new password', passwordTooShort: 'Use at least 8 characters.', passwordMismatch: 'The passwords do not match.',
    resendConfirmation: 'Resend confirmation email', resetPassword: 'Reset password',
    name: 'Full name', birthday: 'Birthday (optional)', promo: 'Receive SCOOD offers',
    verified: 'Email verified', accountTitle: 'Create your SCOOD Club account', accountHint: 'Free membership. Create your account with your email and password, then confirm your email.',
    codeHint: 'We sent a 6-digit code. Check your inbox and spam folder.', changeEmail: 'Change email',
    save: 'Save preferences', points: 'Your points', next: 'to your next reward', rewards: 'Rewards',
    redeem: 'Redeem points', offers: 'Exclusive offers', history: 'Order history',
    ledger: 'Points history', claims: 'Reserved rewards', out: 'Sign out',
    unavailable: 'The Club is temporarily unavailable.', empty: 'Nothing here yet.',
    member: 'Club member', spend: 'Paid purchases', claim: 'Show this code at the counter',
    confirm: 'Use your points for this reward?',
  },
};

const notices: Record<LanguageCode, Record<string,string>> = {
  ar: { confirmation_sent:'بعثنالك رابط التأكيد. حلّ الإيميل باش تفعّل حسابك.', account_created:'حسابك تفعّل بنجاح.', signed_in:'مرحبا بيك من جديد.', reset_sent:'كان الحساب موجود، توصلك رسالة باش تبدّل كلمة السر.', password_updated:'كلمة السر تبدّلت بنجاح.', reward_reserved:'المكافأة تحجزت. ورّي الرمز للكاشي.', offer_reserved:'العرض تحجز. ورّي الرمز للكاشي.' },
  fr: { confirmation_sent:'Lien de confirmation envoyé. Ouvrez votre e-mail pour activer le compte.', account_created:'Votre compte est activé.', signed_in:'Heureux de vous revoir.', reset_sent:'Si ce compte existe, un e-mail de réinitialisation va arriver.', password_updated:'Mot de passe mis à jour.', reward_reserved:'Récompense réservée. Présentez le code au comptoir.', offer_reserved:'Offre réservée. Présentez le code au comptoir.' },
  en: { confirmation_sent:'Confirmation link sent. Open your email to activate your account.', account_created:'Your account is active.', signed_in:'Welcome back.', reset_sent:'If the account exists, a password reset email will arrive.', password_updated:'Your password has been updated.', reward_reserved:'Reward reserved. Show the code at the counter.', offer_reserved:'Offer reserved. Show the code at the counter.' },
};
const claimStates: Record<LanguageCode, Record<string,string>> = {
  ar: {pending:'في الانتظار',used:'تم الاستلام',cancelled:'ملغى'},
  fr: {pending:'En attente',used:'Retirée',cancelled:'Annulée'},
  en: {pending:'Pending',used:'Collected',cancelled:'Cancelled'},
};

export function ClubPanel({ club, language }: {
  club: ClubController; language: LanguageCode;
}) {
  const t = copy[language];
  const [email, setEmail] = useState(club.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signup' | 'signin' | 'reset'>('signup');
  const [authError, setAuthError] = useState('');
  const [name, setName] = useState(club.dashboard?.member?.display_name || '');
  const [birthday, setBirthday] = useState(club.dashboard?.member?.birthday || '');
  const [promotions, setPromotions] = useState(club.dashboard?.member?.promotions || false);
  const [now, setNow] = useState(Date.now);
  const panelRef = useRef<HTMLElement>(null);
  const d = club.dashboard;
  const authEmail = email.trim() || club.email;
  useEffect(() => {
    if (club.email && !email) setEmail(club.email);
  }, [club.email, email]);
  const member = d?.member;
  const offerKey = (d?.offers || []).map(o=>o.id).join(',');
  const recordViews = club.recordViews;
  useEffect(() => {
    if (!offerKey) return;
    const timer = window.setInterval(()=>setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, [offerKey]);
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !offerKey || club.connectionError || !('IntersectionObserver' in window)) return;
    const cards = Array.from(panel.querySelectorAll<HTMLElement>('[data-club-offer]'));
    const seen = new Set<number>();
    const observer = new IntersectionObserver(entries => {
      if (document.visibilityState !== 'visible') return;
      const visible = entries.filter(e=>e.isIntersecting && e.intersectionRatio >= 0.5)
        .map(e=>Number((e.target as HTMLElement).dataset.clubOffer)).filter(id=>!seen.has(id));
      if (!visible.length) return;
      visible.forEach(id=>seen.add(id));
      void recordViews(visible).then(ok=>{
        if (!ok) visible.forEach(id=>seen.delete(id));
      });
    }, { threshold: 0.5 });
    cards.forEach(card=>observer.observe(card));
    const resume = () => {
      if (document.visibilityState === 'visible') {
        observer.disconnect();
        cards.forEach(card=>observer.observe(card));
      }
    };
    document.addEventListener('visibilitychange', resume);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', resume); };
  }, [offerKey, recordViews, club.connectionError]);
  useEffect(() => {
    if (member) {
      setName(member.display_name);
      setBirthday(member.birthday || '');
      setPromotions(member.promotions);
    }
  }, [member?.display_name, member?.birthday, member?.promotions]); // Sync when the member profile changes.
  const balance = d?.balance || 0;
  const next = nextReward(d?.rewards || [], balance);
  const level = d?.settings.tiers ? memberTier(d.settings.levels, d.spend || 0) : undefined;
  const form = <div className="club-form">
    <label>{t.name}<input value={name} onChange={e=>setName(e.target.value)} maxLength={80} required /></label>
    <label>{t.birthday}<input type="date" value={birthday} max={new Date().toISOString().slice(0,10)} onChange={e=>setBirthday(e.target.value)} /></label>
    {d?.settings.notifications && <label className="club-check"><input type="checkbox" checked={promotions} onChange={e=>setPromotions(e.target.checked)}/>{t.promo}</label>}
  </div>;
  if (club.loaded && club.connectionError) return <section className="club-panel" dir={language === 'ar' ? 'rtl' : 'ltr'}>
    <h2>SCOOD Club</h2><p role="status">{t.unavailable}</p>
    <button type="button" onClick={()=>void club.refresh()}>
      {language === 'ar' ? 'عاود جرّب' : language === 'fr' ? 'Réessayer' : 'Try again'}
    </button>
  </section>;
  return <section ref={panelRef} className="club-panel" dir={language === 'ar' ? 'rtl' : 'ltr'}>
    <div className="club-card">
      <Sparkles size={20} aria-hidden="true" />
      <small>SCOOD COFFEE SHOP</small><h2>SCOOD Club</h2>
      <p>{member ? `${member.display_name} · ${level?.name || t.member}` : t.free}</p>
      {level?.benefits && <span>{level.benefits}</span>}
      {member && d?.settings.earning && <><strong>{balance} {t.points}</strong>
        {next && <><div className="club-progress" role="progressbar" aria-label={t.points}
          aria-valuemin={0} aria-valuemax={next.points} aria-valuenow={balance}>
          <i style={{transform:`scaleX(${Math.min(1,balance/next.points)})`}}/></div>
          <span>{next.points-balance} {t.next}</span></>}</>}
    </div>
    {!club.loaded ? <p role="status">Loading…</p> : !d?.settings.enabled ? <p>{t.unavailable}</p> :
      (club.recoveryMode || !club.email || !club.emailVerified) ? (
        club.recoveryMode ? <form className="club-form club-auth-form" onSubmit={e=>{e.preventDefault();setAuthError('');if(password.length<8){setAuthError(t.passwordTooShort);return;}if(password!==confirmPassword){setAuthError(t.passwordMismatch);return;}void club.updatePassword(password).then(ok=>{if(ok){setPassword('');setConfirmPassword('');setAuthMode('signin');}});}}>
          <div className="club-auth-heading"><span className="club-auth-step">01</span><div><h3>{t.newPasswordTitle}</h3><p>{t.newPasswordHint}</p></div></div>
          <label>{t.password}<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
          <label>{t.confirmPassword}<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label>
          {authError && <p className="club-auth-hint" role="alert">{authError}</p>}
          <button className="sc-cta" disabled={club.busy}>{club.busy ? '…' : t.savePassword}</button>
        </form> :
        <form className="club-form club-auth-form" onSubmit={e=>{e.preventDefault();setAuthError('');if(authMode==='signup' && password.length<8){setAuthError(t.passwordTooShort);return;}if(authMode==='signup' && password!==confirmPassword){setAuthError(t.passwordMismatch);return;}const action=authMode==='signup'?club.signUp(authEmail,password):authMode==='signin'?club.signIn(authEmail,password):club.resetPassword(authEmail);void action.then(ok=>{if(ok){if(authMode==='signup')setAuthMode('signin');if(authMode==='reset'){setPassword('');}}});}}>
          <div className="club-auth-heading"><span className="club-auth-step">01</span><div><h3>{authMode==='signup'?t.accountTitle:authMode==='signin'?t.signin:t.resetTitle}</h3><p>{authMode==='signup'?t.accountHint:authMode==='signin'?t.signinHint:t.resetHint}</p></div></div>
          <label>{t.email}<input type="email" autoComplete="email" inputMode="email" required value={authEmail} onChange={e=>setEmail(e.target.value)}/></label>
          {authMode!=='reset' && <label>{t.password}<input type="password" autoComplete={authMode==='signup'?'new-password':'current-password'} minLength={authMode==='signup'?8:undefined} required value={password} onChange={e=>setPassword(e.target.value)}/></label>}
          {authMode==='signup' && <label>{t.confirmPassword}<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label>}
          {authError && <p className="club-auth-hint" role="alert">{authError}</p>}
          <button className="sc-cta" disabled={club.busy}>{club.busy?'…':authMode==='signup'?t.createAccount:authMode==='signin'?t.signin:t.sendReset}</button>
          {authMode==='signin' && <button className="club-text-button" type="button" onClick={()=>{setAuthError('');setPassword('');setAuthMode('reset');}}>{t.forgotPassword}</button>}
          {authMode==='signup' && <button className="club-text-button" type="button" disabled={club.busy || !authEmail} onClick={()=>void club.resendConfirmation(authEmail)}>{t.resendConfirmation}</button>
          {authMode==='reset' && <button className="club-text-button" type="button" onClick={()=>{setAuthError('');setAuthMode('signin');}}>{t.backToSignIn}</button>}
          {authMode!=='reset' && <button className="club-text-button" type="button" onClick={()=>{setAuthError('');setPassword('');setConfirmPassword('');setAuthMode(authMode==='signup'?'signin':'signup');}}>{authMode==='signup'?t.haveAccount:t.needAccount}</button>}
        </form>
      ) :
      !member ? d.settings.joining && <div className="club-onboarding">
        <div className="club-verified-email"><span aria-hidden="true">✓</span><div><strong>{t.verified}</strong><small>{club.email}</small></div></div>
        <div className="club-auth-heading"><span className="club-auth-step">02</span><div><h3>{t.join}</h3><p>{t.accountHint}</p></div></div>
        {form}<button className="sc-cta" disabled={club.busy || name.trim().length<2}
        onClick={()=>void club.join(name,birthday,promotions)}>{t.join}</button></div> :
      <>
        <details><summary>{t.save}</summary>{form}<button className="sc-cta" disabled={club.busy || name.trim().length<2}
          onClick={()=>void club.preferences(name,birthday,promotions)}>{t.save}</button></details>
        <h3>{t.spend} · {Number(d.spend || 0).toFixed(3)} DT</h3>
        {d.settings.redemption && <><h3><Gift size={17}/> {t.rewards}</h3>
          {!d.rewards?.length && <p>{t.empty}</p>}
          {d.rewards?.map(r=><div className="club-item" key={r.id} data-unlocked={balance>=r.points}>
            <img src={productImageSrc(r.img,160)} alt="" loading="lazy"/><div><b>{language === 'ar' ? r.ar : r.name}</b><small>{r.points} pts</small></div>
            <button disabled={club.busy || balance<r.points} onClick={()=>{if(window.confirm(t.confirm)) void club.redeem(r.id);}}>{t.redeem}</button>
          </div>)}</>}
        <h3>{t.claims}</h3>
        {d.claims?.length ? d.claims.map(c=><div className="club-item" key={c.id}><div><b>{c.name} · {claimStates[language][c.state] || c.state}</b><small>{t.claim}</small><code>{c.id}</code></div></div>) : <p>{t.empty}</p>}
        <h3>{t.offers}</h3>
        {d.offers?.length ? d.offers.map(o=><div className="club-item" key={o.id} data-club-offer={o.id}>
          {o.products?.[0] && <img src={productImageSrc(o.products[0].img,160)} alt="" loading="lazy"/>}
          <div><b>{o.title}</b><small>{new Date(o.starts_at).toLocaleString(language,{timeZone:'Africa/Tunis'})} – {new Date(o.ends_at).toLocaleString(language,{timeZone:'Africa/Tunis'})}</small>
          {o.daily_start && <small>{o.daily_start} – {o.daily_end} · Tunis</small>}
          <small>{o.kind === 'happy_hour' || o.kind === 'double_points' ? '2× points · ' : ''}
            {Math.ceil(offerRemainingSeconds(o.ends_at,o.daily_end,now,o.daily_start)/60)} {language === 'ar' ? 'دقيقة متبقية' : language === 'fr' ? 'min restantes' : 'min left'}</small></div>
          {(o.kind === 'member' || o.kind === 'birthday') && o.products?.map(p=>
            <button key={p.id} disabled={club.busy || offerRemainingSeconds(o.ends_at,o.daily_end,now,o.daily_start)<=0} onClick={()=>{if(window.confirm(t.claim + '?')) void club.claimOffer(o.id,Number(p.id));}}>
              {language === 'ar' ? 'احجز' : language === 'fr' ? 'Réserver' : 'Reserve'} · {language === 'ar' ? p.ar : p.name}
            </button>)}
        </div>) : <p>{t.empty}</p>}
        <details><summary>{t.history}</summary>{d.orders?.length ? d.orders.map(o=><p key={o.order_number}>#{o.order_number} · {Number(o.total_amount).toFixed(3)} DT · {o.status}</p>) : <p>{t.empty}</p>}</details>
        <details><summary>{t.ledger}</summary>{d.ledger?.length ? d.ledger.map((l,i)=><p key={i}>{l.points>0?'+':''}{l.points} · {l.reason}</p>) : <p>{t.empty}</p>}</details>
      </>}
    {club.message && <p role="status">{notices[language][club.message] || club.message}</p>}
    {club.email && <div className="club-account-actions"><button type="button" onClick={()=>void club.resetPassword(club.email)} disabled={club.busy}>{t.resetPassword}</button><button type="button" onClick={()=>void club.signOut()} disabled={club.busy}>{t.out}</button></div>}
  </section>;
}
