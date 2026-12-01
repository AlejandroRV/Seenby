import { useEffect, useMemo, useState } from 'react';
import { buildFixPrompt, validate } from '../core';
import { hasAllSitesAccess, requestAllSitesAccess } from '../extension/collect';
import { Button, CopyButton, EmptyState, RefreshIcon, Tabs } from '../ui';
import './panel.css';
import { useImageInfo, useInspection } from './useInspection';
import { Agents } from './views/Agents';
import { Issues } from './views/Issues';
import { Previews } from './views/Previews';
import { Tags } from './views/Tags';

const VIEWS = ['previews', 'agents', 'tags', 'issues'] as const;
type View = (typeof VIEWS)[number];

/** Lets a view be opened directly, e.g. sidepanel.html#issues. */
const initialView = (): View => VIEWS.find((v) => v === location.hash.slice(1)) ?? 'previews';

export function App() {
  const { inspection, inspect } = useInspection();
  const [view, setView] = useState<View>(initialView);
  const [allSites, setAllSites] = useState(true);

  useEffect(() => {
    hasAllSitesAccess().then(setAllSites);
  }, []);

  const allowAllSites = async () => {
    if (await requestAllSitesAccess()) {
      setAllSites(true);
      inspect();
    }
  };

  const analysis = inspection.status === 'ok' ? inspection.analysis : null;
  // Every platform that shows an image resolves to the same one in practice,
  // so one measurement covers the validation rules.
  const imageUrl =
    analysis?.platforms.find((p) => p.fields.image?.value)?.fields.image?.value ?? null;
  const image = useImageInfo(imageUrl);
  const issues = useMemo(() => (analysis ? validate(analysis, image) : []), [analysis, image]);
  const problems = issues.filter((issue) => issue.severity !== 'info').length;

  return (
    <div className="panel">
      <header className="panel__header">
        <div className="panel__bar">
          <span className="panel__page" title={analysis?.url}>
            {analysis ? analysis.url.replace(/^https?:\/\//, '') : 'Seenby'}
          </span>
          <Button
            variant="ghost"
            size="small"
            iconOnly
            aria-label="Inspect again"
            onClick={inspect}
          >
            <RefreshIcon />
          </Button>
        </div>
        {analysis && (
          <Tabs<View>
            label="Views"
            value={view}
            onChange={setView}
            items={[
              { id: 'previews', label: 'Previews' },
              { id: 'agents', label: 'Agents' },
              { id: 'tags', label: 'Tags' },
              { id: 'issues', label: 'Issues', count: problems },
            ]}
          />
        )}
      </header>

      <main className="panel__main">
        {inspection.status === 'loading' && <p aria-live="polite">Reading the page…</p>}

        {inspection.status === 'needs-access' && (
          <EmptyState
            title="Click the Seenby icon to inspect this page"
            action={<Button onClick={allowAllSites}>Inspect every page automatically</Button>}
          >
            Seenby only reads a page when you ask it to. Click its icon in the toolbar, or allow it
            on every site so the panel follows you as you browse.
          </EmptyState>
        )}

        {inspection.status === 'unsupported' && (
          <EmptyState title="This page cannot be inspected">
            Browsers do not let extensions read their own pages, the Web Store or local files. Open
            a website and try again.
          </EmptyState>
        )}

        {inspection.status === 'failed' && (
          <EmptyState
            title="Seenby could not read this page"
            action={<Button onClick={inspect}>Inspect again</Button>}
          >
            Something went wrong while reading the page. Reload it and inspect again. If it keeps
            happening, report the address on GitHub.
          </EmptyState>
        )}

        {analysis && (
          <>
            {!allSites && (
              <div className="panel__notice">
                <span>Seenby stops when you leave this page.</span>
                <Button size="small" onClick={allowAllSites}>
                  Follow me
                </Button>
              </div>
            )}
            {view === 'previews' && <Previews analysis={analysis} image={image} />}
            {view === 'agents' && <Agents analysis={analysis} />}
            {view === 'tags' && <Tags analysis={analysis} />}
            {view === 'issues' && <Issues issues={issues} />}
          </>
        )}
      </main>

      {analysis && issues.some((issue) => issue.fix) && (
        <footer className="panel__footer">
          <CopyButton
            variant="solid"
            block
            label="Copy fix prompt"
            text={() => buildFixPrompt(analysis, issues)}
          />
        </footer>
      )}
    </div>
  );
}
