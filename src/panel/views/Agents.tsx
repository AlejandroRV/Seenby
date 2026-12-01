import type { Analysis, DiscoveryState } from '../../core';
import { Code, Row, Rows, Section, type Status, StatusMark, Tag } from '../../ui';

const DISCOVERY_STATUS: Record<DiscoveryState, Status> = {
  found: 'pass',
  missing: 'info',
  unknown: 'unknown',
};
const DISCOVERY_WORD: Record<DiscoveryState, string> = {
  found: 'Found',
  missing: 'Not found',
  unknown: 'Could not check',
};

export function Agents({ analysis }: { analysis: Analysis }) {
  const { robots, discovery, jsonLd, robotsMeta } = analysis;
  const signals = Object.entries(robots.file?.contentSignals ?? {});
  const path = new URL(analysis.url).pathname;

  return (
    <div className="view">
      <h1 className="seen-by">Seen by agents</h1>

      <Section
        title="Crawler access"
        hint={
          robots.state === 'found' ? (
            <>
              What robots.txt says about <Code>{path}</Code>. Crawlers choose whether to obey it.
            </>
          ) : robots.state === 'missing' ? (
            'This site has no robots.txt, so every crawler is allowed.'
          ) : (
            'robots.txt could not be fetched, so access is unknown.'
          )
        }
      >
        <Rows>
          {robots.crawlers.map((crawler) => (
            <Row
              key={crawler.token}
              title={<Code>{crawler.token}</Code>}
              detail={`${crawler.operator}, ${crawler.purpose}${
                crawler.rule
                  ? `. Rule: ${crawler.rule.allow ? 'Allow' : 'Disallow'}: ${crawler.rule.pattern}`
                  : ''
              }`}
              aside={
                <>
                  {robots.file && !crawler.explicit && <Tag>default rule</Tag>}
                  <Tag strong={!crawler.allowed}>{crawler.allowed ? 'Allowed' : 'Blocked'}</Tag>
                </>
              }
            />
          ))}
          {signals.length > 0 && (
            <Row
              title="Content signals"
              detail="Declared in robots.txt to say how content may be used."
              aside={signals.map(([name, setting]) => (
                <Tag key={name} strong={setting === 'no'}>
                  {name}={setting}
                </Tag>
              ))}
            />
          )}
          {robotsMeta.raw && (
            <Row
              title="Robots meta tag"
              detail={<Code>{robotsMeta.raw}</Code>}
              aside={robotsMeta.noai && <Tag strong>noai</Tag>}
            />
          )}
        </Rows>
      </Section>

      <Section
        title="Files agents look for"
        hint="Optional files that help agents find and read your content."
      >
        <Rows>
          {discovery.map((item) => (
            <Row
              key={item.id}
              lead={
                <StatusMark
                  status={DISCOVERY_STATUS[item.state]}
                  label={DISCOVERY_WORD[item.state]}
                />
              }
              title={item.label}
              detail={item.note ?? item.purpose}
              aside={<Code>{item.path}</Code>}
            />
          ))}
        </Rows>
      </Section>

      <Section
        title="Structured data"
        hint="JSON-LD that states what the page is, so agents do not have to infer it."
      >
        <Rows>
          {jsonLd.length === 0 && (
            <Row lead={<StatusMark status="info" />} title="No JSON-LD on this page" />
          )}
          {jsonLd.map((item, index) => (
            <Row
              // biome-ignore lint/suspicious/noArrayIndexKey: blocks have no identity beyond their position
              key={index}
              lead={<StatusMark status={item.valid ? 'pass' : 'error'} />}
              title={item.valid ? item.types.join(', ') || 'Untyped block' : 'Invalid JSON'}
              detail={<Code>{item.raw.slice(0, 140)}</Code>}
            />
          ))}
        </Rows>
      </Section>
    </div>
  );
}
