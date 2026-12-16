import { IconButton, IEdit, IMore, IRefresh, IX } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <IconButton label="Edit"><IEdit size={15} /></IconButton>
      <IconButton label="Refresh"><IRefresh size={15} /></IconButton>
      <IconButton label="More actions"><IMore size={16} /></IconButton>
      <IconButton label="Close"><IX size={16} /></IconButton>
    </>
  );
}
