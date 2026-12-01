export interface ChoiceProps<Id extends string> {
  label: string;
  options: { id: Id; label: string }[];
  value: Id;
  onChange: (id: Id) => void;
}

/** A single-select row of pills, for switching between a handful of peers. */
export function Choice<Id extends string>({ label, options, value, onChange }: ChoiceProps<Id>) {
  return (
    <div className="sb-choice" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        // biome-ignore lint/a11y/useSemanticElements: styled pills; native radios cannot wrap like this
        <button
          key={option.id}
          type="button"
          role="radio"
          className="sb-choice__option"
          aria-checked={option.id === value}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
