export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  hint?: string;
}) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <span className="field-label mb-0">{label}</span>
        <span className="text-xs text-muted">
          {min}–{max}
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label={`Bajar ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="btn-secondary h-14 w-14 shrink-0 rounded-full text-2xl font-bold"
        >
          −
        </button>
        <span className="title-font text-4xl font-bold tabular-nums">{value}</span>
        <button
          type="button"
          aria-label={`Subir ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="btn-secondary h-14 w-14 shrink-0 rounded-full text-2xl font-bold"
        >
          +
        </button>
      </div>
      {hint && <p className="mt-2 text-center text-sm text-muted">{hint}</p>}
    </div>
  );
}
