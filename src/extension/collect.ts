import { browser } from 'wxt/browser';
import { FETCH_PATHS } from '../core/agents';
import type { PageCapture } from '../core/types';
import { demoCapture } from './demo';

/**
 * Runs inside the inspected tab. It is serialised by `executeScript`, so it
 * must not reference anything outside its own body.
 *
 * Every request goes to the page's own origin and omits cookies, which is the
 * closest a browser can get to what an anonymous crawler receives.
 */
async function collectInPage(paths: string[]): Promise<PageCapture> {
  const MAX_BODY = 1_000_000;
  const get = async (url: string, headers?: Record<string, string>) => {
    try {
      const response = await fetch(url, {
        credentials: 'omit',
        headers,
        signal: AbortSignal.timeout(8000),
      });
      const body = (await response.text()).slice(0, MAX_BODY);
      return {
        status: response.status,
        contentType: response.headers.get('content-type'),
        body,
      };
    } catch {
      return null;
    }
  };

  const [rawHtml, markdown, ...files] = await Promise.all([
    get(location.href),
    get(location.href, { Accept: 'text/markdown' }),
    ...paths.map((path) => get(new URL(path, location.origin).href)),
  ]);

  return {
    url: location.href,
    lang: document.documentElement.getAttribute('lang'),
    renderedHead: document.head.innerHTML,
    rawHtml,
    markdown,
    files: Object.fromEntries(paths.map((path, i) => [path, files[i] ?? null])),
  };
}

export type CollectResult =
  | { status: 'ok'; capture: PageCapture }
  /** The extension has no access to this tab yet. Clicking the toolbar icon grants it. */
  | { status: 'needs-access' }
  /** Browser pages, the Web Store and local files cannot be inspected. */
  | { status: 'unsupported'; url?: string };

/** True when running as an extension page, false when the panel is opened as a plain web page. */
export const inExtension = !!(browser as typeof browser | undefined)?.scripting;

export async function collectActiveTab(): Promise<CollectResult> {
  if (!inExtension) return { status: 'ok', capture: demoCapture };

  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return { status: 'unsupported' };
  // tab.url is only readable when the extension has access to the tab.
  if (tab.url && !/^https?:/.test(tab.url)) return { status: 'unsupported', url: tab.url };

  try {
    const [injection] = await browser.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectInPage,
      args: [FETCH_PATHS],
    });
    const capture = injection?.result as PageCapture | undefined;
    return capture ? { status: 'ok', capture } : { status: 'unsupported', url: tab.url };
  } catch {
    return tab.url ? { status: 'unsupported', url: tab.url } : { status: 'needs-access' };
  }
}

export async function hasAllSitesAccess(): Promise<boolean> {
  if (!inExtension) return true;
  return browser.permissions.contains({ origins: ['<all_urls>'] });
}

/** Must be called from a click handler: the browser only shows the prompt on a user gesture. */
export async function requestAllSitesAccess(): Promise<boolean> {
  return browser.permissions.request({ origins: ['<all_urls>'] });
}

/** Calls `onChange` whenever the active tab changes or finishes loading. Returns an unsubscribe. */
export function watchActiveTab(onChange: () => void): () => void {
  if (!inExtension) return () => {};
  const onUpdated = (_id: number, info: { status?: string }, tab: { active?: boolean }) => {
    if (info.status === 'complete' && tab.active) onChange();
  };
  const onMessage = (message: unknown) => {
    if ((message as { type?: string })?.type === 'seenby:inspect') onChange();
  };
  browser.tabs.onActivated.addListener(onChange);
  browser.tabs.onUpdated.addListener(onUpdated);
  browser.runtime.onMessage.addListener(onMessage);
  return () => {
    browser.tabs.onActivated.removeListener(onChange);
    browser.tabs.onUpdated.removeListener(onUpdated);
    browser.runtime.onMessage.removeListener(onMessage);
  };
}
