// The state behind useGridSelection, outside React: tiles subscribe to their own "am I selected" bit and the
// marquee box to its rectangle, so a box dragged across a thousand tiles re-renders only the tiles it crosses.

export type Box = { x: number; y: number; w: number; h: number };

export class SelectionStore {
  /** The committed selection. A new Set on every change (its identity is the snapshot). */
  selected: ReadonlySet<string> = new Set();
  /** What the box being dragged would select: shown on the tiles, committed on release. */
  preview: ReadonlySet<string> | null = null;
  /** The marquee rectangle, in the grid's own coordinates. */
  box: Box | null = null;
  private listeners = new Set<() => void>();

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  };

  private emit() { for (const fn of this.listeners) fn(); }

  /** Whether a tile shows as selected (the box's preview included). */
  shows(id: string) { return (this.preview ?? this.selected).has(id); }

  setSelected(next: ReadonlySet<string>) {
    if (sameSet(next, this.selected)) return;
    this.selected = next;
    this.emit();
  }

  setPreview(next: ReadonlySet<string> | null) {
    if (next === this.preview || (next && this.preview && sameSet(next, this.preview))) return;
    this.preview = next;
    this.emit();
  }

  setBox(box: Box | null) {
    if (box === this.box) return;
    this.box = box;
    this.emit();
  }
}

export function sameSet(a: ReadonlySet<string>, b: ReadonlySet<string>) {
  if (a === b) return true;
  if (a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
}
