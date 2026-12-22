import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentType, type HTMLAttributes, type MouseEvent, type ReactNode, type RefCallback } from 'react';
import { cx, UILink, useMessages } from '../ui-context.js';
import { useMergedRefs, type RootProps } from '../internal/props.js';
import { readStored, writeStored } from '../internal/storage.js';
import { ICheck } from '../icons.js';
import { SegmentedControl } from './SegmentedControl.js';
import { MarqueeBox, useSelecting, useTileSelected, type GridSelection, type SelectionGrid } from './selection.js';

export type TileSize = 's' | 'm' | 'l';
export type TileAspect = 'square' | 'portrait' | 'landscape' | 'wide' | 'auto';

/** What a drag implementation hands each tile: a ref and props for its root, and whether it is being moved. */
export interface TileDragRender {
  ref: RefCallback<HTMLElement>;
  props: HTMLAttributes<HTMLElement>;
  /**
   * `placeholder`: the slot the lifted tile left. `carried`: another selected tile picked up with it (it leaves the
   * grid and rides in the stack under the pointer). `overlay`: the copy under the pointer.
   */
  state?: 'placeholder' | 'carried' | 'overlay';
}

/**
 * Drag and drop for a TileGrid, made by useTileDrag from `@pipeville/ui/dnd` (the main entry has no drag and drop
 * code, so apps without it don't load @dnd-kit).
 */
export interface TileGridDrag {
  /** @internal Wraps the grid's tiles (the sortable list). */
  readonly Container: ComponentType<{ drag: TileGridDrag; children: ReactNode }>;
  /** @internal Wraps one tile. */
  readonly Item: ComponentType<{ id: string; label: string; children: (drag: TileDragRender | null) => ReactNode }>;
}

interface TileContext { grid?: SelectionGrid; drag?: TileGridDrag }
const TileCtx = createContext<TileContext>({});

