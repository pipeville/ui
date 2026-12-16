import { CopyButton } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <CopyButton value="npm install @pipeville/ui" label="Copy command" />
      <CopyButton value="k7m2q-9xw4p" size="sm" />
      <CopyButton value="primary" variant="primary" size="sm" label="Copy (primary)" />
    </>
  );
}
