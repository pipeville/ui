import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AreaChart, BarChart, LineChart, PieChart, seriesColor, timeTicks, valueTicks } from '../src/charts.js';

const rows = [
  { day: 'Mon', views: 1200, visitors: 400 },
  { day: 'Tue', views: 900, visitors: 310 },
];

describe('valueTicks', () => {
  it('steps by 1, 2, 2.5 or 5 × 10ⁿ up to just above the max', () => {
    expect(valueTicks(172)).toEqual([0, 50, 100, 150, 200]);
    expect(valueTicks(1420)).toEqual([0, 500, 1000, 1500]);
    expect(valueTicks(9)).toEqual([0, 2.5, 5, 7.5, 10]);
    expect(valueTicks(0)).toEqual([0, 1]);
  });
});

describe('timeTicks', () => {
  it('puts round times inside the window and none at the right edge', () => {
    const from = new Date(2026, 11, 16, 6, 7).getTime();
    const ticks = timeTicks(from, from + 12 * 3_600_000);
    expect(ticks.length).toBeGreaterThanOrEqual(4);
    expect(ticks.length).toBeLessThanOrEqual(6);
    for (const t of ticks) expect(new Date(t).getMinutes()).toBe(0);
    expect(ticks[0]).toBeGreaterThanOrEqual(from);
  });
});

describe('BarChart', () => {
  it('names the plot, shows a legend for two series and a table of every row', () => {
    render(<BarChart label="Traffic" data={rows} x="day" layout="overlap" table series={[{ key: 'visitors', label: 'Visitors' }, { key: 'views', label: 'Views' }]} />);
    expect(screen.getByRole('img', { name: 'Traffic' })).toBeTruthy();
    expect(screen.getAllByText('Visitors').length).toBeGreaterThan(0);
    const table = screen.getByRole('table', { name: 'Traffic' });
    expect(within(table).getAllByRole('row')).toHaveLength(3);
    expect(within(table).getByText('1,200')).toBeTruthy();
  });

  it('has no legend for one series and shows the empty state without rows', () => {
    const { container, rerender } = render(<BarChart label="Visits" data={rows} x="day" series={[{ key: 'views', label: 'Views' }]} />);
    expect(container.querySelector('.pv-chart-legend')).toBeNull();
    rerender(<BarChart label="Visits" data={[]} x="day" series={[{ key: 'views', label: 'Views' }]} empty="Nothing yet" />);
    expect(screen.getByText('Nothing yet')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('LineChart and AreaChart', () => {
  it('format the table with the time and value formats', () => {
    const t0 = Date.UTC(2026, 11, 16, 12);
    const data = [{ t: t0, ms: 120 }, { t: t0 + 60_000, ms: 140 }];
    render(<LineChart label="Latency" data={data} x="t" time gap={90_000} table format={(v) => `${v} ms`} series={[{ key: 'ms', label: 'Response' }]} />);
    const table = screen.getByRole('table', { name: 'Latency' });
    expect(within(table).getByText('140 ms')).toBeTruthy();
    render(<AreaChart label="Stacked" data={rows} x="day" stacked series={[{ key: 'views', label: 'Views' }, { key: 'visitors', label: 'Visitors' }]} />);
    expect(screen.getByRole('img', { name: 'Stacked' })).toBeTruthy();
  });
});

describe('PieChart', () => {
  it('reads every slice with its share and lists them in the legend', () => {
    render(<PieChart label="Devices" data={[{ key: 'd', label: 'Desktop', value: 3 }, { key: 'm', label: 'Mobile', value: 1 }]} />);
    expect(screen.getByRole('img', { name: 'Devices: Desktop 3 (75%), Mobile 1 (25%)' })).toBeTruthy();
    expect(screen.getByText('25%')).toBeTruthy();
  });

  it('shows the empty state when everything is 0', () => {
    render(<PieChart label="Devices" data={[{ key: 'd', label: 'Desktop', value: 0 }]} empty="No visits" />);
    expect(screen.getByText('No visits')).toBeTruthy();
  });
});

it('seriesColor follows the series tokens and folds past six', () => {
  expect(seriesColor(0)).toBe('var(--series-1)');
  expect(seriesColor(6)).toContain('--series-other');
});
