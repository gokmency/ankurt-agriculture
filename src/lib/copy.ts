import { getRegion, type Route } from './routes';
import { dayPlan, roundTrip } from './months';
import { duration, months, monthsIn, num } from './text';
import { clock } from './walk';

const low = (s: string) => s.toLocaleLowerCase('tr');
export const listTr = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ve ${a[a.length - 1]}`);

/** Sayfa başlığı: “Tekirova, Phaselis yürüyüşü”, “Termessos yürüyüş turu”. */
export const walkTitle = (name: string) => (name.endsWith(' turu') ? `${name.slice(0, -5)} yürüyüş turu` : `${name} yürüyüşü`);

/** Rotayı tek başına anlatan iki cümle. */
export function routeAnswer(r: Route) {
  return `${r.name} yürüyüşü ${num(r.km)} kilometre, molasız ${duration(r.minutes)} sürüyor ve ${num(r.up)} metre çıkış istiyor. Zorluğu ${low(r.level)}, hava için en iyi aylar ${listTr(r.bestMonths.map((m) => low(months[m])))}.`;
}

export function routeFaq(r: Route) {
  const best = r.bestMonths.map((m) => low(months[m]));
  const w = r.waterPoints.length;
  const list = [
    { q: `${r.name} yürüyüşü kaç km ve kaç saat sürer?`, a: `${r.name} yürüyüşü ${num(r.km)} km ve molasız ${duration(r.minutes)} sürer. ${r.loop ? 'Rota başladığı yerde biter.' : `Aynı yoldan yürüyerek dönülürse toplam ${num(r.km * 2)} km ve ${duration(roundTrip(r))} olur.`}` },
    { q: `${r.name} rotası zor mu?`, a: `${r.name} rotasının zorluğu ${low(r.level)}. Toplam ${num(r.up)} metre çıkış ve ${num(r.down)} metre iniş var, en yüksek nokta ${num(r.max)} metre.${r.technical ? ` ${r.technical}.` : ''}` },
    { q: `${r.name} hangi ayda yürünür?`, a: `Hava ve orman giriş yasağı birlikte düşünülünce ${r.name} için uygun aylar ${listTr(best)}. Temmuzda 25 yılın en yüksek sıcaklığı ${r.climate[6].peak} derece, ocakta ortalama ${r.climate[0].mean} derece.` },
    { q: `${r.name} yolunda su var mı?`, a: `${w ? `Haritada ${w} su noktası işaretli, ama akıp akmadıkları mevsime göre değişir. ` : 'Haritada işaretli su noktası yok. '}${r.water}` },
    { q: `${r.name} rotasına arabasız gidilir mi?`, a: r.transport },
  ];
  if (r.kids) list.push({ q: `${r.name} çocukla yürünür mü?`, a: `Evet, ${r.name} çocukla yürünebilecek rotalardan biri: ${num(r.km)} km ve ${num(r.up)} metre çıkış. ${r.warnings[0]}` });
  return list;
}

export function monthAnswer(r: Route, m: number) {
  const c = r.climate[m];
  const p = dayPlan(r, m);
  const v = r.verdicts[m];
  const head = v === 'uygun' ? `${r.name} ${monthsIn[m]} yürünür` : v === 'dikkat' ? `${r.name} ${monthsIn[m]} dikkatle yürünür` : `${r.name} ${monthsIn[m]} önerilmez`;
  const ban = r.ban.includes(m) ? ' 2026’da bu ay ormana giriş yasağı vardı ve yalnız istisna listesindeki parkurlar açıktı, çıkmadan önce valilik kararını kontrol edin.' : '';
  return `${head}: ortalama sıcaklık ${c.mean} derece, 25 yılın en yükseği ${c.peak} derece, aylık yağış ${c.rain} mm. Gün ${duration(p.daylight)} sürer${p.fits ? `, bir saat molayla en geç ${clock(p.latest)} gibi çıkmak gerekir` : ', rota tek günde sığmaz'}.${ban}`;
}

export function monthReasons(r: Route, m: number) {
  const c = r.climate[m];
  const out: string[] = [];
  if (c.peak >= 38) out.push(`Son 25 yılda bu ay ${c.peak} derece görülmüş. Sıcak dalgasında gölgesiz tırmanış sıcak çarpması riski taşır.`);
  else if (c.peak >= 33) out.push(`Uç günlerde sıcaklık ${c.peak} dereceye çıkabiliyor. Sıcak bir güne denk gelirseniz güneş doğarken başlayıp öğleden önce bitirin.`);
  else if (c.peak >= 28) out.push(`Uç günlerde ${c.peak} derece görülmüş. Sıcak bir günde öğle saatlerinde uzun mola verin.`);
  else out.push(`Bu ay 25 yılda en fazla ${c.peak} derece görülmüş, tırmanırken bunalmazsınız.`);
  if (c.rain >= 170) out.push(`Ay boyunca ${c.rain} mm yağış düşüyor. Dere geçişleri yükselir, taş kayar; yağıştan sonraki gün çıkmayın.`);
  else if (c.rain >= 70) out.push(`${c.rain} mm yağış, yani birkaç yağışlı gün demek. Yağmurluk çantada olsun.`);
  else if (c.rain >= 30) out.push(`Yağış az, ${c.rain} mm. Kısa sağanak ihtimaline karşı hafif bir yağmurluk yeter.`);
  else out.push(`Neredeyse hiç yağmaz (${c.rain} mm). Sarnıç ve pınarların kuru olma ihtimali yüksek.`);
  if (r.max > 1700 && c.mean <= 9) out.push(`Yukarıda ortalama ${c.mean} derece, geçitte ve zirvede kar ile buz olabilir. Kış dağcılığı deneyimi yoksa bekleyin.`);
  if (c.mean <= 8 && r.max <= 1700) out.push(`Ortalama ${c.mean} derece, durunca üşürsünüz. Rüzgâr kesen bir kat alın.`);
  return out;
}

export function compareAnswer(a: Route, b: Route) {
  const short = a.minutes <= b.minutes ? a : b;
  const long = short === a ? b : a;
  const flat = a.up <= b.up ? a : b;
  const same = a.level === b.level;
  return `${short.name} daha kısa: ${num(short.km)} km ve ${duration(short.minutes)}. ${long.name} ise ${num(long.km)} km ve ${duration(long.minutes)}. ${flat.up === (flat === a ? b : a).up ? 'Çıkışları aynı.' : `Daha az tırmanan ${flat.name}, ${num(flat.up)} metre çıkış var.`} ${same ? `İkisinin zorluğu da ${low(a.level)}.` : `Zorluk ${a.name} için ${low(a.level)}, ${b.name} için ${low(b.level)}.`}`;
}

export const regionName = (r: Route) => getRegion(r.region).name;
