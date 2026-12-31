import { getPosts } from '../posts';
import { sitemap } from '../content.mjs';
export const GET = async () => new Response(sitemap(await getPosts()), { headers: { 'Content-Type': 'application/xml' } });
