import { Outlet, NavLink } from 'react-router-dom';
import { 
  Activity, Map, Shield, Volume2, 
  Lock, Clock, MapPin, Menu, X
} from 'lucide-react';
import { useState } from 'react';
import './Layout.css';

const nav = [
  { to: '/dashboard',  label: 'Command',     icon: Activity,  irq: null      },
  { to: '/resonator',  label: 'Resonator',   icon: Map,       irq: 'IRQ_3'   },
  { to: '/cadence',    label: 'Cadence',     icon: Shield,    irq: 'IRQ_2'   },
  { to: '/echo',       label: 'Echo Voice',  icon: Volume2,   irq: 'IRQ_6'   },
  { to: '/ledger',     label: 'Ledger',      icon: Lock,      irq: 'IRQ_4'   },
  { to: '/metronome',  label: 'Metronome',   icon: Clock,     irq: 'IRQ_5'   },
  { to: '/gap-map',    label: 'Gap Map',     icon: MapPin,    irq: null       },
];

export default function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="cd-shell">
      <aside className={`cd-sidebar${open ? ' open' : ''}`}>
        <div className="cd-brand">
          <span className="cd-drum">●</span>
          <span className="cd-name">civicDrum</span>
          <button className="cd-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <nav className="cd-nav" aria-label="Main navigation">
          {nav.map(({ to, label, icon: Icon, irq }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `cd-nav-item${isActive ? ' active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
              {irq && <span className="cd-irq-badge">{irq}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="cd-kernel-status">
          <span className="cd-pulse" aria-hidden="true" />
          <span>drumK online</span>
        </div>
      </aside>

      <div className="cd-main">
        <header className="cd-topbar">
          <button className="cd-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <span className="cd-topbar-title">Louisville, KY  ·  2026 Election Cycle</span>
        </header>
        <main className="cd-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
