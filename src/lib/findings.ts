import fs from 'node:fs';
import path from 'node:path';
import { routes, type Route } from './routes';
import { months, num } from './text';

/**
 * Kendi verimizden çıkan bulgular. Sayılar derlemede hesaplanır, elle yazılmaz;
 * veri değişince cümle de değişir.
 */
export type Finding = {
  slug: string; title: string; description: string; question: string; answer: string;
  head: string[]; rows: (string | { href: string; text: string })[][]; caption: string;
  notes: string[]; how: string; limits: string[]; related: [string, string][];
};

/** Cümle içinde virgülle karışmasın diye tireli ad */
const dash = (r: Route) => r.name.replaceAll(', ', '-');
const cell = (r: Route) => ({ href: `/rotalar/${r.slug}/`, text: r.name });
const lower = (s: string) => s.toLocaleLowerCase('tr');
const and = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ve ${a[a.length - 1]}`);
const total = <T,>(l: T[], f: (x: T) => number) => l.reduce((s, x) => s + f(x), 0);

/** Likya Yolu üstünde ölçtüğümüz parçalar; Tahtalı zirvesi ana hattın dışında. */
const lycian = routes.filter((r) => r.trail === 'Likya Yolu' && r.slug !== 'beycik-tahtali');
const lycianKm = total(lycian, (r) => r.km);
const part = (k: 'path' | 'track' | 'road') => Math.round((total(lycian, (r) => (r.km * r.ground[k]) / 100) / lycianKm) * 100);

/** Başlangıç, haritadaki su noktaları ve bitiş arasındaki en uzun aralık */
export function longestDry(r: Route) {
  const stops = [0, ...r.waterPoints.map((w) => w.km), r.km].sort((a, b) => a - b);
  return stops.slice(1).map((to, i) => ({ from: stops[i], to, km: to - stops[i] })).reduce((a, b) => (b.km > a.km ? b : a));
}

/** Derneğin 37 ana hat etabı, Likya Yolu rehberindeki tablodan okunur. */
const stages = fs.readFileSync(path.join(process.cwd(), 'content/rehber/likya-yolu-rehberi.md'), 'utf8').split('\n')
  .filter((l) => /^\| \d+\.\d+ \|/.test(l))
  .map((l) => {
    const [no, name, km, , up] = l.split('|').slice(1, -1).map((c) => c.trim());
    const n = (s: string) => Number(s.replace(/ (km|m)$/, '').replace('.', '').replace(',', '.'));
    return { no, name, km: n(km), up: n(up) };
  });
if (stages.length !== 37) throw new Error(`Likya Yolu etap tablosu okunamadı: ${stages.length}`);
const stageKm = total(stages, (s) => s.km);
const stageUp = total(stages, (s) => s.up);
const EVEREST = 8849;
const steep = [...stages].sort((a, b) => b.up / b.km - a.up / a.km);
const bigDays = [...stages].sort((a, b) => b.up - a.up);

const fair = (r: Route) => r.verdicts.flatMap((v, m) => (v === 'uygun' ? [m] : []));
const open = (r: Route) => fair(r).filter((m) => !r.ban.includes(m));
const seasons = [...routes].sort((a, b) => open(b).length - open(a).length || fair(b).length - fair(a).length);
const common = months.flatMap((n, m) => (routes.filter((r) => open(r).includes(m)).length > routes.length / 2 ? [lower(n)] : []));
const never = routes.filter((r) => open(r).length === 0);
const dry = routes.map((r) => ({ r, d: longestDry(r) })).sort((a, b) => b.d.km - a.d.km);
const none = routes.filter((r) => r.waterPoints.length === 0);

export const findings: Finding[] = [
  {
    slug: 'likya-yolu-patika-orani',
    title: 'Likya Yolu’nun yüzde kaçı gerçekten patika?',
    description: `Likya Yolu’nda ölçtüğümüz ${num(Math.round(lycianKm))} kilometrenin zemin dökümü: patika, orman yolu ve araç yolu payları, parça parça tablo ve yöntem.`,
    question: 'Likya Yolu’nun ne kadarı patika, ne kadarı asfalt?',
    answer: `Likya Yolu üzerinde ölçtüğümüz ${lycian.length} parçada, toplam ${num(Math.round(lycianKm))} kilometrenin %${part('path')} kadarı patika, %${part('track')} kadarı orman ya da toprak yol, %${part('road')} kadarı araç yolu. Yani yaklaşık her on kilometrenin dördünde patikada değil, yolda yürüyorsunuz.`,
    head: ['Parça', 'Mesafe', 'Patika', 'Orman ya da toprak yol', 'Araç yolu'],
    rows: [...lycian].sort((a, b) => b.ground.path - a.ground.path).map((r) => [cell(r), `${num(r.km)} km`, `%${r.ground.path}`, `%${r.ground.track}`, `%${r.ground.road}`]),
    caption: 'Patika payı en yüksek parçadan en düşüğe',
    notes: [
      'Patika payı bir parçadan diğerine çok değişiyor. Taşlı patikada yürümek isteyen biri tablonun üstünden, düzgün zemin arayan biri altından seçebilir.',
      'Araç yolu payı kötü bir gün demek değil; köy geçişleri ve kıyı yolları da bu gruba giriyor. Payı yüksek bir parçada sert zeminde daha çok adım atarsınız, ayakkabınızı buna göre seçin.',
    ],
    how: 'Her rotanın çizgisini OpenStreetMap yol ağı üzerinde izledik ve her parçayı haritadaki yol türüne göre üç gruba ayırdık. Toplam pay, rotaların kilometresiyle ağırlıklandırıldı; uzun rota sonucu kısa rotadan daha çok etkiler.',
    limits: ['Likya Yolu’nun tamamını değil, günlük yürüyüş olarak ölçtüğümüz parçaları kapsar. 445 kilometrelik ana hattın kalan bölümünde oran farklı olabilir.', 'Haritada yolu çizen gönüllü yanlış tür girdiyse sonuç da yanlış olur.', 'Yüzdeler yuvarlandığı için toplamları 99 ya da 101 çıkabilir.'],
    related: [['/rehber/likya-yolu-rehberi/', 'Likya Yolu rehberi'], ['/araclar/', 'Rota araçları']],
  },
  {
    slug: 'antalya-yuruyus-mevsimi-kac-ay',
    title: 'Antalya’da yürüyüş mevsimi aslında kaç ay?',
    description: `${routes.length} rotada hava ile 2026 orman giriş yasağını üst üste koyduk. Hangi rota kaç ay yürünebiliyor, yasak hangi iyi ayları götürüyor, tabloda.`,
    question: 'Antalya’da yılın kaç ayı yürünür?',
    answer: `Hava ile 2026 orman giriş yasağı birlikte bakılınca Antalya çevresindeki rotaların çoğunda ${common.length} ay kalıyor: ${and(common)}. ${routes.length} rotadan ${routes.filter((r) => open(r).length === common.length).length} tanesinde uygun ay sayısı bu.${never.length ? ` ${and(never.map(dash))} rotasında ise havanın uygun olduğu bütün aylar yasak dönemine düşüyor.` : ''}`,
    head: ['Rota', 'Havası uygun ay', 'Yasak dışında kalan', 'Hangi aylar'],
    rows: seasons.map((r) => [cell(r), String(fair(r).length), String(open(r).length), open(r).length ? and(open(r).map((m) => lower(months[m]))) : 'yok']),
    caption: 'Uygun ay sayısına göre rotalar',
    notes: [
      `Yalnız havaya bakan bir takvim mayıs ile ekimi de önerir. Havası mayısta ${routes.filter((r) => fair(r).includes(4)).length}, ekimde ${routes.filter((r) => fair(r).includes(9)).length} rotada uygun. 2026’da bu iki ayda hem havası uygun hem de yasak dışında kalan rotamız yoktu.`,
      'Yasak dönemi her patikanın kapalı olduğu anlamına gelmiyor. 2026 listesinde Likya Yolu’nun Geyikbayırı ile Çıralı arası adıyla istisna sayıldı. Bu tabloda temkinli olanı seçtik ve yasak dönemindeki ayların hepsini düştük.',
    ],
    how: 'Bir ayın havasını, rotanın yüksekliğine göre düzeltilmiş 2001-2025 NASA POWER verisiyle ve son 25 yılın o aydaki en yüksek sıcaklığıyla değerlendirdik. Rekoru 33 derecenin altında kalan ve ortalama 170 milimetreden az yağış alan ay uygun sayıldı; 1.700 metreyi geçen rotalarda soğuk aylar ayrıca elendi. Sonra valiliklerin 2026 kararındaki ayları çıkardık: Antalya’da mayıs-ekim, Muğla ve Isparta’da kendi tarihleri.',
    limits: ['Ortalama hava bir günün tahmini değildir. Uygun görünen ayda fırtına, uygun görünmeyen ayda güzel bir gün olabilir.', '2027 kararı 29 Aralık 2026’da yayımlanmamıştı. Tarihler değişirse tablo da değişir.', 'Ay tam sayılır; ayın bir günü yasağa giriyorsa bütün ay yasaklı kabul edilir.'],
    related: [['/rehber/orman-giris-yasagi-antalya/', 'Orman giriş yasağı ve istisnalar'], ['/aylar/', 'Ay ay yürüyüş']],
  },
  {
    slug: 'rotalarda-susuz-mesafe',
    title: 'Hangi rotada en uzun susuz mesafe var?',
    description: `${routes.length} rotada haritadaki su noktaları arasındaki en uzun aralığı ölçtük. En uzun boşluk ${num(Math.round(dry[0].d.km * 10) / 10)} km. Rota rota tablo ve ne kadar su taşınacağı.`,
    question: 'Antalya rotalarında su bulmadan en çok ne kadar yürünür?',
    answer: `En uzun susuz aralık ${dash(dry[0].r)} rotasında: haritada ${num(Math.round(dry[0].d.km * 10) / 10)} kilometre boyunca su noktası yok. Onu ${num(Math.round(dry[1].d.km * 10) / 10)} kilometreyle ${dash(dry[1].r)} izliyor. ${none.length} rotada ise haritaya işlenmiş hiç su noktası bulunmuyor: ${and(none.map(dash))}.`,
    head: ['Rota', 'Mesafe', 'Haritadaki su noktası', 'En uzun susuz aralık', 'Aralığın yeri'],
    rows: dry.map(({ r, d }) => [cell(r), `${num(r.km)} km`, String(r.waterPoints.length), `${num(Math.round(d.km * 10) / 10)} km`, `${num(Math.round(d.from * 10) / 10)}. km ile ${num(Math.round(d.to * 10) / 10)}. km arası`]),
    caption: 'En uzun susuz aralıktan en kısasına',
    notes: [
      'Aralığın uzunluğu kadar yeri de önemli. Rotanın sonuna denk gelen bir boşlukta, son su noktasında şişeleri doldurmayı unutmak günün en zor saatini susuz geçirmek demek.',
      'Haritada görünen her nokta güvenilir değil. Kaynakların ve sarnıçların bir bölümü yazın kurur. Yaz sonunda tabloyu iyimser kabul edin ve suyu baştan taşıyın.',
    ],
    how: 'Rotanın başlangıcını, OpenStreetMap’te rota çevresindeki çeşme, kaynak ve kuyuları ve bitişi sıraya dizdik; art arda iki nokta arasındaki en uzun mesafeyi aldık. Başlangıçta ve bitişte su bulunduğunu varsaydık.',
    limits: ['Haritaya işlenmemiş bir çeşme varsa gerçek aralık daha kısadır.', 'Kurumuş ya da içilmeyen kaynaklar varsa gerçek aralık daha uzundur.', 'Yoldaki kafe ve marketler sayılmadı.'],
    related: [['/araclar/', 'Su hesaplayıcı'], ['/rotalar/', 'Bütün rotalar']],
  },
  {
    slug: 'likya-yolu-toplam-tirmanis',
    title: 'Likya Yolu’nda toplam kaç metre tırmanılır?',
    description: `37 ana hat etabının çıkışlarını topladık: ${num(stageUp)} m. En dik ve en çok tırmanan etaplar, kilometre başına çıkış ve Everest’le karşılaştırma.`,
    question: 'Likya Yolu’nda toplam ne kadar tırmanış var?',
    answer: `Likya Yolu’nun 37 ana hat etabında toplam çıkış ${num(stageUp)} metre. Bu, deniz seviyesinden Everest’in tepesine yaklaşık ${num(Math.round((stageUp / EVEREST) * 10) / 10)} kez çıkmaya denk. Kilometre başına ortalama ${num(Math.round(stageUp / stageKm))} metre tırmanılıyor. En çok çıkış ${bigDays[0].no} numaralı etapta: ${num(bigDays[0].up)} metre.`,
    head: ['Etap', 'Nereden nereye', 'Mesafe', 'Çıkış', 'Kilometre başına çıkış'],
    rows: steep.slice(0, 15).map((s) => [s.no, s.name, `${num(s.km)} km`, `${num(s.up)} m`, `${num(Math.round(s.up / s.km))} m`]),
    caption: 'Kilometre başına en çok tırmanan 15 etap',
    notes: [
      'Toplam rakam büyük görünse de günlere bölününce makul. Yolu 37 güne yayan biri günde ortalama ' + num(Math.round(stageUp / 37)) + ' metre tırmanır.',
      `En dik etap en çok tırmanan etap olmayabilir. ${steep[0].no} numaralı etap kilometrede ${num(Math.round(steep[0].up / steep[0].km))} metre kazandırıyor ama ${num(steep[0].km)} kilometre sürüyor. Plan yaparken iki sayıya birlikte bakın.`,
    ],
    how: 'Kültür Rotaları Derneği’nin etap sayfasındaki 37 ana hat etabının çıkış ve mesafe değerlerini topladık. Değerler Aralık 2026’da okundu. Seçenekli etaplar toplama girmedi. Everest için 8.849 metre alındı.',
    limits: ['Değerler derneğin GPS kaydından gelir, bizim ölçümümüz değildir.', 'Yolu ters yönde yürürseniz çıkışlar inişe döner ve toplam değişir.', 'GPS kayıtlarında toplam çıkış, kaydın nasıl yumuşatıldığına göre farklı çıkabilir.'],
    related: [['/rehber/likya-yolu-rehberi/', '37 etabın tam tablosu'], ['/yontem/', 'Kendi rotalarımızı nasıl ölçüyoruz']],
  },
];
export const getFinding = (slug: string) => findings.find((f) => f.slug === slug)!;
