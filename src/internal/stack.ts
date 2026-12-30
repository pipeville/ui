import { useCallback, useLayoutEffect, useState } from 'react';

/** Whether the table fits its frame as columns. A stacked one is measured as columns for a moment, before anything paints. */
function fits(frame: HTMLElement, table: HTMLElement): boolean {
  const stacked = table.hasAttribute('data-stacked');
  const { height } = frame.style;
  if (stacked) {
    // The page keeps its length meanwhile, or the browser would move its scroll position.
    frame.style.height = `${frame.offsetHeight}px`;
    table.removeAttribute('data-stacked');
  }
  const ok = frame.scrollWidth <= frame.clientWidth + 1;
  if (stacked) {
    table.setAttribute('data-stacked', '');
    frame.style.height = height;
  }
  return ok;
}

/** Hands tables.css the text of each heading, to write in front of the cells (`--th2` for the second column). */
function nameCells(table: HTMLElement) {
  const head = table.querySelector(':scope > .pv-head, :scope > [role="rowgroup"] > .pv-head');
  Array.from(head?.children ?? []).forEach((cell, i) => {
    // The box over a column of checkboxes has a name, but not one for the cells.
    const text = cell.querySelector('input') ? '' : (cell.textContent ?? '').replace(/\s+/g, ' ').trim();
    table.style.setProperty(`--th${i + 1}`, text ? JSON.stringify(text) : 'none');
    table.style.setProperty(`--th${i + 1}-pad`, text ? 'var(--table-stack-label)' : '0px');
  });
}

/** Table `stack`: whether its rows are stacked now, because its columns don't fit the frame. Give the frame the ref. */
export function useStacked(on: boolean) {
  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const [stacked, setStacked] = useState(false);
  const check = useCallback(() => {
    const table = frame?.firstElementChild as HTMLElement | null | undefined;
    if (!on || !frame || !table) return;
    nameCells(table);
    setStacked(!fits(frame, table));
  }, [on, frame]);
  // Rows and headings change with a render, the room with the window.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- measured layout; it only sets a new answer
  useLayoutEffect(check);
  useLayoutEffect(() => {
    if (!on || !frame || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(check);
    ro.observe(frame);
    if (frame.firstElementChild) ro.observe(frame.firstElementChild);
    return () => ro.disconnect();
  }, [on, frame, check]);
  return [setFrame, on && stacked] as const;
}
