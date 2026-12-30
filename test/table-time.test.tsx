import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Combobox, DateInput, DateTimeField, DateTimeInput, NumberInput, Table, TableCell, TableExpandRow, TableHead, TableRow, TimeField, TimeInput,
  type DateTimeInputProps, type TableSort, type TimeInputProps,
} from '../src/index.js';

const table = () => screen.getByRole('table');

describe('Table columns by content', () => {
  it('share one grid only when a column needs it', () => {
    const { rerender } = render(<Table label="t" columns="minmax(0, 1fr) 90px">{null}</Table>);
    expect(table().hasAttribute('data-by-content')).toBe(false);
    for (const columns of ['1fr auto', '1fr max-content', 'fit-content(200px) 1fr', 'repeat(2, minmax(min-content, 1fr))']) {
      rerender(<Table label="t" columns={columns}>{null}</Table>);
      expect(table().hasAttribute('data-by-content'), columns).toBe(true);
    }
  });
});

describe('Table stack', () => {
  afterEach(() => vi.restoreAllMocks());
  /** jsdom has no layout: as columns the table needs `needs` px, stacked it always fits. */
  const layout = (needs: number, room: () => number) => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(room);
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
      return this.firstElementChild?.hasAttribute('data-stacked') ? room() : Math.max(needs, room());
    });
  };
  const Rows = ({ stack = true, price = 'Price' }: { stack?: boolean; price?: string }) => (
    <Table label="t" columns="20px 1fr 90px 40px" stack={stack}>
      <TableHead columns={['', 'Ticket', <b key="p">{price}</b>, '']} />
      <TableExpandRow label="a" detail="d"><TableCell>Standard</TableCell><TableCell>79</TableCell><TableCell>x</TableCell></TableExpandRow>
    </Table>
  );
  it('stacks while the columns do not fit, with the headings for the cells', () => {
    let room = 300;
    layout(500, () => room);
    const { rerender } = render(<Rows />);
    expect(table().hasAttribute('data-stacked')).toBe(true);
    expect(table().style.getPropertyValue('--th2')).toBe('"Ticket"');
    expect(table().style.getPropertyValue('--th3')).toBe('"Price"');
    expect(table().style.getPropertyValue('--th4')).toBe('none');
    rerender(<Rows price={'Pri"ce'} />);
    expect(table().style.getPropertyValue('--th3')).toBe('"Pri\\"ce"');
    expect(table().parentElement!.style.height).toBe('');
    room = 600;
    rerender(<Rows />);
    expect(table().hasAttribute('data-stacked')).toBe(false);
  });
  it('leaves other tables alone', () => {
    layout(500, () => 300);
    render(<Rows stack={false} />);
    expect(table().hasAttribute('data-stacked')).toBe(false);
    expect(table().style.getPropertyValue('--th2')).toBe('');
  });
});

describe('TableHead sort', () => {
  it('goes from ascending to descending to off, and starts over on another column', async () => {
    const onSortChange = vi.fn();
    function Host() {
      const [sort, setSort] = useState<TableSort | null>(null);
      return (
        <Table label="t" columns="1fr 1fr 1fr" align={{ 1: 'end' }}>
          <TableHead columns={['Name', 'Size', 'Kind']} sortable={[0, 1]} sort={sort} onSortChange={(s) => { onSortChange(s); setSort(s); }} />
          <TableRow><TableCell>a</TableCell></TableRow>
        </Table>
      );
    }
    render(<Host />);
    const user = userEvent.setup();
    const head = (name: string) => screen.getByRole('columnheader', { name });
    const button = (name: string) => screen.getByRole('button', { name });
    expect(screen.queryByRole('button', { name: 'Kind' })).toBeNull();
    expect(button('Size').getAttribute('data-align')).toBe('end');
    await user.click(button('Name'));
    expect(head('Name').getAttribute('aria-sort')).toBe('ascending');
    await user.click(button('Name'));
    expect(head('Name').getAttribute('aria-sort')).toBe('descending');
    await user.click(button('Size'));
    expect(head('Name').hasAttribute('aria-sort')).toBe(false);
    await user.click(button('Size'));
    await user.click(button('Size'));
    expect(head('Size').hasAttribute('aria-sort')).toBe(false);
    expect(onSortChange.mock.calls.map(([s]) => s as TableSort | null)).toEqual([
      { column: 0, direction: 'asc' }, { column: 0, direction: 'desc' }, { column: 1, direction: 'asc' }, { column: 1, direction: 'desc' }, null,
    ]);
  });
});

