/* ===== BEGIN p23-functional-screens ===== */

(function(){
 const $=id=>document.getElementById(id);
 const fullNames={"ATL":"Atlanta Hawks","BOS":"Boston Celtics","BKN":"Brooklyn Nets","CHA":"Charlotte Hornets","CHI":"Chicago Bulls","CLE":"Cleveland Cavaliers","DAL":"Dallas Mavericks","DEN":"Denver Nuggets","DET":"Detroit Pistons","GS":"Golden State Warriors","GSW":"Golden State Warriors","HOU":"Houston Rockets","IND":"Indiana Pacers","LAC":"Los Angeles Clippers","LAL":"Los Angeles Lakers","MEM":"Memphis Grizzlies","MIA":"Miami Heat","MIL":"Milwaukee Bucks","MIN":"Minnesota Timberwolves","NOP":"New Orleans Pelicans","NY":"New York Knicks","NYK":"New York Knicks","OKC":"Oklahoma City Thunder","ORL":"Orlando Magic","PHI":"Philadelphia 76ers","PHX":"Phoenix Suns","POR":"Portland Trail Blazers","SAC":"Sacramento Kings","SAS":"San Antonio Spurs","SA":"San Antonio Spurs","TOR":"Toronto Raptors","UTA":"Utah Jazz","WAS":"Washington Wizards"};
 const logoFile={"Atlanta Hawks":"atlanta-hawks-logo-footylogos.png","Boston Celtics":"boston-celtics-logo-footylogos (1).png","Brooklyn Nets":"brooklyn-nets-logo-footylogos.png","Charlotte Hornets":"charlotte-hornets-logo-footylogos.png","Chicago Bulls":"chicago-bulls-logo-footylogos.png","Cleveland Cavaliers":"cleveland-cavaliers-logo-footylogos.png","Dallas Mavericks":"dallas-mavericks-logo-footylogos (1).png","Denver Nuggets":"denver-nuggets-logo-footylogos (1).png","Detroit Pistons":"detroit-pistons-logo-footylogos.png","Golden State Warriors":"golden-state-warriors-logo-footylogos.png","Houston Rockets":"houston-rockets-logo-footylogos.png","Indiana Pacers":"indiana-pacers-logo-footylogos.png","Los Angeles Clippers":"los-angeles-clippers-logo-footylogos.png","Los Angeles Lakers":"los-angeles-lakers-logo-footylogos.png","Memphis Grizzlies":"memphis-grizzlies-logo-footylogos.png","Miami Heat":"miami-heat-logo-footylogos.png","Milwaukee Bucks":"milwaukee-bucks-logo-footylogos.png","Minnesota Timberwolves":"minnesota-timberwolves-logo-footylogos.png","New Orleans Pelicans":"new-orleans-pelicans-logo-footylogos.png","New York Knicks":"new-york-knicks-logo-footylogos.png","Oklahoma City Thunder":"oklahoma-city-thunder-logo-footylogos.png","Orlando Magic":"orlando-magic-logo-footylogos.png","Philadelphia 76ers":"philadelphia-76ers-logo-footylogos.png","Phoenix Suns":"phoenix-suns-logo-footylogos.png","Portland Trail Blazers":"portland-trail-blazers-logo-footylogos.png","Sacramento Kings":"sacramento-kings-logo-footylogos.png","San Antonio Spurs":"san-antonio-spurs-logo-footylogos.png","Toronto Raptors":"toronto-raptors-logo-footylogos.png","Utah Jazz":"utah-jazz-logo-footylogos.png","Washington Wizards":"washington-wizards-logo-footylogos.png"};
 function localDate(d){return new Intl.DateTimeFormat('es-MX',{timeZone:'America/Monterrey',weekday:'long',day:'2-digit',month:'short'}).format(d).replace('.','').toUpperCase()}
 function localTime(d){return new Intl.DateTimeFormat('es-MX',{timeZone:'America/Monterrey',hour:'numeric',minute:'2-digit',hour12:true}).format(d)}
 
function showScreen(s) {
  if (s === 'access') s = 'login';
  const screens = {
    home: 'p23Home',
    players: 'p23PlayerLab',
    history: 'p23History',
    login: 'p23Calculator' // aquí vive solo el panel de acceso/admin
  };
  Object.entries(screens).forEach(([key, id]) => {
    const el = $(id);
    if (el) el.hidden = s !== key;
  });
  document.querySelectorAll('#p23Bottom button[data-screen], #p23TopNav button[data-screen], [data-p23-tab]').forEach((b) => {
    const key = b.dataset.screen || b.dataset.p23Tab;
    const active = key === s || (key === 'access' && s === 'login');
    b.classList.toggle('active', active);
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-current', active ? 'page' : 'false');
  });
  if (s === 'history') loadP23History();
  if (s === 'players') initPlayerLab();
  if (s === 'login') {
    setTimeout(() => {
      const target = $('nbaVipAccess') || $('nbaVipLogin') || $('nbaVipEmail');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  } else {
    const screen = $(screens[s] || 'p23Home');
    if (screen) screen.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
 async function loadP23History(force = false) {
  const host = $('p23HistoryCards');
  if (!host) return;
  if (host.dataset.loading === '1') return;
  if (!force && host.dataset.loaded === '1' && Number(host.dataset.loadedAt || 0) > Date.now() - 120000) return;

  host.dataset.loading = '1';
  if (host.dataset.loaded !== '1') host.textContent = 'Consultando historial registrado…';

  try {
    const response = await fetch('/api/history?limit=100', {
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload?.error || `HTTP ${response.status}`);
    }

    host.dataset.loaded = '1';
    host.dataset.loadedAt = String(Date.now());
    delete host.dataset.loading;

    const rows = Array.isArray(payload?.rows) ? payload.rows : [];
    if (!rows.length) {
      host.className = 'p23h-empty';
      host.textContent = 'Aún no hay partidos con proyección y marcador real registrados en nba_p23_predictions.';
      return;
    }

    const pick = r => {
      const ph = Number(r.projected_home), pa = Number(r.projected_away);
      const ah = Number(r.actual_home), aa = Number(r.actual_away);
      if (![ph, pa, ah, aa].every(Number.isFinite) || ph === pa || ah === aa) return null;
      return (ph > pa) === (ah > aa);
    };

    const wins = rows.filter(r => pick(r) === true).length;
    const losses = rows.filter(r => pick(r) === false).length;
    const decided = wins + losses;
    const pct = decided ? Math.round((wins / decided) * 100) : 0;

    if ($('p23WeekStat')) $('p23WeekStat').textContent = wins + '-' + losses;
    if ($('p23YesterdayStat')) $('p23YesterdayStat').textContent = '—';
    if ($('p23AccuracyStat')) $('p23AccuracyStat').textContent = pct + '%';
    if ($('p23AccuracyRing')) $('p23AccuracyRing').style.setProperty('--pct', pct + '%');

    const logos = typeof logoFile === 'object' && logoFile ? logoFile : {};
    const teamAbbr = {
      'Atlanta Hawks': 'atl', 'Boston Celtics': 'bos', 'Brooklyn Nets': 'bkn', 'Charlotte Hornets': 'cha',
      'Chicago Bulls': 'chi', 'Cleveland Cavaliers': 'cle', 'Dallas Mavericks': 'dal', 'Denver Nuggets': 'den',
      'Detroit Pistons': 'det', 'Golden State Warriors': 'gs', 'Houston Rockets': 'hou', 'Indiana Pacers': 'ind',
      'Los Angeles Clippers': 'lac', 'Los Angeles Lakers': 'lal', 'Memphis Grizzlies': 'mem', 'Miami Heat': 'mia',
      'Milwaukee Bucks': 'mil', 'Minnesota Timberwolves': 'min', 'New Orleans Pelicans': 'no', 'New York Knicks': 'ny',
      'Oklahoma City Thunder': 'okc', 'Orlando Magic': 'orl', 'Philadelphia 76ers': 'phi', 'Phoenix Suns': 'phx',
      'Portland Trail Blazers': 'por', 'Sacramento Kings': 'sac', 'San Antonio Spurs': 'sa', 'Toronto Raptors': 'tor',
      'Utah Jazz': 'utah', 'Washington Wizards': 'wsh'
    };
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
    const teamLogo = name => {
      const file = logos[name];
      const abbr = teamAbbr[name];
      const local = file ? `./assets/nba/${encodeURIComponent(file)}` : '';
      const fallback = abbr ? `https://a.espncdn.com/i/teamlogos/nba/500/${abbr}.png` : '';
      const src = local || fallback;
      if (!src) return '';
      return `<img class="p23h-team-logo" src="${src}" ${local && fallback ? `data-fallback="${fallback}"` : ''} alt="" loading="lazy" decoding="async" onerror="if(this.dataset.fallback){this.src=this.dataset.fallback;this.removeAttribute('data-fallback')}else{this.hidden=true}">`;
    };

    const render = () => {
      const f = $('p23HistoryFilter')?.value || 'all';
      const filtered = rows.filter(r => f === 'all' || (f === 'win' ? pick(r) === true : pick(r) === false));
      host.className = 'p23h-list';
      host.innerHTML = filtered.map(r => {
        const ok = pick(r);
        const date = new Date(r.game_date || r.created_at);
        const home = r.home_team || 'LOCAL';
        const away = r.away_team || 'VISITA';
        const ph = Number(r.projected_home) || 0;
        const pa = Number(r.projected_away) || 0;
        const actualMargin = Number(r.actual_home) - Number(r.actual_away);
        const projectedMargin = ph - pa;
        const dev = (projectedMargin < 0 ? -actualMargin : actualMargin) - Math.abs(projectedMargin);
        const plotX = Math.max(14, Math.min(206, 110 + dev * 3.2));
        const devText = (dev > 0 ? '+' : '') + dev.toFixed(1) + ' pts';
        const devMeaning = Math.abs(dev) < 0.05 ? 'EN LÍNEA CON LA PROYECCIÓN' : dev > 0 ? 'MARGEN REAL MAYOR AL PROYECTADO' : 'MARGEN REAL MENOR AL PROYECTADO';
        const gradId = 'p23d-' + String(r.id || date.getTime()).replace(/[^a-zA-Z0-9_-]/g, '');
        return `<article class="p23h-card p23h-card-pro ${ok === true ? 'win' : ok === false ? 'loss' : 'pending'}"><div class="p23h-cardtop p23h-cardtop-compare"><time>${isNaN(date) ? 'NBA' : date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' }).toUpperCase()}</time><div class="p23h-scoreboard"><div class="p23h-scorehead"><span></span><span>Marcador real</span><span>Proyección</span></div><div class="p23h-score-row"><div class="p23h-team p23h-home">${teamLogo(home)}<span>${esc(home)}</span></div><strong>${esc(r.actual_home)}</strong><b>${ph.toFixed(1)}</b></div><div class="p23h-score-row"><div class="p23h-team p23h-away">${teamLogo(away)}<span>${esc(away)}</span></div><strong>${esc(r.actual_away)}</strong><b>${pa.toFixed(1)}</b></div></div><span class="p23h-result">${ok === null ? '—' : ok ? '✓ WIN' : '× LOSS'}</span></div><div class="p23h-margin p23h-deviation"><div class="p23h-margin-head"><span>DESVIACIÓN DEL MARGEN</span><b>${devText} · ${devMeaning}</b></div><svg class="p23h-margin-curve p23h-deviation-curve" viewBox="0 0 220 58" role="img" aria-label="Desviación de ${devText} entre margen real y margen proyectado. Escala de menos 30 a más 30 puntos"><defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#83b7a5" stop-opacity=".34"/><stop offset="1" stop-color="#83b7a5" stop-opacity=".025"/></linearGradient></defs><path d="M14 38 C42 38 58 8 110 8 C162 8 178 38 206 38 L206 42 L14 42 Z" fill="url(#${gradId})"/><path d="M14 38 C42 38 58 8 110 8 C162 8 178 38 206 38" fill="none" stroke="#83a997" stroke-width="1.5"/><path d="M14 42 H206" stroke="currentColor" stroke-opacity=".38" stroke-width="1"/><path d="M14 39 V46 M46 39 V46 M78 39 V46 M110 35 V47 M142 39 V46 M174 39 V46 M206 39 V46" stroke="currentColor" stroke-opacity=".42" stroke-width="1"/><path d="M110 5 V43" stroke="currentColor" stroke-opacity=".48" stroke-dasharray="2 3"/><path d="M${plotX.toFixed(1)} 5 V43" stroke="${Math.abs(dev) < 0.05 ? '#83a997' : dev > 0 ? '#b18b57' : '#b87579'}" stroke-width="2.2"/><circle cx="${plotX.toFixed(1)}" cy="8" r="4" fill="${Math.abs(dev) < 0.05 ? '#83a997' : dev > 0 ? '#b18b57' : '#b87579'}" stroke="var(--p23-panel)" stroke-width="1.5"/><g fill="currentColor" fill-opacity=".82" font-size="7" text-anchor="middle"><text x="14" y="56">−30</text><text x="46" y="56">−20</text><text x="78" y="56">−10</text><text x="110" y="56">0</text><text x="142" y="56">+10</text><text x="174" y="56">+20</text><text x="206" y="56">+30</text></g></svg><div class="p23h-margin-labels"><span>MENOS PUNTOS</span><span>DESVIACIÓN EN PUNTOS</span><span>MÁS PUNTOS</span></div></div></article>`;
      }).join('') || 'No hay registros para este filtro.';
    };

    render();
    const filter = $('p23HistoryFilter');
    if (filter && filter.dataset.bound !== '1') {
      filter.dataset.bound = '1';
      filter.addEventListener('change', render);
    }
  } catch (e) {
    delete host.dataset.loading;
    host.className = 'p23h-empty';
    host.textContent = 'No se pudo consultar el historial. Se volverá a intentar automáticamente.';
    console.warn('P23 history:', e);
  }
}
/* PLAYER LAB — Top 30 por puntos + promedios individuales de temporada. */
function initPlayerLab(force=false){
 const results=$('p23PlayerResults'),status=$('p23PlayerStatus'),refresh=$('p23PlayerRefresh');
 if(!results||!status||!refresh)return;
 if(results.dataset.loading==='1')return;
 if(!force&&results.dataset.loaded==='1'&&Number(results.dataset.loadedAt||0)>Date.now()-1800000)return;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rows=p=>p?.data?.leaders||p?.leaders||p?.data?.players||p?.players||(Array.isArray(p?.data)?p.data:Array.isArray(p)?p:[]);
 const playerId=x=>String(x?.player?.id ?? x?.player_id ?? x?.id ?? '');
 const fmt=v=>{const n=Number(v);return v==null||v===''||!Number.isFinite(n)?'—':n.toFixed(1)};
 const nameOf=x=>x?.player?.name||x?.player_name||x?.name||'Jugador NBA';
 const seasonAverage=payload=>{
  const list=Array.isArray(payload?.data)?payload.data:Array.isArray(payload?.averages)?payload.averages:payload?.data?[payload.data]:payload?[payload]:[];
  if(!list.length)return null;
  const seasonNow=Number(new Date().getFullYear());
  return list.find(x=>Number(x.season)===seasonNow)||list.slice().sort((a,b)=>Number(b.season||0)-Number(a.season||0))[0];
 };
 async function loadLeaders(){
  if(!window.P23Api?.getNbaPlayerLeaders||!window.P23Api?.getNbaPlayerSeasonAverages){
   status.textContent='No está disponible la conexión de PLAYER LAB.';
   results.innerHTML='<div class="p23-history-note">Falta una función de P23Api para consultar estadísticas.</div>';return;
  }
  results.dataset.loading='1';refresh.disabled=true;status.textContent='Cargando TOP 30 y promedios individuales…';
  results.innerHTML='<div class="p23pl-loading">Consultando estadísticas de los jugadores…</div>';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
  try{
   const points=await window.P23Api.getNbaPlayerLeaders('pts',30,controller.signal);
   const players=rows(points).slice(0,30);
   if(!players.length)throw new Error('El proveedor no devolvió líderes de puntos.');
   const averages=new Map();let cursor=0,completed=0;
   // Máximo cinco consultas simultáneas; cada promedio queda cacheado en el proxy.
   async function worker(){
    while(cursor<players.length){
     const p=players[cursor++],id=playerId(p);
     if(!id){completed++;continue;}
     try{
      const payload=await window.P23Api.getNbaPlayerSeasonAverages(id,controller.signal);
      const avg=seasonAverage(payload);
      if(avg)averages.set(id,avg);
     }catch(err){console.warn('[PlayerLab] Promedios no disponibles para',nameOf(p),err);}
     completed++;
     status.textContent=`Cargando promedios individuales… ${completed}/${players.length}`;
    }
   }
   await Promise.all(Array.from({length:Math.min(5,players.length)},worker));
   results.innerHTML='<div class="p23pl-table-wrap"><table class="p23pl-table"><thead><tr><th>#</th><th>JUGADOR</th><th>EQUIPO</th><th>PTS</th><th>REB</th><th>AST</th><th>GP</th></tr></thead><tbody>'+players.map((p,i)=>{
    const id=playerId(p),avg=averages.get(id)||null;
    const team=p.team?.abbreviation||p.team_abbreviation||p.team?.name||'—';
    const pts=avg?.pts??p.value;
    const gp=avg?.games_played??avg?.gp??p.games_played??p.gp;
    return `<tr><td><b class="p23pl-rank">${esc(p.rank||i+1)}</b></td><td><strong>${esc(nameOf(p))}</strong></td><td>${esc(team)}</td><td><b>${fmt(pts)}</b></td><td>${fmt(avg?.reb)}</td><td>${fmt(avg?.ast)}</td><td>${esc(gp??'—')}</td></tr>`;
   }).join('')+'</tbody></table></div><p class="p23pl-foot">TOP 30 por puntos · PTS, REB, AST y GP corresponden a los promedios individuales de temporada. Fuente: Big Balls Data.</p>';
   const found=averages.size;
   status.textContent=`TOP ${players.length} · ${found} de ${players.length} jugadores con promedios individuales.`;
   results.dataset.loaded='1';results.dataset.loadedAt=String(Date.now());
  }catch(e){
   console.error('[PlayerLab]',e);delete results.dataset.loaded;delete results.dataset.loadedAt;
   const msg=e?.name==='AbortError'?'La consulta tardó demasiado. Se volverá a intentar automáticamente.':(e?.message||'No se pudo cargar la clasificación.');
   status.textContent=msg;results.innerHTML='<div class="p23-history-note">'+esc(msg)+'</div>';
  }finally{clearTimeout(timer);delete results.dataset.loading;refresh.disabled=false;}
 }
 if(refresh.dataset.bound!=='1'){
  refresh.dataset.bound='1';refresh.addEventListener('click',()=>{delete results.dataset.loaded;delete results.dataset.loadedAt;loadLeaders();});
 }
 if(!results.dataset.loaded)loadLeaders();
}
window.P23InitPlayerLab=initPlayerLab;
 

function buildShell() {
  const header = document.querySelector('body>header'),
    main = document.querySelector('body>main'),
    featured = $('nbaFeaturedSection');
  if (!header || !main) return;

  const headerInner = header.querySelector(':scope > div');
  const brand = header.querySelector('.p23-header-brand');
  if (brand) brand.style.display = 'flex';

  // Selector dual oscuro/claro: por defecto inicia en negro elegante.
  let savedTheme = 'dark';
  try { savedTheme = localStorage.getItem('p23-theme') === 'light' ? 'light' : 'dark'; } catch (e) {}
  document.documentElement.setAttribute('data-p23-theme', savedTheme);
  document.documentElement.dataset.theme = savedTheme;

  const themeToggle = document.querySelector('[data-p23-theme-toggle]') || $('p23ThemeToggle');
  if (themeToggle && themeToggle.dataset.bound !== '1') {
    themeToggle.dataset.bound = '1';
    const syncIcon = (t) => {
      const icon = themeToggle.querySelector('[data-theme-icon], .p23-theme-thumb');
      if (icon) icon.textContent = t === 'dark' ? '☾' : '☀';
      themeToggle.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', t === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
      themeToggle.title = t === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
    };
    syncIcon(savedTheme);
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-p23-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-p23-theme', next);
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('p23-theme', next); } catch (e) {}
      syncIcon(next);
    });
  }

  if (!$('p23Home')) {
    const home = document.createElement('section');
    home.id = 'p23Home';
    home.innerHTML = `<div id="p23Hero"><h2>𝗛𝗼𝘆 𝗵𝗮𝘆 𝗽𝗮𝗿𝘁𝗶𝗱𝗼𝘀.<br>𝗧𝗲 𝗱𝗶𝗴𝗼 𝗱𝗼𝗻𝗱𝗲 𝗲𝘀𝘁𝗮 𝗲𝗹<span>𝗩𝗔𝗟𝗢𝗥</span></h2><p>— My Very Best - Michael Jordan.</p></div><div id="p23DayLine"><span>🏀 HOY - <b id="p23Today"></b></span><small id="p23GameCount">Consultando partidos…</small></div><div id="p23GameList"><div class="p23-history-note">Consultando cartelera NBA…</div></div><div id="p23SlateStatus">📊 Análisis basado en datos · <strong>Cartelera ESPN</strong></div><section id="p23About" aria-labelledby="p23AboutTitle"><div class="p23-about-kicker">QUIÉNES SOMOS</div><h2 id="p23AboutTitle">Somos<br>Posesión <span>23</span></h2><div class="p23-about-rule"></div><p class="p23-about-lead">Inteligencia aplicada al baloncesto. Análisis independiente basado en datos, contexto competitivo y lectura de mercado.</p><p>POSESIÓN 23 integra estadísticas de rendimiento, proyecciones propias y referencias del mercado para ofrecer una lectura más completa de cada encuentro. El objetivo no es anticipar certezas: es identificar escenarios, medir probabilidades y distinguir cuándo los números respaldan una oportunidad.</p><div class="p23-pipeline-card" role="region" aria-label="Arquitectura del modelo estadístico Posesión 23"><div class="p23-pipe-header"><span class="p23-pipe-badge">ARQUITECTURA DEL MODELO</span><span class="p23-pipe-version">MOTOR v2.3</span></div><div class="p23-pipe-steps"><div class="p23-pipe-row"><div class="p23-pipe-num">01</div><div class="p23-pipe-info"><div class="p23-pipe-title">Variables de Ritmo y Eficiencia</div><div class="p23-pipe-desc">Pace ajustado, ORtg / DRtg local-visita, fatiga B2B y bajas confirmadas.</div></div><div class="p23-pipe-tag">INPUTS</div></div><div class="p23-pipe-row"><div class="p23-pipe-num">02</div><div class="p23-pipe-info"><div class="p23-pipe-title">Distribución Probabilística</div><div class="p23-pipe-desc">Simulación de margen esperado y desviación estándar por posesión.</div></div><div class="p23-pipe-tag">N(&mu;, &sigma;&sup2;)</div></div><div class="p23-pipe-row p23-pipe-row--accent"><div class="p23-pipe-num">03</div><div class="p23-pipe-info"><div class="p23-pipe-title">Filtro de Valor vs. Consenso</div><div class="p23-pipe-desc">Comparación contra apertura/cierre para aislar ventaja estadística real.</div></div><div class="p23-pipe-tag p23-pipe-tag--edge">+EV / EDGE</div></div></div></div><div class="p23-about-values"><article><div class="p23-value-head"><span class="p23-check">✓</span>Metodología</div><ul><li>✓ Estadística contextualizada</li><li>✓ Proyecciones y escenarios</li><li>✓ Evaluación frente al mercado</li></ul></article><article><div class="p23-value-head"><span class="p23-cross">×</span>Principios</div><ul><li>× No prometemos resultados</li><li>× No presentamos certezas</li><li>× No ocultamos la incertidumbre</li></ul></article></div><div class="p23-about-quote"><span>“</span><em>My Very Best</em><small>— Michael Jordan</small></div><button class="p23-about-cta" type="button" data-screen="login">EXPLORAR ANÁLISIS <span>→</span></button></section>`;
    header.after(home);

    const calc = document.createElement('section');
    calc.id = 'p23Calculator';
    calc.hidden = true;
    calc.append(main);
    const adminPanel = $('nbaAdminPanel');
    if (adminPanel) { adminPanel.classList.add('p23-admin-relocated'); calc.append(adminPanel); }
    home.after(calc);

    const hist = document.createElement('section');
    hist.id = 'p23History';
    hist.hidden = true;
    hist.innerHTML = `<div class="p23h-heading"><div><h2>HISTORIAL</h2><p>Tus resultados recientes</p><i></i></div><label class="p23h-filter">▽ <select id="p23HistoryFilter"><option value="all">Todo</option><option value="win">WIN</option><option value="loss">LOSS</option></select></label></div><div class="p23h-stats"><article><span>▦</span><small>Esta semana</small><strong id="p23WeekStat">—</strong><div class="p23h-meter"><i id="p23WeekMeter"></i></div></article><article><span>◷</span><small>Ayer</small><strong id="p23YesterdayStat">—</strong><div class="p23h-meter dual"><i id="p23YesterdayMeter"></i></div></article><article><span>◎</span><small>Acierto</small><strong id="p23AccuracyStat">—</strong><div class="p23h-ring" id="p23AccuracyRing"></div></article></div><section id="p23ManualHistoryForm" class="p23-manual-history"><div class="p23-mh-head"><div><small>REGISTRO ADMINISTRATIVO</small><h3>Cargar partido al historial</h3><p>Registra la proyección y después el marcador final. Los valores quedan guardados como fueron capturados.</p></div><span>🏀</span></div><div class="p23-mh-teams"><label><span class="p23-mh-shield" id="p23MhHomeBadge">LOC</span><small>EQUIPO LOCAL</small><select id="p23MhHome"></select></label><label class="p23-mh-vs">VS</label><label><span class="p23-mh-shield" id="p23MhAwayBadge">VIS</span><small>EQUIPO VISITANTE</small><select id="p23MhAway"></select></label></div><label class="p23-mh-date">FECHA DEL PARTIDO<input id="p23MhDate" type="date"></label><div class="p23-mh-grid"><fieldset><legend>PROYECCIÓN P23</legend><label>Local<input id="p23MhProjHome" type="number" min="0" step="0.1" placeholder="Ej. 105.5"></label><label>Visitante<input id="p23MhProjAway" type="number" min="0" step="0.1" placeholder="Ej. 107.2"></label></fieldset><fieldset><legend>RESULTADO REAL</legend><label>Local<input id="p23MhRealHome" type="number" min="0" step="1" placeholder="Ej. 108"></label><label>Visitante<input id="p23MhRealAway" type="number" min="0" step="1" placeholder="Ej. 112"></label></fieldset></div><button type="button" id="p23MhSave">GUARDAR EN HISTORIAL</button><p id="p23MhStatus" role="status">Selecciona los equipos y captura los cuatro valores.</p></section><div id="p23HistoryCards" class="p23h-empty">El historial aparecerá cuando existan proyecciones guardadas y marcadores reales registrados. No mostraremos resultados de ejemplo.</div><button id="p23HistoryMore" class="p23h-more" hidden>Ver todo el historial⌄</button><button id="p23HistoryRefresh" class="p23h-refresh" type="button" aria-label="Actualizar historial" title="Actualizar">↻</button>`;
    calc.after(hist);

 const manualHistoryForm = $('p23ManualHistoryForm');
const adminForms = $('nbaAdminForms') || $('nbaAdminPanel');
if (manualHistoryForm) {
  manualHistoryForm.classList.add('p23-admin-history-in-admin');
  if (adminForms) {
    adminForms.append(manualHistoryForm);
  } else {
    manualHistoryForm.hidden = true;
  }
}

const syncAdminVisibility = () => {
  const isAdmin = Boolean(
    window.P23IsAdmin === true ||
    document.body.classList.contains('p23-is-admin') ||
    document.documentElement.dataset.p23Admin === '1'
  );
  document.body.classList.toggle('p23-is-admin', isAdmin);
  const form = $('p23ManualHistoryForm');
  const panel = $('nbaAdminPanel');
  if (form) form.hidden = !isAdmin;
  if (panel && !isAdmin) panel.dataset.p23Locked = '1';
};
syncAdminVisibility();
window.addEventListener('p23-auth-change', syncAdminVisibility);
window.addEventListener('p23-vip-status', syncAdminVisibility);
    const playerLab = document.createElement('section');
    playerLab.id = 'p23PlayerLab';
    playerLab.hidden = true;
    playerLab.innerHTML = `<div class="p23pl-head"><div><small>PLAYER PERFORMANCE · DATA LAB</small><h2>PLAYER <span>LAB</span></h2><p>Estadísticas individuales basadas en los últimos 19 partidos.</p></div><b>23</b></div><div class="p23pl-toolbar"><div><small>TOP 30 · LÍDERES DE LA NBA</small><p id="p23PlayerStatus" role="status">Cargando clasificación NBA…</p></div><button id="p23PlayerRefresh" type="button" aria-label="Actualizar clasificación" title="Actualizar">↻</button></div><div id="p23PlayerResults" class="p23pl-results p23pl-leaderboard" aria-live="polite"></div><div id="p23PlayerDetail" class="p23pl-detail" hidden><div class="p23pl-player-title"><div><small>ANÁLISIS INDIVIDUAL</small><h3 id="p23PlayerName">—</h3><p id="p23PlayerMeta">NBA · Temporada 2026</p></div><span>19 JUEGOS</span></div><div class="p23pl-metrics" id="p23PlayerMetrics"></div><div class="p23pl-table-wrap"><table class="p23pl-table"><thead><tr><th>FECHA</th><th>RIVAL</th><th>PTS</th><th>REB</th><th>AST</th><th>3PM</th><th>PRA</th></tr></thead><tbody id="p23PlayerLogs"></tbody></table></div><p class="p23pl-foot">Datos de temporada regular. Las estadísticas son descriptivas y no garantizan resultados.</p></div>`;
    hist.after(playerLab);
  }

  if (!$('p23Bottom')) {
    const bottom = document.createElement('nav');
    bottom.id = 'p23Bottom';
    bottom.setAttribute('aria-label', 'Navegación móvil');
    bottom.innerHTML =
      '<button class="active" data-screen="home"><span class="p23-bottom-icon">⌂</span><span>INICIO</span></button>' +
      '<button data-screen="players"><span class="p23-bottom-icon">◉</span><span>PLAYERS</span></button>' +
      '<button data-screen="history"><span class="p23-bottom-icon">◷</span><span>HISTORIAL</span></button>' +
      '<button data-screen="login"><span class="p23-bottom-icon">♙</span><span>ACCESO</span></button>';
    document.body.append(bottom);
  }

  const historyRefresh = $('p23HistoryRefresh');
  if (historyRefresh && historyRefresh.dataset.bound !== '1') {
    historyRefresh.dataset.bound = '1';
    historyRefresh.addEventListener('click', () => loadP23History(true));
  }

  if (!document.body.dataset.p23NavigationBound) {
    document.body.dataset.p23NavigationBound = '1';
    document.addEventListener('click', (e) => {
      const button = e.target.closest('button[data-screen], a[data-screen], button[data-p23-tab], a[data-p23-tab]');
      if (!button) return;
      if (!button.closest('#p23TopNav, #p23Bottom, #p23Home, header')) return;
      const target = button.dataset.screen || button.dataset.p23Tab;
      if (!target) return;
      e.preventDefault();
      showScreen(target);
    });
  }

  if (featured) featured.hidden = true;
  if ($('p23Today')) $('p23Today').textContent = localDate(new Date());
}
 // Selector dual oscuro/claro: por defecto inicia en negro elegante.
async function loadSlate(){
 const host=$('p23GameList');if(!host)return;
 if(window.__p23SlateLoading)return;window.__p23SlateLoading=true;
 const count=$('p23GameCount');
 if(count)count.textContent='Actualizando jornada…';
 host.innerHTML='<div class="p23-history-note">Consultando partidos de hoy…</div>';
 const now=new Date();const date=String(now.getFullYear())+String(now.getMonth()+1).padStart(2,'0')+String(now.getDate()).padStart(2,'0');
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),9000);
 try{
  const data=await window.P23Api.getEspnNbaScoreboard(date,controller.signal);
  const events=Array.isArray(data.events)?data.events:[];
  window.P23SlateEvents=events.map(ev=>{const c=ev.competitions&&ev.competitions[0],ts=c&&c.competitors||[],h=ts.find(t=>t.homeAway==='home'),a=ts.find(t=>t.homeAway==='away');if(!h||!a)return null;const hn=fullNames[h.team?.abbreviation]||(h.team&&h.team.displayName)||h.team?.abbreviation,an=fullNames[a.team?.abbreviation]||(a.team&&a.team.displayName)||a.team?.abbreviation;return {eventId:String(ev.id),gameDate:String(ev.date||'').slice(0,10),home:hn,away:an};}).filter(Boolean);
  if(count)count.textContent=events.length+' partidos';
  if(!events.length){host.innerHTML='<div class="p23-history-note">No hay partidos NBA programados para hoy.</div>';return}
  const cards=[];let visibleGameIndex=0;
  for(const ev of events){
   const comp=ev.competitions&&ev.competitions[0],teams=comp&&comp.competitors||[];
   const home=teams.find(t=>t.homeAway==='home'),away=teams.find(t=>t.homeAway==='away');if(!home||!away)continue;
   const gameIndex=visibleGameIndex++;
   const hAb=home.team&&home.team.abbreviation||'',aAb=away.team&&away.team.abbreviation||'';
   const hName=fullNames[hAb]||(home.team&&home.team.displayName)||hAb,aName=fullNames[aAb]||(away.team&&away.team.displayName)||aAb;
   const dateObj=new Date(ev.date),state=ev.status&&ev.status.type&&ev.status.type.state,clock=localTime(dateObj),hLogo=logoFile[hName],aLogo=logoFile[aName];
   const logo=(name,file)=>{const ab=({'Atlanta Hawks':'atl','Boston Celtics':'bos','Brooklyn Nets':'bkn','Charlotte Hornets':'cha','Chicago Bulls':'chi','Cleveland Cavaliers':'cle','Dallas Mavericks':'dal','Denver Nuggets':'den','Detroit Pistons':'det','Golden State Warriors':'gs','Houston Rockets':'hou','Indiana Pacers':'ind','Los Angeles Clippers':'lac','Los Angeles Lakers':'lal','Memphis Grizzlies':'mem','Miami Heat':'mia','Milwaukee Bucks':'mil','Minnesota Timberwolves':'min','New Orleans Pelicans':'no','New York Knicks':'ny','Oklahoma City Thunder':'okc','Orlando Magic':'orl','Philadelphia 76ers':'phi','Phoenix Suns':'phx','Portland Trail Blazers':'por','Sacramento Kings':'sac','San Antonio Spurs':'sa','Toronto Raptors':'tor','Utah Jazz':'utah','Washington Wizards':'wsh'})[name]||'';const fallback=ab?`https://a.espncdn.com/i/teamlogos/nba/500/${ab}.png`:'';return `<img loading="lazy" decoding="async" src="${file?`./assets/nba/${file}`:fallback}" data-fallback="${fallback}" onerror="if(this.dataset.fallback&&this.src!==this.dataset.fallback){this.src=this.dataset.fallback}else{this.style.visibility='hidden'}" alt="${name}">`;};
   const timeLabel=state==='post'?'FINAL':clock;
   const detail=state==='post'?`Marcador final: ${away.score||0} - ${home.score||0}`:state==='in'?`En vivo · ${away.score||0} - ${home.score||0}`:'🏀 Proyección disponible al analizar';
   cards.push(`<article class="p23-game"><div class="p23-game-time">${timeLabel}<small>${state==='in'?'EN VIVO':state==='post'?'NBA':'HORA MX'}</small></div><div class="p23-match"><div class="p23-matchline">${logo(aName,aLogo)}<span>${aAb}</span><span class="at">@</span><span>${hAb}</span>${logo(hName,hLogo)}</div><div class="p23-records">${aName} · ${hName}</div><div class="p23-game-value">${detail}</div></div><button class="p23-analyze" data-game-index="${gameIndex}" data-home="${String(hName).replace(/"/g,'&quot;')}" data-away="${String(aName).replace(/"/g,'&quot;')}" data-event-id="${String(ev.id).replace(/"/g,'&quot;')}" data-game-date="${String(ev.date||'').slice(0,10)}">${gameIndex===0?'VER PRONOSTICO':'🔒 VIP'}</button></article>`);
  }
  host.innerHTML=cards.length?cards.join(''):'<div class="p23-history-note">No se encontraron enfrentamientos válidos para hoy.</div>';
  const ensureVipGate=()=>{
   if(document.getElementById('p23VipGate'))return;
   const gate=document.createElement('div');gate.id='p23VipGate';gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');gate.setAttribute('aria-labelledby','p23VipGateTitle');
   gate.innerHTML=`<div class="p23-vip-gate-card"><div style="font-size:10px;font-weight:850;letter-spacing:.16em;color:#c5aa76;margin-bottom:8px">POSESIÓN 23 · ACCESO VIP</div><h3 id="p23VipGateTitle">Desbloquea los análisis VIP gratis</h3><p>Este partido forma parte de los beneficios VIP. <strong style="color:#f0dfbd">No tienes que pagar una suscripción a Posesión 23.</strong></p><div class="p23-vip-gate-highlight">1. Regístrate en una casa patrocinadora desde <a href="https://poryfut.com/" target="_blank" rel="noopener" style="color:#e8c98e;font-weight:800">Poryfut.com</a>.<br>2. Completa la verificación y el depósito que solicite esa casa.<br>3. Envíanos la captura de registro y del depósito confirmado.<br>4. Revisamos tu solicitud manualmente y activamos tus beneficios si cumple los requisitos.</div><p>La validación es manual. Puedes solicitar Posesión 23 VIP, el canal privado Quantum 7 o ambos.</p><div class="p23-vip-gate-actions"><a href="https://wa.me/528713798231?text=Hola%2C%20quiero%20solicitar%20mis%20beneficios%20VIP%20de%20Posesi%C3%B3n%2023.%20%C2%BFQu%C3%A9%20debo%20enviar%3F" target="_blank" rel="noopener">WhatsApp</a><a href="https://t.me/Games7ga" target="_blank" rel="noopener">Telegram</a><a href="mailto:7games.galaxy@gmail.com?subject=Solicitud%20de%20acceso%20VIP%20Posesi%C3%B3n%2023">Correo</a><a href="https://poryfut.com/" target="_blank" rel="noopener">Ver casas patrocinadoras</a></div><button type="button" class="p23-vip-gate-close">Cerrar</button></div>`;
   document.body.appendChild(gate);gate.addEventListener('click',e=>{if(e.target===gate||e.target.closest('.p23-vip-gate-close'))gate.classList.remove('is-open');});document.addEventListener('keydown',e=>{if(e.key==='Escape')gate.classList.remove('is-open');});
  };
  const updateVipButtons=()=>{
   ensureVipGate();
   host.querySelectorAll('.p23-analyze[data-game-index]').forEach(button=>{
    const locked=Number(button.dataset.gameIndex)!==0&&!window.P23VipActive;
    button.innerHTML=locked?'<span class="p23-lock-main">🔒 VER GRATIS</span><span class="p23-lock-sub">ACCEDE SOLO CON 1 REGISTRO</span>':'ANALIZAR';
    button.classList.toggle('p23-vip-locked-button',locked);
    button.setAttribute('aria-label',locked?'Accede gratis a los análisis VIP. Consulta los requisitos.':'Analizar partido');
   });
  };
  if(!window.__p23VipStatusBound){window.__p23VipStatusBound=true;window.addEventListener('p23-vip-status',updateVipButtons);}
  updateVipButtons();
  host.querySelectorAll('.p23-analyze[data-game-index]').forEach(btn=>btn.addEventListener('click',()=>{
   const isFree=Number(btn.dataset.gameIndex)===0;
   if(!isFree&&!window.P23VipActive){
    const gate=document.getElementById('p23VipGate');
    if(gate)gate.classList.add('is-open');
    return;
   }
   window.P23FreeMatchActive=isFree;
   if(window.P23ApplyVipLocks)window.P23ApplyVipLocks();
   if(window.P23NewAnalysis&&typeof window.P23NewAnalysis.open==='function')window.P23NewAnalysis.open(btn.dataset.home,btn.dataset.away,btn.dataset.eventId||'',btn.dataset.gameDate||'')
  }));
  if(typeof window.P23RefreshMarketMatchOptions==='function')window.P23RefreshMarketMatchOptions();
 }catch(err){
  if(count)count.textContent='Cartelera temporalmente no disponible';
  host.innerHTML='<div class="p23-history-note">No pudimos cargar la jornada. La página sigue disponible.<br><button id="p23Retry" class="p23-analyze" style="margin-top:12px">REINTENTAR</button></div>';
  const retry=$('p23Retry');if(retry)retry.onclick=()=>{window.__p23SlateLoading=false;loadSlate()};
  console.warn('ESPN scoreboard:',err);
 }finally{clearTimeout(timer);window.__p23SlateLoading=false;}
}
function init(){try{
 buildShell();document.body.classList.add("p23-ready");
 const host=$("p23GameList"),count=$("p23GameCount");
 if(count)count.textContent="Cargando jornada…";
 if(host)host.innerHTML='<div class="p23-history-note">Cargando automáticamente la cartelera NBA…</div>';
 loadSlate();
 // Sincronización discreta en segundo plano, sin recargar la página.
 if(!window.__p23AutoRefreshTimer){
  window.__p23AutoRefreshTimer=setInterval(()=>{
   if(document.visibilityState!=='visible')return;
   loadSlate({silent:true});
   const history=$('p23HistoryCards');
   if(history&&!$('p23History')?.hidden)loadP23History(true);
   const players=$('p23PlayerResults');
   if(players&&!$('p23PlayerLab')?.hidden)initPlayerLab();
  },300000);
 }
 if(!window.__p23VisibilityBound){
  window.__p23VisibilityBound=true;
  document.addEventListener('visibilitychange',()=>{
   if(document.visibilityState!=='visible')return;
   loadSlate({silent:true});
   if(!$('p23History')?.hidden)loadP23History();
   if(!$('p23PlayerLab')?.hidden)initPlayerLab();
  });
 }
}catch(err){console.error("Posesion 23 UI init:",err);document.body.classList.add("p23-ready")}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 
})();

