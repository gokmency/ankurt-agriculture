export type Photo = { file: string; alt: string; page: string; by: string; license: string; licenseUrl: string };

const commons = 'https://commons.wikimedia.org/wiki/File:';
const p = (file: string, name: string, alt: string, by: string, licence: string): Photo => ({
  file, alt, by, page: commons + encodeURIComponent(name.replaceAll(' ', '_')),
  license: `CC ${licence.replace('/', ' ').toUpperCase().replace('BY SA', 'BY-SA')}`, licenseUrl: `https://creativecommons.org/licenses/${licence}/`,
});

export const photos: Record<string, Photo> = {
  yanartas: p('yanartas', "Chimera flames at night-1.jpg", 'Yanartaş’ta gece yanan alevler', 'Alexey Komarov', 'by-sa/4.0'),
  cirali: p('cirali', "Cirali - panoramio (2).jpg", 'Çıralı ile Tekirova arasındaki kıyıdan deniz', 'Tanya Dedyukhina', 'by/3.0'),
  olympos: p('olympos', "Cirali - panoramio (7).jpg", 'Çıralı kumsalının ucundaki kayalıklar', 'Tanya Dedyukhina', 'by/3.0'),
  phaselis: p('phaselis', "Phaselis August 2019 02.jpg", 'Phaselis’te çamların arasındaki kalıntılar', 'Лобачев Владимир', 'by-sa/4.0'),
  gelidonya: p('gelidonya', "Gelidonia Feneri - Antalya.jpg", 'Gelidonya Feneri, gece', 'Conscientia23', 'by-sa/4.0'),
  ovacik: p('ovacik', "Llycian way near Ölüdeniz 2021-11-05-1.jpg", 'Ölüdeniz üstünde Likya Yolu', 'Alexey Komarov', 'by-sa/4.0'),
  sarnic: p('sarnic', "Cistern on the lycian way near Ölüdeniz.jpg", 'Likya Yolu kenarında, ağaç altında bir sarnıç', 'Alexey Komarov', 'by-sa/4.0'),
  kayakoy: p('kayakoy', "Kayaköy 2.jpg", 'Kayaköy’ün boş taş evleri', 'Thecatcherintherye', 'by-sa/4.0'),
  kekova: p('kekova', "Kekova 7.jpg", 'Kekova kıyısındaki kalıntılar', 'Interfase', 'by-sa/4.0'),
  aperlai: p('aperlai', "Aperlae walls.jpg", 'Aperlai’nin sur kalıntıları', 'Alaexis', 'by-sa/4.0'),
  goynuk: p('goynuk', "Göynük Kanyon - panoramio (26).jpg", 'Göynük Kanyonu’nun kaya yatağı', 'Tanya Dedyukhina', 'by/3.0'),
  tahtali: p('tahtali', "Tahtal Dağı 06 02 2013 Gipfel mit Bey Dağları.jpg", 'Tahtalı zirvesinden karlı Beydağları', 'Volker Höhfeld', 'by-sa/4.0'),
  ulupinar: p('ulupinar', "Ulupınar 04 01 2012 Tahtalı Dağı.jpg", 'Ulupınar’dan karlı Tahtalı Dağı', 'Volker Höhfeld', 'by-sa/4.0'),
  termessos: p('termessos', "Термоссес.jpg", 'Termessos’ta sarmaşık kaplı merdivenler ve kapı', 'Vecelik', 'by-sa/4.0'),
  selge: p('selge', "Selge Theatre and countryside 5114.jpg", 'Selge tiyatrosunun duvarı ve teraslı tarlalar', 'Dosseman', 'by-sa/4.0'),
  duden: p('duden', "Upper Duden Falls.jpg", 'Yukarı Düden Şelalesi', 'Saffron Blaze', 'by-sa/3.0'),
  tabela: p('tabela', "Signs at Lycian Way.JPG", 'Üçağız yakınında Likya Yolu tabelaları', 'Wusel007', 'by-sa/3.0'),
};

const byRoute: Record<string, string> = {
  'cirali-yanartas-ulupinar': 'yanartas', 'cirali-tekirova-sahil': 'cirali', 'tekirova-phaselis': 'phaselis', 'karaoz-gelidonya-adrasan': 'gelidonya', 'adrasan-olympos': 'olympos',
  'ovacik-faralya': 'ovacik', 'kayakoy-oludeniz': 'kayakoy', 'aperlai-ucagiz': 'aperlai', 'ucagiz-andriake': 'kekova', 'gedelme-goynuk': 'goynuk',
  'beycik-tahtali': 'tahtali', 'beycik-ulupinar': 'ulupinar', termessos: 'termessos', 'koprulu-kanyon-selge': 'selge', 'lyrboton-duden': 'duden',
};
const byArticle: Record<string, string> = {
  'likya-yolu-isaretleri': 'tabela', 'likya-yolu-rehberi': 'tabela', 'likya-yolu-nereden-baslanir': 'ovacik', 'likya-yolu-su-rehberi': 'sarnic', 'yanartas-nerede-nasil-gidilir': 'yanartas', 'ulupinar-rehberi': 'ulupinar', 'faralya-rehberi': 'ovacik',
};

export const photoFor = (route: string): Photo | undefined => photos[byRoute[route]];
/** Yazıya fotoğraf: önce elle seçilen, sonra yazının tek konusu olan rotanınki. */
export const photoForArticle = (slug: string, routes: string[]): Photo | undefined => photos[byArticle[slug]] ?? (routes.length > 0 && routes.length <= 3 ? photoFor(routes[0]) : undefined);
