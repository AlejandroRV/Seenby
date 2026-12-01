export type Status = 'pass' | 'warning' | 'error' | 'info' | 'unknown';

const LABELS: Record<Status, string> = {
  pass: 'OK',
  warning: 'Warning',
  error: 'Error',
  info: 'Note',
  unknown: 'Not checked',
};

/**
 * Status without colour. Each state has its own silhouette: a filled disc for
 * pass, a triangle for warning, a filled square for error, a ring for a note
 * and a dashed ring for unknown.
 */
export function StatusMark({ status, label }: { status: Status; label?: string }) {
  return (
    <svg
      className={`sb-status sb-status--${status}`}
      viewBox="0 0 16 16"
      role="img"
      aria-label={label ?? LABELS[status]}
    >
      {status === 'pass' && (
        <>
          <circle cx="8" cy="8" r="7" fill="currentColor" />
          <path d="m4.8 8.3 2.2 2.2 4.2-4.8" fill="none" stroke="var(--sb-bg)" strokeWidth="1.6" />
        </>
      )}
      {status === 'warning' && (
        <>
          <path d="M8 1.8 14.8 14H1.2Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8 6.2v4M8 11.6v.9" stroke="currentColor" strokeWidth="1.4" />
        </>
      )}
      {status === 'error' && (
        <>
          <rect x="1" y="1" width="14" height="14" rx="2" fill="currentColor" />
          <path d="m5 5 6 6m0-6-6 6" stroke="var(--sb-bg)" strokeWidth="1.6" />
        </>
      )}
      {status === 'info' && (
        <circle cx="8" cy="8" r="6.3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      )}
      {status === 'unknown' && (
        <circle
          cx="8"
          cy="8"
          r="6.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray="2.2 2.2"
        />
      )}
    </svg>
  );
}
