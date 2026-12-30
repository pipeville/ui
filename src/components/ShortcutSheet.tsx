import { useState } from 'react';
import { useHotkey } from '../hooks.js';
import { modKey } from '../internal/platform.js';
import { useListedShortcuts, type ListedShortcut } from '../internal/shortcuts.js';
import { useMessages } from '../ui-context.js';
import { Dialog } from './Dialog.js';
import { Eyebrow, Kbd } from './primitives.js';

/** A shortcut the app handles without useHotkey: `{ key: 'ArrowDown', label: 'Next row', group: 'Lists' }`. */
export type ShortcutItem = ListedShortcut;

const NAMES: Record<string, string> = { arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', enter: '↵', escape: 'Esc', backspace: '⌫', ' ': 'Space' };
const keyName = (key: string) => NAMES[key.toLowerCase()] ?? (key.length === 1 ? key.toUpperCase() : key);

/**
 * The list of the page's keyboard shortcuts, opened by "?": every useHotkey with a `label` that works right now, by
 * `group`. Put it in the app once. `open` and `onOpenChange` open it from a menu as well.
 */
export function ShortcutSheet({ items = [], open, onOpenChange }: {
  /** Shortcuts handled without useHotkey, after the others. */
  items?: readonly ShortcutItem[];
  /** Controlled: whether it is open. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const m = useMessages();
  const [own, setOwn] = useState(false);
  const shown = open ?? own;
  const set = (next: boolean) => { setOwn(next); onOpenChange?.(next); };
  useHotkey('?', () => set(!shown), { label: m.showShortcuts });
  const listed = useListedShortcuts();
  if (!shown) return null;
  // Those without a group come first.
  const groups = new Map<string, Map<string, ShortcutItem>>([['', new Map()]]);
  for (const s of [...listed, ...items]) {
    const group = groups.get(s.group ?? '') ?? new Map<string, ShortcutItem>();
    // Two rows of a list may both listen for a key: one line is enough.
    group.set(`${s.mod ? 'mod+' : ''}${s.key.toLowerCase()} ${s.label}`, s);
    groups.set(s.group ?? '', group);
  }
  return (
    <Dialog title={m.keyboardShortcuts} onClose={() => set(false)} className="pv-shortcuts">
      {[...groups].map(([name, shortcuts]) => (
        <section key={name} aria-label={name || undefined} data-part="group">
          {name && <Eyebrow>{name}</Eyebrow>}
          <dl>
            {[...shortcuts].map(([id, s]) => (
              <div key={id}><dt>{s.label}</dt><dd>{s.mod && <Kbd>{modKey()}</Kbd>}<Kbd>{keyName(s.key)}</Kbd></dd></div>
            ))}
          </dl>
        </section>
      ))}
    </Dialog>
  );
}
