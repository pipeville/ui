import { Button, downloadFile } from '@pipeville/ui';

export default function Example() {
  return <Button variant="secondary" onClick={() => downloadFile('settings.json', JSON.stringify({ theme: 'dusk' }, null, 2), 'application/json')}>Download settings.json</Button>;
}
