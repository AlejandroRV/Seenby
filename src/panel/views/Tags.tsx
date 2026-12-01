import type { Analysis } from '../../core';
import { Code, CopyButton, Row, Rows, Section, Tag } from '../../ui';

interface Entry {
  key: string;
  value: string;
  markup: string;
}

const GROUPS: { title: string; test: (key: string) => boolean }[] = [
  { title: 'Open Graph', test: (k) => /^(og|article|book|profile|video|music|fb):/.test(k) },
  { title: 'X cards', test: (k) => k.startsWith('twitter:') },
  { title: 'Links', test: (k) => k.startsWith('link ') },
  { title: 'Everything else', test: () => true },
];

const escapeAttr = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function entries(analysis: Analysis): Entry[] {
  const head = analysis.rendered;
  const list: Entry[] = [];
  if (head.title)
    list.push({ key: 'title', value: head.title, markup: `<title>${head.title}</title>` });
  for (const meta of head.metas) {
    list.push({
      key: meta.key,
      value: meta.content,
      markup: `<meta ${meta.attr}="${meta.key}" content="${escapeAttr(meta.content)}">`,
    });
  }
  for (const link of head.links) {
    // Stylesheets and resource hints are not metadata; leave them out.
    if (/stylesheet|preload|prefetch|preconnect|modulepreload|dns-prefetch/.test(link.rel))
      continue;
    list.push({
      key: `link ${link.rel}`,
      value: link.href,
      markup: `<link rel="${link.rel}" href="${escapeAttr(link.rawHref)}">`,
    });
  }
  return list;
}

export function Tags({ analysis }: { analysis: Analysis }) {
  const all = entries(analysis);
  const jsOnly = new Set(analysis.jsOnlyKeys);
  const remaining = new Set(all);
  const groups = GROUPS.map((group) => {
    const items = [...remaining].filter((entry) => group.test(entry.key));
    for (const item of items) remaining.delete(item);
    return { title: group.title, items };
  }).filter((group) => group.items.length);

  return (
    <div className="view">
      <h1 className="seen-by">{all.length} tags in the head</h1>
      {groups.map((group) => (
        <Section
          key={group.title}
          title={group.title}
          action={
            <CopyButton
              size="small"
              variant="ghost"
              label="Copy all"
              text={group.items.map((item) => item.markup).join('\n')}
            />
          }
        >
          <Rows>
            {group.items.map((item, index) => (
              <Row
                // biome-ignore lint/suspicious/noArrayIndexKey: a tag may legitimately repeat
                key={`${item.key}-${index}`}
                title={<Code>{item.key}</Code>}
                aside={
                  <>
                    {jsOnly.has(item.key) && <Tag strong>added by JavaScript</Tag>}
                    <CopyButton
                      size="small"
                      variant="ghost"
                      aria-label={`Copy ${item.key}`}
                      text={item.value}
                    />
                  </>
                }
              >
                <span className="tag-value sb-row__detail">{item.value || '(empty)'}</span>
              </Row>
            ))}
          </Rows>
        </Section>
      ))}
    </div>
  );
}
