import { describe, expect, it } from 'vitest';
import { demoCapture } from '../extension/demo';
import { isRealFile } from './agents';
import { analyze } from './analyze';
import { buildFixPrompt } from './report';
import { checkRobots, parseRobots } from './robots';
import { getMeta, parseHead } from './snapshot';
import type { PageCapture } from './types';
import { validate } from './validate';

const capture = (head: string, extra: Partial<PageCapture> = {}): PageCapture => ({
  url: 'https://example.com/post',
  lang: 'en',
  renderedHead: head,
  rawHtml: { status: 200, contentType: 'text/html', body: `<html><head>${head}</head></html>` },
  markdown: null,
  files: {},
  ...extra,
});

const field = (analysis: ReturnType<typeof analyze>, platform: string, name: 'title' | 'image') =>
  analysis.platforms.find((p) => p.id === platform)?.fields[name];

describe('parseHead', () => {
  it('reads metas written with name or property, and resolves link URLs', () => {
    const head = parseHead(
      '<title> Hi </title><meta property="OG:Title" content="A"><meta name="description" content="B"><link rel="icon" href="/f.png">',
      'https://example.com/a/b',
    );
    expect(head.title).toBe('Hi');
    expect(getMeta(head, 'og:title')).toBe('A');
    expect(getMeta(head, 'description')).toBe('B');
    expect(head.links[0]?.href).toBe('https://example.com/f.png');
  });

  it('honours <base href>', () => {
    const head = parseHead(
      '<base href="https://cdn.example.com/x/"><link rel="icon" href="f.png">',
      'https://example.com/',
    );
    expect(head.links[0]?.href).toBe('https://cdn.example.com/x/f.png');
  });
});

describe('platform resolution', () => {
  it('falls back from twitter:title to og:title on X and records the chain', () => {
    const title = field(analyze(capture('<meta property="og:title" content="OG">')), 'x', 'title');
    expect(title?.value).toBe('OG');
    expect(title?.source).toBe('og:title');
    expect(title?.chain[0]).toEqual({ source: 'twitter:title', value: null });
  });

  it('does not fall back to <title> on X, but does on Facebook', () => {
    const analysis = analyze(capture('<title>Doc</title>'));
    expect(field(analysis, 'x', 'title')?.value).toBeNull();
    expect(field(analysis, 'facebook', 'title')?.value).toBe('Doc');
  });

  it('prefers <title> over og:title on Google', () => {
    const analysis = analyze(capture('<title>Doc</title><meta property="og:title" content="OG">'));
    expect(field(analysis, 'google', 'title')?.source).toBe('<title>');
  });

  it('resolves relative images against the page', () => {
    const analysis = analyze(capture('<meta property="og:image" content="/img.png">'));
    expect(field(analysis, 'facebook', 'image')?.value).toBe('https://example.com/img.png');
  });

  it('judges platforms on the server HTML, not the rendered page', () => {
    const analysis = analyze(
      capture('<meta property="og:title" content="Late">', {
        rawHtml: {
          status: 200,
          contentType: 'text/html',
          body: '<html><head><title>T</title></head></html>',
        },
      }),
    );
    expect(field(analysis, 'x', 'title')?.value).toBeNull();
    expect(analysis.jsOnlyKeys).toEqual(['og:title']);
  });
});

