export interface RobotsRule {
  allow: boolean;
  pattern: string;
}

export interface RobotsGroup {
  agents: string[];
  rules: RobotsRule[];
}

export interface RobotsFile {
  groups: RobotsGroup[];
  sitemaps: string[];
  /** `Content-Signal` lines, e.g. `{ 'ai-train': 'no', search: 'yes' }`. */
  contentSignals: Record<string, string>;
}

export interface RobotsVerdict {
  allowed: boolean;
  /** The rule that decided it, or null when nothing matched (which means allowed). */
  rule: RobotsRule | null;
  /** True when a group names this crawler; false when it fell back to `*` or to no group. */
  explicit: boolean;
}

export function parseRobots(text: string): RobotsFile {
  const file: RobotsFile = { groups: [], sitemaps: [], contentSignals: {} };
  let group: RobotsGroup | null = null;
  let lastWasAgent = false;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, '').trim();
    const colon = line.indexOf(':');
    if (colon < 1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (key === 'user-agent') {
      // Consecutive user-agent lines share one group.
      if (!group || !lastWasAgent) {
        group = { agents: [], rules: [] };
        file.groups.push(group);
      }
      group.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;

    if (key === 'sitemap') file.sitemaps.push(value);
    else if (key === 'content-signal') {
      for (const part of value.split(',')) {
        const [name, setting] = part.split('=').map((s) => s.trim().toLowerCase());
        if (name && setting) file.contentSignals[name] = setting;
      }
    } else if ((key === 'allow' || key === 'disallow') && group) {
      // An empty Disallow means "nothing is disallowed", so it adds no rule.
      if (value) group.rules.push({ allow: key === 'allow', pattern: value });
    }
  }
  return file;
}

function matches(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith('$');
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const escaped = body
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*');
  return new RegExp(`^${escaped}${anchored ? '$' : ''}`).test(path);
}

/**
 * Applies RFC 9309: pick the group that names the crawler (else `*`), then the
 * longest matching rule wins, with Allow winning a tie.
 */
export function checkRobots(file: RobotsFile, userAgent: string, path: string): RobotsVerdict {
  const token = userAgent.toLowerCase();
  const named = file.groups.filter((g) => g.agents.includes(token));
  const groups = named.length ? named : file.groups.filter((g) => g.agents.includes('*'));

  let best: RobotsRule | null = null;
  for (const rule of groups.flatMap((g) => g.rules)) {
    if (!matches(rule.pattern, path)) continue;
    const longer = !best || rule.pattern.length > best.pattern.length;
    const tieBreak = best && rule.pattern.length === best.pattern.length && rule.allow;
    if (longer || tieBreak) best = rule;
  }
  return { allowed: best ? best.allow : true, rule: best, explicit: named.length > 0 };
}
