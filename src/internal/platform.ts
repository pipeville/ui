/** True on Apple platforms, where shortcuts use ⌘ instead of Ctrl. */
export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** The shortcut modifier's name on this platform: "⌘" or "Ctrl". */
export const modKey = () => (isMac() ? '⌘' : 'Ctrl');
