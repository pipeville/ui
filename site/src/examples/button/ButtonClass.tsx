import { buttonClass } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <label className={buttonClass({ variant: 'secondary', size: 'sm' })}>
        Choose file
        <input type="file" hidden />
      </label>
      <span className="pv-mono pv-mut">{buttonClass({ variant: 'secondary', size: 'sm' })}</span>
    </>
  );
}