describe('TimeInput', () => {
  const setup = (props: Partial<TimeInputProps> = {}) => {
    const onChange = vi.fn();
    function Host() {
      const [value, setValue] = useState<string | null>('09:00');
      return <TimeInput label="t" {...props} value={value} onChange={(v) => { onChange(v); setValue(v); }} />;
    }
    render(<Host />);
    return { onChange, input: screen.getByRole<HTMLInputElement>('textbox'), user: userEvent.setup() };
  };
  it('takes a typed time on leaving, steps with the arrows and empties to null', async () => {
    const { input, user, onChange } = setup({ max: '18:00' });
    await user.clear(input);
    await user.type(input, '1720');
    expect(onChange).not.toHaveBeenCalled();
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith('17:20');
    expect(input.value).toBe('17:20');
    await user.type(input, '{ArrowUp}');
    expect(input.value).toBe('17:30');
    await user.type(input, '{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(input.value).toBe('18:00');
    await user.type(input, '{ArrowDown}');
    expect(input.value).toBe('17:45');
    await user.clear(input);
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
  it('TimeField explains what it cannot take', async () => {
    const onChange = vi.fn();
    render(<TimeField label="Opens" value={null} min="08:00" max="20:00" onChange={onChange} />);
    const user = userEvent.setup();
    const input = screen.getByLabelText('Opens');
    await user.type(input, '25:00{Enter}');
    expect(screen.getByText('Enter a time, like 17:30')).toBeTruthy();
    await user.clear(input);
    await user.type(input, '7{Enter}');
    expect(screen.getByText('Enter 08:00 or later')).toBeTruthy();
    await user.clear(input);
    await user.type(input, '21{Enter}');
    expect(screen.getByText('Enter 20:00 or earlier')).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('DateTimeInput', () => {
  const setup = (props: Partial<DateTimeInputProps> = {}) => {
    const onChange = vi.fn();
    function Host() {
      const [value, setValue] = useState<string | null>(props.value === undefined ? '2026-12-22T16:30:12Z' : props.value);
      return <DateTimeInput label="t" locale="pl" timeZone="Europe/Warsaw" {...props} value={value} onChange={(v) => { onChange(v); setValue(v); }} />;
    }
    render(<Host />);
    return { onChange, input: screen.getByRole<HTMLInputElement>('textbox'), user: userEvent.setup() };
  };
  it('shows the instant in its zone and takes a typed one', async () => {
    const { input, user, onChange } = setup();
    expect(input.value).toBe('22.12.2026 17:30');
    await user.clear(input);
    await user.type(input, '1.7.2027 1000{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('2027-07-01T08:00:00.000Z');
    await user.clear(input);
    await user.type(input, '11:15{Enter}');
    expect(input.value).toBe('01.07.2027 11:15');
  });
  it('keeps the instant as it was when the text comes to the same minute', async () => {
    const { input, user, onChange } = setup();
    await user.clear(input);
    await user.type(input, '22.12.2026 1730{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe('22.12.2026 17:30');
  });
  it('moves the part the cursor is in', async () => {
    const { input, user } = setup();
    await user.click(input);
    input.setSelectionRange(2, 2);
    await user.keyboard('{ArrowUp}');
    expect(input.value).toBe('23.12.2026 17:30');
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 10]);
    input.setSelectionRange(13, 13);
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(input.value).toBe('23.12.2026 17:00');
    expect([input.selectionStart, input.selectionEnd]).toEqual([11, 16]);
  });
  it('a day picked in the calendar keeps the time', async () => {
    const { input, onChange } = setup({ clearable: true });
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    fireEvent.click(await screen.findByRole('button', { name: /24 grudnia 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-24T16:30:00.000Z');
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Clear' }));
    expect(input.value).toBe('');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
  it('DateTimeField explains what it cannot take', async () => {
    render(<DateTimeField label="Publish" locale="pl" timeZone="Europe/Warsaw" value={null} min="2026-12-22T16:30:00Z" max="2026-12-31T22:59:00Z" onChange={() => {}} />);
    const user = userEvent.setup();
    const input = screen.getByLabelText('Publish');
    expect(input.getAttribute('placeholder')).toBe('DD.MM.YYYY HH:MM');
    await user.type(input, '22.12.2026{Enter}');
    expect(screen.getByText('Enter a date and a time')).toBeTruthy();
    await user.clear(input);
    await user.type(input, '22.12.2026 17:29{Enter}');
    expect(screen.getByText('Enter 22.12.2026 17:30 or later')).toBeTruthy();
    await user.clear(input);
    await user.type(input, '1.1.2027 0:00{Enter}');
    expect(screen.getByText('Enter 31.12.2026 23:59 or earlier')).toBeTruthy();
  });
});

describe('NumberInput onType', () => {
  it('reports the number so far, and the app may keep it as the value', async () => {
    const onType = vi.fn();
    function Host() {
      const [value, setValue] = useState<number | null>(null);
      return <><NumberInput label="n" locale="pl" scale={100} value={value} onChange={setValue} onType={(v) => { onType(v); setValue(v); }} /><button type="button" onClick={() => setValue(500)}>other</button></>;
    }
    render(<Host />);
    const user = userEvent.setup();
    const input = screen.getByRole<HTMLInputElement>('textbox');
    await user.type(input, '1,5x');
    expect(onType.mock.calls.map(([v]) => v as number | null)).toEqual([100, expect.anything(), 150, null]);
    expect(input.value).toBe('1,5x');
    await user.type(input, '{Backspace}');
    expect(input.value).toBe('1,5');
    await user.tab();
    expect(input.value).toBe('1,50');
    act(() => screen.getByRole('button').click());
    expect(input.value).toBe('5,00');
  });
});

describe('Combobox', () => {
  it('keeps the first letter typed into a closed list', async () => {
    const onQuery = vi.fn();
    render(<Combobox label="c" value={null} options={[{ value: 'a', label: 'Orange' }, { value: 'b', label: 'Orlen' }]} onChange={() => {}} onQuery={onQuery} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    act(() => input.focus());
    await userEvent.setup().keyboard('orl');
    expect(input.value).toBe('orl');
    expect(onQuery.mock.calls.map(([q]) => q as string)).toEqual(['o', 'or', 'orl']);
  });
});

it('the calendar of an empty field opens on the reference date', async () => {
  render(<><DateInput label="Day" value={null} onChange={() => {}} today="2026-12-30" referenceDate="2027-05-14" /><DateTimeInput label="Start" value={null} onChange={() => {}} referenceDate="2027-05-14" /></>);
  for (const button of screen.getAllByRole('button', { name: 'Open calendar' })) {
    await userEvent.click(button);
    expect(document.querySelector('[data-date="2027-05-14"]')!.getAttribute('tabindex')).toBe('0');
    await userEvent.keyboard('{Escape}');
  }
});
