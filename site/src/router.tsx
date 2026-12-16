import { useEffect, useState, type AnchorHTMLAttributes } from 'react';
import type { LinkComponent } from '@pipeville/ui';

// Hash routing: GitHub Pages serves a single index.html, so every route lives after the '#'.
const current = () => decodeURI(location.hash.replace(/^#/, '')) || '/';

export function usePath() {
  const [path, setPath] = useState(current);
  useEffect(() => {
    const on = () => setPath(current());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return path;
}

export const navigate = (to: string) => { location.hash = to; };

/** '/docs/button' → '#/docs/button'; external and anchor-less hrefs pass through. */
export const toHref = (href: string) => (href.startsWith('/') ? `#${href}` : href);

/** The kit's link for the site: internal paths become hash links. */
export const SiteLink: LinkComponent = ({ href, ...rest }) => <a href={toHref(href)} {...rest} />;

export function Link({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={toHref(href)} {...rest} />;
}
