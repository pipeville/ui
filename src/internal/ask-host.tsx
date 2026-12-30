import { Fragment, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

// The dialogs opened by a function call (confirmDialog, promptDialog). Each is drawn by a host: UIProvider has one,
// and every open modal its own, so a question asked over a dialog belongs to it (its focus trap, its outside clicks).

interface Question { id: number; host: string; render: (close: () => void) => ReactNode; cancel: () => void }
let hosts: { id: string; modal: boolean }[] = [];
let questions: readonly Question[] = [];
let nextId = 0;
const listeners = new Set<() => void>();
const publish = (next: readonly Question[]) => { questions = next; for (const l of listeners) l(); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const none: readonly Question[] = [];

/** The host for a new question: the modal opened last, else the first UIProvider. */
const currentHost = () => (hosts.findLast((h) => h.modal) ?? hosts[0])?.id;

/** Shows a dialog; `cancel` runs when the page it would show on is gone. False when there is no UIProvider. */
export function ask(render: Question['render'], cancel: () => void): boolean {
  const host = currentHost();
  if (!host) return false;
  publish([...questions, { id: nextId++, host, render, cancel }]);
  return true;
}

function leave(id: string) {
  hosts = hosts.filter((h) => h.id !== id);
  const left = questions.filter((q) => q.host === id);
  if (!left.length) return;
  // The dialog under a question closed: the question moves to the page.
  const to = currentHost();
  publish(to ? questions.map((q) => (q.host === id ? { ...q, host: to } : q)) : questions.filter((q) => q.host !== id));
  if (!to) for (const q of left) q.cancel();
}

/** Draws the questions asked of it, one at a time. */
export function AskHost({ modal = false }: { modal?: boolean }) {
  const [key] = useState(() => `host-${nextId++}`);
  // A layout effect: a question asked in an effect of the page finds it.
  useLayoutEffect(() => {
    hosts = [...hosts, { id: key, modal }];
    return () => leave(key);
  }, [key, modal]);
  const all = useSyncExternalStore(subscribe, () => questions, () => none);
  const q = all.find((x) => x.host === key);
  return q ? <Fragment key={q.id}>{q.render(() => publish(questions.filter((x) => x.id !== q.id)))}</Fragment> : null;
}