const P23_TEAM_ABBR = {
  'Atlanta Hawks': 'atl', 'Boston Celtics': 'bos', 'Brooklyn Nets': 'bkn', 'Charlotte Hornets': 'cha',
  'Chicago Bulls': 'chi', 'Cleveland Cavaliers': 'cle', 'Dallas Mavericks': 'dal', 'Denver Nuggets': 'den',
  'Detroit Pistons': 'det', 'Golden State Warriors': 'gs', 'Houston Rockets': 'hou', 'Indiana Pacers': 'ind',
  'Los Angeles Clippers': 'lac', 'Los Angeles Lakers': 'lal', 'Memphis Grizzlies': 'mem', 'Miami Heat': 'mia',
  'Milwaukee Bucks': 'mil', 'Minnesota Timberwolves': 'min', 'New Orleans Pelicans': 'no', 'New York Knicks': 'ny',
  'Oklahoma City Thunder': 'okc', 'Orlando Magic': 'orl', 'Philadelphia 76ers': 'phi', 'Phoenix Suns': 'phx',
  'Portland Trail Blazers': 'por', 'Sacramento Kings': 'sac', 'San Antonio Spurs': 'sa', 'Toronto Raptors': 'tor',
  'Utah Jazz': 'utah', 'Washington Wizards': 'wsh'
};

