import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BarList, Heatmap, Meter, MeterStat, meterTone, StackedBar, Timeline, TimelineItem } from '../src/index.js';

describe('meterTone', () => {
  it('is ok, warn from 80%, bad at the limit (warn when going over is allowed), off without a value', () => {
    expect(meterTone(0.5)).toBe('ok');
    expect(meterTone(0.85)).toBe('warn');
    expect(meterTone(1.2)).toBe('bad');
    expect(meterTone(1.2, { hardLimit: false })).toBe('warn');
    expect(meterTone(null)).toBe('off');
  });
});

describe('Meter', () => {
  it('is a labelled meter only when given a label, and clamps the fill', () => {
    const { container, rerender } = render(<Meter value={150} max={100} label="Disk" />);
    const m = screen.getByLabelText('Disk');
    expect(m.getAttribute('role')).toBe('meter');
    expect(m.getAttribute('aria-valuenow')).toBe('150');
    expect((container.querySelector('.pv-meter-fill') as HTMLElement).style.width).toBe('100%');
    rerender(<Meter value={0.3} />);
    expect(container.querySelector('[role="meter"]')).toBeNull();
  });

  it('MeterStat picks its tone from the share', () => {
    const { container } = render(<MeterStat label="KV reads" value="91.8k" bar={{ value: 91_800, max: 100_000 }} />);
    expect(container.querySelector('.pv-meter')?.getAttribute('data-tone')).toBe('warn');
  });
});

describe('BarList', () => {
  const items = [{ key: '/', label: '/', value: '10', share: 1 }, { key: '/a', label: '/a', value: '5', share: 0.5 }];
  it('makes rows buttons with onSelect and marks the active one', () => {
    const onSelect = vi.fn();
    render(<BarList label="Pages" items={items} onSelect={onSelect} active="/a" />);
    const btn = screen.getByRole('button', { name: /\/a/ });
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getAllByRole('button')[0]!);
    expect(onSelect).toHaveBeenCalledWith('/');
  });
  it('shows the empty text with no items', () => {
    render(<BarList items={[]} empty="No pages" />);
    expect(screen.getByText('No pages')).toBeTruthy();
  });
});

it('StackedBar reads every share', () => {
  render(<StackedBar label="Devices" parts={[{ key: 'd', label: 'Desktop', value: 3 }, { key: 'm', label: 'Mobile', value: 1 }]} />);
  expect(screen.getByRole('img', { name: 'Devices: Desktop 75%, Mobile 25%' })).toBeTruthy();
});

it('Heatmap shades cells by level and describes them', () => {
  const { container } = render(<Heatmap label="Visits" rows={['Mon']} cols={['00', '01', '02']} values={[[0, 5, 10]]} describe={(v) => `${v} visits`} />);
  const cells = container.querySelectorAll('.pv-heat-row .pv-heat-cell');
  expect([...cells].map((c) => c.getAttribute('data-level'))).toEqual(['0', '3', '5']);
  expect(cells[2]!.getAttribute('title')).toBe('10 visits');
});

it('Timeline lists entries with their title, meta and time', () => {
  render(<Timeline label="Activity"><TimelineItem title="Kamil" meta="logged a call" time="2 h ago">Body</TimelineItem></Timeline>);
  expect(screen.getByRole('list', { name: 'Activity' })).toBeTruthy();
  expect(screen.getByText('logged a call · 2 h ago')).toBeTruthy();
  expect(screen.getByText('Body')).toBeTruthy();
});
