export const site = {
  name: 'Ankurt',
  url: 'https://ankurt.com',
  tagline: 'Antalya doğa rotaları rehberi',
  description:
    'Antalya, Kaş, Kemer ve Fethiye çevresinde yürüyüş rotaları: mesafe, süre, zorluk, su, ulaşım, ay ay hava ve ücretsiz GPX dosyaları.',
  /** Sitenin en son genel güncellemesi. Tek tek sayfaların tarihi src/lib/dates.ts içindedir. */
  updated: '2026-12-28',
  email: 'iletisim@grainzdigital.com',
  whatsapp: '905362592001',
  whatsappLabel: '+90 536 259 20 01',
  owner: { name: 'Grainz Digital', url: 'https://www.grainzdigital.com/' },
  /** Siteden sorumlu kişi. Yalnız hakkında sayfasında ve o sayfanın yapısal verisinde geçer. */
  editor: { name: 'Burak Gökmen Çelik', url: 'https://www.gokmens.com/about', profile: 'https://www.grainzdigital.com/ekip/burak-gokmen-celik' },
} as const;

/**
 * Deneysel sayfa kümeleri. Her biri ayrı site haritasında durur; işe yaramayan
 * küme burada false yapılınca sayfaları noindex olur ve site haritasından çıkar.
 */
export const experiments = {
  /** 29 Aralık 2026’da kapatıldı: sayfalar ziyaretçiye açık, arama dizinine kapalı. */
  routeMonths: false,
  comparisons: true,
  english: true,
} as const;

/** IndexNow doğrulama anahtarı. Gizli değildir, public klasöründe yayımlanır. */
export const indexNowKey = 'c41b7f0e92d84a6fb35e7d1a08c96f24';
