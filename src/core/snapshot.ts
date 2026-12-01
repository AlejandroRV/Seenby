import type { HeadSnapshot, LinkEntry, MetaEntry } from './types';

const META_ATTRS = ['property', 'name', 'http-equiv', 'itemprop'] as const;

function absolute(href: string, base: string): string {
  try {
    return new URL(href, base).href;
  } catch {
    return href;
  }
}

/**
 * Reads metadata out of an HTML string. The same function handles the server's
 * raw HTML and the rendered `<head>`, so the two can be compared like for like.
 */
export function parseHead(html: string, url: string, lang: string | null = null): HeadSnapshot {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const base = absolute(doc.querySelector('base[href]')?.getAttribute('href') ?? '', url) || url;

  const metas: MetaEntry[] = [];
  for (const el of doc.querySelectorAll('meta')) {
    const content = el.getAttribute('content');
    if (content === null) continue;
    const attr = META_ATTRS.find((a) => el.hasAttribute(a));
    if (!attr) continue;
    const key = el.getAttribute(attr)?.trim().toLowerCase();
    if (key) metas.push({ attr, key, content: content.trim() });
  }

  const links: LinkEntry[] = [];
  for (const el of doc.querySelectorAll('link[rel][href]')) {
    const rawHref = el.getAttribute('href') ?? '';
    links.push({
      rel: (el.getAttribute('rel') ?? '').trim().toLowerCase(),
      href: absolute(rawHref, base),
      rawHref,
      type: el.getAttribute('type') ?? undefined,
      sizes: el.getAttribute('sizes') ?? undefined,
      hreflang: el.getAttribute('hreflang') ?? undefined,
    });
  }

  const jsonLd = [...doc.querySelectorAll('script[type="application/ld+json"]')]
    .map((el) => el.textContent?.trim() ?? '')
    .filter(Boolean);

  return {
    url,
    lang: lang ?? doc.documentElement.getAttribute('lang'),
    title: doc.querySelector('title')?.textContent?.trim() || null,
    metas,
    links,
    jsonLd,
  };
}

/** First non-empty value of a meta tag, whether it was written with `name` or `property`. */
export function getMeta(snapshot: HeadSnapshot, key: string): string | null {
  return snapshot.metas.find((m) => m.key === key && m.content !== '')?.content ?? null;
}

export function getAllMeta(snapshot: HeadSnapshot, key: string): string[] {
  return snapshot.metas.filter((m) => m.key === key).map((m) => m.content);
}

/** First link whose `rel` contains the given token. */
export function getLink(snapshot: HeadSnapshot, rel: string): LinkEntry | null {
  return snapshot.links.find((l) => l.rel.split(/\s+/).includes(rel)) ?? null;
}
