export function Quantity({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const btn = "flex h-11 w-11 items-center justify-center text-lg transition-colors hover:bg-stone";
  return (
    <div className="inline-flex items-center border border-taupe bg-white" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label="One fewer" className={btn}>−</button>
      <span className="min-w-8 text-center text-sm tabular-nums" aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="One more" className={btn}>+</button>
    </div>
  );
}
