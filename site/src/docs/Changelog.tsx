import type { ReactNode } from 'react';
import changelog from '../../../CHANGELOG.md?raw';

// CHANGELOG.md (written by Changesets on every release) rendered as the docs' Changelog page. Only the
// Markdown Changesets writes is handled: version headings, change-type headings, nested bullets, paragraphs,
// `code`, **bold** and [links](url).

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = out.length;
    if (m[1] !== undefined) out.push(<code key={k}>{m[1]}</code>);
    else if (m[2] !== undefined) out.push(<b key={k}>{m[2]}</b>);
    else out.push(<a key={k} href={m[4]}>{m[3]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block = { kind: 'h2'; text: string } | { kind: 'h3'; text: string } | { kind: 'p'; text: string; indent: boolean } | { kind: 'li'; text: string; depth: number };

function parse(src: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of src.split('\n')) {
    const line = raw.replace(/\s+$/, '');
    if (!line || line.startsWith('# ')) continue;
    const bullet = /^(\s*)- (.*)$/.exec(line);
    if (line.startsWith('## ')) blocks.push({ kind: 'h2', text: line.slice(3) });
    else if (line.startsWith('### ')) blocks.push({ kind: 'h3', text: line.slice(4) });
    // Changesets prefixes each entry with its commit: "- 4121453: text".
    else if (bullet) blocks.push({ kind: 'li', depth: bullet[1].length >= 2 ? 1 : 0, text: bullet[2].replace(/^[0-9a-f]{7}: /, '') });
    // A paragraph indented under a bullet.
    else blocks.push({ kind: 'p', text: line.trim(), indent: /^\s/.test(line) });
  }
  return blocks;
}

export function ChangelogPage() {
  const sections: { version: string; body: Block[] }[] = [];
  for (const b of parse(changelog)) {
    if (b.kind === 'h2') sections.push({ version: b.text, body: [] });
    else sections[sections.length - 1]?.body.push(b);
  }
  return (
    <div className="sb-changelog">
      {sections.map((s) => (
        <section key={s.version} className="sb-section">
          <h2 className="sb-h2">{s.version}</h2>
          {s.body.map((b, i) => {
            if (b.kind === 'h3') return <h3 key={i} className="sb-h3">{b.text}</h3>;
            if (b.kind === 'p') return <p key={i} className={b.indent ? 'sb-p sb-indent' : 'sb-p'}>{inline(b.text)}</p>;
            if (b.kind === 'h2') return null;
            return <p key={i} className={b.depth ? 'sb-p sb-li sb-li-2' : 'sb-p sb-li'}>{inline(b.text)}</p>;
          })}
        </section>
      ))}
    </div>
  );
}
