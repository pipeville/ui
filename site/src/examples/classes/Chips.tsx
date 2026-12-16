import { IX } from '@pipeville/ui';

export default function Example() {
  return (
    <div className="chips">
      <span className="chip">admins</span>
      <span className="chip">ops</span>
      <span className="chip">openid</span>
      <span className="chip">offline_access</span>
      <span className="chip">editors<button type="button" aria-label="Remove editors"><IX size={12} /></button></span>
    </div>
  );
}