window.P23TeamLogo = function (name) {
  const abbr = P23_TEAM_ABBR[name] || '';
  const src = abbr ? `https://a.espncdn.com/i/teamlogos/nba/500/${abbr}.png` : '';
  if (!src) return '';
  return `<img src="${src}" alt="${name}" loading="lazy" decoding="async" onerror="this.style.visibility='hidden'">`;
};

function renderP23MatchupSummary(container, { awayName, homeName, awayPts, homePts, teamLogoFn }) {
  if (!container) return;
  const total = (Number(awayPts) + Number(homePts)).toFixed(1);
  const diff = Number(homePts) - Number(awayPts);
  const favTeam = diff >= 0 ? homeName : awayName;
  const spreadLabel = `${favTeam} ${diff === 0 ? 'PK' : '-' + Math.abs(diff).toFixed(1)}`;
  const edgeText = Math.abs(diff) >= 3
    ? `Margen proyectado favorable: ${spreadLabel}`
    : `Partido parejo · Hándicap base ${spreadLabel}`;
  const neutralClass = Math.abs(diff) >= 3 ? '' : ' p23-edge-strip--neutral';

  container.innerHTML = `
    <div class="p23-matchup-banner">
      <div class="p23-matchup-team">
        ${teamLogoFn ? teamLogoFn(awayName) : ''}
        <strong>${awayName}</strong>
        <small>Visita</small>
      </div>
      <span class="p23-matchup-vs">VS</span>
      <div class="p23-matchup-team">
        ${teamLogoFn ? teamLogoFn(homeName) : ''}
        <strong>${homeName}</strong>
        <small>Local</small>
      </div>
    </div>
    <div class="p23-kpis-3">
      <div class="p23-kpi-box"><small>Proyección Visita</small><strong>${Number(awayPts).toFixed(1)}</strong></div>
      <div class="p23-kpi-box p23-kpi-box--total"><small>Total Estimado</small><strong>${total}</strong></div>
      <div class="p23-kpi-box"><small>Proyección Local</small><strong>${Number(homePts).toFixed(1)}</strong></div>
    </div>
    <div class="p23-edge-strip${neutralClass}">
      <span>Hándicap esperado</span>
      <b>${edgeText}</b>
    </div>
  `;
}