type TileGridOwn = {
  /** S, M or L tiles: how wide a tile may get before the grid adds a column. Default m. */
  size?: TileSize;
  /** From useGridSelection: tiles get a check and Ctrl/Shift-click, the grid a dragged box. */
  selection?: GridSelection;
  /** From useTileDrag (`@pipeville/ui/dnd`): tiles can be reordered or dropped on targets. */
  drag?: TileGridDrag;
  /** Accessible name of the list. */
  label?: string;
  /** Skip layout and paint of tiles far off screen: for grids of hundreds of tiles. */
  lazy?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * A responsive grid of Tiles: as many columns as fit at the chosen size (S, M or L), on any screen. With a
 * `selection` the grid selects like a file manager; with `drag` its tiles move by drag and drop.
 */
export function TileGrid({ size = 'm', selection, drag, label, lazy, className, children, ref, style, ...rest }: TileGridOwn & RootProps<'div', TileGridOwn>) {
  const grid = selection?.grid;
  const selecting = useSelecting(grid);
  const setDraggable = grid?.setDraggable;
  useEffect(() => {
    if (!setDraggable) return;
    setDraggable(!!drag);
    return () => setDraggable(false);
  }, [setDraggable, drag]);
  const refs = useMergedRefs(ref, grid?.ref);
  const { style: handlerStyle, ...handlers } = grid?.handlers ?? { style: undefined };
  // The context holds only stable objects, so a selection change re-renders just the tiles whose state changed.
  const [ctx, setCtx] = useState<TileContext>({ grid, drag });
  if (ctx.grid !== grid || ctx.drag !== drag) setCtx({ grid, drag });
  const body = drag ? <drag.Container drag={drag}>{children}</drag.Container> : children;
  return (
    <div
      {...rest}
      {...handlers}
      ref={refs}
      style={handlerStyle || style ? { ...handlerStyle, ...style } : undefined}
      role="list"
      aria-label={label}
      className={cx('pv-tile-grid', !!grid && 'pv-tile-grid-selectable', lazy && 'pv-tile-grid-lazy', className)}
      data-pv="tile-grid"
      data-size={size}
      data-selecting={selecting ? '' : undefined}
    >
      <TileCtx.Provider value={ctx}>{body}</TileCtx.Provider>
      {grid?.handlers && <MarqueeBox grid={grid} />}
    </div>
  );
}

type TileOwn = {
  /** The tile's id: required for selection and drag and drop (it is what they report). */
  id?: string;
  /** The name under the media. */
  title: ReactNode;
  /** A plain-text name for screen readers and drag announcements, when `title` is not a string. */
  label?: string;
  /** Opens the thing: the whole tile is the link. */
  href?: string;
  /** Instead of `href`: the whole tile is a button. */
  onClick?: () => void;
  /** The picture: an <img>, a video, a TileMosaic. It fills the frame (object-fit: cover). */
  media?: ReactNode;
  /** The frame's shape. Default square. */
  aspect?: TileAspect;
  /** Small text under the title: counts, a date. */
  meta?: ReactNode;
  /** After the title: Pills, a status dot. */
  badges?: ReactNode;
  /** Over the media's bottom-right corner: a progress chip, a duration. */
  status?: ReactNode;
  /** Top-right corner: an ActionMenu. Hidden while tiles are being selected. */
  menu?: ReactNode;
  /** Selected look without a selection (when the app tracks it). Inside a grid with `selection` it follows that. */
  selected?: boolean;
  /** Leave the tile out of the grid's selection (no check, clicks always open it). */
  selectable?: boolean;
  /** Below the meta line. */
  children?: ReactNode;
  className?: string;
};

/**
 * One thing in a TileGrid: a picture, its name, a line of meta, and corner slots for a select check (top left),
 * a menu (top right) and a status (bottom right of the picture). The whole tile opens it (`href` or `onClick`);
 * the corner controls keep their own clicks.
 */
export function Tile(props: TileOwn & RootProps<'div', TileOwn>) {
  const { drag } = useContext(TileCtx);
  const label = props.label ?? (typeof props.title === 'string' ? props.title : props.id ?? '');
  if (drag && props.id !== undefined) {
    return <drag.Item id={props.id} label={label}>{(d) => <TileView {...props} label={label} drag={d} />}</drag.Item>;
  }
  return <TileView {...props} label={label} drag={null} />;
}

function TileView({ id, title, label, href, onClick, media, aspect = 'square', meta, badges, status, menu, selected, selectable = true, children, className, drag, ref, ...rest }: TileOwn & RootProps<'div', TileOwn> & { label: string; drag: TileDragRender | null }) {
  const { grid } = useContext(TileCtx);
  const m = useMessages();
  const sel = selectable && id !== undefined ? grid : undefined;
  const on = useTileSelected(sel, id);
  const selecting = useSelecting(sel);
  const isOn = sel ? on : !!selected;
  const refs = useMergedRefs(ref, drag?.ref);

  // With Ctrl/⌘ or Shift, or while something is selected, a click toggles the tile instead of opening it.
  const onClickCapture = sel && id !== undefined ? (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-part="check"],[data-part="menu"]')) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || sel.store.selected.size > 0) {
      e.stopPropagation();
      sel.click(id, e);
    }
  } : undefined;

  const name = href
    ? <UILink href={href} className="pv-tile-link" draggable={false}>{title}</UILink>
    : onClick
      ? <button type="button" className="pv-tile-link" onClick={onClick}>{title}</button>
      : title;
  return (
    <div
      {...rest}
      {...drag?.props}
      ref={refs}
      role="listitem"
      className={cx('pv-tile-card', !!(href || onClick) && 'pv-tile-action', className)}
      data-pv="tile"
      data-select-id={sel ? id : undefined}
      data-state={drag?.state ?? (isOn ? 'selected' : undefined)}
      onClickCapture={onClickCapture}
    >
      {sel && id !== undefined && (
        <button type="button" className="pv-tile-check" data-part="check" data-no-marquee aria-pressed={on} aria-label={m.selectItem(label)}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); sel.toggle(id, e.shiftKey); }}>
          <ICheck size={12} />
        </button>
      )}
      {menu && !selecting && <div className="pv-tile-menu" data-part="menu" data-no-marquee>{menu}</div>}
      <div className="pv-tile-inner" data-part="inner">
        {(media || status) && (
          <div className="pv-tile-media" data-part="media" data-aspect={aspect}>
            {media}
            {status && <div className="pv-tile-status" data-part="status">{status}</div>}
          </div>
        )}
        <div className="pv-tile-body" data-part="body">
          <div className="pv-tile-head">
            <span className="pv-tile-title" data-part="title">{name}</span>
            {badges}
          </div>
          {meta && <div className="pv-tile-meta" data-part="meta">{meta}</div>}
          {children}
        </div>
      </div>
    </div>
  );
}

