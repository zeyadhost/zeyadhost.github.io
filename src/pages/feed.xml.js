import { getPosts } from '../posts';
import { feed } from '../content.mjs';
export const GET = async () => new Response(feed(await getPosts()), { headers: { 'Content-Type': 'application/rss+xml' } });
