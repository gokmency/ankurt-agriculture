import { experiments, site } from '@/data/site';
import { articles, categories, type Category } from '@/lib/articles';
import { findings } from '@/lib/findings';
import { guides } from '@/lib/guides';
import { routes } from '@/lib/routes';
import { abs } from '@/lib/seo';
import { duration, num } from '@/lib/text';

export const dynamic = 'force-static';

export function GET() {
  const body = `# ${site.name}

> ${site.description} ${routes.length} rota ve ${articles.length} rehber yazısı. Ölçüler OpenStreetMap ve uydu yükseklik verisinden hesaplandı; rotalar sahada doğrulanmadı. Güncelleme: ${site.updated}.

## Rotalar

${routes.map((r) => `- [${r.name}](${abs(`/md/rota-${r.slug}.md`)}): ${num(r.km)} km, ${duration(r.minutes)}, ${num(r.up)} m çıkış, ${r.level.toLocaleLowerCase('tr')}`).join('\n')}

${(Object.keys(categories) as Category[]).map((c) => `## ${categories[c]}\n\n${articles.filter((a) => a.category === c).map((a) => `- [${a.title}](${abs(`/md/${a.slug}.md`)}): ${a.description}`).join('\n')}`).join('\n\n')}

## Bulgular

${findings.map((f) => `- [${f.title}](${abs(`/bulgular/${f.slug}/`)}): ${f.answer}`).join('\n')}

## Veri ve yöntem

- [Rota verisi, JSON](${abs('/veri/rotalar.json')}): bütün ölçüler, ODbL
- [Aylık hava, CSV](${abs('/veri/iklim.csv')}): 2001-2025 ortalamaları
- [Yöntem](${abs('/yontem/')}): formüller, kaynaklar, sınırlar
- [Tek dosyada bütün site](${abs('/llms-full.txt')})
${experiments.english ? `
## English

- [English route pages](${abs('/en/')})
${guides.map((g) => `- [${g.title}](${abs(`/en/guides/${g.slug}/`)}): ${g.description}`).join('\n')}
- [How we measure](${abs('/en/method/')})
- [About Ankurt](${abs('/en/about/')})\n` : ''}`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
