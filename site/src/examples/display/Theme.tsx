import { SegmentedControl, ThemeToggle, useColorScheme, type SchemePreference } from '@pipeville/ui';

export default function Example() {
  const [scheme, setScheme] = useColorScheme();
  return (
    <>
      <ThemeToggle />
      <ThemeToggle compact />
      <SegmentedControl<SchemePreference> label="Colour scheme" value={scheme} onChange={setScheme} options={[
        { value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' },
      ]} />
    </>
  );
}
