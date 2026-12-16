import { StatusDot } from '@pipeville/ui';

const TONES = ['ok', 'bad', 'warn', 'off', 'accent', 'info'] as const;

export default function Example() {
  return (
    <div className="stack gap-12">
      <div className="flex items-center gap-16">
        {TONES.map((t) => <span key={t} className="inline-flex items-center gap-8 text-sm"><StatusDot tone={t} label={t} /> {t}</span>)}
      </div>
      <div className="flex items-center gap-16 text-sm">
        <span className="inline-flex items-center gap-8"><StatusDot tone="ok" live /> Live</span>
        <span className="inline-flex items-center gap-8"><StatusDot tone="bad" live size="lg" /> Down, large</span>
        <span className="inline-flex items-center gap-8"><StatusDot tone="accent" size="sm" /> Small</span>
      </div>
    </div>
  );
}
