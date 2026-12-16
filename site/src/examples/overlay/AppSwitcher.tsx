import { AppSwitcher, Row } from '@pipeville/ui';

// The menu opens upwards, so the button sits at the bottom of the frame, as it does in a sidebar.
export default function Example() {
  return (
    <Row align="end" className="demo-h-360">
      <div className="demo-w-196">
        <AppSwitcher current="analytics" />
      </div>
    </Row>
  );
}
