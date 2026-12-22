import { useState } from 'react';
import { Card, CardBody, Stack, SwitchField } from '@pipeville/ui';

export default function Example() {
  const [backups, setBackups] = useState(true);
  const [alerts, setAlerts] = useState(false);
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-md">
      <SwitchField label="Nightly backups" hint="Kept for 14 days." checked={backups} onChange={setBackups} />
      <SwitchField label="Public address" hint="Turn it on after adding a domain." checked={false} disabled onChange={() => {}} />
      <Card>
        <CardBody>
          <SwitchField side="end" label="Alerts by email" hint="When a check fails twice in a row." info="Alerts go to every administrator of the project." checked={alerts} onChange={setAlerts} />
        </CardBody>
      </Card>
    </Stack>
  );
}
