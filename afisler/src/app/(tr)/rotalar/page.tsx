import { RouteFinder, type FinderRoute } from '@/components/RouteFinder';
import { JsonLd, PageHead, toRow } from '@/components/ui';
import { regions, routes } from '@/lib/routes';
import { abs, graph, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Rota bulucu: süreye, zorluğa ve aya göre Antalya yürüyüşleri', description: 'Antalya, Kaş, Kemer ve Fethiye çevresindeki 19 yürüyüş rotasını süreye, zorluğa, aya, çocukla ve arabasız gidilebilmeye göre süzün.', path: '/rotalar/' });

const coast = new Set(['cirali-tekirova-sahil', 'tekirova-phaselis', 'karaoz-gelidonya-adrasan', 'faralya-kabak', 'kayakoy-oludeniz', 'delikkemer-kalkan', 'kas-limanagzi', 'aperlai-ucagiz', 'ucagiz-andriake', 'adrasan-olympos']);
const ruins = new Set(['tekirova-phaselis', 'adrasan-olympos', 'termessos', 'koprulu-kanyon-selge', 'lyrboton-duden', 'aperlai-ucagiz', 'ucagiz-andriake', 'kayakoy-oludeniz', 'delikkemer-kalkan', 'cirali-yanartas-ulupinar']);

export default function Page() {
  const data: FinderRoute[] = [...routes].sort((a, b) => a.minutes - b.minutes).map((r) => ({ ...toRow(r), region: r.region, kids: Boolean(r.kids), noCar: Boolean(r.noCar), coast: coast.has(r.slug), ruins: ruins.has(r.slug), best: r.bestMonths }));
  return (
    <>
      <JsonLd data={graph({ '@type': 'ItemList', name: 'Antalya yürüyüş rotaları', numberOfItems: routes.length, itemListElement: data.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: abs(`/rotalar/${r.slug}/`) })) })} />
      <PageHead title="Size uyan rotayı bulun" lead="Ne istediğinizi işaretleyin, liste kendiliğinden daralsın. Süreler molasızdır." crumbs={[{ name: 'Rotalar', path: '/rotalar/' }]} />
      <div className="wrap"><RouteFinder routes={data} regions={regions.map(({ slug, short }) => ({ slug, short }))} /></div>
    </>
  );
}
