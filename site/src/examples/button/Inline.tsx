import { Button, Text, useToast } from '@pipeville/ui';

export default function Example() {
  const toast = useToast();
  return <Text as="p">Two receipts have no date. <Button inline onClick={() => toast('Showing 2 receipts')}>Show them</Button> or carry on without.</Text>;
}