type TileGroupOwn = {
  /** The group's name, shown across the grid above its tiles. */
  label: ReactNode;
  /** After the name: a count, a date. */
  meta?: ReactNode;
  /** At the right end: Buttons, an ActionMenu. */
  actions?: ReactNode;
  /** The heading level of the name. Default 3. */
  level?: 2 | 3 | 4;
  className?: string;
  /** The group's Tiles (and a TileGridSpacer when they are virtualised). */
  children?: ReactNode;
};

/**
 * A titled section of a TileGrid: a full-width heading row, then the group's tiles. Groups share the grid, so one
 * selection (Shift ranges, the dragged box, Ctrl/⌘ A) spans all of them; pass useGridSelection every id, in order.
 */
export function TileGroup({ label, meta, actions, level = 3, className, children }: TileGroupOwn) {
  return (
    <>
      <div role="listitem" className={cx('pv-tile-group-head', className)} data-pv="tile-group" data-no-marquee>
        <span role="heading" aria-level={level} className="pv-tile-group-title" data-part="title">{label}</span>
        {meta != null && <span className="pv-tile-group-meta" data-part="meta">{meta}</span>}
        {actions && <span className="pv-tile-group-actions" data-part="actions">{actions}</span>}
      </div>
      {children}
    </>
  );
}

/** A full-width blank of `height` px in a TileGrid: stands in for rows a virtualised group has not rendered. */
export function TileGridSpacer({ height }: { height: number }) {
  return height > 0 ? <div className="pv-tile-spacer" aria-hidden="true" style={{ height }} /> : null;
}

/**
 * The number of columns a TileGrid has right now, for virtualising its rows: pass `ref` to the TileGrid. Follows
 * resizes and size changes (S, M, L). 0 until the grid is on screen.
 */
export function useTileColumns(): { ref: RefCallback<HTMLElement>; columns: number } {
  const [columns, setColumns] = useState(0);
  const observer = useRef<ResizeObserver | null>(null);
  const ref = useCallback((el: HTMLElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!el) return;
    const read = () => setColumns(getComputedStyle(el).gridTemplateColumns.split(' ').filter((c) => c && c !== 'none').length);
    read();
    if (typeof ResizeObserver !== 'undefined') {
      observer.current = new ResizeObserver(read);
      observer.current.observe(el);
    }
  }, []);
  return { ref, columns };
}

type TileMosaicOwn = {
  /** Up to four image URLs; missing ones show as empty cells. */
  images: readonly (string | null | undefined)[];
  className?: string;
};

/** Four thumbnails in a 2×2 square: the picture for a tile that holds several things (a set, a folder). */
export function TileMosaic({ images, className, ...rest }: TileMosaicOwn & RootProps<'div', TileMosaicOwn>) {
  const cells = [0, 1, 2, 3].map((i) => images[i]);
  return (
    <div {...rest} className={cx('pv-tile-mosaic', className)} data-pv="tile-mosaic">
      {cells.map((src, i) => src
        ? <img key={i} src={src} alt="" loading="lazy" draggable={false} />
        : <span key={i} data-part="empty" />)}
    </div>
  );
}

/** The S / M / L tile size, remembered per browser under `key`. Show it with TileSizeSwitch. */
export function useTileSize(key = 'pv-tile-size', initial: TileSize = 'm'): [TileSize, (size: TileSize) => void] {
  const [size, setState] = useState<TileSize>(() => {
    const v = readStored(key);
    return v === 's' || v === 'm' || v === 'l' ? v : initial;
  });
  const set = (next: TileSize) => {
    setState(next);
    writeStored(key, next);
  };
  return [size, set];
}

/** The S / M / L switch for a TileGrid's size, for a toolbar. */
export function TileSizeSwitch({ value, onChange, label, className }: { value: TileSize; onChange: (size: TileSize) => void; label?: string; className?: string }) {
  const m = useMessages();
  const options = ([['s', m.small], ['m', m.medium], ['l', m.large]] as const).map(([size, name]) => ({
    value: size,
    label: <><span aria-hidden="true">{size.toUpperCase()}</span><span className="pv-sr-only">{name}</span></>,
  }));
  return <SegmentedControl kind="radio" size="sm" label={label ?? m.tileSize} value={value} onChange={onChange} options={options} className={className} />;
}
