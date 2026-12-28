import { experimentUrls, urlset } from '@/lib/urls';

export const dynamic = 'force-static';
export const GET = () => urlset(experimentUrls());
