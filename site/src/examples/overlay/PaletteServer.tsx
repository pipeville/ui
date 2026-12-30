import { useEffect, useState } from 'react';
import { Button, CommandPalette, IApps, ISearch, Pill, useSearch, type PaletteItem } from '@pipeville/ui';

const SCREENS: PaletteItem[] = ['Posts', 'Pages', 'Orders'].map((label) => ({ label, href: `/${label.toLowerCase()}`, group: 'Screens', icon: <IApps size={14} /> }));
const POSTS = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, title: `Post about ${['bread', 'coffee', 'cheese'][i % 3]} ${i + 1}`, draft: i % 4 === 0 }));
/** Stands in for the server. */
const find = (q: string) => new Promise<typeof POSTS>((done) => setTimeout(() => done(POSTS.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()))), 400));

export default function Example() {
  const [open, setOpen] = useState(false);
  const screens = useSearch(SCREENS, (s) => [s.label]);
  const [found, setFound] = useState<{ query: string; rows: typeof POSTS }>({ query: '', rows: [] });
  const { query } = screens;
  useEffect(() => {
    if (!query) return;
    let current = true;
    const timer = setTimeout(() => void find(query).then((rows) => { if (current) setFound({ query, rows }); }), 150);
    return () => { current = false; clearTimeout(timer); };
  }, [query]);
  const rows = query ? found.rows : [];
  const posts = rows.slice(0, 4).map((p): PaletteItem => ({
    id: String(p.id), href: `/posts/${p.id}`, label: p.title, detail: 'Posts · 12 Dec 2026', group: 'Content', picture: <IApps size={16} />, status: p.draft && <Pill>Draft</Pill>,
  }));
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}><ISearch size={14} />Find anything</Button>
      {open && (
        <CommandPalette items={[...posts, ...screens.results]} onQuery={screens.setQuery} loading={!!query && found.query !== query} placeholder="Find anything…"
          groupNotes={{ Content: rows.length > 4 ? `${rows.length - 4} more in the lists` : null }} onClose={() => { setOpen(false); screens.setQuery(''); }} />
      )}
    </>
  );
}
