// ─── Mock data mirroring the Supabase schema from:
//   migrations/00000000000000_initial_schema.sql
//   migrations/20260527010000_events_table.sql
//   migrations/20260527020000_journal_entries.sql
//   migrations/20260612000000_recovery_sessions.sql
//   src/lib/analytics.ts  (EventName types)
//   src/lib/purchases.ts  (PRO_ENTITLEMENT = 'pro')
// ────────────────────────────────────────────────────────────────────────────

import { subDays, format } from '../utils/dateUtils';

// ── Profiles (public.profiles) ────────────────────────────────────────────
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type Goal = 'lose_fat' | 'build_muscle' | 'general_fitness' | 'mobility';
export type PreferredSplit = 'full_body' | 'upper_lower' | 'ppl' | 'bro_split';
export type MoodTag = 'off' | 'flat' | 'solid' | 'sharp';

export interface Profile {
  id: string;
  username: string;
  fitness_level: FitnessLevel;
  goal: Goal;
  preferred_split: PreferredSplit;
  onboarding_complete: boolean;
  created_at: string;
  training_days: number;
  is_pro: boolean; // from RevenueCat PRO_ENTITLEMENT = 'pro'
  last_active: string;
  streak_days: number;
}

// ── EventName (src/lib/analytics.ts) ─────────────────────────────────────
export type EventName =
  | 'signup'
  | 'onboarding_completed'
  | 'workout_started'
  | 'workout_completed'
  | 'replan_offered'
  | 'replan_accepted'
  | 'paywall_shown'
  | 'subscription_started'
  | 'prescription_shown'
  | 'prescription_outcome';

export interface AnalyticsEvent {
  id: string;
  user_id: string;
  username: string;
  event_name: EventName;
  properties: Record<string, string | number | boolean | null>;
  created_at: string;
}

// ── Workout sessions (public.workout_sessions) ────────────────────────────
export type EnergyLevel = 'low' | 'normal' | 'high';
export type WorkoutType = 'Upper Push' | 'Upper Pull' | 'Lower' | 'Full Body' | 'PPL Push' | 'PPL Pull' | 'PPL Legs' | 'Bro Split' | 'Ad Hoc';

export interface WorkoutSession {
  id: string;
  user_id: string;
  username: string;
  planned_date: string;
  completed_at: string | null;
  workout_type: WorkoutType;
  location: 'home' | 'gym';
  energy_level: EnergyLevel;
  completed: boolean;
  is_recovery: boolean; // from migration 20260612000000
}

// ── Daily check-ins (public.daily_checkins) ───────────────────────────────
export interface DailyCheckin {
  id: string;
  user_id: string;
  username: string;
  date: string;
  energy_score: number; // 1-5
  mood_tag: MoodTag | null;
  reflection: string | null;
  created_at: string;
}

// ── RevenueCat-aligned subscription tiers ────────────────────────────────
export type SubscriptionStatus = 'free' | 'trial' | 'pro' | 'churned' | 'cancelled';
export interface SubscriberRecord {
  user_id: string;
  username: string;
  status: SubscriptionStatus;
  product_id: string | null;
  mrr_usd: number;
  subscribed_at: string | null;
  cancelled_at: string | null;
  paywall_shown_count: number;
}

// ── Anomaly detection (derived from daily_checkins + workout_sessions) ───
export type AnomalySeverity = 'critical' | 'warning' | 'watch';
export type AnomalyType =
  | 'streak_drop'
  | 'consecutive_negative_mood'
  | 'energy_collapse'
  | 'churn_signal'
  | 'engagement_gap';

export interface SelfAwarenessAnomaly {
  id: string;
  user_id: string;
  username: string;
  anomaly_type: AnomalyType;
  severity: AnomalySeverity;
  detail: string;
  last_checkin_date: string;
  streak_before: number;
  streak_now: number;
  avg_mood_score: number; // 1-5 averaged
  flagged_at: string;
  reviewed: boolean;
}

// ── 30-day time-series for the dual chart ─────────────────────────────────
export interface DailyMetricPoint {
  date: string;
  label: string;
  physical_strain: number;   // completed workout count (normalized 0-100)
  mental_equilibrium: number; // avg energy_score * 20 (normalised 0-100)
  checkin_completion: number; // % of active users who checked in
  workout_completion: number; // % of planned sessions completed
}

// ═══════════════════════════════════════════════════════════════════════════
// DATA GENERATION
// ═══════════════════════════════════════════════════════════════════════════

