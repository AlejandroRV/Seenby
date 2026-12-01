/** A `<meta>` element, keyed by whichever attribute named it. */
export interface MetaEntry {
  attr: 'name' | 'property' | 'http-equiv' | 'itemprop';
  key: string;
  content: string;
}

export interface LinkEntry {
  rel: string;
  /** Absolute URL, resolved against the document base. */
  href: string;
  /** The attribute exactly as written in the markup. */
  rawHref: string;
  type?: string;
  sizes?: string;
  hreflang?: string;
}

/** Everything Seenby reads from a document's metadata. */
export interface HeadSnapshot {
  url: string;
  lang: string | null;
  title: string | null;
  metas: MetaEntry[];
  links: LinkEntry[];
  /** Raw text of each `<script type="application/ld+json">`. */
  jsonLd: string[];
}

/** The result of fetching one URL from the inspected page's origin. */
export interface FetchedFile {
  status: number;
  contentType: string | null;
  body: string;
}

/** Raw material gathered from the inspected tab. Parsing happens later. */
export interface PageCapture {
  url: string;
  lang: string | null;
  /** `document.head.outerHTML` after scripts have run. */
  renderedHead: string;
  /** The HTML the server returned, fetched without cookies. Null if the fetch failed. */
  rawHtml: FetchedFile | null;
  /** The page requested with `Accept: text/markdown`. */
  markdown: FetchedFile | null;
  /** Well-known files, keyed by path. Null means the request itself failed. */
  files: Record<string, FetchedFile | null>;
}

export type FieldId = 'card' | 'title' | 'description' | 'image' | 'siteName' | 'url' | 'icon';

export interface ResolvedField {
  field: FieldId;
  value: string | null;
  /** The source that supplied the value, or null if every source was empty. */
  source: string | null;
  /** Every source the platform tries, in order, with what each one held. */
  chain: { source: string; value: string | null }[];
}

export interface PlatformResult {
  id: string;
  name: string;
  fields: Partial<Record<FieldId, ResolvedField>>;
}

export type Severity = 'error' | 'warning' | 'info';
export type IssueScope = 'social' | 'search' | 'agents';

export interface Issue {
  id: string;
  severity: Severity;
  scope: IssueScope;
  title: string;
  detail: string;
  /** What to change, phrased so it can be handed to a person or a coding agent. */
  fix?: string;
}

export interface ImageInfo {
  url: string;
  ok: boolean;
  width?: number;
  height?: number;
}
