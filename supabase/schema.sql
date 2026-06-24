-- civicDrum schema
-- African Village Supabase project: vctwodqmyrukatmpexkt
-- All tables prefixed cd_ to coexist with African Village tables
-- Run in Supabase SQL Editor

-- ─── Organizations ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cd_organizations (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                text NOT NULL,
  type                text NOT NULL,
  city                text NOT NULL DEFAULT 'Louisville',
  state               text NOT NULL DEFAULT 'KY',
  contact_email       text,
  is_founding_member  boolean DEFAULT false,
  county_fips         text DEFAULT '21111',
  created_at          timestamptz DEFAULT now()
);

-- ─── Threat Events (IRQ log) ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cd_threat_events (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  irq_type      text NOT NULL,
  module        text NOT NULL,
  state         text NOT NULL DEFAULT 'KY',
  county_fips   text,
  description   text NOT NULL,
  severity      text NOT NULL,
  status        text NOT NULL DEFAULT 'active',
  payload       jsonb DEFAULT '{}',
  created_at    timestamptz DEFAULT now(),
  resolved_at   timestamptz
);

-- ─── Voter Purge Alerts ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cd_voter_purge_alerts (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  county_fips           text NOT NULL,
  county_name           text NOT NULL,
  challenge_count       integer NOT NULL DEFAULT 0,
  deadline              date NOT NULL,
  source                text,
  status                text NOT NULL DEFAULT 'active',
  canvassers_dispatched integer DEFAULT 0,
  voters_restored       integer DEFAULT 0,
  created_at            timestamptz DEFAULT now()
);

-- ─── Redistricting Analyses ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cd_redistricting_analyses (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  district_name           text NOT NULL,
  state                   text NOT NULL DEFAULT 'KY',
  d_score_current         numeric(6,4),
  d_score_proposed        numeric(6,4),
  black_share_current     numeric(5,2),
  black_share_proposed    numeric(5,2),
  black_voters_affected   integer,
  gingles_met             boolean DEFAULT false,
  irq_fired               boolean DEFAULT false,
  brief_generated         boolean DEFAULT false,
  brief_text              text,
  created_at              timestamptz DEFAULT now()
);

-- ─── Coalition Coverage (Gap Map) ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cd_coalition_coverage (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id   uuid REFERENCES cd_organizations(id),
  county_fips       text NOT NULL,
  precinct_id       text,
  activity_type     text NOT NULL,
  active            boolean DEFAULT true,
  volunteers        integer DEFAULT 0,
  updated_at        timestamptz DEFAULT now()
);

-- ─── Echo Voice Sessions (anonymous analytics) ────────────────────────────────
CREATE TABLE IF NOT EXISTS cd_echo_sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  precinct_id   text,
  county_fips   text DEFAULT '21111',
  items_heard   integer DEFAULT 0,
  completed     boolean DEFAULT false,
  created_at    timestamptz DEFAULT now()
);

-- ─── RLS Policies ─────────────────────────────────────────────────────────────

ALTER TABLE cd_organizations          ENABLE ROW LEVEL SECURITY;
ALTER TABLE cd_threat_events          ENABLE ROW LEVEL SECURITY;
ALTER TABLE cd_voter_purge_alerts     ENABLE ROW LEVEL SECURITY;
ALTER TABLE cd_redistricting_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cd_coalition_coverage     ENABLE ROW LEVEL SECURITY;
ALTER TABLE cd_echo_sessions          ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_threats"
  ON cd_threat_events FOR SELECT
  USING (true);

CREATE POLICY "public_read_redistricting"
  ON cd_redistricting_analyses FOR SELECT
  USING (true);

CREATE POLICY "public_read_purge_alerts"
  ON cd_voter_purge_alerts FOR SELECT
  USING (true);

CREATE POLICY "insert_echo_sessions"
  ON cd_echo_sessions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "authenticated_read_coverage"
  ON cd_coalition_coverage FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_read_orgs"
  ON cd_organizations FOR SELECT
  USING (auth.role() = 'authenticated');

-- ─── Seed data — Louisville founding threats ──────────────────────────────────

INSERT INTO cd_threat_events (irq_type, module, state, county_fips, description, severity, payload)
VALUES
  ('IRQ_3', 'Resonator', 'KY', '21111',
   'KY-3 Louisville Metro redistricting — cracking detected. 54,000 Black voters dispersed. D-score +17.2pts.',
   'SEVERE',
   '{"district": "KY-3", "black_voters_affected": 54000, "d_score_delta": 17.2, "gingles_met": true}'::jsonb),

  ('IRQ_2', 'Cadence', 'KY', '21111',
   'Jefferson County voter roll challenge — 3,847 registrations challenged. Deadline September 15, 2026.',
   'HIGH',
   '{"challenge_count": 3847, "deadline": "2026-09-15", "source": "Jefferson County Board of Elections"}'::jsonb),

  ('IRQ_1', 'Metronome', 'KY', '21111',
   'KY HB 683 voter roll challenge expansion bill — committee fast-track. 12 days to floor vote.',
   'ELEVATED',
   '{"bill": "KY HB 683", "status": "committee_fast_track", "days_to_vote": 12}'::jsonb);

INSERT INTO cd_voter_purge_alerts (county_fips, county_name, challenge_count, deadline, source)
VALUES ('21111', 'Jefferson', 3847, '2026-09-15', 'Jefferson County Board of Elections registrar agenda');

INSERT INTO cd_redistricting_analyses
  (district_name, state, d_score_current, d_score_proposed, black_share_current, black_share_proposed, black_voters_affected, gingles_met, irq_fired)
VALUES
  ('KY-3 Louisville Metro', 'KY', 0.5773, 0.3727, 31.2, 14.0, 54000, true, true);