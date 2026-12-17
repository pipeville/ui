import { Card, Timeline, TimelineItem } from '@pipeville/ui';

export default function Example() {
  return (
    <Card>
      <Timeline label="Monitor history" rail>
        <TimelineItem tone="ok" title="Back up" meta="HTTP 200 in 182 ms" time="14:32" />
        <TimelineItem tone="bad" title="Down" meta="connection refused, 3 checks in a row" time="14:18">
          Notified Kamil and Piotr.
        </TimelineItem>
        <TimelineItem tone="warn" title="Slow" meta="p95 2.4 s for 10 minutes" time="13:50" />
        <TimelineItem tone="accent" title="Monitor created" time="Dec 10" />
      </Timeline>
    </Card>
  );
}
