import { AppSwitcher, Brand } from '@pipeville/ui';

export default function Example() {
  return (
    <div style={{ minHeight: 220 }}>
      <Brand tag="monitor" small href="/docs/menu" logo={<AppSwitcher current="monitoring" />} />
    </div>
  );
}
