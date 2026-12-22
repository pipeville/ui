import type { ComponentType, ReactNode } from 'react';

export interface ExampleRef { id: string; title: string; description?: ReactNode; /** Render in an iframe of this height (shells, full pages). */ frame?: number }
/** [prop, type, default, description] */
export type PropRow = [string, string, string, ReactNode];
export interface PropTable { name: string; rows: PropRow[] }
export interface DocPage {
  slug: string; title: string; group: string; summary: ReactNode;
  /** Names imported from '@pipeville/ui' (or from `from`). */
  imports?: string[];
  /** Entry point the imports come from, when not the main one (e.g. '@pipeville/ui/board'). */
  from?: string;
  examples?: ExampleRef[];
  props?: PropTable[];
  notes?: ReactNode;
  render?: ComponentType;
  /** Full 1200px content width (showcases, inspectors). */
  wide?: boolean;
}
