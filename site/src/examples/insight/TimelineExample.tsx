import { ActionMenu, Avatar, Card, IEdit, ITrash, MenuItem, Timeline, TimelineDay, TimelineItem } from '@pipeville/ui';

export default function Example() {
  return (
    <Card>
      <Timeline label="Activity">
        <TimelineDay>Today</TimelineDay>
        <TimelineItem
          marker={<Avatar initials="KS" size="sm" />}
          title="Kamil"
          meta="logged a call · Booking site"
          time="2 h ago"
          actions={<ActionMenu label="Actions for this entry"><MenuItem icon={<IEdit size={15} />}>Edit</MenuItem><MenuItem icon={<ITrash size={15} />} danger>Delete</MenuItem></ActionMenu>}
        >
          They want the booking form live before the holidays. Sending a fixed-price offer tomorrow.
        </TimelineItem>
        <TimelineItem compact title={<><b>Kamil</b> moved Booking site from Lead to Proposal</>} time="3 h ago" />
        <TimelineDay>12 December</TimelineDay>
        <TimelineItem compact tone="ok" title={<><b>Piotr</b> added the client</>} time="Dec 12" />
      </Timeline>
    </Card>
  );
}
