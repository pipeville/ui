import type { ReactNode } from 'react';
import { Empty, LoadError, SkeletonRows } from './feedback.js';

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
 */
export function QueryView<T>({ query, children, loading, empty, isEmpty, errorTitle }: {
  query: QueryLike<T>;
  children: (data: T) => ReactNode;
  /** Shown while the first load runs (default: four skeleton rows). */
  loading?: ReactNode;
  /** Shown when the data is empty: an Empty, a FilterEmpty, or text (wrapped in Empty). Leave out to render children anyway. */
  empty?: ReactNode;
  isEmpty?: (data: T) => boolean;
  errorTitle?: ReactNode;
}) {
  const { data, error, isPending, refetch } = query;
  if (data === undefined) {
    if (error) return <LoadError error={error} title={errorTitle} onRetry={refetch ? () => void refetch() : undefined} />;
    if (isPending) return <>{loading ?? <SkeletonRows />}</>;
  }
  if (data === undefined) return null;
  const blank = isEmpty ? isEmpty(data) : data === null || (Array.isArray(data) && data.length === 0);
  if (blank && empty != null) return typeof empty === 'string' ? <Empty>{empty}</Empty> : <>{empty}</>;
  return <>{children(data)}</>;
}
