# civicDrum

**Coalition intelligence for the civil rights movement. Cooperatively owned by the community that uses it.**

> *"The assault on Black political power did not begin with the SAVE Act. It began on the boats that brought us here. And it has been continuous. We build a new, more advanced infrastructure — or we are left without it."*
> — J.P. McNealy, Founder

---

## What civicDrum is

civicDrum is a civic operating system for the voting rights coalition. It runs on **drumK** — a purpose-built civic kernel that manages the coalition's scarce resources (lawyer hours, organizer capacity, canvasser geography, legal bandwidth) the way an operating system manages a computer's.

When a Kentucky redistricting bill gets fast-tracked, drumK fires an interrupt. When a county clerk posts a voter challenge roster, drumK fires an interrupt. When a polling place wait time spikes on Election Day, drumK fires an interrupt. Each interrupt routes to the right organizations, surfaces the relevant legal history, and coordinates the response.

**civicDrum is not built for organizations. It is owned by the community.**

---

## The five defense modules

| Module | IRQ | Defense |
|--------|-----|---------|
| **The Resonator** | IRQ_3 | VRA Section 2 redistricting — Index of Dissimilarity mapping, Gingles analysis, injunction brief auto-draft |
| **Cadence Resource Swap** | IRQ_2 | Algorithmic voter purge early warning — challenge roster ingestion, canvasser dispatch |
| **Echo Unified Voice** | IRQ_6 | Voice-first voter education — address in, ballot out, read aloud. No literacy required. |
| **Cryptographic Ledger Core** | IRQ_4 | Felony disenfranchisement debt reconciliation — eligibility check, legal aid coordination, clearance receipt |
| **Metronome Thread Dispatcher** | IRQ_5 | Election Day queue monitoring — real-time wait times, comfort team dispatch, emergency hour extension filing |

---

## drumK kernel architecture

```
APPLICATION SPACE
  civicDrum Web  ·  Voice Guide  ·  SMS Alerts
        ↕ syscalls
KERNEL SPACE
  IRQ Controller · Threat Scheduler
  Crypto Key Rings · Federated Trust Store
  HAL Adapters (LegiScan · Census · LOJIC)
        ↕ abstracted I/O
HARDWARE LAYER
  Organizers · Lawyers · Canvassers · Donors
```

---

## Stack

- **Frontend:** React 18 · TypeScript · Vite
- **Backend:** Supabase (PostgreSQL + Edge Functions + pgvector)
- **Deployment:** AWS Amplify
- **AI:** Claude API — voice guide, injunction brief draft, threat analysis
- **GIS:** Leaflet · LOJIC bridge · Census TIGER/Line
- **Legislative:** LegiScan API · Open States API

---

## Getting started

```bash
git clone https://github.com/theMack/civicdrum
cd civicdrum
npm install
cp .env.example .env.local
npm run dev
```

---

## Cooperative governance

Founding member organizations hold voting seats on the governance board. No single entity controls the data. The cooperative charter is available on request.

---

*Built by J.P. McNealy · Louisville, KY · civicdrum.org*
