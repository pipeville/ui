import { useState } from 'react';
import { Field, FileButton, FileDrop, Stack, formatFileSize } from '@pipeville/ui';

const MAX = 5_000_000;

export default function Example() {
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [imported, setImported] = useState<string | null>(null);
  return (
    <Stack gap={20} className="pv-w-full pv-max-w-md">
      <Field label="Receipts" control={(wiring) => (
        <FileDrop {...wiring} multiple accept=".pdf,image/*" maxSize={MAX} files={files} error={problem}
          onFiles={(list) => { setFiles(list); setProblem(null); }}
          onReject={(refused, reason) => setProblem(`${refused.map((f) => f.name).join(', ')}: ${reason === 'size' ? `larger than ${formatFileSize(MAX)}` : 'not a PDF or a picture'}`)}>
          PDF or pictures, up to {formatFileSize(MAX)} each
        </FileDrop>
      )} />
      <div><FileButton size="sm" accept=".csv" onFiles={([file]) => setImported(file!.name)}>{imported ? `Replace ${imported}` : 'Import CSV'}</FileButton></div>
    </Stack>
  );
}
