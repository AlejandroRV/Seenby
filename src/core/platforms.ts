import type { FieldId } from './types';

/**
 * A source a platform may read a value from:
 * - a meta key such as `og:title` or `description`
 * - `<title>`: the title element
 * - `link:<rel>`: a link element, e.g. `link:canonical`
 * - `page-url` / `domain`: derived from the address itself
 */
export type Source = string;

export interface PlatformSpec {
  id: string;
  name: string;
  /** User-agent token of the crawler that fetches previews, for the robots.txt check. */
  crawler: string;
  /** For each field, the sources tried in order. The first non-empty one wins. */
  fields: Partial<Record<FieldId, Source[]>>;
}

/**
 * Fallback chains per platform. These follow each platform's public
 * documentation where it exists and observed behaviour where it does not;
 * docs/platforms.md records the reasoning and the known gaps.
 */
export const PLATFORMS: PlatformSpec[] = [
  {
    id: 'x',
    name: 'X',
    crawler: 'Twitterbot',
    fields: {
      card: ['twitter:card'],
      title: ['twitter:title', 'og:title'],
      description: ['twitter:description', 'og:description'],
      image: ['twitter:image', 'twitter:image:src', 'og:image'],
      url: ['domain'],
    },
  },
  {
    id: 'facebook',
    name: 'Facebook',
    crawler: 'facebookexternalhit',
    fields: {
      title: ['og:title', '<title>'],
      description: ['og:description', 'description'],
      image: ['og:image:secure_url', 'og:image'],
      url: ['domain'],
    },
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    crawler: 'LinkedInBot',
    fields: {
      title: ['og:title', '<title>'],
      image: ['og:image'],
      url: ['domain'],
    },
  },
  {
    id: 'slack',
    name: 'Slack',
    crawler: 'Slackbot-LinkExpanding',
    fields: {
      card: ['twitter:card'],
      siteName: ['og:site_name', 'domain'],
      title: ['og:title', 'twitter:title', '<title>'],
      description: ['og:description', 'twitter:description', 'description'],
      image: ['og:image', 'twitter:image'],
      icon: ['link:icon', 'link:shortcut'],
    },
  },
  {
    id: 'discord',
    name: 'Discord',
    crawler: 'Discordbot',
    fields: {
      card: ['twitter:card'],
      siteName: ['og:site_name'],
      title: ['og:title', 'twitter:title', '<title>'],
      description: ['og:description', 'twitter:description', 'description'],
      image: ['og:image', 'twitter:image'],
    },
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    crawler: 'WhatsApp',
    fields: {
      title: ['og:title', '<title>'],
      description: ['og:description', 'description'],
      image: ['og:image'],
      url: ['domain'],
    },
  },
  {
    id: 'google',
    name: 'Google',
    crawler: 'Googlebot',
    fields: {
      siteName: ['og:site_name', 'domain'],
      title: ['<title>', 'og:title'],
      description: ['description', 'og:description'],
      url: ['link:canonical', 'page-url'],
      icon: ['link:icon', 'link:shortcut'],
    },
  },
];
