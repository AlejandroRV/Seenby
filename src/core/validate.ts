import type { Analysis } from './analyze';
import { PLATFORMS } from './platforms';
import { checkRobots } from './robots';
import { getAllMeta, getLink, getMeta } from './snapshot';
import type { ImageInfo, Issue } from './types';

/** Widely used guidance for Google results. Longer text is usually cut off. */
export const SEARCH_TITLE_MAX = 60;
export const SEARCH_DESCRIPTION_MAX = 160;
/** Large cards are drawn at 1.91:1; 1200×630 stays sharp on high-density screens. */
export const IMAGE_RECOMMENDED = { width: 1200, height: 630 };
export const IMAGE_MINIMUM = { width: 200, height: 200 };

const REQUIRED_OG = [
  ['og:title', 'Most platforms fall back to <title>, which often carries a site-name suffix.'],
  ['og:description', 'Without it, previews show no summary or guess one from the page.'],
  ['og:image', 'Without it, links are shared as plain text cards.'],
] as const;

const SINGLE_VALUE_KEYS = ['og:title', 'og:description', 'og:url', 'twitter:card', 'description'];

/**
 * Turns an analysis into a list of problems. `image` is the measured preview
 * image, passed in separately because measuring it means loading it.
 */
export function validate(analysis: Analysis, image?: ImageInfo | null): Issue[] {
  const issues: Issue[] = [];
  const view = analysis.crawlerView;
  const add = (issue: Issue) => issues.push(issue);

  if (!analysis.raw) {
    add({
      id: 'raw-unavailable',
      severity: 'info',
      scope: 'social',
      title: 'Could not fetch the server HTML',
      detail:
        'Results use the rendered page instead. Tags added by JavaScript cannot be told apart from tags the server sent.',
    });
  }

  // Tags that only exist after JavaScript runs are invisible to preview crawlers.
  const jsOnlySocial = analysis.jsOnlyKeys.filter((k) => /^(og|twitter):/.test(k));
  if (jsOnlySocial.length) {
    add({
      id: 'js-only-tags',
      severity: 'error',
      scope: 'social',
      title: 'Social tags are added by JavaScript',
      detail: `${jsOnlySocial.join(', ')} are missing from the HTML the server sends. Preview crawlers do not run JavaScript, so they never see them.`,
      fix: 'Render these tags on the server (SSR, static generation or prerendering) so they are in the initial HTML response.',
    });
  }

  for (const [key, why] of REQUIRED_OG) {
    if (getMeta(view, key) || jsOnlySocial.includes(key)) continue;
    add({
      id: `missing-${key}`,
      severity: key === 'og:image' ? 'error' : 'warning',
      scope: 'social',
      title: `Missing ${key}`,
      detail: why,
      fix: `Add <meta property="${key}" content="…"> to the <head>.`,
    });
  }

  if (!getMeta(view, 'twitter:card') && !jsOnlySocial.includes('twitter:card')) {
    add({
      id: 'missing-twitter:card',
      severity: 'warning',
      scope: 'social',
      title: 'Missing twitter:card',
      detail:
        'X needs this tag to choose a card layout. Slack and Discord also read it to decide between a large image and a thumbnail.',
      fix: 'Add <meta name="twitter:card" content="summary_large_image">.',
    });
  }

  if (!getMeta(view, 'og:url') && !getLink(view, 'canonical')) {
    add({
      id: 'missing-canonical',
      severity: 'warning',
      scope: 'search',
      title: 'No canonical URL',
      detail:
        'Neither og:url nor a canonical link is set, so shares and rankings can split across URL variants.',
      fix: 'Add <link rel="canonical" href="…"> and a matching og:url.',
    });
  }

  for (const key of SINGLE_VALUE_KEYS) {
    const values = new Set(getAllMeta(view, key));
    if (values.size > 1) {
      add({
        id: `duplicate-${key}`,
        severity: 'warning',
        scope: 'social',
        title: `${key} is set ${values.size} times with different values`,
        detail: 'Crawlers pick one, and not always the same one.',
        fix: `Keep a single ${key} tag.`,
      });
    }
  }

  const ogImage = getMeta(view, 'og:image');
  if (ogImage && !/^https?:\/\//i.test(ogImage)) {
    add({
      id: 'image-relative',
      severity: 'error',
      scope: 'social',
      title: 'og:image is not an absolute URL',
      detail: `"${ogImage}" is relative. Several crawlers do not resolve relative image paths.`,
      fix: 'Use a full https:// URL for og:image.',
    });
  } else if (ogImage?.startsWith('http://')) {
    add({
      id: 'image-insecure',
      severity: 'warning',
      scope: 'social',
      title: 'og:image is served over http',
      detail: 'Some apps refuse to load insecure images in previews.',
      fix: 'Serve the image over https.',
    });
  }
  if (ogImage && !getMeta(view, 'og:image:alt') && !getMeta(view, 'twitter:image:alt')) {
    add({
      id: 'image-alt',
      severity: 'info',
      scope: 'social',
      title: 'Preview image has no alt text',
      detail: 'Screen reader users get no description of the image.',
      fix: 'Add <meta property="og:image:alt" content="…">.',
    });
  }

  if (image) {
    if (!image.ok) {
      add({
        id: 'image-broken',
        severity: 'error',
        scope: 'social',
        title: 'Preview image failed to load',
        detail: `${image.url} did not return a usable image.`,
        fix: 'Check that the URL is correct, public and returns an image without requiring cookies.',
      });
    } else if (image.width && image.height) {
      const size = `${image.width}×${image.height}`;
      if (image.width < IMAGE_MINIMUM.width || image.height < IMAGE_MINIMUM.height) {
        add({
          id: 'image-tiny',
          severity: 'error',
          scope: 'social',
          title: `Preview image is too small (${size})`,
          detail: 'Facebook ignores images under 200×200.',
          fix: `Use an image of at least ${IMAGE_RECOMMENDED.width}×${IMAGE_RECOMMENDED.height}.`,
        });
      } else if (image.width < IMAGE_RECOMMENDED.width) {
        add({
          id: 'image-small',
          severity: 'warning',
          scope: 'social',
          title: `Preview image is small (${size})`,
          detail: 'It may be shown as a thumbnail or look soft in large cards.',
          fix: `Use an image of at least ${IMAGE_RECOMMENDED.width}×${IMAGE_RECOMMENDED.height}.`,
        });
      }
      const ratio = image.width / image.height;
      if (getMeta(view, 'twitter:card') === 'summary_large_image' && (ratio < 1.6 || ratio > 2.2)) {
        add({
          id: 'image-ratio',
          severity: 'warning',
          scope: 'social',
          title: `Preview image will be cropped (${size})`,
          detail: 'Large cards are drawn at about 1.91:1, so the edges of this image are cut off.',
          fix: 'Use a 1.91:1 image such as 1200×630 and keep important content away from the edges.',
        });
      }
    }
  }

  if (!view.title) {
    add({
      id: 'missing-title',
      severity: 'error',
      scope: 'search',
      title: 'Missing <title>',
      detail: 'Search results and browser tabs have nothing to show.',
      fix: 'Add a <title> to the <head>.',
    });
  } else if (view.title.length > SEARCH_TITLE_MAX) {
    add({
      id: 'title-long',
      severity: 'info',
      scope: 'search',
      title: `Title is ${view.title.length} characters`,
      detail: `Google usually cuts titles off after about ${SEARCH_TITLE_MAX}.`,
    });
  }

  const description = getMeta(view, 'description');
  if (!description) {
    add({
      id: 'missing-description',
      severity: 'warning',
      scope: 'search',
      title: 'Missing meta description',
      detail: 'Search engines and several chat apps will pick their own excerpt.',
      fix: 'Add <meta name="description" content="…">.',
    });
  } else if (description.length > SEARCH_DESCRIPTION_MAX) {
    add({
      id: 'description-long',
      severity: 'info',
      scope: 'search',
      title: `Description is ${description.length} characters`,
      detail: `Google usually cuts descriptions off after about ${SEARCH_DESCRIPTION_MAX}.`,
    });
  }

  if (!view.lang) {
    add({
      id: 'missing-lang',
      severity: 'info',
      scope: 'search',
      title: 'No lang attribute on <html>',
      detail: 'Screen readers, translators and language models have to guess the language.',
      fix: 'Add lang="en" (or the right language code) to the <html> element.',
    });
  }

  if (analysis.robotsMeta.noindex) {
    add({
      id: 'noindex',
      severity: 'warning',
      scope: 'search',
      title: 'Page is marked noindex',
      detail: `<meta name="robots" content="${analysis.robotsMeta.raw}"> keeps this page out of search results. That is fine if it is deliberate.`,
    });
  }

  // robots.txt can block the crawlers that build link previews.
  const robotsFile = analysis.robots.file;
  if (robotsFile) {
    const path = new URL(analysis.url).pathname;
    const blocked = PLATFORMS.filter((p) => p.id !== 'google').filter(
      (p) => !checkRobots(robotsFile, p.crawler, path).allowed,
    );
    if (blocked.length) {
      add({
        id: 'robots-blocks-previews',
        severity: 'error',
        scope: 'social',
        title: 'robots.txt blocks preview crawlers',
        detail: `${blocked.map((p) => `${p.name} (${p.crawler})`).join(', ')} cannot fetch this page, so links to it show no preview.`,
        fix: 'Add an Allow rule for these user agents in robots.txt, or remove the Disallow that covers this path.',
      });
    }

    const blockedAi = analysis.robots.crawlers.filter((c) => !c.allowed);
    if (blockedAi.length) {
      add({
        id: 'robots-blocks-ai',
        severity: 'info',
        scope: 'agents',
        title: `robots.txt blocks ${blockedAi.length} AI crawler${blockedAi.length === 1 ? '' : 's'}`,
        detail: `${blockedAi.map((c) => c.token).join(', ')}. This is a choice, not an error. Blocking search and user-request crawlers also keeps the page out of AI answers.`,
      });
    }
  }

  const invalidJsonLd = analysis.jsonLd.filter((item) => !item.valid).length;
  if (invalidJsonLd) {
    add({
      id: 'jsonld-invalid',
      severity: 'warning',
      scope: 'agents',
      title: 'Structured data is not valid JSON',
      detail: `${invalidJsonLd} JSON-LD block${invalidJsonLd === 1 ? '' : 's'} could not be parsed and will be ignored.`,
      fix: 'Fix the JSON syntax in the application/ld+json script.',
    });
  } else if (!analysis.jsonLd.length) {
    add({
      id: 'jsonld-missing',
      severity: 'info',
      scope: 'agents',
      title: 'No structured data',
      detail:
        'JSON-LD tells search engines and agents what the page is about (an article, a product, an organisation) without them inferring it from the text.',
      fix: 'Add a schema.org JSON-LD block that describes the main thing on this page.',
    });
  }

  if (analysis.discovery.find((d) => d.id === 'llms')?.state === 'missing') {
    add({
      id: 'llms-missing',
      severity: 'info',
      scope: 'agents',
      title: 'No llms.txt',
      detail:
        'An llms.txt file gives language models a short, curated map of the site. It is a proposal, not a standard, and support varies.',
      fix: 'Add /llms.txt following the format at llmstxt.org.',
    });
  }

  const order = { error: 0, warning: 1, info: 2 };
  return issues.sort((a, b) => order[a.severity] - order[b.severity]);
}
