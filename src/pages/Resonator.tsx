import { calculateDissimilarityIndex, detectCracking } from '../modules/resonator';

const current = [
  { id: 'WestEnd_A',  name: 'West End (Russell/Parkland)',  total: 42000,  black: 31000, white: 9000  },
  { id: 'WestEnd_B',  name: 'West End (Portland/Shawnee)', total: 38000,  black: 27000, white: 9000  },
  { id: 'Newburg',    name: 'Newburg-Okolona',              total: 55000,  black: 28000, white: 24000 },
  { id: 'SouthLou',   name: 'South Louisville',             total: 65000,  black: 12000, white: 50000 },
  { id: 'Downtown',   name: 'Downtown / NuLu',              total: 28000,  black: 8000,  white: 18000 },
  { id: 'EastEnd',    name: 'East Louisville',              total: 95000,  black: 8000,  white: 83000 },
  { id: 'Bullitt',    name: 'Bullitt County (partial)',     total: 45000,  black: 800,   white: 42000 },
];

const proposed = [
  { id: 'WestEnd_A',  name: 'West End A (moved to KY-2)',   total: 42000,  black: 10000, white: 30000 },
  { id: 'WestEnd_B',  name: 'West End B (moved to KY-2)',   total: 38000,  black: 9000,  white: 27000 },
  { id: 'Newburg',    name: 'Newburg-Okolona (diluted)',     total: 55000,  black: 15000, white: 37000 },
  { id: 'SouthLou',   name: 'South Louisville',             total: 65000,  black: 12000, white: 50000 },
  { id: 'Downtown',   name: 'Downtown / NuLu',              total: 28000,  black: 5000,  white: 21000 },
  { id: 'EastEnd',    name: 'East Louisville',              total: 95000,  black: 8000,  white: 83000 },
  { id: 'Rural',      name: 'Rural expansion',              total: 110000, black: 1800,  white: 106000},
];

const dCurrent  = calculateDissimilarityIndex(current);
const dProposed = calculateDissimilarityIndex(proposed);
const cracking  = detectCracking(current, proposed);

export default function Resonator() {
  return (
    <div>
      <div className="cd-page-header">
        <h1 className="cd-page-title">The Resonator</h1>
        <p className="cd-page-subtitle">VRA Section 2 redistricting defense · IRQ_3 · KY-3 Louisville Metro</p>
      </div>

      {cracking.irqFired && (
        <div className="cd-irq-banner">
          <div className="cd-irq-dot" />
          <div className="cd-irq-text">
            IRQ_3 fired — {cracking.blackVotersRemoved.toLocaleString()} Black voters dispersed ·
            Black share {cracking.current.blackShare}% → {cracking.proposed.blackShare}% ·
            {cracking.severity.label}
          </div>
          <div className="cd-irq-tag">REDISTRICT</div>
        </div>
      )}

      <div className="cd-grid-4">
        <div className="cd-metric">
          <div className="cd-metric-val" style={{ color: '#185FA5' }}>{cracking.current.blackShare}%</div>
          <div className="cd-metric-lbl">Current Black share</div>
        </div>
        <div className="cd-metric danger">
          <div className="cd-metric-val">{cracking.proposed.blackShare}%</div>
          <div className="cd-metric-lbl">Proposed Black share</div>
        </div>
        <div className="cd-metric danger">
          <div className="cd-metric-val">-{cracking.shareDelta}pts</div>
          <div className="cd-metric-lbl">Voting share lost</div>
        </div>
        <div className="cd-metric danger">
          <div className="cd-metric-val">{(cracking.blackVotersRemoved / 1000).toFixed(0)}K</div>
          <div className="cd-metric-lbl">Voters dispersed</div>
        </div>
      </div>

      <div className="cd-grid-2">
        <div className="cd-card">
          <div className="cd-section-label">Current map · D-score {dCurrent.D_pct}%</div>
          {current.map((p) => {
            const pct = parseFloat((p.black / p.total * 100).toFixed(1));
            return (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 0', borderBottom: '0.5px solid #eee' }}>
                <div style={{ fontSize: '12px', color: '#555', width: '180px', flexShrink: 0 }}>{p.name}</div>
                <div style={{ flex: 1, height: '10px', background: '#F0EFE8', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: '#185FA5', borderRadius: '2px' }} />
                </div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#185FA5', minWidth: '38px', textAlign: 'right' }}>{pct}%</div>
              </div>
            );
          })}
        </div>

        <div className="cd-card">
          <div className="cd-section-label">Proposed map · D-score {dProposed.D_pct}%</div>
          {proposed.map((p) => {
            const pct = parseFloat((p.black / p.total * 100).toFixed(1));
            const orig = current.find(c => c.id === p.id);
            const origPct = orig ? parseFloat((orig.black / orig.total * 100).toFixed(1)) : pct;
            const dropped = pct < origPct - 2;
            return (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 0', borderBottom: '0.5px solid #eee' }}>
                <div style={{ fontSize: '12px', color: '#555', width: '180px', flexShrink: 0 }}>{p.name}</div>
                <div style={{ flex: 1, height: '10px', background: '#F0EFE8', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: dropped ? '#A32D2D' : '#185FA5', borderRadius: '2px' }} />
                </div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: dropped ? '#A32D2D' : '#185FA5', minWidth: '38px', textAlign: 'right' }}>{pct}%</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="cd-card" style={{ marginTop: '1rem' }}>
        <div className="cd-section-label">Gingles three-part test</div>
        {[
          ['1. Minority sufficiently large and geographically compact', true, `Black share ${cracking.current.blackShare}% > 25% coalition threshold`],
          ['2. Minority politically cohesive',                          true, 'Documented in Jefferson County election history'],
          ['3. White bloc voting defeats minority-preferred candidate',  true, 'Racially polarized voting documented'],
        ].map(([label, met, evidence], i) => (
          <div key={i} style={{ padding: '6px 0', borderBottom: i < 2 ? '0.5px solid #eee' : 'none' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <span style={{ color: met ? '#0F6E56' : '#A32D2D', fontWeight: 600, fontSize: '13px' }}>{met ? '✓' : '✗'}</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 500 }}>{label as string}</div>
                <div style={{ fontSize: '12px', color: '#666' }}>{evidence as string}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="cd-card" style={{ marginTop: '1rem', borderLeft: '3px solid #A32D2D' }}>
        <div className="cd-section-label">Recommendation</div>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#A32D2D', marginBottom: '6px' }}>
          DRAFT_INJUNCTION · IMMEDIATE
        </div>
        <div style={{ fontSize: '13px', color: '#444', marginBottom: '10px' }}>
          VRA Section 2 violation threshold exceeded. All three Gingles preconditions satisfied under current map.
          Auto-drafting preliminary injunction for Western District of Kentucky.
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {[
            'File emergency motion for preliminary injunction',
            'Request temporary restraining order to halt map enactment',
            'Alert NAACP Legal Defense Fund and ACLU Voting Rights Project',
            'Document all affected precincts with population data',
          ].map((step, i) => (
            <div key={i} style={{ fontSize: '12px', color: '#555', display: 'flex', gap: '8px' }}>
              <span style={{ color: '#A32D2D', fontWeight: 600 }}>{i + 1}.</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
