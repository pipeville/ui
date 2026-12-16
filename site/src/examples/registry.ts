import type { ComponentType } from 'react';

// Every example is a real module under ./examples; the docs show its rendered output and its exact source.
const modules = import.meta.glob<{ default: ComponentType }>('./**/*.tsx', { eager: true });
const sources = import.meta.glob<string>('./**/*.tsx', { eager: true, query: '?raw', import: 'default' });

const key = (id: string) => `./${id}.tsx`;

export function getExample(id: string) {
  const mod = modules[key(id)];
  if (!mod) return null;
  return { Component: mod.default, source: sources[key(id)] ?? '' };
}
