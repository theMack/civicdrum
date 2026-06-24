import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Resonator from './pages/Resonator';
import Cadence from './pages/Cadence';
import Echo from './pages/Echo';
import Ledger from './pages/Ledger';
import Metronome from './pages/Metronome';
import GapMap from './pages/GapMap';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"  element={<Dashboard />} />
          <Route path="resonator"  element={<Resonator />} />
          <Route path="cadence"    element={<Cadence />} />
          <Route path="echo"       element={<Echo />} />
          <Route path="ledger"     element={<Ledger />} />
          <Route path="metronome"  element={<Metronome />} />
          <Route path="gap-map"    element={<GapMap />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
