import { type ReactNode, StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Button,
  Choice,
  Code,
  CopyButton,
  Disclosure,
  EmptyState,
  RefreshIcon,
  Row,
  Rows,
  Section,
  Specimen,
  type Status,
  StatusMark,
  Tabs,
  Tag,
} from '../../ui';

const COLOURS = ['--sb-bg', '--sb-fill', '--sb-line', '--sb-fg-faint', '--sb-fg-muted', '--sb-fg'];
const SIZES = ['display', 'xl', 'lg', 'md', 'sm', 'xs'];
const SPACES = [1, 2, 3, 4, 5, 6];
const STATUSES: Status[] = ['pass', 'warning', 'error', 'info', 'unknown'];

const Stack = ({ children }: { children: ReactNode }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>{children}</div>
);

/** A living reference for the design system. Every component is rendered from the real source. */
function Styleguide() {
  const [tab, setTab] = useState('one');
  const [choice, setChoice] = useState('x');

  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '48px 16px 96px' }}>
      <h1 style={{ fontSize: 'var(--sb-text-display)', letterSpacing: '-0.03em', marginBottom: 8 }}>
        Seenby design system
      </h1>
      <p style={{ color: 'var(--sb-fg-muted)', marginBottom: 40 }}>
        Black, white and grey. Colour belongs to the previews; status is carried by shape. Switch
        your system between light and dark to see both themes.
      </p>

      <Section title="Colour" hint="Semantic tokens. Components never use raw hex values.">
        <Stack>
          {COLOURS.map((token) => (
            <div key={token} style={{ width: 92 }}>
              <div
                style={{ height: 48, background: `var(${token})`, border: 'var(--sb-border)' }}
              />
              <Code>{token}</Code>
            </div>
          ))}
        </Stack>
      </Section>

      <Section
        title="Type"
        hint="Instrument Sans for the interface, JetBrains Mono for tag names and values."
      >
        {SIZES.map((size) => (
          <div key={size} style={{ fontSize: `var(--sb-text-${size})`, lineHeight: 1.3 }}>
            Seen by LinkedIn <Code>--sb-text-{size}</Code>
          </div>
        ))}
      </Section>

      <Section title="Space" hint="A 4px grid.">
        <Stack>
          {SPACES.map((step) => (
            <div key={step}>
              <div
                style={{ width: `var(--sb-space-${step})`, height: 24, background: 'var(--sb-fg)' }}
              />
              <Code>{step}</Code>
            </div>
          ))}
        </Stack>
      </Section>

      <Section
        title="Button"
        hint="One solid button per view at most. Outline for the rest, ghost in toolbars."
      >
        <Stack>
          <Button variant="solid">Copy fix prompt</Button>
          <Button>Follow me</Button>
          <Button variant="ghost">Dismiss</Button>
          <Button size="small">Small</Button>
          <Button variant="ghost" iconOnly aria-label="Inspect again">
            <RefreshIcon />
          </Button>
          <CopyButton label="Copy" text="Copied from the styleguide" />
          <CopyButton aria-label="Copy value" variant="ghost" size="small" text="value" />
        </Stack>
      </Section>

      <Section title="Tabs" hint="Top-level navigation. Arrow keys move between tabs.">
        <Tabs
          label="Example"
          value={tab}
          onChange={setTab}
          items={[
            { id: 'one', label: 'Previews' },
            { id: 'two', label: 'Agents' },
            { id: 'three', label: 'Issues', count: 3 },
          ]}
        />
      </Section>

      <Section title="Choice" hint="Pick one of a handful of peers.">
        <Choice
          label="Platform"
          value={choice}
          onChange={setChoice}
          options={['x', 'facebook', 'linkedin', 'slack'].map((id) => ({ id, label: id }))}
        />
      </Section>

      <Section
        title="Status mark"
        hint="Each state has its own silhouette, so it reads without colour."
      >
        <Stack>
          {STATUSES.map((status) => (
            <span key={status} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <StatusMark status={status} /> {status}
            </span>
          ))}
        </Stack>
      </Section>

      <Section title="Tag and code">
        <Stack>
          <Tag>default rule</Tag>
          <Tag strong>Blocked</Tag>
          <Code>og:title</Code>
        </Stack>
        <div style={{ marginTop: 12 }}>
          <Code block>{'<meta property="og:title" content="Field notes">'}</Code>
        </div>
      </Section>

      <Section title="Rows" hint="The standard way to list findings.">
        <Rows>
          <Row
            lead={<StatusMark status="error" />}
            title="Missing og:image"
            detail="Without it, links are shared as plain text cards."
          />
          <Row
            title={<Code>GPTBot</Code>}
            detail="OpenAI, training"
            aside={<Tag strong>Blocked</Tag>}
          />
        </Rows>
      </Section>

      <Section title="Disclosure">
        <Disclosure summary="Show the raw value">
          <Code block>User-agent: *{'\n'}Allow: /</Code>
        </Disclosure>
      </Section>

      <Section title="Specimen" hint="The stage for a platform preview.">
        <Specimen caption="Captions say where the preview came from.">
          <div style={{ height: 80, background: 'var(--sb-bg)', borderRadius: 8 }} />
        </Specimen>
      </Section>

      <Section title="Empty state">
        <EmptyState title="This page cannot be inspected" action={<Button>Try again</Button>}>
          Say what happened and what to do next. No apologies, no jokes.
        </EmptyState>
      </Section>
    </main>
  );
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Styleguide />
    </StrictMode>,
  );
}
