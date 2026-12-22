import { Meta, Stack, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={8} className="pv-w-full pv-max-w-md">
      <Text>Default: inherits the size and colour around it.</Text>
      <Text tone="muted" size="sm">Muted, 13px: secondary UI text, hints under a title.</Text>
      <Text tone="faint" size="xs">Faint, 12px: the quietest text.</Text>
      <Text weight="medium">Medium weight, for names in rows.</Text>
      <Text weight="semibold">Semibold, for a figure or a total.</Text>
      <Text mono size="xs">Mono for IDs: u-4d6f8a…0004</Text>
      <Text tone="warn" weight="medium">Warn</Text>
      <Text truncate block className="pv-max-w-sm">Truncate cuts one long line with an ellipsis instead of wrapping it onto the next one.</Text>
      <Meta>Meta · 7 users · 5 groups · 1 pending invite</Meta>
    </Stack>
  );
}
