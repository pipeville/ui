import { IconTile, IAlert, IBan, ICheck, IInfo, IKey, IMail, IPhone } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <IconTile><IMail size={22} /></IconTile>
      <IconTile tone="ok"><ICheck size={22} /></IconTile>
      <IconTile shape="square"><IAlert size={20} /></IconTile>
      <IconTile shape="square" tone="bad"><IBan size={20} /></IconTile>
      <IconTile shape="square" tone="info"><IInfo size={20} /></IconTile>
      <IconTile shape="row"><IPhone size={16} /></IconTile>
      <IconTile shape="row"><IKey size={16} /></IconTile>
      <IconTile shape="row" tone="accent"><IMail size={16} /></IconTile>
    </>
  );
}
