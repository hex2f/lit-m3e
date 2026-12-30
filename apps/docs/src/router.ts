/**
 * Real addresses with the Navigation API. Links are plain links: without a script, or in a browser
 * that does not have the API yet, each one loads its own page.
 */
import { pageTransition, type PagePattern } from 'lit-m3e/motion';

const base = import.meta.env.BASE_URL;

/** Address of a page, such as `components/button`. */
export const href = (path = '') => base + path;

/** The page that an address is about. */
export const pathOf = (url: string | URL) =>
  new URL(url).pathname.slice(base.length).replace(/^\/|\/$|index\.html$/g, '');

export interface Route {
  title: string;
  /** Put the new page into the document. The transition waits for a promise. */
  show: () => unknown;
}

export interface Router {
  /** Get everything that the page needs, so that the transition does not wait for it. */
  load: (path: string) => Promise<Route>;
  region: () => HTMLElement;
}

const depth = (path: string) => (path ? path.split('/').length : 0);

function patternOf(from: string, to: string): PagePattern {
  const [section] = from.split('/');
  if (section !== to.split('/')[0] || depth(from) === depth(to)) return 'top-level';
  return depth(to) > depth(from) ? 'forward' : 'backward';
}

/** Address of the same page as Markdown. The build makes these files. */
export const markdownHref = (path = '') => `${href(path || 'index')}.md`;

export async function start({ load, region }: Router) {
  let current = pathOf(location.href);
  const show = ({ title, show: render }: Route) => {
    document.title = title ? `${title} – lit-m3e` : 'lit-m3e';
    document
      .querySelector('link[type="text/markdown"]')
      ?.setAttribute('href', markdownHref(current));
    return render();
  };

  // WebKit restores the wrong position if the new page is longer than the old one.
  const positions = new Map<string, number>();

  globalThis.navigation?.addEventListener('navigate', (event) => {
    const { destination, navigationType } = event;
    positions.set(navigation.currentEntry!.key, scrollY);
    if (!event.canIntercept || event.hashChange || event.downloadRequest !== null) return;
    if (event.formData || navigationType === 'reload') return;
    if (!destination.url.startsWith(location.origin + base)) return;
    const path = pathOf(destination.url);
    event.intercept({
      scroll: 'manual',
      focusReset: 'manual',
      async handler() {
        const route = await load(path).catch(() => null);
        if (event.signal.aborted) return;
        // A new version of the docs has other files. The address is right already.
        if (!route) return location.reload();
        const pattern = patternOf(current, path);
        current = path;
        await pageTransition(
          async () => {
            await show(route);
            const position = navigationType === 'traverse' && positions.get(destination.key);
            if (position) scrollTo(0, position);
            else event.scroll();
          },
          { pattern, region: region() },
        );
        // The start of the new page, for the keyboard and for screen readers.
        if (navigationType === 'push') {
          region().querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
        }
      },
    });
  });

  await show(await load(current));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
