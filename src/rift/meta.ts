/** Persistent progression — achievements, daily challenge, titles, sector medals. */

export type AchievementId =
  | 'first_blood'
  | 'first_well'
  | 'sector_clear'
  | 'campaign_clear'
  | 'no_hit_sector'
  | 'combo_20'
  | 'combo_50'
  | 'slayer_50'
  | 'slayer_150'
  | 'daily_clear'
  | 'star_collector'
  | 'three_in_a_row';

export type AchievementDef = {
  id: AchievementId;
  title: string;
  desc: string;
};

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_blood', title: 'First Blood', desc: 'Slay any foe' },
  { id: 'first_well', title: 'Well Warden', desc: 'Stabilize your first Well' },
  { id: 'sector_clear', title: 'Frontline', desc: 'Clear any sector' },
  { id: 'campaign_clear', title: 'Spire Reclaimed', desc: 'Finish all five sectors' },
  { id: 'no_hit_sector', title: 'Untouched', desc: 'Clear a sector without taking damage' },
  { id: 'combo_20', title: 'Rift Rhythm', desc: 'Reach a 20x combo' },
  { id: 'combo_50', title: 'Storm of Blades', desc: 'Reach a 50x combo' },
  { id: 'slayer_50', title: 'Rift Hunter', desc: 'Slay 50 foes in one run' },
  { id: 'slayer_150', title: 'Dominion Breaker', desc: 'Slay 150 foes in one run' },
  { id: 'daily_clear', title: 'Daily Vanguard', desc: 'Clear today’s Daily Rift' },
  { id: 'star_collector', title: 'Constellation', desc: 'Earn 12 stars in one campaign' },
  { id: 'three_in_a_row', title: 'Hold the Line', desc: 'Clear 3 sectors without dying' },
];

export type MetaState = {
  best: number;
  dailyBest: number;
  dailyDate: string;
  totalKills: number;
  totalRuns: number;
  campaignClears: number;
  sectorClears: number;
  achievements: AchievementId[];
  sectorMedals: number[];
  streak: number;
  bestStreak: number;
  title: string;
};

const META_KEY = 'riftlands-meta-v2';
const BEST_KEY = 'riftlands-best-v1';

export function todayKey(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

/** Deterministic daily seed from UTC date string. */
export function dailySeed(date = todayKey()): number {
  let h = 2166136261;
  for (let i = 0; i < date.length; i++) {
    h ^= date.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function loadMeta(): MetaState {
  const empty: MetaState = {
    best: 0,
    dailyBest: 0,
    dailyDate: '',
    totalKills: 0,
    totalRuns: 0,
    campaignClears: 0,
    sectorClears: 0,
    achievements: [],
    sectorMedals: [0, 0, 0, 0, 0],
    streak: 0,
    bestStreak: 0,
    title: 'Recruit',
  };
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MetaState>;
      const state: MetaState = { ...empty, ...parsed };
      if (!Array.isArray(state.achievements)) state.achievements = [];
      if (!Array.isArray(state.sectorMedals) || state.sectorMedals.length < 5) {
        state.sectorMedals = [0, 0, 0, 0, 0];
      }
      if (!state.best) {
        state.best = Number(localStorage.getItem(BEST_KEY) || 0);
      }
      if (state.dailyDate !== todayKey()) {
        state.dailyBest = 0;
        state.dailyDate = todayKey();
      }
      state.title = titleFrom(state);
      return state;
    }
    empty.best = Number(localStorage.getItem(BEST_KEY) || 0);
  } catch {
    /* ignore */
  }
  return empty;
}

export function saveMeta(state: MetaState) {
  state.title = titleFrom(state);
  try {
    localStorage.setItem(META_KEY, JSON.stringify(state));
    localStorage.setItem(BEST_KEY, String(state.best));
  } catch {
    /* ignore */
  }
}

function titleFrom(state: MetaState): string {
  if (state.achievements.includes('campaign_clear') && state.achievements.includes('combo_50')) {
    return 'Rift Sovereign';
  }
  if (state.achievements.includes('campaign_clear')) return 'Well Guardian';
  if (state.achievements.includes('star_collector')) return 'Starforged';
  if (state.achievements.includes('no_hit_sector')) return 'Untouched Blade';
  if (state.achievements.includes('daily_clear')) return 'Daily Vanguard';
  if (state.sectorClears >= 10) return 'Siege Veteran';
  if (state.sectorClears >= 3) return 'Frontliner';
  if (state.achievements.includes('first_well')) return 'Warden Initiate';
  if (state.achievements.includes('first_blood')) return 'Rift Recruit';
  return 'Recruit';
}

export function unlockAchievement(state: MetaState, id: AchievementId): boolean {
  if (state.achievements.includes(id)) return false;
  state.achievements.push(id);
  state.title = titleFrom(state);
  return true;
}

export function medalForSector(hitsTaken: number, playerHp: number, maxHp: number): number {
  if (hitsTaken === 0) return 3;
  if (playerHp >= maxHp - 1) return 2;
  return 1;
}

export function rankFlavor(score: number, best: number): string {
  if (best <= 0) return 'NEW RECORD';
  if (score >= best) return 'NEW RECORD';
  const pct = Math.round((score / best) * 100);
  if (pct >= 90) return `TOP ${100 - Math.min(9, Math.floor((best - score) / Math.max(1, best / 20)))}% RUN`;
  if (pct >= 70) return 'STRONG RUN';
  if (pct >= 40) return 'KEEP PUSHING';
  return 'ONE MORE TRY';
}

export function achievementLabel(id: AchievementId): string {
  return ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id;
}
