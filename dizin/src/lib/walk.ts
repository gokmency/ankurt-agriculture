/** Yürüyüş hesapları. Tarayıcıda da çalışır, dosya okumaz. */

/** DIN 33466: 4 km/s yatay, 300 m/s çıkış, 500 m/s iniş; büyük olan artı küçüğün yarısı. Çeyrek saate yukarı yuvarlanır. */
export function walkMinutes(km: number, up: number, down: number) {
  const flat = km / 4;
  const steep = up / 300 + down / 500;
  const hours = Math.max(flat, steep) + Math.min(flat, steep) / 2;
  return Math.ceil((hours * 60) / 15) * 15;
}

export const levels = ['Kolay', 'Orta', 'Zor', 'Çok zor'] as const;
export const levelsEn = ['Easy', 'Moderate', 'Hard', 'Very hard'] as const;
export type Level = (typeof levels)[number];

/** Efor puanı: kilometre + her 100 metre çıkış için 1 puan. */
export const effort = (km: number, up: number) => km + up / 100;

export function levelOf(km: number, up: number, technical = false): Level {
  const e = effort(km, up);
  const base = e < 8 ? 0 : e < 17 ? 1 : e < 27 ? 2 : 3;
  return levels[Math.min(3, base + (technical ? 1 : 0))];
}

/** Kişi başı litre: saatte 0,5 L; gün içi en yüksek sıcaklık 28° ve üstünde 0,75 L; 35° ve üstünde 1 L. */
export function waterLitres(min: number, peak: number) {
  const rate = peak >= 35 ? 1 : peak >= 28 ? 0.75 : 0.5;
  return Math.max(1, Math.round((min / 60) * rate * 2) / 2);
}

export type MonthVerdict = 'uygun' | 'dikkat' | 'önerilmez';

/** Ay değerlendirmesi: aylık en yüksek sıcaklık, yağış ve rotanın tepe yüksekliğine göre. */
export function monthVerdict(m: { mean: number; peak: number; rain: number }, max: number): MonthVerdict {
  if (m.peak >= 38 || (max > 1700 && m.mean <= 5)) return 'önerilmez';
  if (m.peak >= 33 || m.rain >= 170 || (max > 1700 && m.mean <= 9)) return 'dikkat';
  return 'uygun';
}

/** 2026 valilik kararlarına göre ormana giriş yasağı ayları (0 = ocak). Her yıl yeniden ilan edilir. */
export const forestBan = {
  antalya: [4, 5, 6, 7, 8, 9],
  mugla: [5, 6, 7, 8, 9],
  isparta: [5, 6, 7, 8, 9, 10],
} as const;
export type Province = keyof typeof forestBan;

/** Gün batımı, yerel saat (UTC+3) dakika cinsinden. NOAA yaklaşık denklemi. */
export function sunTimes(date: Date, lat: number, lon: number) {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const day = (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 864e5;
  const g = ((2 * Math.PI) / 365) * (day - 1 + 0.5);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const rad = Math.PI / 180;
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
  const noon = 720 - 4 * lon - eq + 180;
  return { rise: Math.round(noon - ha * 4), set: Math.round(noon + ha * 4) };
}

export const clock = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}.${String(Math.round(min) % 60).padStart(2, '0')}`;
