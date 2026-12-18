import { useState, type ReactNode } from 'react';
import {
  Alert, Avatar, Button, Card, CardBody, CardRow, Checkbox, Chip, ChipList, DatePicker, Disclosure, Eyebrow, Field, Heading, IconButton, IPause, IPlay, IPlus,
  KeyValue, Pill, Row, SegmentedControl, Select, Sparkline, Stack, Stat, StatGrid, StatusDot, Switch, Table, TableCell, TableHead, TableRow, Text, Textarea, ThemeScope,
  type ISODate, type PipevilleTheme,
} from '@pipeville/ui';
import { Board } from '@pipeville/ui/board';
import { Code } from '../docs/Code';
import { tidepool } from './themes/tidepool';
import { ledgerline } from './themes/ledgerline';
import { neon } from './themes/neon';
import { verdant } from './themes/verdant';
import { quanta } from './themes/quanta';
import { cocoa } from './themes/cocoa';
import { solstice } from './themes/solstice';
import { blueprint } from './themes/blueprint';
import { paperback } from './themes/paperback';
import tidepoolSrc from './themes/tidepool.ts?raw';
import ledgerlineSrc from './themes/ledgerline.ts?raw';
import neonSrc from './themes/neon.ts?raw';
import verdantSrc from './themes/verdant.ts?raw';
import quantaSrc from './themes/quanta.ts?raw';
import cocoaSrc from './themes/cocoa.ts?raw';
import solsticeSrc from './themes/solstice.ts?raw';
import blueprintSrc from './themes/blueprint.ts?raw';
import paperbackSrc from './themes/paperback.ts?raw';

