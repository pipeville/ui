import { useState } from 'react';
import { formatDuration, Panel, PanelRow, RelativeTime } from '@pipeville/ui';

const MINUTE = 60_000;

export default function Example() {
  const [now] = useState(() => Date.now());
  return (
    <Panel className="pv-w-full pv-max-w-sm">
      <PanelRow label="Page opened"><RelativeTime at={now} seconds /></PanelRow>
      <PanelRow label="Last deploy"><RelativeTime at={now - 3 * MINUTE} /></PanelRow>
      <PanelRow label="Next backup"><RelativeTime at={now + 125 * MINUTE} length="long" /></PanelRow>
      <PanelRow label="Created"><RelativeTime at="2026-03-02T09:30:00Z" dateAfter={7} /></PanelRow>
      <PanelRow label="Po polsku"><RelativeTime at={now - 1500 * MINUTE} locale="pl" /></PanelRow>
      <PanelRow label="Last sign-in"><RelativeTime at={null} empty="Never" /></PanelRow>
      <PanelRow label="Build time">{formatDuration(125_000)}</PanelRow>
    </Panel>
  );
}
