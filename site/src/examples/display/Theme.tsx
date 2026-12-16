import { SegmentedControl, ThemeToggle, useTheme, type Theme } from '@pipeville/ui';

export default function Example() {
  const [theme, setTheme] = useTheme();
  return (
    <>
      <ThemeToggle />
      <ThemeToggle compact />
      <SegmentedControl<Theme> label="Theme" value={theme} onChange={setTheme} options={[
        { value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' },
      ]} />
    </>
  );
}
