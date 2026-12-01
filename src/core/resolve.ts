import { PLATFORMS, type PlatformSpec, type Source } from './platforms';
import { getLink, getMeta } from './snapshot';
import type { FieldId, HeadSnapshot, PlatformResult, ResolvedField } from './types';

/** `www.example.com` → `example.com`. Returns the input if it is not a URL. */
export function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function absolute(value: string, base: string): string {
  try {
    return new URL(value, base).href;
  } catch {
    return value;
  }
}

export function lookup(snapshot: HeadSnapshot, source: Source): string | null {
  if (source === '<title>') return snapshot.title;
  if (source === 'page-url') return snapshot.url;
  if (source === 'domain') return domainOf(snapshot.url);
  if (source.startsWith('link:')) return getLink(snapshot, source.slice(5))?.href ?? null;
  return getMeta(snapshot, source);
}

function resolveField(snapshot: HeadSnapshot, field: FieldId, sources: Source[]): ResolvedField {
  const chain = sources.map((source) => {
    const value = lookup(snapshot, source);
    // Crawlers resolve relative image paths against the page, so the preview does too.
    return { source, value: value && field === 'image' ? absolute(value, snapshot.url) : value };
  });
  const hit = chain.find((step) => step.value);
  return { field, value: hit?.value ?? null, source: hit?.source ?? null, chain };
}

export function resolvePlatform(snapshot: HeadSnapshot, spec: PlatformSpec): PlatformResult {
  const fields: PlatformResult['fields'] = {};
  for (const [field, sources] of Object.entries(spec.fields) as [FieldId, Source[]][]) {
    fields[field] = resolveField(snapshot, field, sources);
  }
  return { id: spec.id, name: spec.name, fields };
}

export function resolveAll(snapshot: HeadSnapshot): PlatformResult[] {
  return PLATFORMS.map((spec) => resolvePlatform(snapshot, spec));
}
