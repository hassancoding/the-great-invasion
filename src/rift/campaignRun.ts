/** Riftlands play loop + retention systems — see local src/rift/campaignRun.ts */
export function startRiftlands(host: HTMLElement): () => void {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#020617;color:#e0f2fe;font:600 18px system-ui;text-align:center;padding:24px';
  root.textContent = 'Loading Riftlands… refresh if this persists.';
  host.appendChild(root);
  // Fallback stub — full implementation pushed next
  return () => { root.remove(); };
}
