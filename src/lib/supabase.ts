/**
 * Supabase client for civicDrum
 * Pattern: onAuthStateChange as sole auth source (getSession() hangs in Amplify)
 * Plain fetch() for data queries, not supabase.from() chaining
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL  as string;
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          type: string;
          city: string;
          state: string;
          contact_email: string | null;
          is_founding_member: boolean;
          created_at: string;
        };
      };
      threat_events: {
        Row: {
          id: string;
          irq_type: string;
          module: string;
          state: string;
          description: string;
          severity: string;
          status: string;
          payload: Record<string, unknown>;
          created_at: string;
          resolved_at: string | null;
        };
      };
      voter_purge_alerts: {
        Row: {
          id: string;
          county_fips: string;
          county_name: string;
          challenge_count: number;
          deadline: string;
          status: string;
          canvassers_dispatched: number;
          created_at: string;
        };
      };
      redistricting_analyses: {
        Row: {
          id: string;
          district_name: string;
          state: string;
          d_score_current: number;
          d_score_proposed: number;
          black_share_current: number;
          black_share_proposed: number;
          irq_fired: boolean;
          brief_generated: boolean;
          created_at: string;
        };
      };
      coalition_coverage: {
        Row: {
          id: string;
          organization_id: string;
          county_fips: string;
          activity_type: string;
          active: boolean;
          updated_at: string;
        };
      };
    };
  };
};
