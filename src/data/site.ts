export const site = {
  name: 'Ankurt',
  url: 'https://ankurt.com',
  tagline: 'Antalya doğa rotaları rehberi',
  description:
    'Antalya, Kaş, Kemer ve Fethiye çevresinde yürüyüş rotaları: mesafe, süre, zorluk, su, ulaşım, ay ay hava ve ücretsiz GPX dosyaları.',
  updated: '2026-12-28',
  email: 'iletisim@grainzdigital.com',
  whatsapp: '905362592001',
  whatsappLabel: '+90 536 259 20 01',
  owner: { name: 'Grainz Digital', url: 'https://grainzdigital.com' },
} as const;

/**
 * Deneysel sayfa kümeleri. Her biri ayrı site haritasında durur; işe yaramayan
 * küme burada false yapılınca sayfaları noindex olur ve site haritasından çıkar.
 */
export const experiments = {
  routeMonths: true,
  comparisons: true,
  english: true,
} as const;

/** IndexNow doğrulama anahtarı. Gizli değildir, public klasöründe yayımlanır. */
export const indexNowKey = 'c41b7f0e92d84a6fb35e7d1a08c96f24';
