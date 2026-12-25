// Astro loads a module once, but each page swap brings in fresh widget elements.
export function onPage<T extends HTMLElement = HTMLElement>(
  selector: string,
  mount: (element: T, signal: AbortSignal) => void,
) {
  function connect() {
    const element = document.querySelector<T>(selector);
    if (!element) return;
    const controller = new AbortController();
    document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
    mount(element, controller.signal);
  }
  connect();
  document.addEventListener('astro:after-swap', connect);
}
