import { useId, useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from 'react';
import { IUpload, IX } from '../icons.js';
import { numberFormat } from '../internal/format.js';
import { cx, useLocale, useMessages } from '../ui-context.js';
import { Button, IconButton, type ButtonProps } from './Button.js';
import { InlineError } from './feedback.js';
import { Spinner } from './Spinner.js';

/** Why files were refused: not an accepted type, over `maxSize`, or more than one where only one fits. */
export type FileRejection = 'type' | 'size' | 'count';

interface FileRules {
  /** Like the HTML attribute: ".pdf,.xml", "image/*". Checked for dropped and pasted files too. */
  accept?: string;
  multiple?: boolean;
  /** The largest file taken, in bytes. */
  maxSize?: number;
  /** Called once per reason with the files that were refused. */
  onReject?: (files: File[], reason: FileRejection) => void;
}

/** Whether a file matches an `accept` list. */
function accepts(file: File, accept: string | undefined): boolean {
  const rules = accept?.split(',').map((r) => r.trim().toLowerCase()).filter(Boolean) ?? [];
  if (!rules.length) return true;
  const type = file.type.toLowerCase();
  return rules.some((r) => (r.startsWith('.') ? file.name.toLowerCase().endsWith(r) : r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r));
}

/** The files that pass; the rest are reported. */
function sift(files: File[], { accept, multiple, maxSize, onReject }: FileRules): File[] {
  const refused: Record<FileRejection, File[]> = { type: [], size: [], count: [] };
  const taken: File[] = [];
  for (const f of files) {
    if (!accepts(f, accept)) refused.type.push(f);
    else if (maxSize !== undefined && f.size > maxSize) refused.size.push(f);
    else if (!multiple && taken.length) refused.count.push(f);
    else taken.push(f);
  }
  for (const reason of ['type', 'size', 'count'] as const) if (refused[reason].length) onReject?.(refused[reason], reason);
  return taken;
}

/** The files of an <input type="file">, which is emptied so the same file can be chosen again. */
function takeFiles(e: ChangeEvent<HTMLInputElement>): File[] {
  const files = [...(e.target.files ?? [])];
  e.target.value = '';
  return files;
}

const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'];
/**
 * "120 bytes", "340 kB", "21.7 GB", in the locale's own digits and unit names: a file, a disk, traffic. One decimal below 100. `binary` counts in
 * steps of 1024 with the same names, as memory is sold (16 GB, not 17.2 GB).
 */
export function formatFileSize(bytes: number, locale?: string, { binary }: { binary?: boolean } = {}): string {
  const step = binary ? 1024 : 1000;
  let n = bytes;
  let at = 0;
  // From where it would round up to a full step: 999.6 kB is 1 MB, not 1,000 kB.
  while (Math.abs(n) >= (at ? step - 0.5 : step) && at < BYTE_UNITS.length - 1) { n /= step; at++; }
  return numberFormat(locale, { style: 'unit', unit: BYTE_UNITS[at], unitDisplay: at ? 'short' : 'long', maximumFractionDigits: at && Math.abs(n) < 100 ? 1 : 0 }).format(n);
}

/** A button that opens the file chooser and hands over what was picked: "Import CSV", "Replace". It keeps no list; FileDrop does. */
export function FileButton({ accept, multiple, maxSize, onFiles, onReject, children, ...rest }: FileRules & { onFiles: (files: File[]) => void } & Omit<ButtonProps, 'onClick' | 'type'>) {
  const m = useMessages();
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button variant="secondary" {...rest} onClick={() => input.current?.click()}>{children ?? (multiple ? m.chooseFiles : m.chooseFile)}</Button>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} tabIndex={-1} aria-hidden="true"
        onChange={(e) => { const files = sift(takeFiles(e), { accept, multiple, maxSize, onReject }); if (files.length) onFiles(files); }} />
    </>
  );
}

