import { createContext, useContext } from 'react';

/**
 * Where nested floating panels (a date picker's calendar, later menus and popovers) portal to. A modal sets it
 * to its own popup, so a panel opened inside a dialog stays inside the dialog's focus trap and does not count
 * as an outside click. Outside any modal it is null, meaning document.body.
 */
export const LayerContext = createContext<HTMLElement | null>(null);

export const useLayer = () => useContext(LayerContext);
