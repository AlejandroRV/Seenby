import type { Issue, IssueScope } from '../../core';
import { EmptyState, Row, Rows, Section, StatusMark } from '../../ui';

const SCOPES: { id: IssueScope; title: string }[] = [
  { id: 'social', title: 'Social previews' },
  { id: 'search', title: 'Search' },
  { id: 'agents', title: 'AI agents' },
];

export function Issues({ issues }: { issues: Issue[] }) {
  if (!issues.length) {
    return (
      <EmptyState title="Nothing to fix">
        Seenby found no problems with this page's metadata.
      </EmptyState>
    );
  }
  const problems = issues.filter((issue) => issue.severity !== 'info').length;

  return (
    <div className="view">
      <h1 className="seen-by">
        {problems === 0
          ? 'No problems, a few notes'
          : `${problems} ${problems === 1 ? 'problem' : 'problems'} to fix`}
      </h1>
      {SCOPES.map((scope) => {
        const items = issues.filter((issue) => issue.scope === scope.id);
        if (!items.length) return null;
        return (
          <Section key={scope.id} title={scope.title}>
            <Rows>
              {items.map((issue) => (
                <Row
                  key={issue.id}
                  lead={<StatusMark status={issue.severity} />}
                  title={issue.title}
                  detail={issue.detail}
                >
                  {issue.fix && <div className="fix sb-row__detail">{issue.fix}</div>}
                </Row>
              ))}
            </Rows>
          </Section>
        );
      })}
    </div>
  );
}
