const KM = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
const KM_EN = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });

export const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'] as const;
export const monthSlugs = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'] as const;
/** “ocakta”, “eylülde” gibi bulunma hali */
export const monthsIn = ['ocakta', 'şubatta', 'martta', 'nisanda', 'mayısta', 'haziranda', 'temmuzda', 'ağustosta', 'eylülde', 'ekimde', 'kasımda', 'aralıkta'] as const;

export const num = (v: number) => KM.format(v);
export const numEn = (v: number) => KM_EN.format(v);

/** Dakikayı “2 saat 15 dk” biçiminde yazar. */
export function duration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h ? `${h} saat` : '', m ? `${m} dk` : ''].filter(Boolean).join(' ');
}

export function durationEn(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
}

export function isoDuration(min: number) {
  return `PT${Math.floor(min / 60)}H${min % 60}M`;
}

export function dateTr(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

export function slugify(s: string) {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  return s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => map[c])
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Soru eki, son ünlüye uyar: Kabak Koyu mu, Faralya mı, Çıralı mı, Termessos turu mu */
export function ask(name: string) {
  const v = [...name.toLocaleLowerCase('tr')].reverse().find((c) => 'aıoueiöü'.includes(c)) ?? 'e';
  return `${name} ${'aı'.includes(v) ? 'mı' : 'ou'.includes(v) ? 'mu' : 'öü'.includes(v) ? 'mü' : 'mi'}`;
}
