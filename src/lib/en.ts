import type { Route } from './routes';
import { durationEn, numEn } from './text';
import type { Level } from './walk';

export const levelEn: Record<Level, string> = { Kolay: 'Easy', Orta: 'Moderate', Zor: 'Hard', 'Çok zor': 'Very hard' };
export const monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const verdictEn = { uygun: 'good', dikkat: 'with care', önerilmez: 'not advised' } as const;
export const answerEn = (r: Route) =>
  `${r.en.name} is a ${numEn(r.km)} km walk that takes about ${durationEn(r.minutes)} without breaks, with ${numEn(r.up)} m of ascent and ${numEn(r.down)} m of descent. It is rated ${levelEn[r.level].toLowerCase()}. The best months for weather are ${r.bestMonths.map((m) => monthsEn[m]).join(', ')}.`;

const listEn = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

/** Rota sayfasının İngilizce soru cevapları; sayılar rotanın verisinden gelir. */
export function routeFaqEn(r: Route) {
  const w = r.waterPoints.length;
  return [
    { q: `How long is the ${r.en.name} hike?`, a: `${numEn(r.km)} km, or about ${durationEn(r.minutes)} of walking without breaks. It climbs ${numEn(r.up)} m and descends ${numEn(r.down)} m.${r.loop ? ' It is a loop.' : ' It is a one-way walk, so plan your transport back.'}` },
    { q: `Is it difficult?`, a: `We grade it ${levelEn[r.level].toLowerCase()}. The highest point is ${numEn(r.max)} m and ${r.ground.path}% of the way is footpath. ${r.en.warning}` },
    { q: `When is the best time to go?`, a: `${listEn(r.bestMonths.map((m) => monthsEn[m]))}, going by weather and the 2026 forest-entry dates together. July has reached ${r.climate[6].peak} °C here in the last 25 years; January averages ${r.climate[0].mean} °C.` },
    { q: `Is there water on the way?`, a: w ? `The map shows ${w} water point${w > 1 ? 's' : ''}, but many are springs or cisterns that dry up in summer. Carry what you need from the start.` : 'No water point is marked on the map. Carry all you need from the start.' },
    { q: `How do you get there without a car?`, a: r.en.transport },
    { q: `Is there an entrance fee?`, a: r.en.access },
  ];
}
