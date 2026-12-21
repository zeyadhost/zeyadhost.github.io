import { feed } from '../content.mjs';
export const GET = () => new Response(feed(), { headers: { 'Content-Type': 'application/rss+xml' } });
