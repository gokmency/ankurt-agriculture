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
};

export const updatedOf = (path: string) => changed[path] ?? site.updated;
export const latest = (dates: string[]) => dates.reduce((a, b) => (a > b ? a : b), site.updated);
