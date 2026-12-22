import { AppLogo, IGlobe, Row } from '@pipeville/ui';

const LOGO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#f46800"/><circle cx="20" cy="20" r="9" fill="#fff"/></svg>');

export default function Example() {
  return (
    <Row gap={12}>
      <AppLogo name="Grafana" />
      <AppLogo name="Pipeville CMS" />
      <AppLogo name="Grafana" src={LOGO} />
      <AppLogo name="harbour.coffee" icon={<IGlobe size={17} />} />
      <AppLogo name="Grafana" size="lg" />
      <AppLogo name="Grafana" size="sm" />
      <AppLogo name="Grafana" src={LOGO} size="sm" />
    </Row>
  );
}
