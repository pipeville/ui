import { ButtonLink, IExternal } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <ButtonLink href="/docs/button">Read the Button docs</ButtonLink>
      <ButtonLink href="/views" variant="secondary">See full views</ButtonLink>
      <ButtonLink href="https://www.npmjs.com/package/@pipeville/ui" variant="secondary" size="sm" target="_blank" rel="noreferrer">
        npm <IExternal size={13} />
      </ButtonLink>
    </>
  );
}
