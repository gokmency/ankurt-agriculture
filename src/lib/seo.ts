import type { Metadata } from 'next';
import { site } from '@/data/site';

export const abs = (path = '/') => new URL(path, `${site.url}/`).toString();

type Options = {
  title: string;
  description: string;
  path: string;
  image?: string;
  index?: boolean;
  article?: { published: string; updated: string };
  /** Aynı içeriğin Markdown kopyası */
  markdown?: string;
  languages?: Record<string, string>;
  locale?: string;
};

export function pageMeta({ title, description, path, image = '/og/ankurt.jpg', index = true, article, markdown, languages, locale = 'tr_TR' }: Options): Metadata {
  const url = abs(path);
  const full = title.includes(site.name) ? title : `${title} | ${site.name}`;
  return {
    title: { absolute: full.length > 68 ? title : full },
    description,
    alternates: {
      canonical: url,
      languages: languages && Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, abs(v)])),
      types: { 'application/rss+xml': abs('/feed.xml'), ...(markdown ? { 'text/markdown': abs(markdown) } : {}) },
    },
    robots: { index, follow: true, googleBot: { index, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      locale,
      images: [{ url: abs(image), width: 1200, height: 630, alt: title }],
      ...(article ? { type: 'article', publishedTime: article.published, modifiedTime: article.updated } : { type: 'website' }),
    },
    twitter: { card: 'summary_large_image', title, description, images: [abs(image)] },
  };
}

const orgId = `${site.url}/#kurum`;

export const orgLd = {
  '@type': 'Organization',
  '@id': orgId,
  name: site.name,
  url: site.url,
  logo: abs('/icon-512.png'),
  description: site.description,
  parentOrganization: { '@type': 'Organization', name: site.owner.name, url: site.owner.url },
  publishingPrinciples: abs('/yontem/'),
  contactPoint: { '@type': 'ContactPoint', email: site.email, contactType: 'editorial' },
};

export const websiteLd = {
  '@type': 'WebSite',
  '@id': `${site.url}/#site`,
  url: site.url,
  name: site.name,
  alternateName: site.tagline,
  inLanguage: 'tr',
  publisher: { '@id': orgId },
};

export const publisher = { '@id': orgId };

export function crumbsLd(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
  };
}

export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
