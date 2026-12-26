export function nextReward<T extends { points: number }>(rewards: T[], balance: number): T | undefined {
  return [...rewards].sort((a,b)=>a.points-b.points).find(r=>r.points>balance);
}

export function memberTier<T extends { spend: number }>(levels: T[], spend: number): T | undefined {
  return [...levels].sort((a,b)=>b.spend-a.spend).find(l=>spend>=l.spend);
}

const tunisClock = new Intl.DateTimeFormat('en-GB', {
  timeZone:'Africa/Tunis', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23',
});
export function offerRemainingSeconds(endsAt: string, dailyEnd: string | null, now: number, dailyStart: string | null = null): number {
  const absolute = Math.max(0, Math.floor((Date.parse(endsAt)-now)/1000));
  if (!dailyEnd || !Number.isFinite(absolute)) return Number.isFinite(absolute) ? absolute : 0;
  const parts = Object.fromEntries(tunisClock.formatToParts(now).map(p=>[p.type,p.value]));
  const current = Number(parts.hour)*3600 + Number(parts.minute)*60 + Number(parts.second);
  const [h,m,s=0] = dailyEnd.split(':').map(Number);
  const end = h*3600+m*60+s;
  if (dailyStart) {
    const [sh,sm,ss=0] = dailyStart.split(':').map(Number);
    const start = sh*3600+sm*60+ss;
    if (start <= end ? current < start || current >= end : current < start && current >= end) return 0;
  }
  const untilDailyEnd = (end-current+86400)%86400;
  return Math.min(absolute,untilDailyEnd);
}
