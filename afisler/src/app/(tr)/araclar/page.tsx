import { DepartTool, PackTool, TimeTool, WaterTool } from '@/components/Tools';
import { JsonLd, PageHead } from '@/components/ui';
import { routes } from '@/lib/routes';
import { abs, graph, pageMeta } from '@/lib/seo';
import { toolRoute } from '@/lib/tables';

export const metadata = pageMeta({ title: 'Yürüyüş hesaplayıcı: süre, su, en geç çıkış saati, çanta listesi', description: 'Doğa yürüyüşü araçları: gün batımına göre en geç çıkış saati, kişi başı su miktarı, DIN 33466 ile yürüyüş süresi ve yazdırılabilir çanta listesi.', path: '/araclar/' });

export default function Page() {
  const list = routes.map(toolRoute);
  return (
    <>
      <JsonLd data={graph({ '@type': 'WebApplication', name: 'Ankurt yürüyüş hesaplayıcı', url: abs('/araclar/'), applicationCategory: 'TravelApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: 0, priceCurrency: 'TRY' }, inLanguage: 'tr' })} />
      <PageHead title="Yola çıkmadan hesaplayın" crumbs={[{ name: 'Araçlar', path: '/araclar/' }]} />
      <div className="wrap" style={{ display: 'grid', gap: '3.5rem' }}>
        <section id="cikis" className="stack"><h2>En geç kaçta çıkmalıyım?</h2><DepartTool routes={list} /></section>
        <section id="su" className="stack"><h2>Ne kadar su taşımalıyım?</h2><WaterTool routes={list} /></section>
        <section id="sure" className="stack"><h2>Kendi rotam kaç saat sürer?</h2><TimeTool /></section>
        <section id="canta" className="stack"><h2>Çantamda ne olmalı?</h2><PackTool /></section>
      </div>
    </>
  );
}
