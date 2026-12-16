import { IconButton, ICopy, IEdit, IX, Row, Tooltip } from '@pipeville/ui';

export default function Example() {
  return (
    <Row gap={4}>
      <Tooltip content="Edit the site’s name and domain"><IconButton label="Edit"><IEdit size={16} /></IconButton></Tooltip>
      <Tooltip content="Copy the tracking snippet"><IconButton label="Copy"><ICopy size={16} /></IconButton></Tooltip>
      <Tooltip content="Stops tracking; keeps history" side="bottom"><IconButton label="Remove"><IX size={16} /></IconButton></Tooltip>
    </Row>
  );
}
