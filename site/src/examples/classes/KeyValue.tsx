export default function Example() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, width: '100%' }}>
      <div className="card">
        <div className="kv" style={{ borderTop: 0 }}><span className="mut">Created</span><span>3 Nov 2026</span></div>
        <div className="kv"><span className="mut">Last sign-in</span><span>4 min ago</span></div>
        <div className="kv"><span className="mut">Email verified</span><span>Yes</span></div>
      </div>
      <div className="card">
        <div className="kv-grid" style={{ borderTop: 0 }}><span className="k">Issuer</span><span className="v">https://id.pipeville.io</span></div>
        <div className="kv-grid"><span className="k">Authorization</span><span className="v">https://id.pipeville.io/oidc/auth</span></div>
        <div className="kv-grid"><span className="k">JWKS</span><span className="v">https://id.pipeville.io/oidc/jwks</span></div>
      </div>
    </div>
  );
}