// ---------- 1. Tidepool: surf forecast ----------
const SWELL: Record<string, number[]> = {
  today: [1.1, 1.3, 1.6, 1.8, 1.9, 1.7, 1.8, 2.0],
  tomorrow: [2.0, 2.2, 2.4, 2.3, 2.1, 1.9, 1.6, 1.4],
  weekend: [0.9, 1.0, 1.2, 1.5, 1.4, 1.2, 1.1, 1.0],
};
function Tidepool() {
  const [day, setDay] = useState('today');
  const s = SWELL[day];
  return (
    <Card>
      <CardBody>
        <Stack gap={14}>
          <Stack gap={2}><Eyebrow>Kelp Point · west swell</Eyebrow><Heading size="md">Clean and building</Heading></Stack>
          <SegmentedControl label="Forecast day" size="sm" value={day} onChange={setDay} options={[{ value: 'today', label: 'Today' }, { value: 'tomorrow', label: 'Tomorrow' }, { value: 'weekend', label: 'Weekend' }]} />
          <StatGrid columns={3} variant="cards" bare>
            <Stat size="sm" label="Swell" value={`${Math.max(...s).toFixed(1)}m`} />
            <Stat size="sm" label="Period" value={day === 'tomorrow' ? '14s' : '12s'} />
            <Stat size="sm" label="Wind" value={day === 'weekend' ? '15kn' : '9kn'} />
          </StatGrid>
          <Sparkline values={s} label="Swell height through the day" width={260} height={44} />
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- 2. Ledgerline: invoice approval ----------
type Inv = { id: string; vendor: string; amount: string; state: 'pending' | 'approved' | 'rejected' };
function Ledgerline() {
  const [rows, setRows] = useState<Inv[]>([
    { id: 'INV-0412', vendor: 'Harrow & Finch', amount: '4 120.00', state: 'pending' },
    { id: 'INV-0413', vendor: 'Ostrava Mills', amount: '860.50', state: 'approved' },
    { id: 'INV-0414', vendor: 'Pellam Freight', amount: '2 905.00', state: 'pending' },
  ]);
  const set = (state: Inv['state']) => setRows((r) => r.map((x) => (x.state === 'pending' ? { ...x, state } : x)));
  const tone = { pending: 'warn', approved: 'ok', rejected: 'bad' } as const;
  return (
    <Card>
      <CardBody>
        <Stack gap={12}>
          <Stack gap={2}><Eyebrow>Folio 7 · December</Eyebrow><Heading size="md">Invoices awaiting signature</Heading></Stack>
          <Table label="Invoices" columns="1fr auto auto">
            <TableHead columns={['Vendor', 'Amount', 'State']} align={{ 1: 'end' }} />
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell><Stack gap={0}><Text weight="medium">{r.vendor}</Text><Text size="xs" tone="muted" mono>{r.id}</Text></Stack></TableCell>
                <TableCell align="end" numeric mono>{r.amount}</TableCell>
                <TableCell><Pill tone={tone[r.state]}>{r.state}</Pill></TableCell>
              </TableRow>
            ))}
          </Table>
          <Row gap={8}>
            <Button size="sm" onClick={() => set('approved')} disabled={!rows.some((r) => r.state === 'pending')}>Approve all</Button>
            <Button size="sm" variant="secondary" onClick={() => set('rejected')} disabled={!rows.some((r) => r.state === 'pending')}>Reject</Button>
          </Row>
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- 3. Neon Arcade: high scores ----------
function Neon() {
  const [scores, setScores] = useState([
    { who: 'VXN', score: 982_400 }, { who: 'K4T', score: 870_150 }, { who: 'ORB', score: 644_920 }, { who: 'YOU', score: 512_300 },
  ]);
  const play = () => setScores((s) => s.map((x) => (x.who === 'YOU' ? { ...x, score: x.score + 137_700 } : x)).sort((a, b) => b.score - a.score));
  return (
    <Card>
      <CardBody>
        <Stack gap={14}>
          <Stack gap={2}><Eyebrow>Insert coin</Eyebrow><Heading size="md">High scores</Heading></Stack>
          <Stack gap={10}>
            {scores.map((s, i) => (
              <Row key={s.who} gap={12}>
                <Text mono tone="faint">{String(i + 1).padStart(2, '0')}</Text>
                <Avatar initials={s.who.slice(0, 2)} size="sm" />
                <Text weight="semibold" grow>{s.who}</Text>
                <Text mono numeric>{s.score.toLocaleString('en-US')}</Text>
              </Row>
            ))}
          </Stack>
          <Row gap={8}><Button size="sm" onClick={play}>Play again</Button><Button size="sm" variant="secondary">Replay</Button></Row>
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- 4. Verdant: plant care ----------
function Verdant() {
  const [watered, setWatered] = useState(false);
  const [repot, setRepot] = useState<ISODate | null>('2026-09-14');
  return (
    <Card>
      <CardBody>
        <Stack gap={14}>
          <Row gap={8} justify="between"><Heading size="md">Monstera “Gus”</Heading>{watered ? <Pill tone="ok">Happy</Pill> : <Pill tone="warn">Thirsty</Pill>}</Row>
          <ChipList><Chip>Bright, indirect</Chip><Chip>Humid</Chip><Chip>Every 7 days</Chip></ChipList>
          <Row gap={10} justify="between"><Text weight="medium">Watered today</Text><Switch checked={watered} onChange={setWatered} label="Watered today" /></Row>
          <Field label="Last repotted" control={(p) => <DatePicker {...p} value={repot} onChange={setRepot} />} />
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- 5. Quanta: lab sample tracker ----------
function Quanta() {
  const [instrument, setInstrument] = useState('ms-2');
  return (
    <Card>
      <CardBody>
        <Stack gap={10}>
          <Row gap={8} justify="between"><Stack gap={0}><Eyebrow>Sample</Eyebrow><Heading size="sm" mono>QX-24-0917-B</Heading></Stack><Pill tone="admin">In run</Pill></Row>
          <Stack gap={0}>
            <KeyValue label="Matrix" layout="grid">Plasma, EDTA</KeyValue>
            <KeyValue label="Volume" layout="grid">250 µL</KeyValue>
            <KeyValue label="Temp" layout="grid">−80.2 °C</KeyValue>
            <KeyValue label="Chain" layout="grid">4 handoffs</KeyValue>
          </Stack>
          <Alert kind="warn">Freezer B door opened 3× in the last hour.</Alert>
          <Row gap={6}>
            <Select size="sm" value={instrument} onChange={setInstrument} options={[{ value: 'ms-2', label: 'Orbit MS-2' }, { value: 'lc-7', label: 'Helix LC-7' }]} aria-label="Instrument" />
            <Button size="xs">Queue</Button><Button size="xs" variant="secondary">Label</Button>
          </Row>
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- 6. Cocoa Club: coffee order ----------
function Cocoa() {
  const [qty, setQty] = useState<Record<string, number>>({ 'Cortado': 1, 'Oat flat white': 2 });
  const [busy, setBusy] = useState(false);
  const total = Object.values(qty).reduce((a, b) => a + b, 0);
  const bump = (k: string, d: number) => setQty((q) => ({ ...q, [k]: Math.max(0, q[k] + d) }));
  return (
    <Card>
      <CardBody>
        <Stack gap={12}>
          <Stack gap={2}><Eyebrow>Table 4 · Cocoa Club</Eyebrow><Heading size="md">Your order</Heading></Stack>
          {Object.entries(qty).map(([k, n]) => (
            <Row key={k} gap={10}>
              <Text weight="semibold" grow>{k}</Text>
              <IconButton label={`One less ${k}`} onClick={() => bump(k, -1)}>−</IconButton>
              <Text mono numeric>{n}</Text>
              <IconButton label={`One more ${k}`} onClick={() => bump(k, 1)}><IPlus size={14} /></IconButton>
            </Row>
          ))}
          <Textarea rows={2} placeholder="Extra hot, no foam…" aria-label="Notes for the barista" />
          <Button block busy={busy} disabled={!total} onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 1200); }}>Order {total} {total === 1 ? 'drink' : 'drinks'}</Button>
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- 7. Solstice: meditation timer ----------
function Solstice() {
  const [mins, setMins] = useState(10);
  const [running, setRunning] = useState(false);
  return (
    <Card>
      <CardBody>
        <Stack gap={16} align="center">
          <Eyebrow>Evening breath</Eyebrow>
          <Heading size="xl" level={3}>{String(mins).padStart(2, '0')}:00</Heading>
          <SegmentedControl label="Length" value={mins} onChange={setMins} options={[{ value: 5, label: '5 min' }, { value: 10, label: '10 min' }, { value: 20, label: '20 min' }]} />
          <Row gap={8}>
            <Button onClick={() => setRunning((r) => !r)}>{running ? <IPause size={14} /> : <IPlay size={14} />}{running ? 'Pause' : 'Begin'}</Button>
            <Button variant="secondary" onClick={() => setRunning(false)}>Reset</Button>
          </Row>
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- 8. Blueprint: deploy queue ----------
type Job = { id: string; name: string; rev: string; col: 'queued' | 'building' | 'live' };
function Blueprint() {
  const [jobs, setJobs] = useState<Job[]>([
    { id: 'j1', name: 'api', rev: '4f2c', col: 'queued' }, { id: 'j2', name: 'web', rev: '91ab', col: 'building' },
    { id: 'j3', name: 'cron', rev: '07de', col: 'live' }, { id: 'j4', name: 'auth', rev: 'c3e1', col: 'queued' },
  ]);
  return (
    <Card>
      <CardBody>
        <Stack gap={12}>
          <Row gap={8} justify="between"><Stack gap={2}><Eyebrow>Rev. C · sheet 3/7</Eyebrow><Heading size="sm">Deploy queue</Heading></Stack><StatusDot tone="ok" live label="Runner online" /></Row>
          <Board label="Deploy queue" columns={[{ id: 'queued', title: 'Queued' }, { id: 'building', title: 'Build' }, { id: 'live', title: 'Live' }]}
            items={jobs} getId={(j) => j.id} getColumn={(j) => j.col} getLabel={(j) => `${j.name} #${j.rev}`}
            onMove={(j, to) => setJobs((all) => all.map((x) => (x.id === j.id ? { ...x, col: to } : x)))}
            renderItem={(j) => <Stack gap={2}><Text size="xs" weight="semibold">{j.name}</Text><Text size="xs" tone="muted">#{j.rev}</Text></Stack>} />
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- 9. Paperback: book club poll ----------
const BOOKS = [
  { id: 'salt', title: 'The Salt Orchard', votes: 5 },
  { id: 'glass', title: 'A Field Guide to Glass', votes: 3 },
  { id: 'north', title: 'Northbound, Slowly', votes: 4 },
];
function Paperback() {
  const [picked, setPicked] = useState<string[]>(['salt']);
  const [sent, setSent] = useState(false);
  return (
    <Card>
      <CardBody>
        <Stack gap={12}>
          <Eyebrow>The Thursday Circle · No. 48</Eyebrow>
          <Heading size="md">What do we read in January?</Heading>
          <Stack gap={8}>
            {BOOKS.map((b) => (
              <Row key={b.id} gap={8} justify="between">
                <Checkbox checked={picked.includes(b.id)} disabled={sent} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, b.id] : p.filter((x) => x !== b.id)))}>{b.title}</Checkbox>
                <Text mono size="xs" tone="muted">{b.votes + (sent && picked.includes(b.id) ? 1 : 0)} votes</Text>
              </Row>
            ))}
          </Stack>
          <CardRow foot justify="between">
            <Row gap={4}>{['AM', 'JT', 'RK', 'OL'].map((i) => <Avatar key={i} initials={i} size="sm" />)}</Row>
            <Button size="sm" variant={sent ? 'link' : 'primary'} onClick={() => setSent((s) => !s)}>{sent ? 'Change vote' : 'Cast vote'}</Button>
          </CardRow>
        </Stack>
      </CardBody>
    </Card>
  );
}

const WIDGETS: { name: string; app: string; theme: PipevilleTheme; src: string; Widget: () => ReactNode }[] = [
  { name: 'Tidepool', app: 'Surf forecast', theme: tidepool, src: tidepoolSrc, Widget: Tidepool },
  { name: 'Ledgerline', app: 'Invoice approval', theme: ledgerline, src: ledgerlineSrc, Widget: Ledgerline },
  { name: 'Neon Arcade', app: 'High scores', theme: neon, src: neonSrc, Widget: Neon },
  { name: 'Verdant', app: 'Plant care', theme: verdant, src: verdantSrc, Widget: Verdant },
  { name: 'Quanta', app: 'Lab sample tracker', theme: quanta, src: quantaSrc, Widget: Quanta },
  { name: 'Cocoa Club', app: 'Coffee order', theme: cocoa, src: cocoaSrc, Widget: Cocoa },
  { name: 'Solstice', app: 'Meditation timer', theme: solstice, src: solsticeSrc, Widget: Solstice },
  { name: 'Blueprint', app: 'Deploy queue', theme: blueprint, src: blueprintSrc, Widget: Blueprint },
  { name: 'Paperback', app: 'Book club poll', theme: paperback, src: paperbackSrc, Widget: Paperback },
];

/** Nine made-up apps, one kit: each widget is kit components inside a ThemeScope with its own defineTheme. No CSS. */
export function Showcase() {
  return (
    <div className="sb-showcase">
      {WIDGETS.map(({ name, app, theme, src, Widget }) => (
        <figure key={name} className="sb-showcase-cell">
          <ThemeScope theme={theme}><Widget /></ThemeScope>
          <figcaption>
            <Stack gap={6}>
              <Row gap={8} justify="between"><Text weight="semibold">{name} <Text tone="muted">· {app}</Text></Text><Text size="xs" tone="faint" mono>{Object.keys(theme.vars).length} tokens</Text></Row>
              <Disclosure summary="Theme">
                <Code code={src.replace(/^import[^\n]*\n\n?/, '')} />
              </Disclosure>
            </Stack>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
