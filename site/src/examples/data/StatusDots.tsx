import { StatusDot } from '@pipeville/ui';

const TONES = ['ok', 'bad', 'warn', 'off', 'accent', 'info'] as const;

export default function Example() {
  return (
    <div className="pv-stack pv-gap-12">
      <div className="pv-flex pv-items-center pv-gap-16">
        {TONES.map((t) => <span key={t} className="pv-inline-flex pv-items-center pv-gap-8 pv-text-sm"><StatusDot tone={t} label={t} /> {t}</span>)}
      </div>
      <div className="pv-flex pv-items-center pv-gap-16 pv-text-sm">
        <span className="pv-inline-flex pv-items-center pv-gap-8"><StatusDot tone="ok" live /> Live</span>
        <span className="pv-inline-flex pv-items-center pv-gap-8"><StatusDot tone="bad" live size="lg" /> Down, large</span>
        <span className="pv-inline-flex pv-items-center pv-gap-8"><StatusDot tone="accent" size="sm" /> Small</span>
      </div>
    </div>
  );
}
