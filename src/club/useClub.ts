import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export type ClubSettings = {
  enabled: boolean; joining: boolean; earning: boolean; redemption: boolean;
  points_per_dt: number; minimum_spend: number; happy_hour: boolean; member_offers: boolean;
  double_points: boolean; birthdays: boolean; notifications: boolean; tiers: boolean;
  levels: { name: string; spend: number; benefits?: string }[];
};
export type ClubReward = { id: number; product_id: number; points: number; name: string; ar: string; img: string; limit_per_member: number | null; active: boolean };
export type ClubOffer = { id: number; title: string; kind: 'happy_hour' | 'member' | 'double_points' | 'birthday'; product_ids: number[]; starts_at: string; ends_at: string; daily_start: string | null; daily_end: string | null; active: boolean; archived: boolean; products?: { id:number; name:string; ar:string; img:string }[] };
export type ClubClaim = { id: string; name: string; points: number; state: string; created_at: string };
export type ClubDashboard = {
  settings: ClubSettings; member: { display_name: string; birthday: string | null; promotions: boolean } | null;
  balance?: number; spend?: number; rewards?: ClubReward[]; offers?: ClubOffer[]; claims?: ClubClaim[];
  ledger?: { points: number; reason: string; created_at: string }[];
  orders?: { order_number: number; total_amount: number; status: string; created_at: string }[];
};

export function useClub() {
  const [email, setEmail] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [dashboard, setDashboard] = useState<ClubDashboard | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const request = useRef(0);
  const identity = useRef('');

  const refresh = useCallback(async () => {
    if (!supabaseConfigured) { setLoaded(true); return; }
    const current = ++request.current;
    try {
      const { data, error } = await supabase.rpc('club_dashboard');
      if (current !== request.current) return;
      setConnectionError(Boolean(error));
      if (!error) setDashboard(data as ClubDashboard);
    } catch {
      if (current === request.current) setConnectionError(true);
    } finally {
      if (current === request.current) setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) { void refresh(); return; }
    let live = true;
    const updateIdentity = (next: string, verified: boolean) => {
      if (identity.current !== next) {
        identity.current = next;
        request.current++;
        setDashboard(null);
        setLoaded(false);
      }
      setEmail(next);
      setEmailVerified(Boolean(next && verified));
    };
    void supabase.auth.getSession().then(({ data }) => {
      if (live) {
        updateIdentity(data.session?.user.email || '', Boolean(data.session?.user.email_confirmed_at));
        void refresh();
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!live) return;
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
      if (event === 'SIGNED_OUT') setRecoveryMode(false);
      updateIdentity(session?.user.email || '', Boolean(session?.user.email_confirmed_at));
      window.setTimeout(() => { if (live) void refresh(); }, 0);
    });
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 60000);
    return () => { live = false; sub.subscription.unsubscribe(); window.clearInterval(timer); };
  }, [refresh]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try {
      await action();
      await refresh();
      return true;
    } catch (e) {
      const raw = e instanceof Error ? e.message : 'Club request could not be completed.';
      const friendly = /over_email_send_rate_limit|email rate limit exceeded|429/i.test(raw)
        ? 'Email sending is temporarily rate-limited by Supabase. Please wait before trying again. Reliable delivery requires a configured SMTP provider.'
        : /invalid login credentials/i.test(raw)
          ? 'The email or password is incorrect. Check your details, or use password reset if you already have an account.'
          : raw;
      setMessage(friendly);
      return false;
    } finally {
      setBusy(false);
    }
  }

  const rpc = async (name: string, args: Record<string, unknown>) => {
    const { error } = await supabase.rpc(name, args);
    if (error) throw new Error(error.message);
  };
  const recordViews = useCallback(async (ids: number[]) => {
    if (!ids.length) return true;
    try {
      const { error } = await supabase.rpc('club_record_offer_views', { p_offer_ids: ids });
      return !error;
    } catch { return false; }
  }, []);

  return {
    email, emailVerified, dashboard, busy, message, loaded, refresh, connectionError, recoveryMode, recordViews,
    isMember: Boolean(dashboard?.settings.enabled && dashboard.member && email && emailVerified),

    signUp: (address: string, password: string) => run(async () => {
      const { data, error } = await supabase.auth.signUp({
        email: address.trim().toLowerCase(),
        password,
        options: { emailRedirectTo: window.location.origin }
      });
      if (error) throw new Error(error.message);
      if (data.session?.user.email_confirmed_at) {
        setMessage('account_created');
      } else {
        setMessage('confirmation_sent');
      }
    }),

    signIn: (address: string, password: string) => run(async () => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: address.trim().toLowerCase(),
        password
      });
      if (error) throw new Error(error.message);
      if (!data.user?.email_confirmed_at) {
        await supabase.auth.signOut();
        throw new Error('Please confirm your email address before signing in.');
      }
      setMessage('signed_in');
    }),

    resetPassword: (address: string) => run(async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(address.trim().toLowerCase(), {
        redirectTo: window.location.origin
      });
      if (error) throw new Error(error.message);
      setMessage('reset_sent');
    }),

    resendConfirmation: (address: string) => run(async () => {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: address.trim().toLowerCase(),
        options: { emailRedirectTo: window.location.origin }
      });
      if (error) throw new Error(error.message);
      setMessage('confirmation_sent');
    }),

    updatePassword: (password: string) => run(async () => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(error.message);
      setRecoveryMode(false);
      setMessage('password_updated');
    }),

    join: (name: string, birthday: string, promotions: boolean) => run(() =>
      rpc('club_join', { p_name: name, p_birthday: birthday || null, p_promotions: promotions })),
    preferences: (name: string, birthday: string, promotions: boolean) => run(() =>
      rpc('club_preferences', { p_name: name, p_birthday: birthday || null, p_promotions: promotions })),
    redeem: (id: number) => run(async () => { await rpc('club_redeem', { p_reward: id }); setMessage('reward_reserved'); }),
    claimOffer: (offer: number, product: number) => run(async () => {
      await rpc('club_claim_offer', { p_offer: offer, p_product: product });
      setMessage('offer_reserved');
    }),
    signOut: () => run(async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(error.message);
    }),
  };
}
export type ClubController = ReturnType<typeof useClub>;
