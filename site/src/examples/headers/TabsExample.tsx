import { Tabs, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Tabs label="Order 1042" items={[
      { value: 'items', label: 'Items', count: 3, content: <Text>Three items, ready to pack.</Text> },
      { value: 'payment', label: 'Payment', content: <Text>Paid by card on 12 December.</Text> },
      { value: 'history', label: 'History', content: <Text>Placed, paid and confirmed.</Text> },
      { value: 'returns', label: 'Returns', disabled: true },
    ]} />
  );
}
