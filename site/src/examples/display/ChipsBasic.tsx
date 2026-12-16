import { Chip, ChipList } from '@pipeville/ui';

export default function Example() {
  return (
    <ChipList>
      <Chip>admins</Chip>
      <Chip>ops</Chip>
      <Chip>openid</Chip>
      <Chip>offline_access</Chip>
    </ChipList>
  );
}
