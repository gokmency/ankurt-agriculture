import { site } from '@/data/site';
import { updatedOf } from './dates';
import { climateTable, routeTable, waterTable, type Article } from './articles';
import { routeAnswer, routeFaq } from './copy';
import { getRegion, routes, type Route } from './routes';
import { abs } from './seo';
import { duration, num } from './text';

const full = (md: string) => md.replace(/\]\(\//g, `](${site.url}/`);

export const articleMd = (a: Article) => full(`# ${a.title}\n\nKaynak: ${abs(`/rehber/${a.slug}/`)}\nGüncelleme: ${a.updated}\n\n**${a.question}** ${a.answer}\n\n${a.markdown.trim()}\n\n## Kaynaklar\n\n${a.sources.map((s) => `- [${s.label}](${s.url})`).join('\n')}\n`);

export const routeMd = (r: Route) => full(`# ${r.name} yürüyüş rotası

Kaynak: ${abs(`/rotalar/${r.slug}/`)}
Güncelleme: ${updatedOf(`/rotalar/${r.slug}/`)}
Durum: ${r.verified ? `${r.verified.date} tarihinde sahada doğrulandı` : 'Harita verisinden ölçüldü, sahada doğrulanmadı'}

${routeAnswer(r)}

- Bölge: ${getRegion(r.region).name}
- Mesafe: ${num(r.km)} km
- Süre (molasız): ${duration(r.minutes)}
- Çıkış ve iniş: ${num(r.up)} m, ${num(r.down)} m
- En yüksek nokta: ${num(r.max)} m
- Zorluk: ${r.level}
- Zemin: %${r.ground.path} patika, %${r.ground.track} orman ya da toprak yol, %${r.ground.road} araç yolu
- Başlangıç koordinatı: ${r.start.join(', ')}
- GPX: ${abs(`/gpx/${r.slug}.gpx`)}

## Rota

${r.summary}

${r.highlights.map((h) => `- ${h}`).join('\n')}

## Dikkat

${r.warnings.map((h) => `- ${h}`).join('\n')}

## Su

${r.water}

${waterTable(r)}

## Ulaşım

${r.transport} ${r.access}

## Ay ay hava

${climateTable(r)}

## Sık sorulanlar

${routeFaq(r).map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}

## Kaynaklar

${r.sources.map(([l, u]) => `- [${l}](${u})`).join('\n')}
`);

export const allRoutesMd = () => full(routeTable(routes));
