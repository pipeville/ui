import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartLegend, ChartTooltip, QueryCard, StatusBars, Text, TextLink, type StatusBarsItem } from '../src/index.js';
import { LineChart } from '../src/charts.js';

it.each(['regular', 'medium', 'semibold'] as const)('Text and TextLink set the %s weight', (weight) => {
  render(<><Text weight={weight}>Total</Text><TextLink href="#" weight={weight}>Open</TextLink></>);
  expect(screen.getByText('Total').classList).toContain(`pv-${weight}`);
  expect(screen.getByRole('link').classList).toContain(`pv-${weight}`);
});

it.each([[0, '0%'], [0.25, '-25%'], [1, '-100%']])('a tooltip above a point at %s of the width stays between the ends', (x, shift) => {
  const { container } = render(<ChartTooltip at={{ x, above: true }} title="Run" />);
  expect(container.querySelector<HTMLElement>('.pv-chart-tip')!.style.transform.replace('-0%', '0%')).toBe(`translate(${shift}, -100%)`);
});

describe('chart table', () => {
  const data = [{ t: 'Mon', ms: 1 }, { t: 'Tue', ms: 2 }, { t: 'Wed', ms: 3 }];
  const chart = (reverse?: boolean) => (
    <LineChart label="Latency" data={data} x="t" table tableReverse={reverse} tableHref={(r) => `#${r.t}`} series={[{ key: 'ms', label: 'Response' }]} />
  );
  const rows = () => [...document.querySelectorAll('a.pv-tr')].map((a) => a.getAttribute('href'));
  it('lists the rows as given, or the last one first with its own link', () => {
    const { rerender } = render(chart());
    expect(rows()).toEqual(['#Mon', '#Tue', '#Wed']);
    rerender(chart(true));
    expect(rows()).toEqual(['#Wed', '#Tue', '#Mon']);
    expect(data[0].t).toBe('Mon');
  });
});

it('QueryCard takes a heading level', () => {
  const query = { data: [1], isPending: false, isError: false, error: null, refetch: () => {} };
  const card = (level?: 3) => <QueryCard title="Projects" level={level} query={query} empty="None">{() => <p>One</p>}</QueryCard>;
  const { rerender } = render(card());
  expect(screen.getByRole('heading', { level: 2, name: 'Projects' })).toBeTruthy();
  rerender(card(3));
  expect(screen.getByRole('heading', { level: 3, name: 'Projects' })).toBeTruthy();
});

it.each([false, true])('StatusBars marks a bar (time: %s), and the legend shows the mark', (time) => {
  const items: StatusBarsItem[] = [
    { key: 'a', tone: 'warn', label: 'Partial', at: 0 },
    { key: 'b', tone: 'warn', mark: 'split', label: 'Interrupted', at: 1000 },
    { key: 'c', tone: 'bad', mark: 'dashed', label: 'Timed out', at: 2000 },
  ];
  const { container } = render(
    <>
      <StatusBars label="Runs" items={items} {...(time ? { time: true, domain: [0, 3000] as [number, number] } : {})} />
      <ChartLegend items={[{ label: 'Partial', color: 'red' }, { label: 'Interrupted', color: 'red', mark: 'split' }]} />
    </>,
  );
  expect([...container.querySelectorAll('[data-part="bar"]')].map((b) => b.className)).toEqual(['pv-status-bar', 'pv-status-bar pv-mark-split', 'pv-status-bar pv-mark-dashed']);
  expect([...container.querySelectorAll('.pv-chart-legend i, .pv-legend i')].map((i) => i.className)).toEqual(['', 'pv-mark-split']);
});
