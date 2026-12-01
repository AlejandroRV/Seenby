import { checkRobots, parseRobots, type RobotsFile, type RobotsVerdict } from './robots';
import { getMeta } from './snapshot';
import type { FetchedFile, HeadSnapshot, PageCapture } from './types';

export interface Crawler {
  token: string;
  operator: string;
  purpose: 'training' | 'search' | 'user request';
}

/** AI crawlers checked against robots.txt. Tokens are the ones each operator documents. */
export const AI_CRAWLERS: Crawler[] = [
  { token: 'GPTBot', operator: 'OpenAI', purpose: 'training' },
  { token: 'OAI-SearchBot', operator: 'OpenAI', purpose: 'search' },
  { token: 'ChatGPT-User', operator: 'OpenAI', purpose: 'user request' },
  { token: 'ClaudeBot', operator: 'Anthropic', purpose: 'training' },
  { token: 'Claude-SearchBot', operator: 'Anthropic', purpose: 'search' },
  { token: 'Claude-User', operator: 'Anthropic', purpose: 'user request' },
  { token: 'PerplexityBot', operator: 'Perplexity', purpose: 'search' },
  { token: 'Perplexity-User', operator: 'Perplexity', purpose: 'user request' },
  { token: 'Google-Extended', operator: 'Google', purpose: 'training' },
  { token: 'Applebot-Extended', operator: 'Apple', purpose: 'training' },
  { token: 'meta-externalagent', operator: 'Meta', purpose: 'training' },
  { token: 'Amazonbot', operator: 'Amazon', purpose: 'training' },
  { token: 'Bytespider', operator: 'ByteDance', purpose: 'training' },
  { token: 'CCBot', operator: 'Common Crawl', purpose: 'training' },
];

export interface CrawlerAccess extends Crawler, RobotsVerdict {}

export interface RobotsReport {
  /** `missing` means the site has no robots.txt, so everything is allowed. */
  state: 'found' | 'missing' | 'unknown';
  file: RobotsFile | null;
  crawlers: CrawlerAccess[];
}

export type DiscoveryState = 'found' | 'missing' | 'unknown';

export interface DiscoveryItem {
  id: string;
  label: string;
  path: string;
  state: DiscoveryState;
  /** What the file is for, in one line. */
  purpose: string;
  /** Extra detail about what was found. */
  note?: string;
}

/** Files fetched from the inspected origin. `collect` requests exactly these paths. */
export const DISCOVERY_FILES = [
  {
    id: 'llms',
    label: 'llms.txt',
    path: '/llms.txt',
    purpose: 'A Markdown index of the site written for language models.',
  },
  {
    id: 'llms-full',
    label: 'llms-full.txt',
    path: '/llms-full.txt',
    purpose: 'The full site content in one Markdown file.',
  },
  {
    id: 'sitemap',
    label: 'Sitemap',
    path: '/sitemap.xml',
    purpose: 'Lists the pages crawlers should know about.',
  },
  {
    id: 'agent-card',
    label: 'A2A agent card',
    path: '/.well-known/agent-card.json',
    purpose: 'Describes an agent that other agents can call (Agent2Agent protocol).',
  },
  {
    id: 'mcp-card',
    label: 'MCP server card',
    path: '/.well-known/mcp/server-card.json',
    purpose: 'Advertises a Model Context Protocol server. Still a draft proposal.',
  },
] as const;

export const ROBOTS_PATH = '/robots.txt';
export const FETCH_PATHS = [ROBOTS_PATH, ...DISCOVERY_FILES.map((f) => f.path)];

/**
 * Many sites answer every unknown path with a 200 and an HTML page. A real
 * text, XML or JSON file never starts with markup, so treat that as missing.
 */
export function isRealFile(file: FetchedFile | null | undefined): file is FetchedFile {
  if (!file || file.status < 200 || file.status >= 300) return false;
  if (file.contentType?.includes('text/html')) return false;
  return !/^\s*<(!doctype html|html)/i.test(file.body);
}

function fileState(file: FetchedFile | null | undefined): DiscoveryState {
  if (!file) return 'unknown';
  return isRealFile(file) ? 'found' : 'missing';
}

export function buildRobotsReport(capture: PageCapture): RobotsReport {
  const fetched = capture.files[ROBOTS_PATH];
  const state = fileState(fetched);
  const file = state === 'found' && fetched ? parseRobots(fetched.body) : null;
  const url = new URL(capture.url);
  const path = url.pathname + url.search;
  const empty = { groups: [], sitemaps: [], contentSignals: {} };
  const crawlers =
    state === 'unknown'
      ? []
      : AI_CRAWLERS.map((c) => ({ ...c, ...checkRobots(file ?? empty, c.token, path) }));
  return { state, file, crawlers };
}

export function buildDiscovery(capture: PageCapture, robots: RobotsReport): DiscoveryItem[] {
  const items: DiscoveryItem[] = DISCOVERY_FILES.map((spec) => {
    const state = fileState(capture.files[spec.path]);
    const item: DiscoveryItem = { ...spec, state };
    // A sitemap can live anywhere as long as robots.txt points to it.
    if (spec.id === 'sitemap' && state !== 'found' && robots.file?.sitemaps.length) {
      item.state = 'found';
      item.note = `Declared in robots.txt: ${robots.file.sitemaps[0]}`;
    }
    return item;
  });

  const md = capture.markdown;
  items.push({
    id: 'markdown',
    label: 'Markdown version',
    path: 'Accept: text/markdown',
    purpose: 'Serves this page as Markdown when an agent asks for it, which costs fewer tokens.',
    state: !md ? 'unknown' : md.contentType?.includes('text/markdown') ? 'found' : 'missing',
  });
  return items;
}

export interface RobotsMeta {
  raw: string | null;
  noindex: boolean;
  nosnippet: boolean;
  noai: boolean;
}

/** Reads `<meta name="robots">`. `noai` and `noimageai` are informal but widely used. */
export function readRobotsMeta(snapshot: HeadSnapshot): RobotsMeta {
  const raw = getMeta(snapshot, 'robots');
  const directives = (raw ?? '')
    .toLowerCase()
    .split(',')
    .map((d) => d.trim());
  return {
    raw,
    noindex: directives.includes('noindex') || directives.includes('none'),
    nosnippet: directives.includes('nosnippet'),
    noai: directives.includes('noai') || directives.includes('noimageai'),
  };
}

export interface JsonLdItem {
  valid: boolean;
  /** `@type` values found at the top level or inside `@graph`. */
  types: string[];
  raw: string;
}

export function readJsonLd(snapshot: HeadSnapshot): JsonLdItem[] {
  return snapshot.jsonLd.map((raw) => {
    try {
      const parsed: unknown = JSON.parse(raw);
      const nodes = (Array.isArray(parsed) ? parsed : [parsed]).flatMap((node) =>
        node &&
        typeof node === 'object' &&
        Array.isArray((node as { '@graph'?: unknown })['@graph'])
          ? (node as { '@graph': unknown[] })['@graph']
          : [node],
      );
      const types = nodes.flatMap((node) => {
        const type = (node as { '@type'?: unknown } | null)?.['@type'];
        return Array.isArray(type) ? type.map(String) : type ? [String(type)] : [];
      });
      return { valid: true, types: [...new Set(types)], raw };
    } catch {
      return { valid: false, types: [], raw };
    }
  });
}