function uid(prefix = 'u'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

const USERNAMES = [
  'alex_t','bjorn_r','chen_w','dan_m','elena_v','felix_k','grace_s','henry_p',
  'iris_l','jake_b','kira_o','luca_f','mia_c','noah_d','olivia_m','pete_j',
  'quinn_r','riley_a','sam_h','tara_n','ugo_e','vera_z','will_x','xena_q',
  'yuki_t','zoe_b','marco_d','anna_k','ben_s','clara_f',
];


// Generate 30 users
export const MOCK_PROFILES: Profile[] = USERNAMES.map((username, i) => {
  const daysAgo = Math.floor(Math.random() * 90) + 1;
  const isPro = i < 12; // ~40% pro penetration
  return {
    id: uid(),
    username,
    fitness_level: (['beginner','intermediate','advanced'] as FitnessLevel[])[i % 3],
    goal: (['lose_fat','build_muscle','general_fitness','mobility'] as Goal[])[i % 4],
    preferred_split: (['full_body','upper_lower','ppl','bro_split'] as PreferredSplit[])[i % 4],
    onboarding_complete: i > 2,
    created_at: subDays(new Date(), daysAgo).toISOString(),
    training_days: [3,4,5,6][i % 4],
    is_pro: isPro,
    last_active: subDays(new Date(), Math.floor(Math.random() * 7)).toISOString(),
    streak_days: Math.floor(Math.random() * 21),
  };
});

// Total registered vs active (last 7 days)
export const USER_STATS = {
  total_registered: 2841,
  active_7d: 1134,
  active_30d: 1987,
  dau_today: 312,
  mau: 1987,
  dau_mau_ratio: 15.7,
  new_signups_7d: 143,
  onboarding_completion_rate: 78.4,
};

// MRR from RevenueCat-style entitlements (PRO_ENTITLEMENT = 'pro')
export const REVENUE_STATS = {
  mrr_usd: 4218.00,
  mrr_change_pct: 12.3,
  total_pro_subscribers: 521,
  trial_users: 89,
  free_users: 2231,
  churned_this_month: 34,
  churn_rate_pct: 6.1,
  arpu_usd: 8.09,
  ltv_estimated: 48.54,
  paywall_conversion_pct: 18.6,
};

// DAU/MAU
export const ENGAGEMENT_STATS = {
  avg_mood_score_today: 3.4,
  avg_mood_score_7d: 3.1,
  mood_trend_pct: +9.7,
  checkin_completion_rate: 67.2,
  workout_completion_rate: 71.8,
  avg_streak_days: 8.3,
  prescription_follow_rate: 82.1,
};

// 30-day time series
export const DAILY_METRIC_SERIES: DailyMetricPoint[] = Array.from({ length: 30 }, (_, i) => {
  const d = subDays(new Date(), 29 - i);
  const dayOfWeek = d.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const baseStrain = isWeekend ? 40 + Math.random() * 20 : 60 + Math.random() * 30;
  const baseMood = 55 + Math.sin(i / 5) * 15 + (Math.random() - 0.5) * 10;
  return {
    date: d.toISOString().split('T')[0],
    label: format(d, 'MMM d'),
    physical_strain: Math.round(Math.min(100, Math.max(20, baseStrain))),
    mental_equilibrium: Math.round(Math.min(100, Math.max(20, baseMood))),
    checkin_completion: Math.round(55 + Math.random() * 30),
    workout_completion: Math.round(60 + Math.random() * 25),
  };
});

// Subscription funnel (free→trial→pro→churn)
export const SUBSCRIPTION_FUNNEL = [
  { stage: 'Registered', count: 2841, pct: 100 },
  { stage: 'Onboarded', count: 2229, pct: 78.4 },
  { stage: 'Workout ×3', count: 1641, pct: 57.8 },
  { stage: 'Paywall Shown', count: 987, pct: 34.7 },
  { stage: 'Trial Started', count: 334, pct: 11.8 },
  { stage: 'Pro Converted', count: 521, pct: 18.3 },
];

export const CHURN_BREAKDOWN = [
  { reason: 'Price', count: 14, pct: 41.2 },
  { reason: 'Missing Feature', count: 9, pct: 26.5 },
  { reason: 'Unused', count: 7, pct: 20.6 },
  { reason: 'Other', count: 4, pct: 11.8 },
];

// MRR trend (12 weeks)
export const MRR_TREND = Array.from({ length: 12 }, (_, i) => ({
  week: format(subDays(new Date(), (11 - i) * 7), 'MMM d'),
  mrr: Math.round(2800 + i * 130 + (Math.random() - 0.3) * 80),
  subscribers: Math.round(320 + i * 18 + (Math.random() - 0.3) * 12),
}));

// Self-awareness anomalies (from daily_checkins mood_tag patterns + streak drops)
export const SELF_AWARENESS_ANOMALIES: SelfAwarenessAnomaly[] = [
  {
    id: uid('a'),
    user_id: uid(),
    username: 'bjorn_r',
    anomaly_type: 'consecutive_negative_mood',
    severity: 'critical',
    detail: '5 consecutive "off" mood tags. Energy score avg 1.8/5 over 6 days.',
    last_checkin_date: subDays(new Date(), 1).toISOString().split('T')[0],
    streak_before: 14,
    streak_now: 0,
    avg_mood_score: 1.8,
    flagged_at: subDays(new Date(), 0).toISOString(),
    reviewed: false,
  },
  {
    id: uid('a'),
    user_id: uid(),
    username: 'mia_c',
    anomaly_type: 'streak_drop',
    severity: 'warning',
    detail: 'Streak dropped from 18 → 0 after missing 3 planned sessions.',
    last_checkin_date: subDays(new Date(), 3).toISOString().split('T')[0],
    streak_before: 18,
    streak_now: 0,
    avg_mood_score: 2.4,
    flagged_at: subDays(new Date(), 1).toISOString(),
    reviewed: false,
  },
  {
    id: uid('a'),
    user_id: uid(),
    username: 'felix_k',
    anomaly_type: 'energy_collapse',
    severity: 'warning',
    detail: 'Energy score dropped from 4.2 avg → 1.5 over 4 days. No workout sessions logged.',
    last_checkin_date: subDays(new Date(), 2).toISOString().split('T')[0],
    streak_before: 7,
    streak_now: 2,
    avg_mood_score: 1.5,
    flagged_at: subDays(new Date(), 1).toISOString(),
    reviewed: false,
  },
  {
    id: uid('a'),
    user_id: uid(),
    username: 'iris_l',
    anomaly_type: 'churn_signal',
    severity: 'warning',
    detail: 'Pro subscriber. No activity in 11 days. Last session: Upper Pull. Renewal in 4 days.',
    last_checkin_date: subDays(new Date(), 11).toISOString().split('T')[0],
    streak_before: 9,
    streak_now: 0,
    avg_mood_score: 2.8,
    flagged_at: subDays(new Date(), 0).toISOString(),
    reviewed: false,
  },
  {
    id: uid('a'),
    user_id: uid(),
    username: 'noah_d',
    anomaly_type: 'engagement_gap',
    severity: 'watch',
    detail: '14-day engagement gap post onboarding. Completed only 1 of 8 planned sessions.',
    last_checkin_date: subDays(new Date(), 14).toISOString().split('T')[0],
    streak_before: 1,
    streak_now: 0,
    avg_mood_score: 3.1,
    flagged_at: subDays(new Date(), 2).toISOString(),
    reviewed: false,
  },
  {
    id: uid('a'),
    user_id: uid(),
    username: 'kira_o',
    anomaly_type: 'consecutive_negative_mood',
    severity: 'watch',
    detail: '3 consecutive "flat" check-ins with declining energy (3→2→2).',
    last_checkin_date: subDays(new Date(), 1).toISOString().split('T')[0],
    streak_before: 5,
    streak_now: 4,
    avg_mood_score: 2.3,
    flagged_at: subDays(new Date(), 0).toISOString(),
    reviewed: true,
  },
  {
    id: uid('a'),
    user_id: uid(),
    username: 'dan_m',
    anomaly_type: 'streak_drop',
    severity: 'watch',
    detail: 'Streak reset from 11 → 0. Logged replan request twice last week.',
    last_checkin_date: subDays(new Date(), 5).toISOString().split('T')[0],
    streak_before: 11,
    streak_now: 0,
    avg_mood_score: 2.9,
    flagged_at: subDays(new Date(), 3).toISOString(),
    reviewed: true,
  },
];

// Live activity stream events (built from analytics.ts EventName union)
const STREAM_EVENT_TEMPLATES = [
  { template: (u: string) => `User @${u} completed workout "Upper Pull"`, type: 'workout_completed', color: 'sage' },
  { template: (u: string) => `User @${u} logged workout "PPL Legs"`, type: 'workout_completed', color: 'sage' },
  { template: (u: string) => `User @${u} submitted Reflection [Mood: Sharp]`, type: 'checkin', color: 'blue' },
  { template: (u: string) => `User @${u} submitted Reflection [Mood: Off]`, type: 'checkin', color: 'amber' },
  { template: (u: string) => `User @${u} completed Full Body session`, type: 'workout_completed', color: 'sage' },
  { template: (u: string) => `User @${u} → PRO tier activated via RevenueCat`, type: 'subscription_started', color: 'purple' },
  { template: (u: string) => `User @${u} hit paywall at session #3`, type: 'paywall_shown', color: 'amber' },
  { template: (u: string) => `User @${u} completed Replan [Energy: Low]`, type: 'replan_accepted', color: 'blue' },
  { template: (u: string) => `User @${u} started workout "Ad Hoc" [Gym]`, type: 'workout_started', color: 'sage' },
  { template: (u: string) => `User @${u} accepted coach prescription (RIR 2)`, type: 'prescription_outcome', color: 'sage' },
  { template: (u: string) => `User @${u} signed up → onboarding started`, type: 'signup', color: 'blue' },
  { template: (u: string) => `User @${u} completed onboarding [PPL · Gym · Advanced]`, type: 'onboarding_completed', color: 'sage' },
  { template: (u: string) => `User @${u} overrode prescription (weight ↑)`, type: 'prescription_outcome', color: 'amber' },
  { template: (u: string) => `User @${u} completed Recovery session [Mobility]`, type: 'workout_completed', color: 'blue' },
];

export interface StreamEvent {
  id: string;
  message: string;
  event_type: string;
  color: 'sage' | 'blue' | 'amber' | 'purple' | 'red';
  timestamp: Date;
  age_label: string;
}

export function generateStreamEvent(now = new Date()): StreamEvent {
  const template = STREAM_EVENT_TEMPLATES[Math.floor(Math.random() * STREAM_EVENT_TEMPLATES.length)];
  const user = USERNAMES[Math.floor(Math.random() * USERNAMES.length)];
  return {
    id: uid('ev'),
    message: template.template(user),
    event_type: template.type,
    color: template.color as StreamEvent['color'],
    timestamp: now,
    age_label: 'just now',
  };
}

export function getInitialStreamEvents(): StreamEvent[] {
  const events: StreamEvent[] = [];
  for (let i = 0; i < 18; i++) {
    const secsAgo = i * 14 + Math.floor(Math.random() * 10);
    const ts = new Date(Date.now() - secsAgo * 1000);
    const ev = generateStreamEvent(ts);
    const mins = Math.floor(secsAgo / 60);
    const secs = secsAgo % 60;
    ev.age_label = mins > 0 ? `${mins}m ${secs}s ago` : `${secs}s ago`;
    events.push(ev);
  }
  return events;
}

// Retention cohort (from metrics_cohorts view)
export const RETENTION_COHORTS = [
  { cohort_week: 'Jun 2', reached_session_3: 89, d7_returners: 61, d7_retention_pct: 68.5 },
  { cohort_week: 'May 26', reached_session_3: 74, d7_returners: 49, d7_retention_pct: 66.2 },
  { cohort_week: 'May 19', reached_session_3: 91, d7_returners: 64, d7_retention_pct: 70.3 },
  { cohort_week: 'May 12', reached_session_3: 68, d7_returners: 44, d7_retention_pct: 64.7 },
  { cohort_week: 'May 5',  reached_session_3: 82, d7_returners: 57, d7_retention_pct: 69.5 },
];

// Infrastructure ping status
export interface ServicePing {
  name: string;
  status: 'operational' | 'degraded' | 'down';
  latency_ms: number;
  last_checked: string;
}

export const INFRASTRUCTURE_PINGS: ServicePing[] = [
  { name: 'Supabase Auth', status: 'operational', latency_ms: 42, last_checked: new Date().toISOString() },
  { name: 'Database', status: 'operational', latency_ms: 18, last_checked: new Date().toISOString() },
  { name: 'RevenueCat Webhooks', status: 'operational', latency_ms: 87, last_checked: new Date().toISOString() },
  { name: 'Ollama Environment', status: 'operational', latency_ms: 124, last_checked: new Date().toISOString() },
  { name: 'Edge Functions', status: 'operational', latency_ms: 56, last_checked: new Date().toISOString() },
  { name: 'Sentry', status: 'operational', latency_ms: 31, last_checked: new Date().toISOString() },
];

// Workout split distribution (for User Analytics)
export const SPLIT_DISTRIBUTION = [
  { split: 'PPL', count: 812, pct: 28.6, color: '#87A96B' },
  { split: 'Upper/Lower', count: 694, pct: 24.4, color: '#60A5FA' },
  { split: 'Full Body', count: 581, pct: 20.5, color: '#A78BFA' },
  { split: 'Bro Split', count: 467, pct: 16.4, color: '#F59E0B' },
  { split: 'Ad Hoc', count: 287, pct: 10.1, color: '#EF4444' },
];

export const GOAL_DISTRIBUTION = [
  { goal: 'Build Muscle', count: 1108, pct: 39.0, color: '#87A96B' },
  { goal: 'Lose Fat', count: 796, pct: 28.0, color: '#60A5FA' },
  { goal: 'General Fitness', count: 654, pct: 23.0, color: '#A78BFA' },
  { goal: 'Mobility', count: 283, pct: 10.0, color: '#F59E0B' },
];


