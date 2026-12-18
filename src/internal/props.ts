import { useCallback, useLayoutEffect, useRef, type ComponentPropsWithRef, type ElementType, type Ref, type RefCallback, type RefObject } from 'react';

/**
 * The props of a component's root element that it passes through: className (merged with the kit's own),
 * style, id, data-* and aria-* attributes, event handlers and ref. `Own` is the component's own props; any
 * root prop with the same name is left out, so the component's meaning wins (e.g. Alert's `title` is a heading,
 * not the HTML title attribute).
 *
 * Rule for the kit: every component whose output has one root element takes these, spread on that element.
 */
export type RootProps<E extends ElementType, Own = object> = Omit<ComponentPropsWithRef<E>, keyof Own>;

/** One ref callback that sets every given ref: the kit's own and the one an app passed. Stable while they are. */
export function useMergedRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  // Keep the latest refs in a ref so the callback itself stays the same object across renders.
  const latest = useRef(refs);
  useLayoutEffect(() => { latest.current = refs; });
  return useCallback((node: T | null) => { for (const r of latest.current) setRef(r, node); }, []);
}

function setRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref) (ref as RefObject<T | null>).current = node;
}
