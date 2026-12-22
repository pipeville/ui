import { Card, CardBody, InfoHint, SectionHeader, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Card className="pv-w-full pv-max-w-md">
      <SectionHeader title="Balance" info="Paid invoices less paid costs. Drafts are left out." />
      <CardBody>
        <Text as="p">Reserve <InfoHint about="Reserve">What you will owe in tax for this quarter, if nothing else comes in.</InfoHint> is kept apart from the balance.</Text>
      </CardBody>
    </Card>
  );
}
