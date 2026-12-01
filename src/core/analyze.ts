import {
  buildDiscovery,
  buildRobotsReport,
  type DiscoveryItem,
  type JsonLdItem,
  type RobotsMeta,
  type RobotsReport,
  readJsonLd,
  readRobotsMeta,
} from './agents';
import { resolveAll } from './resolve';
import { parseHead } from './snapshot';
import type { HeadSnapshot, PageCapture, PlatformResult } from './types';

export interface Analysis {
  url: string;
  /** Metadata after the page's scripts have run. This is what a browser sees. */
  rendered: HeadSnapshot;
  /** Metadata in the HTML the server sent. Null when it could not be fetched. */
  raw: HeadSnapshot | null;
  /**
   * The snapshot crawlers are judged against: the raw HTML when available,
   * because preview crawlers and most AI crawlers do not run JavaScript.
   */
  crawlerView: HeadSnapshot;
  /** Meta keys that exist only after JavaScript runs. */
  jsOnlyKeys: string[];
  platforms: PlatformResult[];
  robots: RobotsReport;
  robotsMeta: RobotsMeta;
  discovery: DiscoveryItem[];
  jsonLd: JsonLdItem[];
}

function isHtml(capture: PageCapture): boolean {
  const raw = capture.rawHtml;
  return !!raw && raw.status >= 200 && raw.status < 300 && /<head[\s>]/i.test(raw.body);
}

export function analyze(capture: PageCapture): Analysis {
  const rendered = parseHead(
    `<html><head>${capture.renderedHead}</head></html>`,
    capture.url,
    capture.lang,
  );
  const raw =
    capture.rawHtml && isHtml(capture) ? parseHead(capture.rawHtml.body, capture.url) : null;
  const crawlerView = raw ?? rendered;

  const rawKeys = new Set(raw?.metas.map((m) => m.key));
  const jsOnlyKeys = raw
    ? [...new Set(rendered.metas.map((m) => m.key).filter((key) => !rawKeys.has(key)))]
    : [];

  const robots = buildRobotsReport(capture);
  return {
    url: capture.url,
    rendered,
    raw,
    crawlerView,
    jsOnlyKeys,
    platforms: resolveAll(crawlerView),
    robots,
    robotsMeta: readRobotsMeta(crawlerView),
    discovery: buildDiscovery(capture, robots),
    jsonLd: readJsonLd(crawlerView),
  };
}