describe('robots.txt', () => {
  const robots = parseRobots(`
    User-agent: *
    Disallow: /private/
    Allow: /private/press/

    User-agent: GPTBot
    User-agent: CCBot
    Disallow: /

    User-agent: Slackbot
    Disallow: /*.pdf$
    Disallow:

    Content-Signal: search=yes, ai-train=no
    Sitemap: https://example.com/map.xml
  `);

  it('groups consecutive user agents and reads sitemaps and content signals', () => {
    expect(robots.groups[1]?.agents).toEqual(['gptbot', 'ccbot']);
    expect(robots.sitemaps).toEqual(['https://example.com/map.xml']);
    expect(robots.contentSignals).toEqual({ search: 'yes', 'ai-train': 'no' });
  });

  it('uses the named group when there is one, else the wildcard', () => {
    expect(checkRobots(robots, 'GPTBot', '/')).toMatchObject({ allowed: false, explicit: true });
    expect(checkRobots(robots, 'ClaudeBot', '/')).toMatchObject({ allowed: true, explicit: false });
  });

  it('lets the longest rule win', () => {
    expect(checkRobots(robots, 'ClaudeBot', '/private/x').allowed).toBe(false);
    expect(checkRobots(robots, 'ClaudeBot', '/private/press/x').allowed).toBe(true);
  });

  it('supports * and $ and ignores an empty Disallow', () => {
    expect(checkRobots(robots, 'Slackbot', '/files/a.pdf').allowed).toBe(false);
    expect(checkRobots(robots, 'Slackbot', '/files/a.pdf?x=1').allowed).toBe(true);
    expect(checkRobots(robots, 'Slackbot', '/private/x').allowed).toBe(true);
  });
});

describe('discovery', () => {
  it('treats a 200 HTML response as a missing file', () => {
    expect(isRealFile({ status: 200, contentType: 'text/html', body: '<!doctype html>' })).toBe(
      false,
    );
    expect(isRealFile({ status: 200, contentType: null, body: '  <html>' })).toBe(false);
    expect(isRealFile({ status: 200, contentType: 'text/plain', body: '# Site' })).toBe(true);
    expect(isRealFile({ status: 404, contentType: 'text/plain', body: '' })).toBe(false);
  });

  it('counts a sitemap declared in robots.txt', () => {
    const sitemap = analyze(demoCapture).discovery.find((d) => d.id === 'sitemap');
    expect(sitemap?.state).toBe('found');
  });
});

describe('validate', () => {
  const ids = (head: string, extra?: Partial<PageCapture>) =>
    validate(analyze(capture(head, extra))).map((issue) => issue.id);

  it('flags missing essentials on an empty head', () => {
    expect(ids('')).toEqual(
      expect.arrayContaining([
        'missing-og:image',
        'missing-og:title',
        'missing-twitter:card',
        'missing-title',
      ]),
    );
  });

  it('reports JavaScript-only social tags once, not also as missing', () => {
    const found = ids('<meta property="og:image" content="https://example.com/a.png">', {
      rawHtml: { status: 200, contentType: 'text/html', body: '<html><head></head></html>' },
    });
    expect(found).toContain('js-only-tags');
    expect(found).not.toContain('missing-og:image');
  });

  it('flags relative and undersized images', () => {
    expect(ids('<meta property="og:image" content="/a.png">')).toContain('image-relative');
    const analysis = analyze(
      capture('<meta property="og:image" content="https://example.com/a.png">'),
    );
    const image = { url: 'https://example.com/a.png', ok: true, width: 100, height: 100 };
    expect(validate(analysis, image).map((i) => i.id)).toContain('image-tiny');
  });

  it('flags robots.txt rules that block preview crawlers', () => {
    const files = {
      '/robots.txt': { status: 200, contentType: 'text/plain', body: 'User-agent: *\nDisallow: /' },
    };
    expect(ids('', { files })).toContain('robots-blocks-previews');
  });

  it('puts errors first', () => {
    const severities = validate(analyze(demoCapture)).map((issue) => issue.severity);
    expect(severities).toEqual(
      [...severities].sort((a, b) => 'ewi'.indexOf(a[0] ?? '') - 'ewi'.indexOf(b[0] ?? '')),
    );
  });
});

describe('buildFixPrompt', () => {
  it('lists fixable problems and the current tags', () => {
    const analysis = analyze(demoCapture);
    const prompt = buildFixPrompt(analysis, validate(analysis));
    expect(prompt).toContain(demoCapture.url);
    expect(prompt).toContain('Social tags are added by JavaScript');
    expect(prompt).toContain('og:title: Field notes on link previews');
  });
});
