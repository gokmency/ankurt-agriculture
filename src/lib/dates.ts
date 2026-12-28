import { site } from '@/data/site';

/**
 * İçeriği gerçekten değişen sayfaların tarihi. Site haritası, yapısal veri ve
 * sayfadaki “son güncelleme” buradan okur. Yalnız küçük kod ya da görünüm
 * değişikliğinde tarih yazmayın.
 */
const changed: Record<string, string> = {
  '/hakkimizda/': '2026-12-29',
  '/gizlilik/': '2026-12-29',
  '/yontem/': '2026-12-29',
  '/rotalar/cirali-yanartas-ulupinar/': '2026-12-29',
  '/rotalar/cirali-tekirova-sahil/': '2026-12-29',
  '/rotalar/adrasan-olympos/': '2026-12-29',
  '/rotalar/ovacik-faralya/': '2026-12-29',
  '/rotalar/faralya-kabak/': '2026-12-29',
  '/rotalar/aperlai-ucagiz/': '2026-12-29',
  '/rotalar/gedelme-goynuk/': '2026-12-29',
  '/rotalar/termessos/': '2026-12-29',
  '/rotalar/koprulu-kanyon-selge/': '2026-12-29',
  '/rotalar/lyrboton-duden/': '2026-12-29',
  '/rotalar/yazili-kanyon/': '2026-12-29',
  '/veri/': '2026-12-29',
  '/isletmeler/': '2026-12-29',
  '/rota-karti/': '2026-12-29',
};

/** Aynı gün topluca değişen bölümler */
const sections: [string, string][] = [['/en/', '2026-12-29'], ['/bulgular/', '2026-12-29']];

export const updatedOf = (path: string) => changed[path] ?? sections.find(([p]) => path.startsWith(p))?.[1] ?? site.updated;
export const latest = (dates: string[]) => dates.reduce((a, b) => (a > b ? a : b), site.updated);
