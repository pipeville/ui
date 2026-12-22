import type { ReactNode } from 'react';
import { Empty, LoadError, SkeletonRows } from './feedback.js';
import { TableFullRow, TableSkeleton, useTableColumns } from './Table.js';

/** The parts of a query result QueryView reads; a TanStack Query result fits as is. */
export interface QueryLike<T> {
  data: T | undefined;
  error: unknown;
  isPending: boolean;
  refetch?: () => unknown;
}

/**
 * The four states of a query in one place: loading (skeleton), failed (error with Try again), empty, and the
 * data. Pass the query and render the data as children. A refetch that fails while data is shown keeps the
 * data (stale beats an error page). `isEmpty` defaults to an empty array or null.
 *
 * Around the rows of a Table (after its TableHead) it draws the states as rows, so the head stays in place.
 */
export function QueryView<T>({ query, children, loading, empty, isEmpty, errorTitle }: {
  query: QueryLike<T>;
  children: (data: T) => ReactNode;
  /** Shown while the first load runs. Default: four skeleton rows, in a Table five in its columns. */
  loading?: ReactNode;
  /** Shown when the data is empty: an Empty, a FilterEmpty, or text (wrapped in Empty). Leave out to render children anyway. */
  empty?: ReactNode;
  isEmpty?: (data: T) => boolean;
  errorTitle?: ReactNode;
}) {
  const { data, error, isPending, refetch } = query;
  const inTable = useTableColumns() !== null;
  const place = (state: ReactNode) => (inTable ? <TableFullRow className="pv-table-state">{state}</TableFullRow> : <>{state}</>);
  if (data === undefined) {
    if (error) return place(<LoadError error={error} title={errorTitle} onRetry={refetch ? () => void refetch() : undefined} />);
    if (isPending) return <>{loading ?? (inTable ? <TableSkeleton /> : <SkeletonRows />)}</>;
  }
  if (data === undefined) return null;
  const blank = isEmpty ? isEmpty(data) : data === null || (Array.isArray(data) && data.length === 0);
  if (blank && empty != null) return place(typeof empty === 'string' ? <Empty>{empty}</Empty> : empty);
  return <>{children(data)}</>;
}
