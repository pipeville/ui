import { IX } from '@pipeville/ui';

export default function Example() {
  return (
    <div className="pv-chips">
      <span className="pv-chip">admins</span>
      <span className="pv-chip">ops</span>
      <span className="pv-chip">openid</span>
      <span className="pv-chip">offline_access</span>
      <span className="pv-chip">editors<button type="button" aria-label="Remove editors"><IX size={12} /></button></span>
    </div>
  );
}
