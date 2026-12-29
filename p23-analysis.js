/* Posesión 23 · Motor independiente de análisis NBA */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = n => Number(n).toFixed(1);
  let activeRequest = 0;

  function ensureUI() {
    if (document.getElementById('p23NewAnalysisModal')) return;
    const style = document.createElement('style');
    style.id = 'p23NewAnalysisStyles';
    style.textContent = `
      #p23NewAnalysisModal{position:fixed;inset:0;z-index:100000;background:rgba(4,10,13,.82);backdrop-filter:blur(9px);display:none;align-items:center;justify-content:center;padding:16px}
      #p23NewAnalysisModal.open{display:flex}#p23NewAnalysisModal .p23na-panel{width:min(100%,620px);max-height:min(90vh,760px);overflow:auto;background:linear-gradient(155deg,#172328,#0b1216);color:#edf3f1;border:1px solid rgba(139,177,165,.28);border-radius:18px;padding:22px;box-shadow:0 24px 80px #0009;font-family:inherit}
      #p23NewAnalysisModal .p23na-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}#p23NewAnalysisModal h2{font-size:20px;margin:0;color:#e8efec}#p23NewAnalysisModal .p23na-sub{font-size:12px;color:#9eafaa;margin-top:5px}#p23NewAnalysisModal .p23na-close{border:1px solid #53635f;background:#202d30;color:#e8efec;border-radius:10px;width:36px;height:36px;font-size:20px;cursor:pointer}
      #p23NewAnalysisModal .p23na-state{margin:20px 0 4px;padding:14px;border:1px solid #354b48;border-radius:12px;color:#b9c9c3;font-size:13px}#p23NewAnalysisModal .p23na-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-top:16px}#p23NewAnalysisModal .p23na-stat{padding:13px 8px;text-align:center;background:#111c20;border:1px solid #2d403d;border-radius:12px}#p23NewAnalysisModal .p23na-stat small{display:block;color:#91a49c;font-size:10px;letter-spacing:.06em}#p23NewAnalysisModal .p23na-stat strong{display:block;font-size:22px;margin-top:6px;color:#d9e8e1;font-variant-numeric:tabular-nums}#p23NewAnalysisModal .p23na-teams{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}#p23NewAnalysisModal .p23na-team{padding:13px;background:#111c20;border-radius:12px;border:1px solid #2d403d}#p23NewAnalysisModal .p23na-team b{display:block;font-size:12px;color:#aebdb7}#p23NewAnalysisModal .p23na-team strong{display:block;font-size:25px;margin-top:5px}#p23NewAnalysisModal .p23na-foot{font-size:11px;line-height:1.5;color:#81948c;margin-top:16px}#p23NewAnalysisModal .p23na-good{color:#83c5a0!important}
      @media(max-width:460px){#p23NewAnalysisModal{padding:9px}#p23NewAnalysisModal .p23na-panel{padding:16px;border-radius:15px}#p23NewAnalysisModal .p23na-grid{gap:6px}#p23NewAnalysisModal .p23na-stat strong{font-size:18px}}
    `;
    document.head.appendChild(style);
    const modal = document.createElement('div');
    modal.id = 'p23NewAnalysisModal';
    modal.innerHTML = `<section class="p23na-panel" role="dialog" aria-modal="true" aria-labelledby="p23naTitle"><div class="p23na-head"><div><div style="font-size:10px;letter-spacing:.16em;color:#9bb5aa;font-weight:800;margin-bottom:7px">POSESIÓN 23 · MOTOR DE ANÁLISIS</div><h2 id="p23naTitle">Análisis del encuentro</h2><div class="p23na-sub" id="p23naMatch"></div></div><button class="p23na-close" type="button" aria-label="Cerrar">×</button></div><div id="p23naContent" class="p23na-state">Preparando análisis…</div><p class="p23na-foot">Proyección estadística orientativa basada en registros local/visitante. No garantiza resultados. Los datos incompletos pueden impedir el cálculo.</p></section>`;
    document.body.appendChild(modal);
    const close = () => modal.classList.remove('open');
    modal.querySelector('.p23na-close').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  async function open(home, away, eventId = '', gameDate = '') {
    ensureUI();
    const modal = document.getElementById('p23NewAnalysisModal');
    const content = document.getElementById('p23naContent');
    document.getElementById('p23naMatch').textContent = `${away} vs. ${home}`;
    content.className = 'p23na-state';
    content.textContent = 'Consultando estadísticas de ambos equipos…';
    modal.classList.add('open');
    const requestId = ++activeRequest;
    try {
      const params = new URLSearchParams({home, away, eventId, gameDate});
      const response = await fetch(`/api/p23-analysis?${params.toString()}`, {cache:'no-store', headers:{Accept:'application/json'}});
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || `No se pudo consultar el análisis (${response.status}).`);
      if (requestId !== activeRequest) return;
      const p = result.projection;
      content.className = '';
      content.innerHTML = `<div class="p23na-grid"><div class="p23na-stat"><small>PROYECCIÓN LOCAL</small><strong>${fmt(p.home)}</strong></div><div class="p23na-stat"><small>TOTAL ESTIMADO</small><strong>${fmt(p.total)}</strong></div><div class="p23na-stat"><small>PROYECCIÓN VISITA</small><strong>${fmt(p.away)}</strong></div></div><div class="p23na-teams"><div class="p23na-team"><b>${esc(home)} · LOCAL</b><strong>${fmt(p.home)}</strong></div><div class="p23na-team"><b>${esc(away)} · VISITA</b><strong>${fmt(p.away)}</strong></div></div><div class="p23na-state">${esc(p.reading)}</div>`;
    } catch (error) {
      if (requestId !== activeRequest) return;
      content.className = 'p23na-state';
      content.textContent = `${error.message} Verifica que la ruta /api/p23-analysis esté desplegada y que Supabase permita consultar nba_team_stats.`;
    }
  }
  window.P23NewAnalysis = {open};
})();
