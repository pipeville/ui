import { useState } from 'react';
import { DateField, Field, FormGrid, NumberField, SelectField, TextareaField } from '@pipeville/ui';

type Method = 'transfer' | 'card' | 'cash';

export default function Example() {
  const [issued, setIssued] = useState<string | null>('2026-03-14');
  const [method, setMethod] = useState<Method>('transfer');
  const [discount, setDiscount] = useState<number | null>(5);
  return (
    <FormGrid minWidth={170} className="pv-w-full">
      <Field label="Invoice number" mono defaultValue="INV/2026/0042" />
      <DateField label="Issue date" value={issued} onChange={setIssued} />
      <SelectField label="Payment" value={method} onChange={setMethod} hint="Shown on the invoice"
        options={[{ value: 'transfer', label: 'Bank transfer' }, { value: 'card', label: 'Card' }, { value: 'cash', label: 'Cash' }]} />
      <NumberField label="Discount agreed with this customer for early payment" value={discount} onChange={setDiscount} min={0} max={100} suffix="%" />
      <FormGrid.Full>
        <TextareaField label="Note" rows={2} hint="Printed under the total." />
      </FormGrid.Full>
    </FormGrid>
  );
}