(function attachP23ModalEnhancer() {
  const bind = () => {
    if (!window.P23NewAnalysis || typeof window.P23NewAnalysis.open !== 'function') return false;
    if (window.P23NewAnalysis.__p23Hooked) return true;
    const origOpen = window.P23NewAnalysis.open.bind(window.P23NewAnalysis);
    window.P23NewAnalysis.__p23Hooked = true;
    window.P23NewAnalysis.open = function (home, away, eventId, gameDate) {
      const res = origOpen(home, away, eventId, gameDate);
      setTimeout(() => {
        const modal = document.getElementById('nbaAnalysisModal') || document.querySelector('[id*="AnalysisModal"]');
        if (!modal) return;
        let host = modal.querySelector('#p23MatchupSummaryHost');
        if (!host) {
          host = document.createElement('div');
          host.id = 'p23MatchupSummaryHost';
          const body = modal.querySelector('.p23-modal-body, .modal-body') || modal.firstElementChild;
          if (body) body.prepend(host);
        }
        const nums = [...modal.querySelectorAll('strong, b')]
          .map(el => Number(String(el.textContent || '').trim()))
          .filter(n => Number.isFinite(n) && n > 60 && n < 350);
        const homePts = nums[0] ?? 112;
        const awayPts = nums[1] ?? 110;
        renderP23MatchupSummary(host, {
          awayName: away || 'Visita',
          homeName: home || 'Local',
          awayPts,
          homePts,
          teamLogoFn: window.P23TeamLogo
        });
      }, 80);
      return res;
    };
    return true;
  };
  if (!bind()) {
    window.addEventListener('DOMContentLoaded', bind, { once: true });
    setTimeout(bind, 600);
  }
})();
(function bindP23VipAuth() {
  const ADMIN_EMAIL = '7games.galaxy@gmail.com';
  const btn = document.getElementById('nbaVipLogin');
  if (!btn || btn.dataset.p23AuthBound === '1') return;
  btn.dataset.p23AuthBound = '1';

  let clientPromise = null;
  async function getClient() {
    if (window.p23Supabase?.auth) return window.p23Supabase;
    if (!clientPromise) {
      clientPromise = (async () => {
        const res = await fetch('/api/p23-config', { cache: 'no-store' });
        if (!res.ok) throw new Error('No se pudo cargar /api/p23-config');
        const cfg = await res.json();
        const sb = window.supabase.createClient(cfg.url, cfg.anonKey);
        window.p23Supabase = sb;
        return sb;
      })();
    }
    return clientPromise;
  }

  function applyRole(user) {
    const email = (user?.email || '').toLowerCase();
    const isAdmin = email === ADMIN_EMAIL;
    window.P23IsAdmin = isAdmin;
    document.body.classList.toggle('p23-is-admin', isAdmin);
    document.documentElement.dataset.p23Admin = isAdmin ? '1' : '0';

    ['nbaAdminPanel', 'p23ManualHistoryForm'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.hidden = !isAdmin;
        el.classList.toggle('hidden', !isAdmin);
      }
    });

    window.dispatchEvent(
      new CustomEvent('p23-auth-change', {
        detail: { user: user || null, isAdmin, isVip: Boolean(user) }
      })
    );
  }

  btn.addEventListener('click', async (ev) => {
    ev.preventDefault();
    const email = document.getElementById('nbaVipEmail')?.value?.trim() || '';
    const password = document.getElementById('nbaVipPassword')?.value || '';
    if (!email || !password) return;

    btn.disabled = true;
    try {
      const sb = await getClient();
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) {
        alert(error.message || 'No se pudo iniciar sesión');
        return;
      }
      applyRole(data?.user || null);
    } finally {
      btn.disabled = false;
    }
  });

  getClient()
    .then((sb) => sb.auth.getSession())
    .then(({ data }) => {
      if (data?.session?.user) applyRole(data.session.user);
    })
    .catch(() => {});
})();
(function bindP23VipAuthAll() {
  const ADMIN_EMAIL = '7games.galaxy@gmail.com';

  let clientPromise = null;
  async function getClient() {
    if (window.p23Supabase?.auth) return window.p23Supabase;
    if (!clientPromise) {
      clientPromise = (async () => {
        const res = await fetch('/api/p23-config', { cache: 'no-store' });
        if (!res.ok) throw new Error('No se pudo cargar /api/p23-config');
        const cfg = await res.json();
        const sb = window.supabase.createClient(cfg.url, cfg.anonKey);
        window.p23Supabase = sb;
        return sb;
      })();
    }
    return clientPromise;
  }

  function applyRole(user) {
    const email = (user?.email || '').toLowerCase();
    const isAdmin = email === ADMIN_EMAIL;
    window.P23IsAdmin = isAdmin;
    document.body.classList.toggle('p23-is-admin', isAdmin);
    document.documentElement.dataset.p23Admin = isAdmin ? '1' : '0';

    ['nbaAdminPanel', 'p23ManualHistoryForm'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.hidden = !isAdmin;
        el.classList.toggle('hidden', !isAdmin);
      }
    });

    window.dispatchEvent(
      new CustomEvent('p23-auth-change', {
        detail: { user: user || null, isAdmin, isVip: Boolean(user) }
      })
    );
  }

  const loginBtn = document.getElementById('nbaVipLogin');
  if (loginBtn && loginBtn.dataset.p23AuthBound !== '1') {
    loginBtn.dataset.p23AuthBound = '1';
    loginBtn.addEventListener('click', async (ev) => {
      ev.preventDefault();
      const email = document.getElementById('nbaVipEmail')?.value?.trim() || '';
      const password = document.getElementById('nbaVipPassword')?.value || '';
      if (!email || !password) return;
      loginBtn.disabled = true;
      try {
        const sb = await getClient();
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) return alert(error.message || 'No se pudo iniciar sesión');
        applyRole(data?.user || null);
      } finally {
        loginBtn.disabled = false;
      }
    });
  }

  const regBtn = document.getElementById('nbaVipRegister');
  if (regBtn && regBtn.dataset.p23AuthBound !== '1') {
    regBtn.dataset.p23AuthBound = '1';
    regBtn.addEventListener('click', async (ev) => {
      ev.preventDefault();
      const email = document.getElementById('nbaVipEmail')?.value?.trim() || '';
      const password = document.getElementById('nbaVipPassword')?.value || '';
      if (!email || !password) return alert('Escribe correo y contraseña');
      regBtn.disabled = true;
      try {
        const sb = await getClient();
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error) return alert(error.message || 'No se pudo crear la cuenta');
        applyRole(data?.user || null);
        alert('Cuenta creada. Revisa tu correo si requiere confirmación.');
      } finally {
        regBtn.disabled = false;
      }
    });
  }

  const googleBtn = document.getElementById('nbaVipGoogle');
  if (googleBtn && googleBtn.dataset.p23AuthBound !== '1') {
    googleBtn.dataset.p23AuthBound = '1';
    googleBtn.addEventListener('click', async (ev) => {
      ev.preventDefault();
      googleBtn.disabled = true;
      try {
        const sb = await getClient();
        const { error } = await sb.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin }
        });
        if (error) alert(error.message || 'No se pudo continuar con Google');
      } finally {
        googleBtn.disabled = false;
      }
    });
  }

  const logoutBtn = document.getElementById('nbaVipLogout');
  if (logoutBtn && logoutBtn.dataset.p23AuthBound !== '1') {
    logoutBtn.dataset.p23AuthBound = '1';
    logoutBtn.addEventListener('click', async (ev) => {
      ev.preventDefault();
      logoutBtn.disabled = true;
      try {
        const sb = await getClient();
        await sb.auth.signOut();
        applyRole(null);
      } finally {
        logoutBtn.disabled = false;
      }
    });
  }

  getClient()
    .then((sb) => sb.auth.getSession())
    .then(({ data }) => {
      if (data?.session?.user) applyRole(data.session.user);
    })
    .catch(() => {});
})();
(function bindP23VipAuthClean() {
  const ADMIN_EMAIL = '7games.galaxy@gmail.com';
  let clientPromise = null;

  function setStatus(msg, isError = false) {
    const anchor =
      document.getElementById('nbaVipLogin')?.parentElement ||
      document.getElementById('nbaVipEmail')?.parentElement;
    if (!anchor) return;
    let box = document.getElementById('p23AuthStatus');
    if (!box) {
      box = document.createElement('div');
      box.id = 'p23AuthStatus';
      box.style.margin = '8px 0';
      box.style.padding = '8px 10px';
      box.style.borderRadius = '8px';
      box.style.fontSize = '12px';
      box.style.fontWeight = '600';
      anchor.prepend(box);
    }
    box.textContent = msg;
    box.style.background = isError ? 'rgba(220,38,38,0.14)' : 'rgba(16,185,129,0.14)';
    box.style.color = isError ? '#fca5a5' : '#6ee7b7';
    box.style.border = isError
      ? '1px solid rgba(220,38,38,0.45)'
      : '1px solid rgba(16,185,129,0.45)';
  }

  async function getClient() {
    if (window.p23Supabase?.auth) return window.p23Supabase;
    if (!clientPromise) {
      clientPromise = (async () => {
        const res = await fetch('/api/p23-config', { cache: 'no-store' });
        if (!res.ok) throw new Error('No se pudo cargar /api/p23-config');
        const cfg = await res.json();
        const sb = window.supabase.createClient(cfg.url, cfg.anonKey);
        window.p23Supabase = sb;
        return sb;
      })();
    }
    return clientPromise;
  }

  function applyRole(user) {
    const email = (user?.email || '').toLowerCase();
    const isAdmin = email === ADMIN_EMAIL;
    window.P23IsAdmin = isAdmin;
    document.body.classList.toggle('p23-is-admin', isAdmin);
    document.documentElement.dataset.p23Admin = isAdmin ? '1' : '0';

    ['nbaAdminPanel', 'p23ManualHistoryForm'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.hidden = !isAdmin;
        el.classList.toggle('hidden', !isAdmin);
        el.style.display = isAdmin ? 'block' : 'none';
      }
    });

    if (user) {
      setStatus(
        isAdmin
          ? `ADMIN ACTIVO — ${user.email}`
          : `Sesión iniciada — ${user.email}`
      );
    }

    window.dispatchEvent(
      new CustomEvent('p23-auth-change', {
        detail: { user: user || null, isAdmin, isVip: Boolean(user) }
      })
    );
  }

  const rawLogin = document.getElementById('nbaVipLogin');
  if (rawLogin) {
    const loginBtn = rawLogin.cloneNode(true);
    rawLogin.replaceWith(loginBtn);
    loginBtn.dataset.p23AuthBound = '3';
    loginBtn.disabled = false;

    loginBtn.addEventListener('click', async (ev) => {
      ev.preventDefault();
      ev.stopImmediatePropagation();

      const email = document.getElementById('nbaVipEmail')?.value?.trim() || '';
      const password = document.getElementById('nbaVipPassword')?.value || '';
      if (!email || !password) {
        setStatus('Escribe correo y contraseña.', true);
        return;
      }

      const prevText = loginBtn.textContent;
      loginBtn.disabled = true;
      loginBtn.textContent = 'ENTRANDO...';
      setStatus('Validando en Supabase...');

      try {
        const sb = await getClient();
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          setStatus(error.message || 'No se pudo iniciar sesión.', true);
          return;
        }
        applyRole(data?.user || null);
      } catch (err) {
        setStatus(err?.message || 'Error de conexión.', true);
      } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = prevText || 'INICIAR SESIÓN';
      }
    });
  }

  getClient()
    .then((sb) => sb.auth.getSession())
    .then(({ data }) => {
      if (data?.session?.user) applyRole(data.session.user);
    })
    .catch(() => {});
})();
(function fixP23UserModalAndSync() {
  const ADMIN_EMAIL = '7games.galaxy@gmail.com';

  // Evita que un objeto de partido mutado contamine la siguiente apertura
  const origOpen = window.openMatchModal || window.renderMatchAnalysis;
  if (typeof origOpen === 'function' && !origOpen._p23Safe) {
    const wrapped = function (match, ...rest) {
      const cleanMatch = match ? structuredCloneSafe(match) : match;
      return origOpen.call(this, cleanMatch, ...rest);
    };
    wrapped._p23Safe = true;
    if (window.openMatchModal === origOpen) window.openMatchModal = wrapped;
    if (window.renderMatchAnalysis === origOpen) window.renderMatchAnalysis = wrapped;
  }

  function structuredCloneSafe(obj) {
    try { return structuredClone(obj); }
    catch { return JSON.parse(JSON.stringify(obj)); }
  }

  // Sincroniza el badge superior de ACCESO con el estado real de sesión
  window.addEventListener('p23-auth-change', (ev) => {
    const user = ev.detail?.user || null;
    const isAdmin = (user?.email || '').toLowerCase() === ADMIN_EMAIL;
    const badge = document.querySelector('[data-p23-auth-badge], #nbaVipStatusBadge');
    if (badge) {
      badge.textContent = user ? (isAdmin ? 'Admin activo' : 'VIP activo') : 'No has iniciado sesión';
    }
  });

  // Neutraliza acumulación accidental en tarjetas del modal al mutar el DOM
  const obs = new MutationObserver(() => {
    const modal = document.querySelector('.p23-modal, [id*="MatchModal"], [data-modal="match"]');
    if (!modal || modal.dataset.p23Deduped === '1') return;
    const cards = modal.querySelectorAll('[data-projection-card]');
    if (cards.length > 2) {
      [...cards].slice(2).forEach((el) => el.remove());
    }
    modal.dataset.p23Deduped = '1';
  });
  obs.observe(document.body, { childList: true, subtree: true });
})();