export interface FileDropProps extends FileRules {
  /** The files chosen so far. Leave it out to let FileDrop keep them. */
  files?: readonly File[];
  /** Called with the whole list after every change: files added, or one removed. */
  onFiles: (files: File[]) => void;
  /** Uploading: shows a spinner and takes no files. */
  busy?: boolean;
  /** What went wrong, under the box. */
  error?: ReactNode;
  disabled?: boolean;
  /** A line under the call to action: "PDF or XML, up to 10 MB". */
  children?: ReactNode;
  /** Accessible name when no Field labels it. */
  label?: string;
  className?: string;
  id?: string;
  ref?: RefObject<HTMLInputElement | null>;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

/**
 * A box that takes files: dropped on it, pasted while it has focus, or chosen with a click. The files show under it
 * with their size and a remove button. Works as a Field `control`. (DropZone from @pipeville/ui/dnd is a target for
 * tiles, not files.)
 */
export function FileDrop({ accept, multiple, maxSize, onReject, files, onFiles, busy, error, disabled, children, label, className, id, ref, 'aria-describedby': describedBy, 'aria-invalid': invalid }: FileDropProps) {
  const m = useMessages();
  const locale = useLocale();
  const auto = useId();
  const own = useRef<HTMLInputElement>(null);
  const input = ref ?? own;
  const [kept, setKept] = useState<readonly File[]>([]);
  const [over, setOver] = useState(false);
  const list = files ?? kept;
  const off = disabled || busy;
  const set = (next: File[]) => { if (files === undefined) setKept(next); onFiles(next); };
  const add = (more: File[]) => {
    const taken = off ? [] : sift(more, { accept, multiple, maxSize, onReject });
    if (taken.length) set(multiple ? [...list, ...taken] : taken);
  };
  const errorId = error ? `${auto}-e` : undefined;
  return (
    // Dropping and pasting are extras on top of the file input inside, which takes the keyboard and the clicks.
    // eslint-disable-next-line jsx-a11y-x/no-static-element-interactions
    <div className={cx('pv-file-drop', className)} data-pv="file-drop" data-over={over && !off ? '' : undefined} data-disabled={off ? '' : undefined}
      onDragOver={(e) => { if (!e.dataTransfer.types.includes('Files')) return; e.preventDefault(); e.dataTransfer.dropEffect = off ? 'none' : 'copy'; setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={(e) => { if (!e.dataTransfer.types.includes('Files')) return; e.preventDefault(); setOver(false); add([...e.dataTransfer.files]); }}
      onPaste={(e) => { const pasted = [...e.clipboardData.files]; if (pasted.length) { e.preventDefault(); add(pasted); } }}>
      <label className="pv-file-drop-zone" data-part="zone">
        <input ref={input} id={id} type="file" className="pv-sr-only" accept={accept} multiple={multiple} disabled={off} aria-label={label}
          aria-describedby={[describedBy, errorId].filter(Boolean).join(' ') || undefined} aria-invalid={invalid ?? (error ? true : undefined)}
          onChange={(e) => add(takeFiles(e))} />
        <span className="pv-file-drop-icon" aria-hidden="true">{busy ? <Spinner /> : <IUpload size={18} />}</span>
        {busy ? <span role="status">{m.uploading}</span> : <span><b>{multiple ? m.chooseFiles : m.chooseFile}</b> {multiple ? m.dropFiles : m.dropFile}</span>}
        {children && <span className="pv-file-drop-note">{children}</span>}
      </label>
      {list.length > 0 && (
        <ul className="pv-file-list" data-part="files">
          {list.map((f, i) => (
            <li key={`${i}-${f.name}`} className="pv-file">
              <span className="pv-file-name" title={f.name}>{f.name}</span>
              <span className="pv-file-size">{formatFileSize(f.size, locale)}</span>
              {!off && <IconButton label={m.removeItem(f.name)} onClick={() => { set(list.filter((_, at) => at !== i)); input.current?.focus(); }}><IX size={14} /></IconButton>}
            </li>
          ))}
        </ul>
      )}
      {error && <InlineError id={errorId}>{error}</InlineError>}
    </div>
  );
}
