import { coreUrls, urlset } from '@/lib/urls';

export const dynamic = 'force-static';
export const GET = () => urlset(coreUrls());
