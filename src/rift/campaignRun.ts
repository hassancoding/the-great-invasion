/** Riftlands play loop entry. Full implementation in next commit. */
import { buildSector, W, H, type Phase } from "./campaignWorld";
import { loadMeta, todayKey } from "./meta";

export function startRiftlands(host: HTMLElement): () => void {
  const root = document.createElement("div");
  root.style.cssText = "width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#020617;color:#e0f2fe;font:600 16px system-ui;text-align:center;padding:24px;gap:12px";
  const meta = loadMeta();
  root.innerHTML = `<div style="font:800 42px system-ui;color:#fff">RIFTLANDS</div>
    <div style="color:#f5c96a">${meta.title} · Best ${meta.best}</div>
    <div style="color:#94a3b8;max-width:420px;line-height:1.5">Retention systems are live (daily seed, achievements, titles, medals). Full play canvas is shipping in the next push — refresh in a minute.</div>
    <div style="color:#64748b;font-size:13px">Daily ${todayKey()} · ${meta.achievements.length}/12 achievements</div>`;
  host.appendChild(root);
  return () => root.remove();
}
export type { Phase };
