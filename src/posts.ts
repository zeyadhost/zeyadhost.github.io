import { getCollection } from 'astro:content';

const dateLabel = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export async function getPosts() {
  const posts = await getCollection('posts');
  return posts
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .map(entry => ({
      entry,
      ...entry.data,
      href: `/blog/${entry.id}/`,
      date: entry.data.date.toISOString().slice(0, 10),
      dateLabel: dateLabel.format(entry.data.date),
    }));
}
