import { useMemo, useState, type ReactNode } from 'react';
import { CopyButton } from '@pipeville/ui';

// A tiny TSX/CSS highlighter: enough to read snippets comfortably, no dependency.
// Groups: 1 comment, 2 string, 3 JSX tag, 4 keyword, 5 number.
const TOKENS = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w.]*)|\b(import|from|export|default|function|return|const|let|if|else|type|interface|as|async|await|new|typeof|null|undefined|true|false)\b|\b(\d+(?:\.\d+)?)\b/g;

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0, i = 0;
  for (const m of code.matchAll(TOKENS)) {
    if (m.index! > last) out.push(code.slice(last, m.index));
    const cls = m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-t' : m[4] ? 'tk-k' : 'tk-n';
    if (m[3]) out.push(<span key={i++} className="tk-p">{m[0].startsWith('</') ? '</' : '<'}</span>, <span key={i++} className={cls}>{m[0].replace(/^<\/?/, '')}</span>);
    else out.push(<span key={i++} className={cls}>{m[0]}</span>);
    last = m.index! + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

export function Code({ code, label, maxHeight, flat }: { code: string; label?: ReactNode; maxHeight?: number; flat?: boolean }) {
  const text = code.replace(/\s+$/, '');
  const nodes = useMemo(() => highlight(text), [text]);
  const [open, setOpen] = useState(false);
  const long = !!maxHeight && text.split('\n').length > maxHeight / 20;
  return (
    <div className={`sb-code${flat ? ' flat' : ''}`}>
      {label !== undefined && (
        <div className="sb-code-head">
          <span className="pv-mono">{label}</span>
          <CopyButton value={text} iconOnly label="Copy code" />
        </div>
      )}
      {/* Code scrolls sideways: a tab stop lets keyboard users scroll it. */}
      <pre tabIndex={0} style={long && !open ? { maxHeight, overflow: 'hidden' } : undefined}><code>{nodes}</code></pre>
      {label === undefined && <span className="sb-code-copy"><CopyButton value={text} iconOnly label="Copy code" /></span>}
      {long && (
        <button type="button" className="sb-code-more" onClick={() => setOpen((o) => !o)}>{open ? 'Collapse' : `Show all ${text.split('\n').length} lines`}</button>
      )}
    </div>
  );
}
