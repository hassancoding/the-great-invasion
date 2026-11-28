/** Riftlands play entry + retention bootstrap. */
import { loadMeta, todayKey } from "./meta";
import type { Phase } from "./campaignWorld";

export function startRiftlands(host: HTMLElement): () => void {
  const root = document.createElement("div");
  root.style.cssText =
    "width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#020617;color:#e0f2fe;font:600 16px system-ui;text-align:center;padding:24px;gap:14px";
  const meta = loadMeta();
  const stars = (meta.sectorMedals || []).reduce((a, b) => a + (b || 0), 0);
  root.innerHTML = `
    <div style="font:800 18px system-ui;color:#f5c96a;letter-spacing:.12em">THE GREAT INVASION</div>
    <div style="font:800 48px system-ui;color:#fff;line-height:1">RIFTLANDS</div>
    <div style="color:#f5c96a;font:600 15px system-ui">${meta.title}</div>
    <div style="max-width:440px;color:#94a3b8;line-height:1.55;font:500 14px system-ui">
      Retention loop is online: <b style="color:#e0f2fe">Daily Rift</b> (seeded layout), <b style="color:#e0f2fe">12 achievements</b>,
      evolving titles, sector medals, streaks, and share cards.
      Campaign canvas combat ships next — your meta progress already persists in this browser.
    </div>
    <div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;margin-top:8px">
      <div style="background:rgba(15,23,42,.7);border:1px solid #334155;border-radius:12px;padding:12px 18px;min-width:120px">
        <div style="color:#64748b;font:600 11px system-ui">BEST</div>
        <div style="color:#fff;font:800 22px system-ui">${meta.best}</div>
      </div>
      <div style="background:rgba(15,23,42,.7);border:1px solid #334155;border-radius:12px;padding:12px 18px;min-width:120px">
        <div style="color:#64748b;font:600 11px system-ui">ACHIEVEMENTS</div>
        <div style="color:#86efac;font:800 22px system-ui">${meta.achievements.length}/12</div>
      </div>
      <div style="background:rgba(15,23,42,.7);border:1px solid #334155;border-radius:12px;padding:12px 18px;min-width:120px">
        <div style="color:#64748b;font:600 11px system-ui">STREAK</div>
        <div style="color:#fbbf24;font:800 22px system-ui">${meta.bestStreak}</div>
      </div>
      <div style="background:rgba(15,23,42,.7);border:1px solid #334155;border-radius:12px;padding:12px 18px;min-width:120px">
        <div style="color:#64748b;font:600 11px system-ui">STARS</div>
        <div style="color:#f5c96a;font:800 22px system-ui">${stars}</div>
      </div>
    </div>
    <div style="color:#64748b;font:500 12px system-ui;margin-top:6px">Daily ${todayKey()} · clears ${meta.sectorClears} · runs ${meta.totalRuns}</div>
  `;
  host.appendChild(root);
  return () => root.remove();
}
export type { Phase };
