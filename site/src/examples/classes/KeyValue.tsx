export default function Example() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, width: '100%' }}>
      <div className="pv-card">
        <div className="pv-kv" style={{ borderTop: 0 }}><span className="pv-mut">Created</span><span>3 Nov 2026</span></div>
        <div className="pv-kv"><span className="pv-mut">Last sign-in</span><span>4 min ago</span></div>
        <div className="pv-kv"><span className="pv-mut">Email verified</span><span>Yes</span></div>
      </div>
      <div className="pv-card">
        <div className="pv-kv-grid" style={{ borderTop: 0 }}><span className="pv-k">Issuer</span><span className="pv-v">https://id.pipeville.io</span></div>
        <div className="pv-kv-grid"><span className="pv-k">Authorization</span><span className="pv-v">https://id.pipeville.io/oidc/auth</span></div>
        <div className="pv-kv-grid"><span className="pv-k">JWKS</span><span className="pv-v">https://id.pipeville.io/oidc/jwks</span></div>
      </div>
    </div>
  );
}
