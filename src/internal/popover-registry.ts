/**
 * Connects an anchor element to the usePopover() that owns it. `anchor` registers its element here; the Popover
 * rendered inside that element looks it up and closes through it when Base UI reports a dismissal (outside
 * press, Escape, focus leaving). A WeakMap, so unmounted anchors are dropped with their elements.
 */
const closers = new WeakMap<HTMLElement, () => void>();

export const registerAnchor = (el: HTMLElement, close: () => void) => { closers.set(el, close); };
export const closerFor = (el: HTMLElement | null) => (el ? closers.get(el) : undefined);
