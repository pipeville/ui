import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Combobox, ComboboxField, DateField, DateInput, Dialog, Field, FileButton, FileDrop, FormGrid, InfoHint, Input, NumberField, NumberInput, PeriodPicker, SelectField, TextareaField, UIProvider,
  type ComboboxOption, type ComboboxProps, type DateInputProps, type NumberInputProps, type PeriodPickerProps,
} from '../src/index.js';
import { pl } from '../src/locales.js';

const Polish = ({ children }: { children: ReactNode }) => <UIProvider locale="pl" messages={pl}>{children}</UIProvider>;
const nbsp = '\u00a0';

/** Keeps the value like an app does, and reports it. */
function kept<V, P extends { value: V; onChange: (v: V, ...rest: never[]) => void }>(C: (p: P) => ReactNode, props: Omit<P, 'onChange'>) {
  const onChange = vi.fn();
  function Host(over: Partial<P>) {
    const [value, setValue] = useState(props.value as V);
    return <C {...(props as unknown as P)} {...over} value={value} onChange={(v: V) => { onChange(v); setValue(v); }} />;
  }
  return { onChange, Host };
}

describe('NumberInput', () => {
  it('typing after Tab or a script focus replaces the number, a click keeps the cursor', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<><button type="button">a</button><NumberInput label="n" value={1234567} scale={100} locale="pl" onChange={onChange} /></>);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    screen.getByRole('button').focus();
    await user.tab();
    expect([input.value, input.selectionStart, input.selectionEnd]).toEqual(['12345,67', 0, 8]);
    await user.keyboard('99,5{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(9950);
  });
  const setup = (props: Partial<NumberInputProps> = {}, wrap = true) => {
    const { onChange, Host } = kept<number | null, NumberInputProps>(NumberInput, { value: 1234.5, decimals: 2, label: 'Kwota', ...props });
    render(wrap ? <Polish><Host /></Polish> : <Host />);
    return { onChange, input: screen.getByRole<HTMLInputElement>('textbox', { name: 'Kwota' }), user: userEvent.setup() };
  };

  it('is grouped at rest and plain while editing', async () => {
    const { input, user, onChange } = setup();
    expect(input.value).toBe(`1${nbsp}234,50`);
    await user.click(input);
    expect(input.value).toBe('1234,50');
    await user.tab();
    expect(input.value).toBe(`1${nbsp}234,50`);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('takes a pasted amount on blur, and an empty field as null', async () => {
    const { input, user, onChange } = setup();
    await user.clear(input);
    await user.paste('2 500,99 zł');
    expect(onChange).not.toHaveBeenCalled();
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(2500.99);
    expect(input.value).toBe(`2${nbsp}500,99`);
    await user.clear(input);
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('keeps text it cannot read, marked invalid, and never makes it 0', async () => {
    const onInvalid = vi.fn();
    const { input, user, onChange } = setup({ onInvalid });
    await user.clear(input);
    await user.type(input, 'abc');
    await user.tab();
    expect(input.value).toBe('abc');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.validationMessage).toBe('Wpisz liczbę');
    expect(onChange).not.toHaveBeenCalled();
    expect(onInvalid).toHaveBeenLastCalledWith({ text: 'abc', reason: 'format', message: 'Wpisz liczbę' });
    await user.clear(input);
    await user.type(input, '7');
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(onInvalid).toHaveBeenLastCalledWith(null);
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(7);
    expect(input.validationMessage).toBe('');
  });

  it('going back to the text it had clears the problem', async () => {
    const { input, user, onChange } = setup();
    await user.clear(input);
    await user.type(input, 'x{Enter}');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    await user.clear(input);
    await user.type(input, '1234,50{Enter}');
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    [{}, '-5', 'negative'], [{ min: 10 }, '5', 'min'], [{ max: 10 }, '15', 'max'], [{}, '1,234', 'decimals'], [{ allowNegative: true }, '-5', null], [{ min: -10 }, '-5', null],
  ] as const)('%o with %s: %s', async (props, text, reason) => {
    const onInvalid = vi.fn();
    const { input, user } = setup({ ...props, onInvalid });
    await user.clear(input);
    await user.type(input, `${text}{Enter}`);
    if (reason) expect(onInvalid).toHaveBeenLastCalledWith(expect.objectContaining({ reason })); else expect(onInvalid).not.toHaveBeenCalled();
  });

  it('works in whole cents with scale', async () => {
    const { input, user, onChange } = setup({ value: 123450, decimals: undefined, scale: 100, max: 1_000_000, suffix: 'zł' });
    expect(input.value).toBe(`1${nbsp}234,50`);
    await user.clear(input);
    await user.type(input, '1,15 zł{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(115);
    await user.clear(input);
    await user.type(input, '10001{Enter}');
    expect(input.validationMessage).toBe(`Największa wartość to 10${nbsp}000,00`);
  });

  it('a new value from outside replaces what was typed', async () => {
    const { rerender } = render(<NumberInput label="n" value={1} onChange={() => {}} />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    fireEvent.change(input, { target: { value: 'x' } });
    fireEvent.blur(input);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    rerender(<NumberInput label="n" value={2} onChange={() => {}} />);
    expect(input.value).toBe('2');
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('read-only stays as it is', async () => {
    const { input, user } = setup({ readOnly: true });
    await user.click(input);
    expect(input.value).toBe(`1${nbsp}234,50`);
  });

  it('NumberField explains the problem, unless the app has its own error', async () => {
    const { Host } = kept<number | null, Parameters<typeof NumberField>[0]>(NumberField, { label: 'VAT', value: null, hint: 'W procentach' });
    const user = userEvent.setup();
    const { rerender } = render(<Polish><Host /></Polish>);
    await user.type(screen.getByLabelText('VAT'), 'x{Enter}');
    expect(screen.getByLabelText('VAT').getAttribute('aria-describedby')).toContain(screen.getByText('Wpisz liczbę').id);
    rerender(<Polish><Host error="Zła stawka" /></Polish>);
    expect(screen.getByText('Zła stawka')).toBeTruthy();
    expect(screen.queryByText('Wpisz liczbę')).toBeNull();
  });
});

describe('DateInput', () => {
  const setup = (props: Partial<DateInputProps> = {}) => {
    const { onChange, Host } = kept<string | null, DateInputProps>(DateInput, { value: '2026-12-22', label: 'Data', today: '2026-12-22', ...props });
    render(<Polish><Host /></Polish>);
    return { onChange, input: screen.getByRole<HTMLInputElement>('textbox', { name: 'Data' }), user: userEvent.setup() };
  };

  it('shows and takes the date the way the locale writes it', async () => {
    const { input, user, onChange } = setup({ referenceDate: '2025-06-01' });
    expect(input.value).toBe('22.12.2026');
    expect(input.placeholder).toBe('DD.MM.RRRR');
    await user.clear(input);
    await user.type(input, '0304');
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('2025-04-03');
    expect(input.value).toBe('03.04.2025');
  });

  it('keeps bad text, and does not submit the form with it', async () => {
    const submit = vi.fn((e: Event) => e.preventDefault());
    const { Host } = kept<string | null, DateInputProps>(DateInput, { value: null, label: 'Data' });
    const { container } = render(<form><Host /></form>);
    container.querySelector('form')!.addEventListener('submit', submit);
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox'), '99.99{Enter}');
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('99.99');
    expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
    expect(submit).not.toHaveBeenCalled();
    await user.clear(screen.getByRole('textbox'));
    await user.type(screen.getByRole('textbox'), '2026-12-01{Enter}');
    expect(submit).toHaveBeenCalledOnce();
  });

  it('Up and Down move a day, within min and max', async () => {
    const { input, user, onChange } = setup({ max: '2026-12-23' });
    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('2026-12-23');
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenCalledTimes(1);
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(input.value).toBe('21.12.2026');
  });

  it('an empty field starts at the reference date', async () => {
    const { user, input, onChange } = setup({ value: null, referenceDate: '2026-11-30' });
    await user.click(input);
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('2026-11-30');
  });

  it('Alt+Down opens the calendar; picking a day fills the field and gives focus back', async () => {
    const { user, input, onChange } = setup({ clearable: true, presets: true });
    await user.click(input);
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('grudzień 2026')).toBeTruthy();
    expect(within(dialog).getByRole('option', { name: 'Jutro' })).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: /24 grudnia 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-24');
    await vi.waitFor(() => expect(document.activeElement).toBe(input));
    await user.click(screen.getByRole('button', { name: 'Otwórz kalendarz' }));
    await user.click(await screen.findByRole('button', { name: 'Wyczyść' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('DateField explains dates out of range', async () => {
    const { Host } = kept<string | null, Parameters<typeof DateField>[0]>(DateField, { label: 'Data', value: null, min: '2026-12-01', max: '2026-12-31' });
    render(<Polish><Host /></Polish>);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Data'), '1.11.2026{Enter}');
    expect(screen.getByText('Najwcześniejsza data to 01.12.2026')).toBeTruthy();
    await user.clear(screen.getByLabelText('Data'));
    await user.type(screen.getByLabelText('Data'), '1.1.2027{Enter}');
    expect(screen.getByText('Najpóźniejsza data to 31.12.2026')).toBeTruthy();
  });
});

describe('PeriodPicker', () => {
  type Loose = Omit<PeriodPickerProps, 'onChange'> & { onChange: (v: string | null) => void };
  const setup = (props: Partial<PeriodPickerProps> = {}) => {
    const { onChange, Host } = kept<string | null, Loose>(PeriodPicker as (p: Loose) => ReactNode, { value: '2026-12', label: 'Okres', today: '2026-12-22', ...props });
    render(<Polish><Host /></Polish>);
    return { onChange, trigger: screen.getByRole('button', { name: /^Okres/ }), user: userEvent.setup() };
  };

  it('names the month and picks another with the keyboard', async () => {
    const { trigger, user, onChange } = setup({ marks: { '2026-11': { tone: 'ok', label: 'zamknięty' } } });
    expect(trigger.textContent).toBe('grudzień 2026');
    await user.click(trigger);
    const cell = await screen.findByRole('button', { name: 'grudzień 2026' });
    await vi.waitFor(() => expect(document.activeElement).toBe(cell));
    expect(screen.getByRole('button', { name: 'listopad 2026, zamknięty' })).toBeTruthy();
    await user.keyboard('{ArrowUp}{ArrowLeft}');
    expect(document.activeElement?.getAttribute('data-period')).toBe('2026-08');
    await user.keyboard('{PageUp}');
    expect(document.activeElement?.getAttribute('data-period')).toBe('2025-08');
    await user.keyboard('{Home}{ArrowLeft}');
    expect(document.activeElement?.getAttribute('data-period')).toBe('2024-12');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('2024-12');
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('steps within min and max', async () => {
    const { user, onChange } = setup({ steppers: true, min: '2026-11', max: '2026-12' });
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Następny okres' }).disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Poprzedni okres' }));
    expect(onChange).toHaveBeenLastCalledWith('2026-11');
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Poprzedni okres' }).disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: /^Okres/ }));
    expect((await screen.findByRole<HTMLButtonElement>('button', { name: 'październik 2026' })).disabled).toBe(true);
  });

  it('quarters and years', async () => {
    const { trigger, user, onChange } = setup({ unit: 'quarter', value: '2026-Q4' });
    expect(trigger.textContent).toBe('IV kwartał 2026');
    await user.click(trigger);
    await user.click(await screen.findByRole('button', { name: 'Poprzedni rok' }));
    await user.click(screen.getByRole('button', { name: 'II kwartał 2025' }));
    expect(onChange).toHaveBeenLastCalledWith('2025-Q2');
  });
  it('a page of years', async () => {
    const { trigger, user, onChange } = setup({ unit: 'year', value: null });
    expect(trigger.textContent).toBe('Wybierz okres');
    await user.click(trigger);
    await user.click(await screen.findByRole('button', { name: 'Późniejsze lata' }));
    await user.click(screen.getByRole('button', { name: '2030' }));
    expect(onChange).toHaveBeenLastCalledWith('2030');
  });
});

describe('Combobox', () => {
  const options: ComboboxOption[] = [
    { value: 'a', label: 'Żabka Łódź', hint: '7251801126', group: 'Klienci' },
    { value: 'b', label: 'Orlen', keywords: 'paliwo', group: 'Dostawcy' },
    { value: 'c', label: 'Allegro', group: 'Klienci', disabled: true },
    { value: 'd', label: 'Orange Polska', group: 'Dostawcy' },
  ];
  const setup = (props: Partial<ComboboxProps> = {}, wrap: (n: ReactNode) => ReactNode = (n) => n) => {
    const { onChange, Host } = kept<string | null, ComboboxProps>(Combobox as (p: ComboboxProps) => ReactNode, { value: null, options, label: 'Kontrahent', ...props } as ComboboxProps);
    render(<Polish>{wrap(<Host />)}</Polish>);
    return { onChange, input: screen.getByRole<HTMLInputElement>('combobox'), user: userEvent.setup() };
  };
  const names = () => screen.queryAllByRole('option').map((o) => o.querySelector('.pv-combobox-label')?.textContent ?? o.textContent);

  it('finds words in any order, without case or accents, in hints and keywords too', async () => {
    const { input, user, onChange } = setup();
    await user.click(input);
    expect(names()).toEqual(['Żabka Łódź', 'Allegro', 'Orlen', 'Orange Polska']);
    await user.type(input, 'lodz zab');
    expect(names()).toEqual(['Żabka Łódź']);
    await user.clear(input);
    await user.type(input, '72518');
    expect(names()).toEqual(['Żabka Łódź']);
    await user.clear(input);
    await user.type(input, 'PALIWO');
    expect(names()).toEqual(['Orlen']);
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('b');
    expect(input.value).toBe('Orlen');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('moves with the arrows and picks with Enter', async () => {
    const { input, user, onChange } = setup();
    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('Tab leaves without picking and puts the text back', async () => {
    const { input, user, onChange } = setup({ value: 'b' });
    await user.click(input);
    await user.clear(input);
    await user.type(input, 'zabka');
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe('Orlen');
    await vi.waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  });

  it('Escape closes the list but not the dialog around it', async () => {
    const onClose = vi.fn();
    const { input, user } = setup({ value: 'b' }, (n) => <Dialog title="Faktura" onClose={onClose}>{n}</Dialog>);
    await user.click(input);
    expect(screen.getByRole('listbox')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('clears with the button, or by emptying the text', async () => {
    const { input, user, onChange } = setup({ value: 'b', clearable: true });
    await user.click(screen.getByRole('button', { name: 'Wyczyść' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    await user.type(input, 'orlen{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('b');
    await user.clear(input);
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('emptying a field that is not clearable keeps the pick', async () => {
    const { input, user, onChange } = setup({ value: 'b' });
    await user.clear(input);
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe('Orlen');
  });

  it('shows recent picks first until something is typed, and runs actions with the text', async () => {
    const add = vi.fn();
    const { input, user, onChange } = setup({ recent: ['d', 'gone', { value: 'z', label: 'Zewnętrzny' }], actions: [{ label: (q) => `Dodaj ${q || 'nowego'}`, onSelect: add }] });
    await user.click(input);
    expect(names().slice(0, 2)).toEqual(['Orange Polska', 'Zewnętrzny']);
    expect(screen.getByText('Ostatnie')).toBeTruthy();
    await user.type(input, 'Nowa firma');
    expect(names()).toEqual(['Dodaj Nowa firma']);
    expect(screen.getByRole('status').textContent).toBe('Brak wyników dla Nowa firma');
    await user.keyboard('{Enter}');
    expect(add).toHaveBeenCalledWith('Nowa firma');
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe('');
  });

  it('searches on the server: options as given, more on request', async () => {
    const onQuery = vi.fn(); const onLoadMore = vi.fn();
    const { input, user, onChange } = setup({ value: 'x', selectedOption: { value: 'x', label: 'Spoza listy' }, renderValue: (o) => `${o.value}: ${o.label}`, onQuery, onLoadMore, total: 1312 });
    expect(input.value).toBe('x: Spoza listy');
    await user.click(input);
    expect(onQuery).toHaveBeenLastCalledWith('');
    await user.type(input, 'q');
    expect(onQuery).toHaveBeenLastCalledWith(expect.stringContaining('q'));
    expect(screen.queryByRole('button', { name: 'Dismiss' })).toBeNull();
    expect(names()).toHaveLength(5);
    await user.click(screen.getByRole('option', { name: /^Pokaż więcej \(4 z 1\s?312\)$/ }));
    expect(onLoadMore).toHaveBeenCalledOnce();
    expect(screen.getByRole('listbox')).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('draws a long list in parts', async () => {
    const many = Array.from({ length: 250 }, (_, i) => ({ value: String(i), label: `Konto ${i}` }));
    const { input, user } = setup({ options: many });
    await user.click(input);
    expect(names()).toHaveLength(101);
    await user.click(screen.getByRole('option', { name: 'Pokaż więcej (100 z 250)' }));
    expect(names()).toHaveLength(201);
  });

  it('sits in a Field, a form and a table cell', async () => {
    const { container } = render(<Polish><form><ComboboxField label="Konto" error="Wybierz konto" name="account" value="b" onChange={() => {}} options={options} size="sm" variant="cell" /></form></Polish>);
    const input = screen.getByLabelText('Konto');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.className).toBe('pv-in pv-sm pv-in-cell');
    expect(new FormData(container.querySelector('form')!).get('account')).toBe('b');
  });

  it('says that it is loading', async () => {
    const { input, user } = setup({ options: [], loading: true });
    await user.click(input);
    expect(screen.getByText('Wczytywanie…', { exact: false })).toBeTruthy();
  });
});

describe('Field and its relatives', () => {
  it('className is on the wrapper; size and mono on the input', () => {
    render(<Field label="NIP" className="from-app" size="sm" mono inputClass="own" />);
    const input = screen.getByLabelText('NIP');
    expect(input.className).toBe('pv-in pv-sm pv-mono own');
    expect(input.closest('.pv-field')!.classList.contains('from-app')).toBe(true);
  });
  it('SelectField and TextareaField wire their control', () => {
    const onChange = vi.fn();
    render(<><SelectField label="Stawka" hint="VAT" className="a" value="23" onChange={onChange} options={[{ value: '23', label: '23%' }, { value: '8', label: '8%' }]} /><TextareaField label="Opis" error="Za krótki" mono rows={2} /></>);
    fireEvent.change(screen.getByLabelText('Stawka'), { target: { value: '8' } });
    expect(onChange).toHaveBeenCalledWith('8');
    expect(screen.getByLabelText('Stawka').getAttribute('aria-describedby')).toBe(screen.getByText('VAT').id);
    expect(screen.getByLabelText('Opis').getAttribute('aria-invalid')).toBe('true');
  });
  it('FormGrid gives the control row its own box, except in a full row', () => {
    const { container } = render(<FormGrid minWidth={220}><Field label="a" /><FormGrid.Full><Field label="b" /></FormGrid.Full></FormGrid>);
    expect(container.querySelectorAll('.pv-field-main')).toHaveLength(1);
    expect(container.querySelector<HTMLElement>('.pv-form-grid')!.style.getPropertyValue('--form-grid-min')).toBe('220px');
  });
  it('info opens on a click, named after the field, without touching the label', async () => {
    render(<Field label="VAT" info="Stawka z faktury" aside={<a href="/x">?</a>} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'More information: VAT' }));
    expect(await screen.findByText('Stawka z faktury')).toBeTruthy();
    expect(screen.getByLabelText('VAT').tagName).toBe('INPUT');
  });
  it('InfoHint takes a label', () => {
    render(<InfoHint label="O saldzie">x</InfoHint>);
    expect(screen.getByRole('button', { name: 'O saldzie' })).toBeTruthy();
  });
  it('Input takes the cell variant', () => {
    render(<Input aria-label="x" variant="cell" />);
    expect(screen.getByLabelText('x').classList.contains('pv-in-cell')).toBe(true);
  });
});

describe('files', () => {
  const pdf = new File(['x'], 'faktura.pdf', { type: 'application/pdf' });
  const xml = new File(['x'.repeat(50)], 'ksef.XML', { type: 'text/xml' });
  const png = new File(['x'], 'skan.png', { type: 'image/png' });

  it('FileDrop takes, lists and removes files, and reports the refused ones', async () => {
    const onFiles = vi.fn(); const onReject = vi.fn();
    const { container } = render(<Polish><FileDrop label="Dokumenty" accept=".pdf,.xml" multiple maxSize={20} onFiles={onFiles} onReject={onReject}>PDF</FileDrop></Polish>);
    const box = container.querySelector('.pv-file-drop')!;
    const files = (list: File[]) => ({ dataTransfer: { files: list, types: ['Files'], dropEffect: '' } });
    fireEvent.dragOver(box, files([]));
    expect(box.hasAttribute('data-over')).toBe(true);
    fireEvent.drop(box, files([pdf, xml, png]));
    expect(box.hasAttribute('data-over')).toBe(false);
    expect(onFiles).toHaveBeenLastCalledWith([pdf]);
    expect(onReject.mock.calls).toEqual([[[png], 'type'], [[xml], 'size']]);
    fireEvent.paste(box, { clipboardData: { files: [pdf] } });
    expect(onFiles).toHaveBeenLastCalledWith([pdf, pdf]);
    await userEvent.setup().click(screen.getAllByRole('button', { name: 'Usuń: faktura.pdf' })[0]!);
    expect(onFiles).toHaveBeenLastCalledWith([pdf]);
    expect(document.activeElement).toBe(screen.getByLabelText('Dokumenty'));
  });
  it('one file replaces the last, and a second at once is refused', () => {
    const onFiles = vi.fn(); const onReject = vi.fn();
    render(<FileDrop label="Skan" accept="image/*" files={[png]} onFiles={onFiles} onReject={onReject} error="Nieczytelny" />);
    fireEvent.change(screen.getByLabelText('Skan'), { target: { files: [png, png] } });
    expect(onFiles).toHaveBeenCalledWith([png]);
    expect(onReject).toHaveBeenCalledWith([png], 'count');
    expect(screen.getByLabelText('Skan').getAttribute('aria-invalid')).toBe('true');
  });
  it('takes nothing while busy', () => {
    const onFiles = vi.fn();
    const { container } = render(<FileDrop busy onFiles={onFiles} />);
    fireEvent.drop(container.querySelector('.pv-file-drop')!, { dataTransfer: { files: [pdf], types: ['Files'] } });
    expect(onFiles).not.toHaveBeenCalled();
    expect(screen.getAllByRole('status').some((s) => s.textContent === 'Uploading…')).toBe(true);
  });
  it('FileButton opens the chooser and hands the files over', async () => {
    const onFiles = vi.fn();
    const { container } = render(<FileButton onFiles={onFiles} accept="application/pdf">Import</FileButton>);
    const input = container.querySelector<HTMLInputElement>('input[type=file]')!;
    const open = vi.spyOn(input, 'click');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Import' }));
    expect(open).toHaveBeenCalledOnce();
    fireEvent.change(input, { target: { files: [pdf] } });
    expect(onFiles).toHaveBeenCalledWith([pdf]);
    onFiles.mockClear();
    fireEvent.change(input, { target: { files: [png] } });
    expect(onFiles).not.toHaveBeenCalled();
  });
});
