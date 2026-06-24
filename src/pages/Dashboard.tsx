import { kernel, IRQ } from '../kernel/drumK';

// Seed the kernel with live Kentucky threats for the dashboard
kernel.raise(IRQ.REDISTRICT, {
  districtName: 'KY-3 Louisville Metro',
  shareDelta: 17.2,
  blackVotersAffected: 54000,
  severity: 'SEVERE',
  source: 'Resonator analysis',
});

kernel.raise(IRQ.PURGE, {
  county: 'Jefferson',
  challengeCount: 3847,
  deadline: '2026-09-15',
  source: 'Jefferson County Board of Elections',
});

kernel.raise(IRQ.LEGISLATIVE, {
  bill: 'KY HB 683',
  description: 'Voter roll challenge expansion',
  status: 'Committee — fast tracked',
  daysRemaining: 12,
});

const threats = [
  {
    irq: 'IRQ_3',
    module: 'Resonator',
    title: 'KY-3 redistricting — cracking detected',
    detail: '54,000 Black voters dispersed · D-score +17.2pts · Injunction brief ready',
    severity: 'SEVERE',
    color: '#A32D2D',
    bg: '#FCEBEB',
  },
  {
    irq: 'IRQ_2',
    module: 'Cadence',
    title: 'Jefferson County purge challenge',
    detail: '3,847 registrations challenged · Deadline Sep 15 · Canvassers needed',
    severity: 'HIGH',
    color: '#BA7517',
    bg: '#FAEEDA',
  },
  {
    irq: 'IRQ_1',
    module: 'Metronome',
    title: 'KY HB 683 — committee fast-track',
    detail: 'Voter roll challenge expansion · 12 days to floor vote',
    severity: 'ELEVATED',
    color: '#BA7517',
    bg: '#FAEEDA',
  },
];

const modules = [
  { name: 'The Resonator',   route: '/resonator',  desc: 'VRA Section 2 redistricting defense',       irq: 'IRQ_3', status: 'ACTIVE'  },
  { name: 'Cadence Swap',    route: '/cadence',    desc: 'Voter purge early warning',                 irq: 'IRQ_2', status: 'ACTIVE'  },
  { name: 'Echo Voice',      route: '/echo',       desc: 'Voice-first voter education',               irq: 'IRQ_6', status: 'BUILD'   },
  { name: 'Crypto Ledger',   route: '/ledger',     desc: 'Felony disenfranchisement clearance',       irq: 'IRQ_4', status: 'BUILD'   },
  { name: 'Metronome',       route: '/metronome',  desc: 'Election Day queue monitoring',             irq: 'IRQ_5', status: 'BUILD'   },
  { name: 'Gap Map',         route: '/gap-map',    desc: 'Coalition coverage intelligence',           irq: null,    status: 'BUILD'   },
];

export default function Dashboard() {
  const logs = kernel.getLogs();

  return (
    <div>
      <div className="cd-page-header">
        <h1 className="cd-page-title">Command Center</h1>
        <p className="cd-page-subtitle">drumK kernel — Louisville, KY · 2026 Election Cycle · {logs.length} kernel events</p>
      </div>

      {/* IRQ banner */}
      <div className="cd-irq-banner" style={{ marginBottom: '1.25rem' }}>
        <div className="cd-irq-dot" />
        <div className="cd-irq-text">
          3 active interrupts — IRQ_3 REDISTRICT critical · Jefferson County purge deadline 72 days
        </div>
        <div className="cd-irq-tag">drumK ACTIVE</div>
      </div>

      {/* Metrics */}
      <div className="cd-grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="cd-metric danger">
          <div className="cd-metric-val">3</div>
          <div className="cd-metric-lbl">Active IRQs</div>
        </div>
        <div className="cd-metric danger">
          <div className="cd-metric-val">54K</div>
          <div className="cd-metric-lbl">Voters at risk</div>
        </div>
        <div className="cd-metric warn">
          <div className="cd-metric-val">12d</div>
          <div className="cd-metric-lbl">To HB 683 vote</div>
        </div>
        <div className="cd-metric safe">
          <div className="cd-metric-val">Nov 3</div>
          <div className="cd-metric-lbl">Election Day</div>
        </div>
      </div>

      {/* Active threats */}
      <div className="cd-section-label">Active threats</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
        {threats.map((t, i) => (
          <div key={i} className="cd-card" style={{ borderLeft: `3px solid ${t.color}` }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <div style={{
                flexShrink: 0, marginTop: '2px',
                background: t.bg, color: t.color,
                borderRadius: '4px', padding: '2px 7px',
                fontSize: '11px', fontWeight: 600,
              }}>{t.irq}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '2px' }}>{t.title}</div>
                <div style={{ fontSize: '12px', color: '#666' }}>{t.detail}</div>
              </div>
              <div style={{
                flexShrink: 0,
                fontSize: '11px', fontWeight: 600,
                color: t.color,
              }}>{t.severity}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Defense modules */}
      <div className="cd-section-label">Defense modules</div>
      <div className="cd-grid-2">
        {modules.map((m, i) => (
          <div key={i} className="cd-card" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{m.name}</div>
              <div style={{
                fontSize: '10px', fontWeight: 600,
                padding: '2px 7px', borderRadius: '4px',
                background: m.status === 'ACTIVE' ? '#E1F5EE' : '#F0F0EC',
                color: m.status === 'ACTIVE' ? '#0F6E56' : '#888',
              }}>{m.status}</div>
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>{m.desc}</div>
            {m.irq && (
              <div style={{ fontSize: '11px', color: '#A32D2D', fontWeight: 500 }}>{m.irq}</div>
            )}
          </div>
        ))}
      </div>

      {/* Kernel log */}
      <div className="cd-section-label" style={{ marginTop: '1.5rem' }}>Kernel log</div>
      <div className="cd-card" style={{ fontFamily: 'monospace', fontSize: '12px' }}>
        {logs.slice(-6).map((l, i) => (
          <div key={i} style={{ padding: '3px 0', borderBottom: '0.5px solid #eee', color: '#555' }}>
            <span style={{ color: '#A32D2D', marginRight: '8px' }}>{l.event}</span>
            <span style={{ color: '#888', fontSize: '11px' }}>{new Date(l.ts).toLocaleTimeString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
