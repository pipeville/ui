import { useMemo, type ReactNode } from 'react';
import { ToastProvider } from './components/Toast.js';
import { AskHost } from './internal/ask-host.js';
import { mergeMessages, type UIMessages } from './messages.js';
import { ThemeStyle, type PipevilleTheme } from './theming.js';
import { defaultErrorMessage, PlainLink, UICtx, type UIConfig } from './ui-context.js';

/** Root provider: names the app and wires its router link, language and error formatting into the kit; hosts toasts. */
export function UIProvider({ app, link, errorMessage, errorDetails, fieldErrors, locale, messages, brand, apps, accountHref, identity, theme, children }: Partial<Omit<UIConfig, 'messages'>> & {
  /**
   * The kit's own words in your language: a full dictionary (`pl` from @pipeville/ui/locales) or just the ones you
   * change. Missing ones stay English. Keep it outside the component, so its identity only changes with the language.
   */
  messages?: Partial<UIMessages>;
  /** The app's theme (defineTheme), applied to the whole document. */
  theme?: PipevilleTheme;
  children: ReactNode;
}) {
  const words = useMemo(() => mergeMessages(messages), [messages]);
  const value = useMemo<UIConfig>(
    () => ({
      app, link: link ?? PlainLink, errorMessage: errorMessage ?? ((e) => defaultErrorMessage(e, words.genericError)), errorDetails, fieldErrors, locale, messages: words,
      brand, apps, accountHref, identity,
    }),
    [app, link, errorMessage, errorDetails, fieldErrors, locale, words, brand, apps, accountHref, identity],
  );
  return (
    <UICtx.Provider value={value}>
      {theme && <ThemeStyle theme={theme} />}
      <ToastProvider>{children}<AskHost /></ToastProvider>
    </UICtx.Provider>
  );
}
