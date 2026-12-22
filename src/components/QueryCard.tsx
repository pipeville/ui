import { useId, type ReactNode } from 'react';
import { Card, type CardProps } from './display.js';
import { SkeletonRows } from './feedback.js';
import { SectionHeader } from './headers.js';
import { QueryView, type QueryLike } from './QueryView.js';

type QueryCardOwn<T> = {
  /** The heading. It stays in place while the card loads, fails or has nothing. */
  title: ReactNode;
  /** The heading's level (default 2): 3 for a card under a section heading of its own. It looks the same. */
  level?: 2 | 3 | 4;
  /** After the title: a number, or a function that gets it from the data (nothing shows until there is some). */
  count?: ReactNode | ((data: T) => ReactNode);
  /** At the right of the heading: Buttons, a SegmentedControl. */
  actions?: ReactNode;
  /** An explanation behind an ⓘ button after the title. */
  info?: ReactNode;
  /** A TanStack Query result, or any `{ data, error, isPending, refetch }`. */
  query: QueryLike<T>;
  /** While the first load runs. Default: three skeleton rows; a chart wants `<CardBody compact><Skeleton h={220} /></CardBody>`. */
  loading?: ReactNode;
  /** When the data is empty: an Empty, or text (wrapped in one). Leave out to render children anyway. */
  empty?: ReactNode;
  /** Default: an empty array or null. */
  isEmpty?: (data: T) => boolean;
  errorTitle?: ReactNode;
  /** Under the content, only with data: a CardFoot, a ListFoot, Pagination. */
  foot?: ReactNode | ((data: T) => ReactNode);
  /** The content, from the data: CardRows, a bare Table, a CardBody with a chart. */
  children: (data: T) => ReactNode;
};

/**
 * A Card for one query: a heading, and under it the skeleton, the error with Try again, the empty state or the data.
 * A `section` named by its title. For states inside a card you lay out yourself, use QueryView.
 */
export function QueryCard<T>({ title, level = 2, count, actions, info, query, loading, empty, isEmpty, errorTitle, foot, children, lg, ...rest }:
  QueryCardOwn<T> & Omit<CardProps, keyof QueryCardOwn<T> | 'padded' | 'center'>) {
  const id = useId();
  const { data } = query;
  const from = (part: ReactNode | ((data: T) => ReactNode)) => (typeof part !== 'function' ? part : data === undefined ? undefined : part(data));
  return (
    <Card as="section" aria-labelledby={id} data-pv="query-card" lg={lg} {...rest}>
      <SectionHeader as={`h${level}`} id={id} title={title} count={from(count)} actions={actions} info={info} lg={lg} />
      <QueryView query={query} loading={loading ?? <SkeletonRows rows={3} />} empty={empty} isEmpty={isEmpty} errorTitle={errorTitle}>
        {(d) => <>{children(d)}{from(foot)}</>}
      </QueryView>
    </Card>
  );
}
