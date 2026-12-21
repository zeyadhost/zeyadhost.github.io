import { sitemap } from '../content.mjs';
export const GET = () => new Response(sitemap(), { headers: { 'Content-Type': 'application/xml' } });
