import { site } from '@/data/site';
import { routes } from '@/lib/routes';
import { record } from '@/lib/stats';

export const dynamic = 'force-static';
export const generateStaticParams = () => ['rotalar.json', 'rotalar.csv', 'iklim.csv'].map((file) => ({ file }));

const cell = (v: unknown) => { const s = Array.isArray(v) ? v.join(' ') : String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
const csv = (rows: Record<string, unknown>[]) => [Object.keys(rows[0]).join(','), ...rows.map((r) => Object.values(r).map(cell).join(','))].join('\n') + '\n';

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === 'rotalar.json') return Response.json({ name: 'Ankurt, Antalya yürüyüş rotaları', updated: site.updated, license: 'ODbL-1.0', attribution: 'Ankurt (https://ankurt.com/veri/), OpenStreetMap katkıcıları, NASA POWER', field_verified: false, routes: routes.map(record) });
  const body = file === 'rotalar.csv' ? csv(routes.map(record)) : csv(routes.flatMap((r) => r.climate.map((c, i) => ({ route: r.slug, month: i + 1, mean_c: c.mean, record_max_c: c.peak, rain_mm: c.rain, verdict: r.verdicts[i], forest_ban_2026: r.ban.includes(i) }))));
  return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
