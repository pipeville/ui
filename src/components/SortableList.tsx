import {
  closestCenter, DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors,
  type Announcements, type DragEndEvent, type DragOverEvent, type DragStartEvent, type Modifier,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';
import { useState, type ReactNode } from 'react';
import { IGrip } from '../icons.js';
import { cx } from '../provider.js';

/** What a SortableList row gets to draw itself with. */
export interface SortableRow {
  /** The grip to drag the row by (mouse, touch, or Space and the arrow keys). Put it where the row's design wants it. */
  handle: ReactNode;
  /** The row is being dragged (its slot stays, dimmed). */
  dragging: boolean;
  /** The row's position, from 0. */
  index: number;
}

export interface SortableListProps<T> {
  items: readonly T[];
  getId: (item: T) => string;
  /** Move the item at `from` to `to` (array-move: `to` is its index once moved). Called once, on drop. */
  onMove: (from: number, to: number) => void;
  /** The list's accessible name ("Layers"). */
  label: string;
  /** A row's name for the handle and announcements. Default: its id. */
  itemLabel?: (item: T) => string;
  /** Rows can't be moved (the handles are disabled). */
  disabled?: boolean;
  className?: string;
  /** Draws one row; place `row.handle` in it. */
  children: (item: T, row: SortableRow) => ReactNode;
}

type Drop = { id: string; side: 'before' | 'after' } | null;

// The lifted copy follows the pointer up and down only.
const vertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });
// Rows don't slide out of the way: a line shows where the row will land.
const still = () => null;

/**
 * A vertical list you reorder by dragging rows by their handle (layers, steps, a queue). A line shows where the row
 * will land. From the keyboard: Tab to a handle, Space to lift, the arrow keys to move, Space to drop, Escape to
 * cancel. For a grid of tiles use useTileDrag instead. Needs `@dnd-kit/core` and `@dnd-kit/sortable`.
 */
export function SortableList<T>({ items, getId, onMove, label, itemLabel, disabled, className, children }: SortableListProps<T>) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [drop, setDrop] = useState<Drop>(null);
  const ids = items.map(getId);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const nameOf = (id: unknown) => {
    const i = ids.indexOf(String(id));
    return i < 0 ? 'the row' : itemLabel?.(items[i]!) ?? String(id);
  };
  const pos = (id: unknown) => `position ${ids.indexOf(String(id)) + 1} of ${ids.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}, ${pos(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} moves to ${pos(over.id)}.` : `${nameOf(active.id)} is outside the list.`),
    onDragEnd: ({ active, over }) => (over ? `Dropped ${nameOf(active.id)} at ${pos(over.id)}.` : `${nameOf(active.id)} was dropped back.`),
    onDragCancel: ({ active }) => `Cancelled. ${nameOf(active.id)} stays at ${pos(active.id)}.`,
  };
  const sideOf = (active: string, over: string): Drop => {
    const from = ids.indexOf(active);
    const to = ids.indexOf(over);
    if (from < 0 || to < 0 || from === to) return null;
    return { id: over, side: from < to ? 'after' : 'before' };
  };
  const onDragStart = (e: DragStartEvent) => { setActiveId(String(e.active.id)); setDrop(null); };
  const onDragOver = (e: DragOverEvent) => setDrop(e.over ? sideOf(String(e.active.id), String(e.over.id)) : null);
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    setDrop(null);
    if (!e.over) return;
    const from = ids.indexOf(String(e.active.id));
    const to = ids.indexOf(String(e.over.id));
    if (from >= 0 && to >= 0 && from !== to) onMove(from, to);
  };
  const activeIndex = activeId ? ids.indexOf(activeId) : -1;
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}
      onDragCancel={() => { setActiveId(null); setDrop(null); }}
      accessibility={{ announcements, screenReaderInstructions: { draggable: 'To move this row, press Space or Enter. Use the arrow keys to move it, Space or Enter to drop it, Escape to cancel.' } }}>
      <SortableContext items={ids} strategy={still} disabled={disabled}>
        <ul className={cx('pv-sortable', className)} aria-label={label} data-pv="sortable-list" data-dragging={activeId ? '' : undefined}>
          {items.map((item, index) => (
            <Row key={ids[index]} id={ids[index]!} name={nameOf(ids[index])} index={index} drop={drop?.id === ids[index] ? drop.side : undefined} disabled={disabled}>
              {(handle, dragging) => children(item, { handle, dragging, index })}
            </Row>
          ))}
        </ul>
      </SortableContext>
      <DragOverlay modifiers={[vertical]} dropAnimation={null}>
        {activeIndex >= 0 ? (
          <div className="pv-sortable-item pv-sortable-overlay" data-part="drag-overlay">
            {children(items[activeIndex]!, { handle: <span className="pv-sortable-handle" data-part="handle" aria-hidden="true"><IGrip size={16} /></span>, dragging: false, index: activeIndex })}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function Row({ id, name, index, drop, disabled, children }: {
  id: string; name: string; index: number; drop?: 'before' | 'after'; disabled?: boolean;
  children: (handle: ReactNode, dragging: boolean) => ReactNode;
}) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, isDragging } = useSortable({ id, disabled });
  const handle = (
    <button type="button" ref={setActivatorNodeRef} className="pv-sortable-handle" data-part="handle" {...attributes} {...listeners}
      aria-roledescription="Drag handle" aria-label={`Move ${name}`} disabled={disabled}>
      <IGrip size={16} />
    </button>
  );
  return (
    <li ref={setNodeRef} className="pv-sortable-item" data-index={index} data-state={isDragging ? 'dragging' : undefined} data-drop={drop}>
      {children(handle, isDragging)}
    </li>
  );
}

/** Moves one item of an array: what SortableList's onMove(from, to) means. Returns a new array. */
export function arrayMove<T>(list: readonly T[], from: number, to: number): T[] {
  const next = list.slice();
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}
