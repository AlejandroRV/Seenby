import type { ReactNode } from 'react';
import { ChevronIcon } from '../icons';

export function Tag({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return <span className={`sb-tag${strong ? ' sb-tag--strong' : ''}`}>{children}</span>;
}

export function Code({ children, block }: { children: ReactNode; block?: boolean }) {
  return <code className={`sb-code${block ? ' sb-code--block' : ''}`}>{children}</code>;
}

export interface SectionProps {
  title: string;
  /** One line under the title explaining what the section shows. */
  hint?: ReactNode;
  /** Sits opposite the title, e.g. a copy button. */
  action?: ReactNode;
  children: ReactNode;
}

export function Section({ title, hint, action, children }: SectionProps) {
  return (
    <section className="sb-section">
      <div className="sb-section__head">
        <h2 className="sb-section__title">{title}</h2>
        {action}
      </div>
      {hint && <p className="sb-section__hint">{hint}</p>}
      {children}
    </section>
  );
}

/** A hairline-separated list. Put `Row`s inside. */
export function Rows({ children }: { children: ReactNode }) {
  return <ul className="sb-rows">{children}</ul>;
}

export interface RowProps {
  /** Usually a `StatusMark`. */
  lead?: ReactNode;
  title: ReactNode;
  detail?: ReactNode;
  /** Right-aligned extras such as tags or a copy button. */
  aside?: ReactNode;
  children?: ReactNode;
}

export function Row({ lead, title, detail, aside, children }: RowProps) {
  return (
    <li className="sb-row">
      {lead}
      <div className="sb-row__body">
        <div className="sb-row__title">{title}</div>
        {detail && <div className="sb-row__detail">{detail}</div>}
        {children}
      </div>
      {aside && <div className="sb-row__aside">{aside}</div>}
    </li>
  );
}

export function Disclosure({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="sb-disclosure">
      <summary>
        <ChevronIcon width={12} height={12} />
        {summary}
      </summary>
      <div className="sb-disclosure__body">{children}</div>
    </details>
  );
}

export interface EmptyStateProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

/** Shown when a view has nothing to display. Say what happened and what to do next. */
export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="sb-empty">
      <h2 className="sb-empty__title">{title}</h2>
      <p className="sb-empty__body">{children}</p>
      {action && <div className="sb-empty__action">{action}</div>}
    </div>
  );
}

/** The neutral stage a platform preview sits on. Previews are the only colour in the UI. */
export function Specimen({ caption, children }: { caption?: ReactNode; children: ReactNode }) {
  return (
    <figure className="sb-specimen">
      {children}
      {caption && <figcaption className="sb-specimen__caption">{caption}</figcaption>}
    </figure>
  );
}
