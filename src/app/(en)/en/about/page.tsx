import Link from 'next/link';
import { Crumbs, JsonLd } from '@/components/ui';
import { experiments, site } from '@/data/site';
import { routes } from '@/lib/routes';
import { abs, graph, orgLd, pageMeta } from '@/lib/seo';

const path = '/en/about/';
export const metadata = pageMeta({ title: 'About Ankurt: who runs it and where the data comes from', description: 'Ankurt is an independent guide to walking routes around Antalya, Türkiye. Who is behind it, what the numbers are based on and how to report a mistake.', path, locale: 'en_GB', index: experiments.english, languages: { tr: '/hakkimizda/', en: path } });

export default function Page() {
  const walked = routes.filter((r) => r.verified).length;
  return (
    <>
      <JsonLd data={graph(orgLd, { '@type': 'AboutPage', '@id': abs(path), url: abs(path), name: 'About Ankurt', inLanguage: 'en', about: { '@id': orgLd['@id'] }, publisher: { '@id': orgLd['@id'] } })} />
      <div className="wrap head"><Crumbs items={[{ name: 'About', path }]} home="Routes" homePath="/en/" /><h1>What is Ankurt?</h1><p className="lead" style={{ marginTop: '1rem' }}>An independent guide to walking routes around Antalya: how far, how long, how hard, how hot, and where the water is.</p></div>
      <div className="wrap prose stack">
        <p>The site covers {routes.length} routes between Fethiye and Köprülü canyon, including 13 day-sized pieces of the Lycian Way and two of the St Paul Trail. Each has a map, an elevation profile and a free GPX file. There is no sign-up.</p>
        <h2>Who runs it?</h2>
        <p><a href={site.editor.url} rel="noopener">{site.editor.name}</a> runs Ankurt: computer engineer, software developer and founder of <a href={site.owner.url} rel="noopener">{site.owner.name}</a> in Antalya. Ankurt is the studio’s own project.</p>
        <p>We are not mountain guides, a tour company or an official body. We do not sell tours.</p>
        <h2>Has anyone walked the routes?</h2>
        <p>{walked === 0 ? 'Not yet for this site. Every route was measured from open map data and none has been checked on foot by us.' : `${walked} of ${routes.length} routes have been checked on foot.`} When one is, its page will show the date and the walker’s name. Until then use the numbers for planning and follow the marks on the ground. The <Link href="/en/method/">method page</Link> explains the formulas.</p>
        <h2>Was this address a different site before?</h2>
        <p>Yes. Until December 2026 ankurt.com belonged to an agricultural machinery manufacturer. Today’s Ankurt is only about walking and has no link to that company’s products. Older listings that describe the domain otherwise are out of date.</p>
        <h2>Contact and corrections</h2>
        <p>Write to <a href={`mailto:${site.email}`}>{site.email}</a> in English or Turkish. If something on a route was different, the date and a photo help us fix the page.</p>
        <p><b>In an emergency in Türkiye call 112, not us.</b></p>
      </div>
    </>
  );
}
