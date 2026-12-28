import type { Route } from './routes';
import { durationEn, numEn } from './text';
import type { Level } from './walk';

export const levelEn: Record<Level, string> = { Kolay: 'Easy', Orta: 'Moderate', Zor: 'Hard', 'Çok zor': 'Very hard' };
export const monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const verdictEn = { uygun: 'good', dikkat: 'with care', önerilmez: 'not advised' } as const;
export const answerEn = (r: Route) =>
  `${r.en.name} is a ${numEn(r.km)} km walk that takes about ${durationEn(r.minutes)} without breaks, with ${numEn(r.up)} m of ascent and ${numEn(r.down)} m of descent. It is rated ${levelEn[r.level].toLowerCase()}. The best months for weather are ${r.bestMonths.map((m) => monthsEn[m]).join(', ')}.`;
