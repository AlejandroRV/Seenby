import type { Analysis } from './analyze';
import type { Issue } from './types';

const SOCIAL_KEY = /^(og|twitter|article|fb):/;

/**
 * Builds a Markdown brief of what is wrong with a page, written to be pasted
 * into a coding agent. It states facts and fixes and leaves the how to the agent.
 */
export function buildFixPrompt(analysis: Analysis, issues: Issue[]): string {
  const fixable = issues.filter((i) => i.fix);
  const view = analysis.crawlerView;
  const lines: string[] = [
    `Fix the metadata of ${analysis.url}`,
    '',
    'Seenby inspected this page as social preview crawlers and AI agents see it. Find where the <head> for this route is generated and apply the fixes below. Keep existing values unless a fix says otherwise.',
    '',
  ];

  if (fixable.length) {
    lines.push('## Problems to fix', '');
    for (const issue of fixable) {
      lines.push(
        `- **${issue.title}** (${issue.severity}). ${issue.detail}`,
        `  Fix: ${issue.fix}`,
      );
    }
  } else {
    lines.push('No fixable problems were found.');
  }

  const current = [
    `<title>: ${view.title ?? '(missing)'}`,
    ...view.metas
      .filter((m) => SOCIAL_KEY.test(m.key) || m.key === 'description' || m.key === 'robots')
      .map((m) => `${m.key}: ${m.content}`),
  ];
  lines.push('', '## Current tags', '', '```', ...current, '```');

  if (!analysis.raw) {
    lines.push(
      '',
      'Note: the server HTML could not be fetched, so the tags above come from the rendered page.',
    );
  }
  return lines.join('\n');
}
