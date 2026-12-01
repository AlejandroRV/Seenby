export interface TabItem<Id extends string> {
  id: Id;
  label: string;
  /** Shown after the label, e.g. the number of issues. */
  count?: number;
}

export interface TabsProps<Id extends string> {
  label: string;
  items: TabItem<Id>[];
  value: Id;
  onChange: (id: Id) => void;
}

/** Top-level navigation between views. Arrow keys move between tabs. */
export function Tabs<Id extends string>({ label, items, value, onChange }: TabsProps<Id>) {
  const move = (event: React.KeyboardEvent, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const next = items[(index + step + items.length) % items.length];
    if (!next) return;
    onChange(next.id);
    const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role=tab]');
    tabs?.[items.indexOf(next)]?.focus();
  };

  return (
    <div className="sb-tabs" role="tablist" aria-label={label}>
      {items.map((item, index) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          className="sb-tab"
          aria-selected={item.id === value}
          tabIndex={item.id === value ? 0 : -1}
          onClick={() => onChange(item.id)}
          onKeyDown={(event) => move(event, index)}
        >
          {item.label}
          {item.count !== undefined && <span className="sb-tab__count">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}
