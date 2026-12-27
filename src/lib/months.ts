import { routes, type Route } from './routes';
import { sunTimes, waterLitres, walkMinutes } from './walk';

/** Ayın 15’inde gün ışığı ve en geç çıkış. */
export function dayPlan(r: Route, m: number) {
  const sun = sunTimes(new Date(2027, m, 15, 12), r.center[0], r.center[1]);
  const latest = Math.floor((sun.set - 60 - r.minutes - 60) / 5) * 5;
  return { ...sun, daylight: Math.floor((sun.set - sun.rise) / 5) * 5, latest, fits: latest >= sun.rise, water: waterLitres(r.minutes, r.climate[m].peak) };
}

export type RoundTrip = { minutes: number };
export const roundTrip = (r: Route) => r.minutes + (r.loop ? 0 : walkMinutes(r.km, r.down, r.up));

const rank = { uygun: 0, dikkat: 1, önerilmez: 2 } as const;
/** Bir ayda rotaların sırası: önce hava, sonra yasak, sonra ılık olana yakınlık. */
export function rankFor(m: number, list: Route[] = routes) {
  const score = (r: Route) => rank[r.verdicts[m]] * 100 + (r.ban.includes(m) ? 50 : 0) + Math.abs(r.climate[m].mean - 16);
  return [...list].sort((a, b) => score(a) - score(b));
}

export const verdictClass = (v: string) => `v-${v === 'önerilmez' ? 'onerilmez' : v}`;
