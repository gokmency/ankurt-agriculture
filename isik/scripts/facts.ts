/** Yazarlar için rota özetini yazdırır: npx tsx scripts/facts.ts */
import { routes, getRegion } from '../src/lib/routes';
import { duration, months, num } from '../src/lib/text';

for (const r of routes) {
  console.log(`\n## ${r.slug}: ${r.name}\nBölge: ${getRegion(r.region).name}. ${num(r.km)} km, ${duration(r.minutes)}, çıkış ${r.up} m, iniş ${r.down} m, en alçak ${r.min} m, en yüksek ${r.max} m, zorluk ${r.level}. Zemin: %${r.ground.path} patika, %${r.ground.track} orman/toprak yol, %${r.ground.road} araç yolu. İşaretli hat payı %${r.marked}.`);
  console.log(`Özet: ${r.summary}\nÖne çıkan: ${r.highlights.join('; ')}\nUyarı: ${r.warnings.join(' ')}\nSu: ${r.water} Haritadaki noktalar: ${r.waterPoints.map((w) => `${w.km} km ${w.label}`).join('; ') || 'yok'}\nUlaşım: ${r.transport}\nGiriş: ${r.access}\nUygun aylar (hava uygun ve orman yasağı dışında): ${r.bestMonths.map((m) => months[m]).join(', ')}`);
  console.log(`Aylık ortalama/en yüksek/yağış: ${r.climate.map((c, i) => `${months[i]} ${c.mean}/${c.peak}/${c.rain}`).join(', ')}`);
  console.log(`Kaynak: ${r.sources.map((s) => s.join(' | ')).join(' ; ')}`);
}
