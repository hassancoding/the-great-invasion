/** Riftlands play loop + retention systems. */
import {
loadMeta, saveMeta, unlockAchievement, medalForSector, rankFlavor,
dailySeed, todayKey, achievementLabel, type MetaState, type AchievementId,
} from "./meta";
import {
buildSector, rects, W, H, GRAV,
type Phase, type RunMode, type Player, type Sector,
} from "./campaignWorld";
export function startRiftlands(host: HTMLElement): () => void {
const canvas = document.createElement("canvas");
canvas.style.cssText = "width:100%;height:100%;display:block;background:#020617";
canvas.tabIndex = 0;
host.appendChild(canvas);
const ctx = canvas.getContext("2d")!;
const keys = new Set<string>();
let holdWell = false;
const touch = { left: false, right: false, jump: false, atk: false, dash: false, well: false };
const bg = new Image(); bg.src = "/assets/menu/bg.jpg";
const heroImg = new Image(); heroImg.src = "/assets/menu/hero.png";
let phase: Phase = "menu";
let mode: RunMode = "campaign";
let sectorI = 0, sectorSeed = 0, camX = 0, time = 0, score = 0, combo = 0, comboT = 0, maxCombo = 0;
let stars = 0, well = 0, killed = 0, hitsTaken = 0, sectorHits = 0, revives = 1, adT = 0;
let banner = "", bannerT = 0, menuFocus = 0;
let sector: Sector = buildSector(0);
let meta: MetaState = loadMeta();
let best = meta.best;
let unlockQueue: string[] = [];
let floatScores: { x: number; y: number; text: string; life: number }[] = [];
const player: Player = {
x: 80, y: 200, vx: 0, vy: 0, w: 36, h: 62, hp: 5, max: 5,
face: 1, on: false, jumps: 0, dash: 0, atk: 0, atkKind: 0, inv: 0, anim: 0, coyote: 0, buf: 0,
};
function grant(id: AchievementId) {
if (unlockAchievement(meta, id)) {
unlockQueue.push(achievementLabel(id));
banner = "★ " + achievementLabel(id);
bannerT = 2.2;
saveMeta(meta);
}
}
function persist(won: boolean) {
if (score > best) best = score;
if (mode === "campaign") meta.best = Math.max(meta.best, score);
else { meta.dailyDate = todayKey(); meta.dailyBest = Math.max(meta.dailyBest, score); }
meta.totalKills += killed;
if (!won) meta.streak = 0;
saveMeta(meta);
}
function resetRun() {
sectorI = 0;
sectorSeed = mode === "daily" ? dailySeed() : 0;
sector = buildSector(0, sectorSeed, mode === "daily");
Object.assign(player, { x: 90, y: 200, vx: 0, vy: 0, hp: 5, face: 1, dash: 0, atk: 0, inv: 0, jumps: 0 });
score = killed = hitsTaken = sectorHits = stars = maxCombo = 0;
revives = 1; meta.totalRuns += 1; unlockQueue = []; floatScores = [];
combo = well = camX = 0;
banner = mode === "daily" ? "DAILY RIFT" : sector.name;
bannerT = 2.4;
saveMeta(meta);
}
function nextSector() {
const medal = medalForSector(sectorHits, player.hp, player.max);
stars += medal;
score += 1000 + sectorI * 250 + medal * 200;
meta.sectorClears += 1; meta.streak += 1;
meta.bestStreak = Math.max(meta.bestStreak, meta.streak);
meta.sectorMedals[sectorI] = Math.max(meta.sectorMedals[sectorI] || 0, medal);
grant("first_well"); grant("sector_clear");
if (sectorHits === 0) grant("no_hit_sector");
if (meta.streak >= 3) grant("three_in_a_row");
if (stars >= 12) grant("star_collector");
const starTxt = medal === 3 ? "★★★ PERFECT" : medal === 2 ? "★★ ALMOST GOLD — 0 hits next for ★★★" : "★ CLEAR";
if (mode === "daily") {
  banner = starTxt; bannerT = 2.6;
  phase = "win"; grant("daily_clear"); persist(true); return;
}
if (sectorI >= 4) {
  banner = starTxt; bannerT = 2.6;
  phase = "win"; meta.campaignClears += 1; grant("campaign_clear"); persist(true); return;
}
sectorI += 1; sectorHits = 0;
sector = buildSector(sectorI, sectorSeed, false);
player.x = 90; player.y = 180; player.vx = 0; player.vy = 0;
player.hp = Math.min(player.max, player.hp + 1);
well = 0; banner = starTxt + "  →  " + sector.name; bannerT = 2.8; saveMeta(meta);
}
function hurt(n: number) {
if (player.inv > 0 || phase !== "play") return;
player.hp -= n; hitsTaken++; sectorHits++; combo = 0;
player.inv = 0.8; player.vy = -280; player.vx = -player.face * 220;
well = Math.max(0, well - 0.35);
if (player.hp <= 0) { player.hp = 0; meta.streak = 0; persist(false); phase = "dead"; }
}
function startMode(m: RunMode) {
  mode = m; phase = "play"; resetRun();
  try {
    if (!localStorage.getItem("riftlands-tip-v1")) {
      banner = "A/D move · Space jump · J light · K heavy · Shift dash · Hold E on Well";
      bannerT = 4.5;
      localStorage.setItem("riftlands-tip-v1", "1");
    }
  } catch { /* ignore */ }
}
function dailyEndsIn(): string {
  const now = new Date();
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0);
  const ms = Math.max(0, end - now.getTime());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h}h ${m}m left`;
}
function share() {
const medalStars = "★".repeat(Math.min(3, Math.max(1, stars || 1)));
const text = `Riftlands ${mode === "daily" ? "Daily" : "Campaign"} — ${score.toLocaleString()} pts · ${medalStars} · ${meta.title}\n${sector.name} · ${killed} slain · max ${maxCombo}x\nCan you beat my run?`;
const url = "https://the-great-invasion.vercel.app";
if (navigator.share) navigator.share({ title: "Riftlands — The Great Invasion", text, url }).catch(() => undefined);
else { navigator.clipboard?.writeText(text + "\n" + url).catch(() => undefined); banner = "Score copied — challenge a friend"; bannerT = 1.8; }
}
