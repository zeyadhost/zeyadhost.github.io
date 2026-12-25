// Only the three navigation destinations stay in memory. Astro still manages
// history, metadata, transitions and the normal loader for every other URL.
const pages = new Map();
const modules = new Set([...document.scripts].map(script => script.src));

async function preload(url) {
  try {
    const response = await fetch(url, { priority: 'low', redirect: 'error' });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('text/html')) return;
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    if (!page.querySelector('meta[name="astro-view-transitions-enabled"]')) return;

    // Warm the search and homepage modules without running their widgets.
    for (const script of page.querySelectorAll('script[type="module"][src]')) {
      if (modules.has(script.src)) continue;
      modules.add(script.src);
      const hint = document.createElement('link');
      hint.rel = 'modulepreload';
      hint.href = script.src;
      hint.fetchPriority = 'low';
      document.head.append(hint);
    }
    return page;
  } catch {
    // A speculative request can fail. Use the normal loader on navigation.
  }
}

const connection = navigator.connection;
if (!connection?.saveData && !/2g/.test(connection?.effectiveType)) {
  for (const link of document.querySelectorAll('.mast nav a')) {
    // Capture the initial document before the page modules change its controls.
    const page = link.pathname === location.pathname ? document.cloneNode(true) : preload(link.href);
    pages.set(link.pathname, page);
  }
}

document.addEventListener('astro:before-preparation', event => {
  const cached = pages.get(event.to.pathname);
  if (!cached || event.to.search || event.formData) return;
  const load = event.loader;
  event.loader = async () => {
    const page = await cached;
    if (event.signal.aborted) return;
    if (!page) return load();
    // Astro moves the incoming nodes into the live document on every swap.
    event.newDocument = page.cloneNode(true);
  };
});
