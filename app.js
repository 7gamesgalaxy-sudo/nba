
/* ===== BEGIN inline-script-1 ===== */


                                                                                                                                //
                                                                                                                                // CONFIGURACIÓN: pega aquí la URL y la clave anon/public de tu proyecto Supabase.
                                                                                                                                // Nunca uses la clave service_role en este archivo.
const SUPABASE_URL = 'https://swzkzcolwbqkkcpiavae.supabase.co/';
const SUPABASE_ANON_KEY = 'sb_publishable_rwklpjmWZyM9rpumvM75MQ_JDfk1AQG';
                                                                                                                                const NBA_TABLE = 'nba_team_stats';
                                                                                                                                const supabaseReady = window.supabase && SUPABASE_URL.startsWith('https://') &&
                                                                                                                                    SUPABASE_ANON_KEY !== 'PEGA_AQUI_TU_SUPABASE_ANON_KEY';
                                                                                                                                const supabaseClient = supabaseReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
                                                                                                                                window.supabaseClient = supabaseClient;


                                                                                                                                // Cuotas públicas: se leen de Supabase para que los cambios del panel se vean en todos los dispositivos.
                                                                                                                                (async()=>{try{const {data,error}=await supabaseClient.from('nba_casino_odds').select('odds').eq('id',1).maybeSingle();if(!error&&data?.odds&&window.renderPosesion23Casinos){const merged=POSESION23_CASINOS.map(c=>({...c,...(data.odds[c.id]||{})}));window.renderPosesion23Casinos(merged);}}catch(e){console.warn('No se pudieron cargar cuotas de casinos',e);}})();
                                                                                                                                const NBA_FEATURED_TABLE = 'nba_featured_matches';
                                                                                                                                const NBA_ADMIN_EMAIL = '7games.galaxy@gmail.com';
                                                                                                                                let nbaFeaturedRows = [];

                                                                                                                                function nbaEscape(value) {
                                                                                                                                    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
                                                                                                                                }
                                                                                                                                function nbaSafeImage(url) {
                                                                                                                                    if (typeof url !== 'string' || !url.trim()) return '';
                                                                                                                                    const value = url.trim();
                                                                                                                                    if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-z0-9+/]+=*$/i.test(value)) return value;
                                                                                                                                    try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch (_) { return ''; }
                                                                                                                                }
                                                                                                                                function nbaShowLogoPreview(side) {
                                                                                                                                    const input = document.getElementById('nbaF1' + side + 'Logo');
                                                                                                                                    const preview = document.getElementById('nbaF1' + side + 'LogoPreview');
                                                                                                                                    const safe = nbaSafeImage(input.value);
                                                                                                                                    if (safe) { preview.src = safe; preview.classList.remove('hidden'); }
                                                                                                                                    else { preview.removeAttribute('src'); preview.classList.add('hidden'); }
                                                                                                                                }
                                                                                                                                function nbaReadLogoFile(file, side) {
                                                                                                                                    if (!file) return;
                                                                                                                                    const input = document.getElementById('nbaF1' + side + 'Logo');
                                                                                                                                    const reader = new FileReader();
                                                                                                                                    reader.onload = () => {
                                                                                                                                        let data = String(reader.result || '');
                                                                                                                                        // También admite el SVG que se haya guardado como archivo .txt.
                                                                                                                                        if (file.name.toLowerCase().endsWith('.txt')) {
                                                                                                                                            const raw = String(reader.result || '').trim();
                                                                                                                                            if (!/<svg[\s>]/i.test(raw)) { alert('Ese archivo TXT no contiene un SVG válido.'); return; }
                                                                                                                                            const bytes = new TextEncoder().encode(raw);
                                                                                                                                            let binary = ''; bytes.forEach(byte => binary += String.fromCharCode(byte));
                                                                                                                                            data = 'data:image/svg+xml;base64,' + btoa(binary);
                                                                                                                                        }
                                                                                                                                        if (!nbaSafeImage(data)) { alert('No pude leer ese escudo. Usa PNG, JPG, WEBP o SVG.'); return; }
                                                                                                                                        input.value = data;
                                                                                                                                        nbaShowLogoPreview(side);
                                                                                                                                        saveNbaFeaturedDraft();
                                                                                                                                    };
                                                                                                                                    if (file.name.toLowerCase().endsWith('.txt')) reader.readAsText(file);
                                                                                                                                    else reader.readAsDataURL(file);
                                                                                                                                }
                                                                                                                                function nbaFormatDate(value) {
                                                                                                                                    if (!value) return 'Fecha por confirmar';
                                                                                                                                    const d = new Date(value);
                                                                                                                                    return Number.isNaN(d.getTime()) ? 'Fecha por confirmar' : d.toLocaleString('es-MX', {dateStyle:'medium', timeStyle:'short'});
                                                                                                                                }
                                                                                                                                function renderNbaFeatured() {
                                                                                                                                    const target = document.getElementById('nbaFeaturedPublic');
                                                                                                                                    const rows = [...nbaFeaturedRows].sort((a,b) => a.slot-b.slot);
                                                                                                                                    if (!rows.length) {
                                                                                                                                        target.innerHTML = '<p class="text-xs text-gray-400 md:col-span-2">Próximamente publicaremos el partido destacado.</p>';
                                                                                                                                        return;
                                                                                                                                    }
                                                                                                                                    target.innerHTML = rows.map(row => {
                                                                                                                                        const hLogo = nbaSafeImage(row.home_logo_url), aLogo = nbaSafeImage(row.away_logo_url);
                                                                                                                                        return `<article class="rounded-xl border border-gray-700/70 bg-gray-800/50 p-3">
                                                                                                                                          <div class="flex items-center justify-between mb-3"><span class="text-[9px] uppercase tracking-widest text-emerald-300 font-bold"></span><span class="text-[10px] text-gray-400">${nbaEscape(nbaFormatDate(row.match_datetime))}</span></div>
                                                                                                                                          <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                                                                                                                                            <div class="min-w-0">${hLogo ? `<img src="${nbaEscape(hLogo)}" alt="" class="w-12 h-12 object-contain mx-auto mb-1" loading="lazy" referrerpolicy="no-referrer">` : ''}<p class="text-xs font-bold text-white">${nbaEscape(row.home_team)}</p><span class="text-[9px] text-gray-400">LOCAL</span></div>
                                                                                                                                            <span class="text-xs font-black text-emerald-300">VS</span>
                                                                                                                                            <div class="min-w-0">${aLogo ? `<img src="${nbaEscape(aLogo)}" alt="" class="w-12 h-12 object-contain mx-auto mb-1" loading="lazy" referrerpolicy="no-referrer">` : ''}<p class="text-xs font-bold text-white">${nbaEscape(row.away_team)}</p><span class="text-[9px] text-gray-400">VISITANTE</span></div>
                                                                                                                                          </div>${row.description ? `<p class="text-xs text-gray-300 mt-3 pt-2 border-t border-gray-700">${nbaEscape(row.description)}</p>` : ''}
                                                                                                                                        </article>`;
                                                                                                                                    }).join('');
                                                                                                                                }
                                                                                                                                async function loadNbaFeatured() {
                                                                                                                                    const target = document.getElementById('nbaFeaturedPublic');
                                                                                                                                    if (!supabaseClient) { target.innerHTML = '<p class="text-xs text-amber-300">No se pudo conectar con Supabase.</p>'; return; }
                                                                                                                                    const {data,error} = await supabaseClient.from(NBA_FEATURED_TABLE).select('*').order('slot');
                                                                                                                                    if (error) { target.innerHTML = '<p class="text-xs text-amber-300">No se pudieron cargar los partidos destacados. Revisa la configuración de la tabla NBA.</p>'; console.error('NBA featured load:', error); return; }
                                                                                                                                    nbaFeaturedRows = data || []; renderNbaFeatured();
                                                                                                                                }
                                                                                                                                function fillNbaAdminTeamSelects() {
                                                                                                                                    [1].forEach(slot => ['Home','Away'].forEach(side => {
                                                                                                                                        const el = document.getElementById(`nbaF${slot}${side}`);
                                                                                                                                        if (!el || el.options.length) return;
                                                                                                                                        el.add(new Option('Selecciona equipo', ''));
                                                                                                                                        nbaTeamNames.forEach(team => el.add(new Option(team, team)));
                                                                                                                                    }));
                                                                                                                                }
                                                                                                                                function setNbaAdminStatus(message) { document.getElementById('nbaAdminStatus').textContent = message; }
                                                                                                                                function showNbaAdmin(session) {
                                                                                                                                    const panel = document.getElementById('nbaAdminPanel');
                                                                                                                                    const logged = !!(session && session.user && session.user.email && session.user.email.toLowerCase() === NBA_ADMIN_EMAIL);
                                                                                                                                    panel.classList.remove('hidden');
                                                                                                                                    document.getElementById('nbaAdminLogin').classList.toggle('hidden', logged);
                                                                                                                                    document.getElementById('nbaAdminForms').classList.toggle('hidden', !logged);
                                                                                                                                    document.getElementById('nbaStatsAdmin').classList.toggle('hidden', !logged);
                                                                                                                                    document.getElementById('nbaCasinoAdmin').classList.toggle('hidden', !logged);
                                                                                                                                    document.getElementById('p23ContextAdmin').classList.toggle('hidden', !logged);
                                                                                                                                    document.getElementById('nbaAdminLogout').classList.toggle('hidden', !logged);
                                                                                                                                    if (session && !logged) setNbaAdminStatus('Esta cuenta no tiene permiso para administrar. Cierra sesión e ingresa con el correo autorizado.');
                                                                                                                                    else if (logged) { setNbaAdminStatus('Sesión autorizada: ' + NBA_ADMIN_EMAIL); fillNbaAdminTeamSelects(); populateNbaAdminForms(); initNbaStatsAdmin(); initNbaCasinoAdmin(); initP23ContextAdmin(); }
                                                                                                                                    else setNbaAdminStatus('Acceso exclusivo del administrador.');
                                                                                                                                }
                                                                                                                                const NBA_CASINO_ODDS_TABLE = 'nba_casino_odds';
                                                                                                                                const NBA_CASINO_DEFAULTS = {
                                                                                                                                  hardrock:{local:'-258',visitante:'+210',total:'235'},
                                                                                                                                  winpot:{local:'-260',visitante:'+205',total:'235'},
                                                                                                                                  winner:{local:'-263',visitante:'+215',total:'235.5'}
                                                                                                                                };
                                                                                                                                function setNbaCasinoStatus(message,error=false){const el=document.getElementById('nbaCasinoAdminStatus');if(el){el.textContent=message;el.className='text-xs '+(error?'text-rose-300':'text-gray-300');}}
                                                                                                                                function applyNbaCasinoOdds(values){
                                                                                                                                  const data={...NBA_CASINO_DEFAULTS,...(values||{})};
                                                                                                                                  const fields={hardrock:['casinoHardrockLocal','casinoHardrockAway','casinoHardrockTotal'],winpot:['casinoWinpotLocal','casinoWinpotAway','casinoWinpotTotal'],winner:['casinoWinnerLocal','casinoWinnerAway','casinoWinnerTotal']};
                                                                                                                                  Object.entries(fields).forEach(([key,ids])=>{const v=data[key]||NBA_CASINO_DEFAULTS[key];ids.forEach((id,index)=>{const el=document.getElementById(id);if(el)el.value=[v.local,v.visitante,v.total][index]??'';});});
                                                                                                                                  if(window.renderPosesion23Casinos){const updated=POSESION23_CASINOS.map(c=>({...c,...(data[c.id]||{})}));window.renderPosesion23Casinos(updated);}
                                                                                                                                }
                                                                                                                                async function loadNbaCasinoOdds(){
                                                                                                                                  const {data,error}=await supabaseClient.from(NBA_CASINO_ODDS_TABLE).select('odds').eq('id',1).maybeSingle();
                                                                                                                                  if(error){applyNbaCasinoOdds(NBA_CASINO_DEFAULTS);setNbaCasinoStatus('No se pudieron leer las cuotas guardadas: '+error.message,true);return;}
                                                                                                                                  applyNbaCasinoOdds(data?.odds||NBA_CASINO_DEFAULTS);
                                                                                                                                  setNbaCasinoStatus(data?.odds?'Cuotas cargadas desde Supabase.':'Aún no hay cambios guardados; se muestran las cuotas iniciales.');
                                                                                                                                }
                                                                                                                                async function saveNbaCasinoOdds(){
                                                                                                                                  const val=id=>document.getElementById(id).value.trim()||'—';
                                                                                                                                  const odds={
                                                                                                                                    hardrock:{local:val('casinoHardrockLocal'),visitante:val('casinoHardrockAway'),total:val('casinoHardrockTotal')},
                                                                                                                                    winpot:{local:val('casinoWinpotLocal'),visitante:val('casinoWinpotAway'),total:val('casinoWinpotTotal')},
                                                                                                                                    winner:{local:val('casinoWinnerLocal'),visitante:val('casinoWinnerAway'),total:val('casinoWinnerTotal')}
                                                                                                                                  };
                                                                                                                                  const btn=document.getElementById('nbaSaveCasinoOdds');btn.disabled=true;setNbaCasinoStatus('Guardando cuotas…');
                                                                                                                                  const {error}=await supabaseClient.from(NBA_CASINO_ODDS_TABLE).upsert({id:1,odds,updated_at:new Date().toISOString()},{onConflict:'id'});
                                                                                                                                  btn.disabled=false;
                                                                                                                                  if(error){setNbaCasinoStatus('No se pudieron guardar: '+error.message,true);return;}
                                                                                                                                  applyNbaCasinoOdds(odds);setNbaCasinoStatus('¡Cuotas publicadas! Ya se muestran para todos los visitantes.');
                                                                                                                                }
                                                                                                                                let nbaCasinoAdminInitialized=false;
                                                                                                                                function initNbaCasinoAdmin(){if(nbaCasinoAdminInitialized)return;nbaCasinoAdminInitialized=true;document.getElementById('nbaSaveCasinoOdds').addEventListener('click',saveNbaCasinoOdds);loadNbaCasinoOdds();}

                                                                                                                                const NBA_FEATURED_DRAFT_KEY = 'nba_featured_match_draft_v1';
                                                                                                                                function getNbaFeaturedDraft() {
                                                                                                                                    try { return JSON.parse(localStorage.getItem(NBA_FEATURED_DRAFT_KEY) || 'null'); }
                                                                                                                                    catch (_) { return null; }
                                                                                                                                }
                                                                                                                                function saveNbaFeaturedDraft() {
                                                                                                                                    const draft = {};
                                                                                                                                    ['Home','Away','HomeLogo','AwayLogo','Date','Desc'].forEach(key => {
                                                                                                                                        const el = document.getElementById('nbaF1' + key);
                                                                                                                                        if (el) draft[key] = el.value;
                                                                                                                                    });
                                                                                                                                    try { localStorage.setItem(NBA_FEATURED_DRAFT_KEY, JSON.stringify(draft)); } catch (_) {}
                                                                                                                                }
                                                                                                                                function restoreNbaFeaturedDraft() {
                                                                                                                                    const draft = getNbaFeaturedDraft();
                                                                                                                                    if (!draft) return;
                                                                                                                                    Object.entries(draft).forEach(([key,value]) => {
                                                                                                                                        const el = document.getElementById('nbaF1' + key);
                                                                                                                                        if (el && typeof value === 'string') el.value = value;
                                                                                                                                    });
                                                                                                                                }
                                                                                                                                function clearNbaFeaturedDraft() {
                                                                                                                                    try { localStorage.removeItem(NBA_FEATURED_DRAFT_KEY); } catch (_) {}
                                                                                                                                }
                                                                                                                                function populateNbaAdminForms() {
                                                                                                                                    [1].forEach(slot => {
                                                                                                                                        const row = nbaFeaturedRows.find(item => Number(item.slot) === slot);
                                                                                                                                        const localDateValue = row?.match_datetime ? (() => { const d = new Date(row.match_datetime); const pad = n => String(n).padStart(2,'0'); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; })() : '';
                                                                                                                                        const values = {Home:row?.home_team || '', Away:row?.away_team || '', HomeLogo:row?.home_logo_url || '', AwayLogo:row?.away_logo_url || '', Date:localDateValue, Desc:row?.description || ''};
                                                                                                                                        Object.entries(values).forEach(([key,value]) => { const el=document.getElementById(`nbaF${slot}${key}`); if(el) el.value=value; });
                                                                                                                                        nbaShowLogoPreview('Home'); nbaShowLogoPreview('Away');
                                                                                                                                    });
                                                                                                                                    // Si existe un borrador, tiene prioridad sobre los datos publicados.
                                                                                                                                    restoreNbaFeaturedDraft();
                                                                                                                                }
                                                                                                                                async function saveNbaFeatured(slot) {
                                                                                                                                    const get = suffix => document.getElementById(`nbaF${slot}${suffix}`).value.trim();
                                                                                                                                    const home=get('Home'), away=get('Away'), date=get('Date'), homeLogo=get('HomeLogo'), awayLogo=get('AwayLogo'), desc=get('Desc');
                                                                                                                                    if (!home || !away || home===away || !date) { alert('Selecciona dos equipos distintos y agrega fecha y hora.'); return; }
                                                                                                                                    for (const [label,url] of [['escudo local',homeLogo],['escudo visitante',awayLogo]]) if (url && !nbaSafeImage(url)) { alert('El '+label+' debe ser una URL http(s) válida o una imagen seleccionada desde tu computadora.'); return; }
                                                                                                                                    const payload={slot,home_team:home,away_team:away,home_logo_url:homeLogo||null,away_logo_url:awayLogo||null,match_datetime:new Date(date).toISOString(),description:desc||null};
                                                                                                                                    const {error}=await supabaseClient.from(NBA_FEATURED_TABLE).upsert(payload,{onConflict:'slot'});
                                                                                                                                    if(error){alert('No se pudo publicar: '+error.message);return;}
                                                                                                                                    await loadNbaFeatured();
                                                                                                                                    clearNbaFeaturedDraft();
                                                                                                                                    populateNbaAdminForms();
                                                                                                                                    setNbaAdminStatus('Partido destacado '+slot+' publicado correctamente.');
                                                                                                                                }
                                                                                                                                async function deleteNbaFeatured(slot) {
                                                                                                                                    if(!confirm('¿Quitar el partido destacado '+slot+'?')) return;
                                                                                                                                    const {error}=await supabaseClient.from(NBA_FEATURED_TABLE).delete().eq('slot',slot);
                                                                                                                                    if(error){alert('No se pudo quitar: '+error.message);return;}
                                                                                                                                    await loadNbaFeatured(); clearNbaFeaturedDraft(); populateNbaAdminForms(); setNbaAdminStatus('Partido destacado '+slot+' eliminado.');
                                                                                                                                }
                                                                                                                                const NBA_STATS_ADMIN_FIELDS = {
                                                                                                                                    season:'nbaStatsSeason', games_home:'nbaGamesHome', points_for_home:'nbaPFHome',
                                                                                                                                    points_against_home:'nbaPCHome', pace_home:'nbaPaceHome', games_away:'nbaGamesAway',
                                                                                                                                    points_for_away:'nbaPFAway', points_against_away:'nbaPCAway', pace_away:'nbaPaceAway'
                                                                                                                                };
                                                                                                                                function setNbaStatsStatus(message, error=false) {
                                                                                                                                    const el=document.getElementById('nbaStatsStatus');
                                                                                                                                    if(el){el.textContent=message;el.className='text-xs '+(error?'text-rose-300':'text-gray-400');}
                                                                                                                                }
                                                                                                                                function fillNbaStatsTeamSelect() {
                                                                                                                                    const select=document.getElementById('nbaStatsTeam');
                                                                                                                                    if(!select || select.options.length) return;
                                                                                                                                    select.add(new Option('Selecciona equipo NBA',''));
                                                                                                                                    nbaTeamNames.forEach(team=>select.add(new Option(team,team)));
                                                                                                                                }
                                                                                                                                function clearNbaStatsFields() {
                                                                                                                                    Object.values(NBA_STATS_ADMIN_FIELDS).forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
                                                                                                                                    setNbaStatsStatus('Campos limpios. Selecciona un equipo y captura sus estadísticas.');
                                                                                                                                }
                                                                                                                                async function loadNbaStatsAdmin() {
                                                                                                                                    const team=document.getElementById('nbaStatsTeam').value;
                                                                                                                                    if(!team){setNbaStatsStatus('Selecciona un equipo primero.',true);return;}
                                                                                                                                    const {data,error}=await supabaseClient.from(NBA_TABLE).select('*').eq('team_name',team).maybeSingle();
                                                                                                                                    if(error){setNbaStatsStatus('No se pudieron cargar los datos: '+error.message,true);return;}
                                                                                                                                    if(!data){clearNbaStatsFields();setNbaStatsStatus(team+' todavía no tiene registro. Puedes capturar sus datos.');return;}
                                                                                                                                    Object.entries(NBA_STATS_ADMIN_FIELDS).forEach(([field,id])=>{
                                                                                                                                        const el=document.getElementById(id); if(el) el.value=data[field] ?? '';
                                                                                                                                    });
                                                                                                                                    setNbaStatsStatus('Datos cargados para '+team+'. Puedes modificarlos y guardar.');
                                                                                                                                }
                                                                                                                                async function saveNbaStatsAdmin() {
                                                                                                                                    const team=document.getElementById('nbaStatsTeam').value;
                                                                                                                                    if(!team){setNbaStatsStatus('Selecciona un equipo.',true);return;}
                                                                                                                                    const payload={team_name:team};
                                                                                                                                    for(const [field,id] of Object.entries(NBA_STATS_ADMIN_FIELDS)){
                                                                                                                                        const raw=document.getElementById(id).value.trim();
                                                                                                                                        if(!raw){setNbaStatsStatus('Completa todos los campos, incluida la temporada y los juegos en casa y visita.',true);return;}
                                                                                                                                        const value=field==='season'?raw:Number(raw);
                                                                                                                                        if(field!=='season' && (!Number.isFinite(value)||value<=0)){setNbaStatsStatus('Revisa los valores numéricos: todos deben ser mayores que cero.',true);return;}
                                                                                                                                        payload[field]=value;
                                                                                                                                    }
                                                                                                                                    const btn=document.getElementById('nbaSaveStats');btn.disabled=true;
                                                                                                                                    const {error}=await supabaseClient.from(NBA_TABLE).upsert(payload,{onConflict:'team_name'});
                                                                                                                                    btn.disabled=false;
                                                                                                                                    if(error){setNbaStatsStatus('No se pudo guardar: '+error.message,true);return;}
                                                                                                                                    setNbaStatsStatus('¡Estadísticas guardadas para '+team+'! Ya están disponibles en la calculadora.');
                                                                                                                                    if(document.getElementById('selectHomeTeam').value===team) loadTeamStats(team,'home');
                                                                                                                                    if(document.getElementById('selectAwayTeam').value===team) loadTeamStats(team,'away');
                                                                                                                                }
                                                                                                                                let nbaStatsAdminInitialized=false;
                                                                                                                                function initNbaStatsAdmin() {
                                                                                                                                    fillNbaStatsTeamSelect();
                                                                                                                                    if(nbaStatsAdminInitialized) return;
                                                                                                                                    nbaStatsAdminInitialized=true;
                                                                                                                                    document.getElementById('nbaLoadStats').addEventListener('click',loadNbaStatsAdmin);
                                                                                                                                    document.getElementById('nbaSaveStats').addEventListener('click',saveNbaStatsAdmin);
                                                                                                                                    document.getElementById('nbaClearStats').addEventListener('click',clearNbaStatsFields);
                                                                                                                                    document.getElementById('nbaStatsTeam').addEventListener('change',loadNbaStatsAdmin);
                                                                                                                                }

                                                                                                                                const P23_CONTEXT_TABLE = 'nba_p23_context_adjustments';
                                                                                                                                function p23ContextMatch(){
                                                                                                                                    const id=document.getElementById('p23ContextMatch')?.value;
                                                                                                                                    return (window.P23SlateEvents||[]).find(m=>String(m.eventId)===String(id))||null;
                                                                                                                                }
                                                                                                                                function p23ContextStatus(msg,bad=false){
                                                                                                                                    const el=document.getElementById('p23ContextStatus');
                                                                                                                                    if(el){el.textContent=msg;el.className='text-xs '+(bad?'text-rose-300':'text-gray-400');}
                                                                                                                                }
                                                                                                                                function populateP23ContextMatches(){
                                                                                                                                    const sel=document.getElementById('p23ContextMatch'); if(!sel)return;
                                                                                                                                    const prior=sel.value; const events=window.P23SlateEvents||[];
                                                                                                                                    sel.innerHTML='<option value="">Selecciona un partido</option>'+events.map(m=>`<option value="${String(m.eventId).replace(/"/g,'&quot;')}">${m.away} @ ${m.home} · ${m.gameDate||''}</option>`).join('');
                                                                                                                                    if(events.some(m=>String(m.eventId)===prior))sel.value=prior;
                                                                                                                                    const m=p23ContextMatch(); if(m&&m.gameDate)document.getElementById('p23ContextDate').value=m.gameDate;
                                                                                                                                }
                                                                                                                                async function loadP23Context(){
                                                                                                                                    const m=p23ContextMatch(); const date=document.getElementById('p23ContextDate').value;
                                                                                                                                    if(!m||!date){p23ContextStatus('Selecciona el partido y la fecha.',true);return;}
                                                                                                                                    const {data,error}=await supabaseClient.from(P23_CONTEXT_TABLE).select('*').eq('game_date',date).eq('home_team',m.home).eq('away_team',m.away).maybeSingle();
                                                                                                                                    if(error){p23ContextStatus('No se pudo cargar. Ejecuta primero el SQL de contexto: '+error.message,true);return;}
                                                                                                                                    document.getElementById('p23ContextHome').value=data?.home_points??0;
                                                                                                                                    document.getElementById('p23ContextAway').value=data?.away_points??0;
                                                                                                                                    document.getElementById('p23ContextReason').value=data?.reason??'';
                                                                                                                                    p23ContextStatus(data?'Contexto guardado cargado.':'No hay ajustes guardados para este partido.');
                                                                                                                                }
                                                                                                                                async function saveP23Context(){
                                                                                                                                    const m=p23ContextMatch(); const date=document.getElementById('p23ContextDate').value;
                                                                                                                                    const h=Number(document.getElementById('p23ContextHome').value),a=Number(document.getElementById('p23ContextAway').value);
                                                                                                                                    const reason=document.getElementById('p23ContextReason').value.trim();
                                                                                                                                    if(!m||!date||!Number.isFinite(h)||!Number.isFinite(a)||h < -12||h > 12||a < -12||a > 12){p23ContextStatus('Revisa partido, fecha y ajustes entre −12 y +12.',true);return false;}
                                                                                                                                    const payload={game_date:date,home_team:m.home,away_team:m.away,home_points:h,away_points:a,reason};
                                                                                                                                    const {error}=await supabaseClient.from(P23_CONTEXT_TABLE).upsert(payload,{onConflict:'game_date,home_team,away_team'});
                                                                                                                                    if(error){p23ContextStatus('No se pudo guardar: '+error.message+' · Revisa que ejecutaste el SQL de contexto.',true);return false;}
                                                                                                                                    window.P23ContextAdjustments=window.P23ContextAdjustments||{};
                                                                                                                                    window.P23ContextAdjustments[m.home+'|'+m.away]={homePoints:h,awayPoints:a};
                                                                                                                                    p23ContextStatus('Contexto guardado. Ajustes listos para el cálculo VIP.');
                                                                                                                                    return true;
                                                                                                                                }
                                                                                                                                function initP23ContextAdmin(){
                                                                                                                                    populateP23ContextMatches();
                                                                                                                                    const match=document.getElementById('p23ContextMatch');
                                                                                                                                    if(match&&!match.dataset.bound){match.dataset.bound='1';match.addEventListener('change',()=>{const m=p23ContextMatch();if(m?.gameDate)document.getElementById('p23ContextDate').value=m.gameDate;loadP23Context();});}
                                                                                                                                    const load=document.getElementById('p23ContextLoad'),save=document.getElementById('p23ContextSave'),apply=document.getElementById('p23ContextApply');
                                                                                                                                    if(load&&!load.dataset.bound){load.dataset.bound='1';load.addEventListener('click',loadP23Context);}
                                                                                                                                    if(save&&!save.dataset.bound){save.dataset.bound='1';save.addEventListener('click',saveP23Context);}
                                                                                                                                    if(apply&&!apply.dataset.bound){apply.dataset.bound='1';apply.addEventListener('click',async()=>{const saved=await saveP23Context();if(!saved)return;const m=p23ContextMatch();if(!m){p23ContextStatus('Selecciona un partido de la cartelera antes de recalcular.',true);return;}window.P23ActiveMatchContext={eventId:String(m.eventId||''),gameDate:String(document.getElementById('p23ContextDate').value||m.gameDate||''),home:String(m.home||''),away:String(m.away||''),matchKey:[String(document.getElementById('p23ContextDate').value||m.gameDate||''),String(m.eventId||''),String(m.home||''),String(m.away||'')].join('|')};if(typeof window.P23OpenMatchAnalysis==='function'){p23ContextStatus('Contexto guardado. Cargando estadísticas y recalculando '+m.away+' @ '+m.home+'…');try{await window.P23OpenMatchAnalysis(m.home,m.away,m.eventId||'',document.getElementById('p23ContextDate').value||m.gameDate||'');}catch(e){p23ContextStatus('El contexto se guardó, pero falló el recálculo: '+(e?.message||e),true);}}else{p23ContextStatus('El contexto se guardó, pero no está disponible el módulo de análisis.',true);}}); }
                                                                                                                                }

                                                                                                                                function initNbaFeaturedAdmin() {
                                                                                                                                    // El rediseño retiró el antiguo disparador secreto del encabezado.
                                                                                                                                    // Recuperamos el acceso desde el número 23 de la marca, sin exponer
                                                                                                                                    // los formularios ni relajar la validación del correo administrador.
                                                                                                                                    const open=document.getElementById('nbaAdminSecretTrigger')
                                                                                                                                        || document.querySelector('.p23-header-brand .brand-jersey-23');
                                                                                                                                    const toggleAdmin=async()=>{
                                                                                                                                        const panel=document.getElementById('nbaAdminPanel');
                                                                                                                                        if(!panel)return;
                                                                                                                                        const willOpen=panel.classList.contains('hidden');
                                                                                                                                        panel.classList.toggle('hidden',!willOpen);
                                                                                                                                        if(willOpen){
                                                                                                                                            const {data,error}=await supabaseClient.auth.getSession();
                                                                                                                                            if(error){setNbaAdminStatus('No se pudo verificar la sesión: '+error.message);return;}
                                                                                                                                            showNbaAdmin(data?.session || null);
                                                                                                                                            panel.scrollIntoView({behavior:'smooth',block:'start'});
                                                                                                                                        }
                                                                                                                                    };
                                                                                                                                    if(open){
                                                                                                                                        open.id='nbaAdminSecretTrigger';
                                                                                                                                        open.setAttribute('role','button');
                                                                                                                                        open.setAttribute('tabindex','0');
                                                                                                                                        open.setAttribute('aria-label','Acceso administrativo');
                                                                                                                                        open.style.cursor='pointer';
                                                                                                                                        open.addEventListener('click',event=>{
                                                                                                                                            event.preventDefault();
                                                                                                                                            event.stopPropagation();
                                                                                                                                            toggleAdmin();
                                                                                                                                        });
                                                                                                                                        open.addEventListener('keydown',event=>{
                                                                                                                                            if(event.key==='Enter'||event.key===' '){
                                                                                                                                                event.preventDefault();
                                                                                                                                                event.stopPropagation();
                                                                                                                                                toggleAdmin();
                                                                                                                                            }
                                                                                                                                        });
                                                                                                                                    } else {
                                                                                                                                        console.warn('P23: no se encontró el disparador de acceso administrativo.');
                                                                                                                                    }
                                                                                                                                    document.getElementById('nbaSendLogin').addEventListener('click',async()=>{
                                                                                                                                        const btn=document.getElementById('nbaSendLogin'); btn.disabled=true;
                                                                                                                                        const {error}=await supabaseClient.auth.signInWithOtp({email:NBA_ADMIN_EMAIL,options:{emailRedirectTo:window.location.href,shouldCreateUser:false}});
                                                                                                                                        btn.disabled=false;
                                                                                                                                        if(error){setNbaAdminStatus('No se pudo enviar el enlace: '+error.message);return;}
                                                                                                                                        setNbaAdminStatus('Enlace enviado a '+NBA_ADMIN_EMAIL+'. Abre tu correo en este dispositivo para iniciar sesión.');
                                                                                                                                    });
                                                                                                                                    document.getElementById('nbaAdminLogout').addEventListener('click',async()=>{await supabaseClient.auth.signOut();showNbaAdmin(null);});
                                                                                                                                    // Guardado automático del borrador al escribir, cambiar de campo o salir de la pestaña.
                                                                                                                                    ['Home','Away','HomeLogo','AwayLogo','Date','Desc'].forEach(key => {
                                                                                                                                        const el = document.getElementById('nbaF1' + key);
                                                                                                                                        if (!el) return;
                                                                                                                                        el.addEventListener('input', () => { saveNbaFeaturedDraft(); if (key.endsWith('Logo')) nbaShowLogoPreview(key === 'HomeLogo' ? 'Home' : 'Away'); });
                                                                                                                                        el.addEventListener('change', saveNbaFeaturedDraft);
                                                                                                                                    });
                                                                                                                                    ['Home','Away'].forEach(side => {
                                                                                                                                        const fileInput = document.getElementById('nbaF1' + side + 'LogoFile');
                                                                                                                                        if (fileInput) fileInput.addEventListener('change', () => nbaReadLogoFile(fileInput.files && fileInput.files[0], side));
                                                                                                                                    });
                                                                                                                                    document.addEventListener('visibilitychange', () => {
                                                                                                                                        if (document.visibilityState === 'hidden') saveNbaFeaturedDraft();
                                                                                                                                    });
                                                                                                                                    window.addEventListener('pagehide', saveNbaFeaturedDraft);
                                                                                                                                    document.querySelectorAll('[data-save-slot]').forEach(btn=>btn.addEventListener('click',()=>saveNbaFeatured(Number(btn.dataset.saveSlot))));
                                                                                                                                    document.querySelectorAll('[data-delete-slot]').forEach(btn=>btn.addEventListener('click',()=>deleteNbaFeatured(Number(btn.dataset.deleteSlot))));
                                                                                                                                    supabaseClient.auth.onAuthStateChange((_event,session)=>{ if(!document.getElementById('nbaAdminPanel').classList.contains('hidden')) showNbaAdmin(session); });
                                                                                                                                    supabaseClient.auth.getSession().then(({data})=>{ if(data?.session) showNbaAdmin(data.session); });
                                                                                                                                }

                                                                                                                                let distChartInstance = null;
                                                                                                                                let marginChartInstance = null;
                                                                                                                                let homeTeamRecord = null;
                                                                                                                                let awayTeamRecord = null;

                                                                                                                                // Solo nombres: las estadísticas NO están precargadas.
                                                                                                                                const nbaTeamNames = [
                                                                                                                                    'Atlanta Hawks','Boston Celtics','Brooklyn Nets','Charlotte Hornets','Chicago Bulls',
                                                                                                                                    'Cleveland Cavaliers','Dallas Mavericks','Denver Nuggets','Detroit Pistons','Golden State Warriors',
                                                                                                                                    'Houston Rockets','Indiana Pacers','Los Angeles Clippers','Los Angeles Lakers','Memphis Grizzlies',
                                                                                                                                    'Miami Heat','Milwaukee Bucks','Minnesota Timberwolves','New Orleans Pelicans','New York Knicks',
                                                                                                                                    'Oklahoma City Thunder','Orlando Magic','Philadelphia 76ers','Phoenix Suns','Portland Trail Blazers',
                                                                                                                                    'Sacramento Kings','San Antonio Spurs','Toronto Raptors','Utah Jazz','Washington Wizards'
                                                                                                                                ];

                                                                                                                                function setTeamFields(side, record) {
                                                                                                                                    const isHome = side === 'home';
                                                                                                                                    const ids = isHome
                                                                                                                                        ? { off: 'homeOff', def: 'homeDef', pace: 'homePace', name: 'homeName' }
                                                                                                                                        : { off: 'awayOff', def: 'awayDef', pace: 'awayPace', name: 'awayName' };
                                                                                                                                    document.getElementById(ids.name).value = record ? record.team_name : '';
                                                                                                                                    document.getElementById(ids.off).value = record ? (isHome ? record.points_for_home : record.points_for_away) ?? '' : '';
                                                                                                                                    document.getElementById(ids.def).value = record ? (isHome ? record.points_against_home : record.points_against_away) ?? '' : '';
                                                                                                                                    document.getElementById(ids.pace).value = record ? (isHome ? record.pace_home : record.pace_away) ?? '' : '';
                                                                                                                                }

                                                                                                                                function populateTeamDropdowns() {
                                                                                                                                    const homeSelect = document.getElementById('selectHomeTeam');
                                                                                                                                    const awaySelect = document.getElementById('selectAwayTeam');
                                                                                                                                    nbaTeamNames.forEach(team => {
                                                                                                                                        [homeSelect, awaySelect].forEach(select => {
                                                                                                                                            const option = document.createElement('option');
                                                                                                                                            option.value = team; option.textContent = team; select.appendChild(option);
                                                                                                                                        });
                                                                                                                                    });
                                                                                                                                    // No se seleccionan equipos ni se rellenan estadísticas automáticamente.
                                                                                                                                    homeSelect.value = ''; awaySelect.value = '';
                                                                                                                                    setTeamFields('home', null); setTeamFields('away', null);
                                                                                                                                    const status = document.getElementById('validationMessage');
                                                                                                                                    if (!supabaseClient) {
                                                                                                                                        status.textContent = 'Falta configurar la URL y la clave pública de Supabase en este archivo.';
                                                                                                                                        status.classList.remove('hidden');
                                                                                                                                    }
                                                                                                                                }

                                                                                                                                async function loadTeamStats(teamName, side) {
                                                                                                                                    const status = document.getElementById('validationMessage');
                                                                                                                                    setTeamFields(side, null);
                                                                                                                                    if (side === 'home') homeTeamRecord = null; else awayTeamRecord = null;
                                                                                                                                    if (!teamName) { calculateModel(); return; }
                                                                                                                                    if (!supabaseClient) {
                                                                                                                                        status.textContent = 'Configura primero Supabase para consultar las estadísticas NBA.';
                                                                                                                                        status.classList.remove('hidden'); return;
                                                                                                                                    }
                                                                                                                                    status.textContent = 'Consultando estadísticas de ' + teamName + '…';
                                                                                                                                    status.classList.remove('hidden');
                                                                                                                                    const cachedTeam = window.P23TeamStatsCache && window.P23TeamStatsCache.get(String(teamName).trim().toLowerCase().replace(/\s+/g, ' '));
                                                                                                                                    const { data: queriedTeam, error } = cachedTeam ? { data: cachedTeam, error: null } : await supabaseClient.from(NBA_TABLE).select('*').eq('team_name', teamName).maybeSingle();
                                                                                                                                    const data = queriedTeam;
                                                                                                                                    if (error) {
                                                                                                                                        status.textContent = 'No se pudieron consultar los datos: ' + error.message;
                                                                                                                                        return;
                                                                                                                                    }
                                                                                                                                    if (!data) {
                                                                                                                                        status.textContent = teamName + ' todavía no tiene estadísticas registradas en Supabase.';
                                                                                                                                        calculateModel(); return;
                                                                                                                                    }
                                                                                                                                    if (side === 'home') homeTeamRecord = data; else awayTeamRecord = data;
                                                                                                                                    setTeamFields(side, data);
                                                                                                                                    status.textContent = 'Estadísticas cargadas: ' + teamName + (data.season ? ' · Temporada ' + data.season : '') + '.';
                                                                                                                                    calculateModel();
                                                                                                                                }

                                                                                                                                function onHomeTeamChange() {
                                                                                                                                    loadTeamStats(document.getElementById('selectHomeTeam').value, 'home');
                                                                                                                                }
                                                                                                                                function onAwayTeamChange() {
                                                                                                                                    loadTeamStats(document.getElementById('selectAwayTeam').value, 'away');
                                                                                                                                }

                                                                                                                                // Mathematical Helper Functions

                                                                                                                                function poissonPMF(k, lambda) {
                                                                                                                                    if (lambda <= 0 || k < 0) return 0;
                                                                                                                                    const logP = k * Math.log(lambda) - lambda - lgamma(k + 1);
                                                                                                                                    return Math.exp(logP);
                                                                                                                                }

                                                                                                                                function lgamma(z) {
                                                                                                                                    const c = [
                                                                                                                                        676.5203681218851, -1259.1392167224028,
                                                                                                                                        771.32342877765313, -176.61502916214059,
                                                                                                                                        12.507343278686905, -0.13857109526572012,
                                                                                                                                        9.9843695780195716e-6, 1.5056327351493116e-7
                                                                                                                                    ];
                                                                                                                                    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
                                                                                                                                    z -= 1;
                                                                                                                                    let x = 0.99999999999980993;
                                                                                                                                    for (let i = 0; i < c.length; i++) x += c[i] / (z + i + 1);
                                                                                                                                    const t = z + c.length - 0.5;
                                                                                                                                    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
                                                                                                                                }

                                                                                                                                // Main Calculation Engine
                                                                                                                                function calculateModel() {
                                                                                                                                    // Required user inputs. Do not silently substitute missing values.
                                                                                                                                    const leagueAvg = Number(document.getElementById('leagueAvg').value);
                                                                                                                                    const leaguePace = Number(document.getElementById('leaguePace').value);
                                                                                                                                    const homePace = Number(document.getElementById('homePace').value);
                                                                                                                                    const awayPace = Number(document.getElementById('awayPace').value);
                                                                                                                                    const homeOff = Number(document.getElementById('homeOff').value);
                                                                                                                                    const homeDef = Number(document.getElementById('homeDef').value);
                                                                                                                                    const awayOff = Number(document.getElementById('awayOff').value);
                                                                                                                                    const awayDef = Number(document.getElementById('awayDef').value);
                                                                                                                                    const homeName = document.getElementById('homeName').value.trim();
                                                                                                                                    const awayName = document.getElementById('awayName').value.trim();

                                                                                                                                    const requiredValues = [leagueAvg, leaguePace, homeOff, homeDef, awayOff, awayDef, homePace, awayPace];
                                                                                                                                    if (!homeName || !awayName || requiredValues.some(v => !Number.isFinite(v)) ||
                                                                                                                                        leagueAvg <= 0 || leaguePace <= 0 || homeOff <= 0 || homeDef <= 0 || awayOff <= 0 || awayDef <= 0 || homePace <= 0 || awayPace <= 0) {
                                                                                                                                        const msg = document.getElementById('validationMessage');
                                                                                                                                        msg.textContent = 'Selecciona ambos equipos y asegúrate de que tengan estadísticas registradas: puntos a favor, puntos recibidos y Pace. También revisa los promedios de la liga. Las líneas Over/Under se calculan automáticamente al seleccionar ambos equipos.';
                                                                                                                                        msg.classList.remove('hidden');
                                                                                                                                        return;
                                                                                                                                    }

                                                                                                                                    document.getElementById('validationMessage').classList.add('hidden');

                                                                                                                                    // Ventaja de local fija e interna: no requiere intervención del usuario.
                                                                                                                                  // Ventaja de local fija e interna: no requiere intervención del usuario.
const homeAdv = 0;

// 1. Puntaje base usando fuerza de ataque y debilidad defensiva (en PTS/J)
const homeAttackStrength = homeOff / leagueAvg;
const awayDefenseWeakness = awayDef / leagueAvg;
const baseLambda = homeAttackStrength * awayDefenseWeakness * leagueAvg;

const awayAttackStrength = awayOff / leagueAvg;
const homeDefenseWeakness = homeDef / leagueAvg;
const baseMu = awayAttackStrength * homeDefenseWeakness * leagueAvg;

// 2. Ajuste de ritmo amortiguado (evita duplicar el efecto del Pace al usar PTS/J)
// peso = 0.5 aplica solo la mitad del desvío de ritmo respecto a la media de la liga
const paceWeight = 0.5;
const rawPaceFactor = ((homePace + awayPace) / 2) / leaguePace;
const effectivePaceFactor = 1 + (rawPaceFactor - 1) * paceWeight;

// 3. Proyección final sumando la ventaja de local al final
const adjustedLambda = (baseLambda * effectivePaceFactor) + (homeAdv / 2);
const adjustedMu = (baseMu * effectivePaceFactor) - (homeAdv / 2);


                                                                                                                                    // Update Header Display
                                                                                                                                    document.getElementById('expHomeScore').textContent = adjustedLambda.toFixed(1);
                                                                                                                                    document.getElementById('expAwayScore').textContent = adjustedMu.toFixed(1);
                                                                                                                                    document.getElementById('expTotalScore').textContent = (adjustedLambda + adjustedMu).toFixed(1);

                                                                                                                                    const margin = adjustedLambda - adjustedMu;
                                                                                                                                    document.getElementById('expMarginText').textContent = `Margen: ${margin >= 0 ? '+' : ''}${margin.toFixed(1)} pts (${margin >= 0 ? homeName : awayName})`;

                                                                                                                                    // Los mercados VIP se calculan exclusivamente en Supabase Edge Function.
                                                                                                                                    // El navegador ya no calcula ni conserva 1X2, Over/Under o margen VIP.
                                                                                                                                    document.getElementById('prob1').textContent = '—';
                                                                                                                                    document.getElementById('probX').textContent = '—';
                                                                                                                                    document.getElementById('prob2').textContent = '—';
                                                                                                                                    document.getElementById('quota1').textContent = 'Cuota: —';
                                                                                                                                    document.getElementById('quotaX').textContent = 'Cuota: —';
                                                                                                                                    document.getElementById('quota2').textContent = 'Cuota: —';
                                                                                                                                    document.getElementById('p23OuLines').innerHTML = '<div class="p23-ou-empty">Validando acceso VIP y calculando mercados…</div>';
                                                                                                                                    renderDistributionChart(homeName, awayName, adjustedLambda, adjustedMu);
                                                                                                                                    renderMatrixTable(adjustedLambda, adjustedMu);
                                                                                                                                    requestNbaVipCalculation(homeName, awayName, leagueAvg, leaguePace);
                                                                                                                                }

                                                                                                                                async function requestNbaVipCalculation(homeName, awayName, leagueAvg, leaguePace) {
                                                                                                                                    const host = document.getElementById('p23OuLines');
                                                                                                                                    try {
                                                                                                                                        if (!supabaseClient) throw new Error('No se pudo conectar con Supabase.');
                                                                                                                                        const { data, error } = await supabaseClient.functions.invoke('nba-vip-calculate', {
                                                                                                                                            body: { homeTeam: homeName, awayTeam: awayName, leagueAvg, leaguePace, eventId: window.P23ActiveMatchContext?.eventId || '', gameDate: window.P23ActiveMatchContext?.gameDate || new Date().toISOString().slice(0,10), contextAdjustments: window.P23ContextAdjustments?.[homeName + '|' + awayName] || { homePoints: 0, awayPoints: 0 } }
                                                                                                                                        });
                                                                                                                                        if (error) throw error;
                                                                                                                                        if (!data || data.error) throw new Error(data?.error || 'No se recibieron resultados VIP.');

                                                                                                                                        // Quantum Value: copia de solo lectura; no toca ni reinicia la sesión VIP.
                                                                                                                                      const expH = Number(data.expectedHome);
                                                                                                                                      const expA = Number(data.expectedAway);
                                                                                                                                    if (Number.isFinite(expH) && Number.isFinite(expA)) {
                                                                                                                                   const margin = expH - expA;
                                                                                                                                   document.getElementById('expHomeScore').textContent = expH.toFixed(1);
                                                                                                                                   document.getElementById('expAwayScore').textContent = expA.toFixed(1);
                                                                                                                                  document.getElementById('expTotalScore').textContent = (expH + expA).toFixed(1);
                                                                                                                                  document.getElementById('expMarginText').textContent = `Margen: ${margin >= 0 ? '+' : ''}${margin.toFixed(1)} pts (${margin >= 0 ? homeName : awayName})`;
                                                                                                                                  renderDistributionChart(homeName, awayName, expH, expA);
                                                                                                                                 renderMatrixTable(expH, expA);
}

                                                                                                                                        try {
                                                                                                                                            window.P23QuantumModelSnapshot = {
                                                                                                                                                homeName, awayName,
                                                                                                                                                expectedHome: Number(data.expectedHome),
                                                                                                                                                expectedAway: Number(data.expectedAway),
                                                                                                                                                baseExpectedHome: Number(data.baseExpectedHome ?? data.expectedHome),
                                                                                                                                                baseExpectedAway: Number(data.baseExpectedAway ?? data.expectedAway),
                                                                                                                                                homeContextAdjustment: Number(data.homeContextAdjustment || 0),
                                                                                                                                                awayContextAdjustment: Number(data.awayContextAdjustment || 0),
                                                                                                                                                expectedTotal: Number(data.expectedHome) + Number(data.expectedAway),
                                                                                                                                                totalDistribution: data.totalDistribution,
                                                                                                                                                capturedAt: new Date().toISOString()
                                                                                                                                            };
                                                                                                                                            if (typeof window.P23QuantumValueModelReady === 'function') {
                                                                                                                                                window.P23QuantumValueModelReady(window.P23QuantumModelSnapshot);
                                                                                                                                            }
                                                                                                                                        } catch (qvaBridgeError) {
                                                                                                                                            console.warn('Quantum Value: no se pudo actualizar la lectura del modelo.', qvaBridgeError);
                                                                                                                                        }

                                                                                                                                        const pct = value => (Number(value) * 100).toFixed(1) + '%';
                                                                                                                                        document.getElementById('prob1').textContent = pct(data.homeWin);
                                                                                                                                        document.getElementById('probX').textContent = pct(data.tie);
                                                                                                                                        document.getElementById('prob2').textContent = pct(data.awayWin);
                                                                                                                                        document.getElementById('quota1').textContent = `Cuota: ${(1 / data.homeWin).toFixed(2)}`;
                                                                                                                                        document.getElementById('quotaX').textContent = `Cuota: ${(1 / data.tie).toFixed(2)}`;
                                                                                                                                        document.getElementById('quota2').textContent = `Cuota: ${(1 / data.awayWin).toFixed(2)}`;
                                                                                                                                        renderOverUnderLines(data.totalDistribution, data.expectedHome + data.expectedAway);
                                                                                                                                        renderMarginChart(data.marginBins, homeName, awayName);
                                                                                                                                        if (typeof window.P23UpdateAnalysis === 'function' && window.P23QuantumModelSnapshot) {
                                                                                                                                            window.P23UpdateAnalysis(window.P23QuantumModelSnapshot);
                                                                                                                                        }
                                                                                                                                    } catch (err) {
                                                                                                                                        document.getElementById('prob1').textContent = '🔒';
                                                                                                                                        document.getElementById('probX').textContent = '🔒';
                                                                                                                                        document.getElementById('prob2').textContent = '🔒';
                                                                                                                                        if (host) host.innerHTML = '<div class="p23-ou-empty">Mercados VIP no disponibles: ' + String(err.message || 'servicio no disponible.') + '</div>';
                                                                                                                                        if (typeof window.P23UpdateAnalysis === 'function') {
                                                                                                                                            const h = Number(document.getElementById('expHomeScore')?.textContent), a = Number(document.getElementById('expAwayScore')?.textContent);
                                                                                                                                            if (Number.isFinite(h) && Number.isFinite(a) && h > 0 && a > 0) window.P23UpdateAnalysis({homeName,awayName,expectedHome:h,expectedAway:a,expectedTotal:h+a});
                                                                                                                                        }
                                                                                                                                        console.warn('NBA VIP:', err);
                                                                                                                                    }
                                                                                                                                }

                                                                                                                                // Render six dynamic totals around the model projection.
                                                                                                                                // For each half-point line, OVER means total > line and UNDER means total < line.
                                                                                                                                function renderOverUnderLines(totalDistribution, expectedTotal) {
                                                                                                                                    const host = document.getElementById('p23OuLines');
                                                                                                                                    const expected = document.getElementById('p23OuExpected');
                                                                                                                                    if (!host) return;
                                                                                                                                    if (expected) expected.textContent = Number(expectedTotal).toFixed(1) + ' PTS';

                                                                                                                                    const centerLine = Math.round((expectedTotal - 0.5) / 5) * 5 + 0.5;
                                                                                                                                    const offsets = [-10, -5, 0, 5, 10, 15];
                                                                                                                                    const lines = offsets.map(offset => centerLine + offset);
                                                                                                                                    const distributionEntries = Object.entries(totalDistribution).map(([total, probability]) => [Number(total), probability]);
                                                                                                                                    const distributionMass = distributionEntries.reduce((sum, entry) => sum + entry[1], 0);

                                                                                                                                    if (!distributionMass || !Number.isFinite(distributionMass)) {
                                                                                                                                        host.innerHTML = '<div class="p23-ou-empty">No fue posible generar las probabilidades de puntos.</div>';
                                                                                                                                        return;
                                                                                                                                    }

                                                                                                                                    const results = lines.map(line => {
                                                                                                                                        let over = 0;
                                                                                                                                        let under = 0;
                                                                                                                                        distributionEntries.forEach(([total, probability]) => {
                                                                                                                                            if (total > line) over += probability;
                                                                                                                                            else under += probability;
                                                                                                                                        });
                                                                                                                                        over /= distributionMass;
                                                                                                                                        under /= distributionMass;
                                                                                                                                        return { line, over, under };
                                                                                                                                    });
                                                                                                                                    const centerIndex = results.reduce((best, item, index, arr) => {
                                                                                                                                        const distance = Math.abs(item.over - 0.5);
                                                                                                                                        return distance < Math.abs(arr[best].over - 0.5) ? index : best;
                                                                                                                                    }, 0);

                                                                                                                                    host.innerHTML = results.map((item, index) => {
                                                                                                                                        const overPct = item.over * 100;
                                                                                                                                        const underPct = item.under * 100;
                                                                                                                                        const centerTag = index === centerIndex ? '<span class="p23-ou-center-tag">LÍNEA CENTRAL</span>' : '';
                                                                                                                                        return `
                                                                                                                                            <article class="p23-ou-card ${index === centerIndex ? 'is-center' : ''}">
                                                                                                                                                ${centerTag}
                                                                                                                                                <strong class="p23-ou-line">${item.line.toFixed(1)}<small>PTS</small></strong>
                                                                                                                                                <div class="p23-ou-sides">
                                                                                                                                                    <div class="p23-ou-side over">
                                                                                                                                                        <span class="p23-ou-side-label">OVER</span>
                                                                                                                                                        <b class="p23-ou-pct">${overPct.toFixed(1)}%</b>
                                                                                                                                                        <div class="p23-ou-track"><div class="p23-ou-fill" style="width:${overPct.toFixed(1)}%"></div></div>
                                                                                                                                                    </div>
                                                                                                                                                    <div class="p23-ou-side under">
                                                                                                                                                        <span class="p23-ou-side-label">UNDER</span>
                                                                                                                                                        <b class="p23-ou-pct">${underPct.toFixed(1)}%</b>
                                                                                                                                                        <div class="p23-ou-track"><div class="p23-ou-fill" style="width:${underPct.toFixed(1)}%"></div></div>
                                                                                                                                                    </div>
                                                                                                                                                </div>
                                                                                                                                            </article>`;
                                                                                                                                    }).join('');
                                                                                                                                }

                                                                                                                                // Render Score Range Matrix Table
                                                                                                                                function renderMatrixTable(lambda, mu) {
                                                                                                                                    const ranges = [
                                                                                                                                        { label: '< 100', min: 0, max: 99 },
                                                                                                                                        { label: '100-109', min: 100, max: 109 },
                                                                                                                                        { label: '110-119', min: 110, max: 119 },
                                                                                                                                        { label: '120-129', min: 120, max: 129 },
                                                                                                                                        { label: '130+', min: 130, max: 200 }
                                                                                                                                    ];

                                                                                                                                    const tbody = document.getElementById('matrixTableBody');
                                                                                                                                    tbody.innerHTML = '';

                                                                                                                                    ranges.forEach(hRange => {
                                                                                                                                        let rowHTML = `<tr><td class="p-2 font-bold bg-gray-800/50 text-gray-300">${hRange.label}</td>`;
                                                                                                                                        ranges.forEach(aRange => {
                                                                                                                                            let cellProb = 0;
                                                                                                                                            for (let h = hRange.min; h <= hRange.max; h++) {
                                                                                                                                                for (let a = aRange.min; a <= aRange.max; a++) {
                                                                                                                                                    const pH = poissonPMF(h, lambda);
                                                                                                                                                    const pA = poissonPMF(a, mu);
                                                                                                                                                    cellProb += pH * pA;
                                                                                                                                                }
                                                                                                                                            }
                                                                                                                                            const pct = (cellProb * 100).toFixed(1);
                                                                                                                                            const alpha = Math.min(1, cellProb * 8);
                                                                                                                                            rowHTML += `<td class="p-2 text-center" style="background-color: rgba(249, 115, 22, ${alpha * 0.25});">${pct}%</td>`;
                                                                                                                                        });
                                                                                                                                        rowHTML += `</tr>`;
                                                                                                                                        tbody.innerHTML += rowHTML;
                                                                                                                                    });
                                                                                                                                }

                                                                                                                                // Render Points Distribution Line Chart
                                                                                                                                function renderDistributionChart(homeName, awayName, lambda, mu) {
                                                                                                                                    const ctx = document.getElementById('distributionChart').getContext('2d');

                                                                                                                                    const labels = [];
                                                                                                                                    const homeData = [];
                                                                                                                                    const awayData = [];

                                                                                                                                    const start = Math.floor(Math.min(lambda, mu) - 25);
                                                                                                                                    const end = Math.ceil(Math.max(lambda, mu) + 25);

                                                                                                                                    for (let i = start; i <= end; i += 2) {
                                                                                                                                        labels.push(i);
                                                                                                                                        homeData.push((poissonPMF(i, lambda) * 100).toFixed(2));
                                                                                                                                        awayData.push((poissonPMF(i, mu) * 100).toFixed(2));
                                                                                                                                    }

                                                                                                                                    if (distChartInstance) distChartInstance.destroy();

                                                                                                                                    distChartInstance = new Chart(ctx, {
                                                                                                                                        type: 'line',
                                                                                                                                        data: {
                                                                                                                                            labels: labels,
                                                                                                                                            datasets: [
                                                                                                                                                {
                                                                                                                                                    label: homeName,
                                                                                                                                                    data: homeData,
                                                                                                                                                    borderColor: '#78ad91',
                                                                                                                                                    backgroundColor: 'rgba(120, 173, 145, 0.14)',
                                                                                                                                                    fill: true,
                                                                                                                                                    tension: 0.4,
                                                                                                                                                    pointRadius: 0
                                                                                                                                                },
                                                                                                                                                {
                                                                                                                                                    label: awayName,
                                                                                                                                                    data: awayData,
                                                                                                                                                    borderColor: '#c58a62',
                                                                                                                                                    backgroundColor: 'rgba(197, 138, 98, 0.12)',
                                                                                                                                                    fill: true,
                                                                                                                                                    tension: 0.4,
                                                                                                                                                    pointRadius: 0
                                                                                                                                                }
                                                                                                                                            ]
                                                                                                                                        },
                                                                                                                                        options: {
                                                                                                                                            responsive: true,
                                                                                                                                            maintainAspectRatio: false,
                                                                                                                                            plugins: {
                                                                                                                                                legend: { labels: { color: '#7c8981', font: { size: 10 } } }
                                                                                                                                            },
                                                                                                                                            scales: {
                                                                                                                                                x: { grid: { color: '#e4ebe5' }, ticks: { color: '#7c8981', font: { size: 9 } } },
                                                                                                                                                y: { grid: { color: '#e4ebe5' }, ticks: { color: '#7c8981', font: { size: 9 } } }
                                                                                                                                            }
                                                                                                                                        }
                                                                                                                                    });
                                                                                                                                }



                                                                                                                                // Render Margin of Victory Bar Chart
                                                                                                                                function renderMarginChart(marginBins, homeName, awayName) {
                                                                                                                                    const ctx = document.getElementById('marginChart').getContext('2d');

                                                                                                                                    const labels = [`${homeName} 15+`, `${homeName} 7-14`, `${homeName} 1-6`, 'Prórroga', `${awayName} 1-6`, `${awayName} 7-14`, `${awayName} 15+`];
                                                                                                                                    const data = [
                                                                                                                                        (marginBins['Home 15+'] * 100).toFixed(1),
                                                                                                                                        (marginBins['Home 7-14'] * 100).toFixed(1),
                                                                                                                                        (marginBins['Home 1-6'] * 100).toFixed(1),
                                                                                                                                        (marginBins['OT (0)'] * 100).toFixed(1),
                                                                                                                                        (marginBins['Away 1-6'] * 100).toFixed(1),
                                                                                                                                        (marginBins['Away 7-14'] * 100).toFixed(1),
                                                                                                                                        (marginBins['Away 15+'] * 100).toFixed(1)
                                                                                                                                    ];

                                                                                                                                    if (marginChartInstance) marginChartInstance.destroy();

                                                                                                                                    marginChartInstance = new Chart(ctx, {
                                                                                                                                        type: 'bar',
                                                                                                                                        data: {
                                                                                                                                            labels: labels,
                                                                                                                                            datasets: [{
                                                                                                                                                label: 'Probabilidad (%)',
                                                                                                                                                data: data,
                                                                                                                                                backgroundColor: [
                                                                                                                                                    'rgba(120, 173, 145, 0.82)',
                                                                                                                                                    'rgba(120, 173, 145, 0.65)',
                                                                                                                                                    'rgba(120, 173, 145, 0.48)',
                                                                                                                                                    'rgba(177, 177, 150, 0.62)',
                                                                                                                                                    'rgba(197, 138, 98, 0.48)',
                                                                                                                                                    'rgba(197, 138, 98, 0.65)',
                                                                                                                                                    'rgba(197, 138, 98, 0.82)'
                                                                                                                                                ],
                                                                                                                                                borderRadius: 4
                                                                                                                                            }]
                                                                                                                                        },
                                                                                                                                        options: {
                                                                                                                                            responsive: true,
                                                                                                                                            maintainAspectRatio: false,
                                                                                                                                            plugins: {
                                                                                                                                                legend: { display: false }
                                                                                                                                            },
                                                                                                                                            scales: {
                                                                                                                                                x: { grid: { display: false }, ticks: { color: '#7c8981', font: { size: 8 } } },
                                                                                                                                                y: { grid: { color: '#e4ebe5' }, ticks: { color: '#7c8981', font: { size: 9 } } }
                                                                                                                                            }
                                                                                                                                        }
                                                                                                                                    });
                                                                                                                                }

                                                                                                                                document.getElementById('selectHomeTeam').addEventListener('change', onHomeTeamChange);
                                                                                                                                document.getElementById('selectAwayTeam').addEventListener('change', onAwayTeamChange);

                                                                                                                                // Automatic calculation: selecting/changing either team loads its stats and refreshes the model.
                                                                                                                                window.addEventListener('load', () => {
                                                                                                                                    populateTeamDropdowns();
                                                                                                                                    loadNbaFeatured();
                                                                                                                                    if (supabaseClient) initNbaFeaturedAdmin();
                                                                                                                                });
    
/* ===== END {label} ===== */


/* ===== BEGIN p23-reference-arena-layout ===== */

(function(){
                                                                                                  function mountP23Arena(){
                                                                                                    const featured=document.getElementById('nbaFeaturedSection');
                                                                                                    const sponsors=document.getElementById('nbaCasinoOdds');
                                                                                                    if(!featured||!sponsors||document.getElementById('p23MatchArena')) return;
                                                                                                    const shell=document.createElement('section');
                                                                                                    shell.id='p23MatchArena';
                                                                                                    shell.setAttribute('aria-label','Partido destacado NBA y cuotas de patrocinadores');
                                                                                                    featured.parentNode.insertBefore(shell,featured);
                                                                                                    shell.appendChild(featured);
                                                                                                    shell.appendChild(sponsors);
                                                                                                  }
                                                                                                  if(document.readyState==='loading'){
                                                                                                    document.addEventListener('DOMContentLoaded',mountP23Arena,{once:true});
                                                                                                  }else{
                                                                                                    mountP23Arena();
                                                                                                  }
})();
    
/* ===== END {label} ===== */


/* ===== BEGIN p23-matrix-highlight-data ===== */

(function(){
                                                                                                 function markImportantMatrixValues(){
                                                                                                   const body=document.getElementById('matrixTableBody');
                                                                                                   if(!body)return;
                                                                                                   body.querySelectorAll('tr').forEach(row=>{
                                                                                                     row.querySelectorAll('td').forEach(cell=>{
                                                                                                       cell.classList.remove('p23-hot-cell','p23-mid-cell');
                                                                                                       const raw=(cell.textContent||'').replace(/\s/g,'').replace('%','').replace(',','.');
                                                                                                       const value=Number.parseFloat(raw);
                                                                                                       if(Number.isFinite(value)&&value>=15)cell.classList.add('p23-hot-cell');
                                                                                                       else if(Number.isFinite(value)&&value>=5)cell.classList.add('p23-mid-cell');
                                                                                                     });
                                                                                                   });
                                                                                                 }
                                                                                                 function init(){
                                                                                                   markImportantMatrixValues();
                                                                                                   const body=document.getElementById('matrixTableBody');
                                                                                                   if(body&&window.MutationObserver){
                                                                                                     new MutationObserver(markImportantMatrixValues).observe(body,{childList:true,subtree:true,characterData:true});
                                                                                                   }
                                                                                                 }
                                                                                                 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
    
/* ===== END {label} ===== */


/* ===== BEGIN p23-affiliate-probability-recommendations ===== */

(function(){
                                                                                                  'use strict';
                                                                                                  const THRESHOLD = 81;
                                                                                                  const partners = [
                                                                                                    {name:'NOVIBET', mark:'N', url:'https://bdeal.io/novibet/163501/1'},
                                                                                                    {name:'CODERE', mark:'C', url:'https://bdeal.io/codere/163500/1'},
                                                                                                    {name:'SPORTIUM', mark:'S', url:'https://bdeal.io/sportium/163502/1'},
                                                                                                    {name:'LOCOWIN', mark:'L', url:'https://xwin.to/locowin/165094/1'}
                                                                                                  ];
                                                                                                  let rotation = 0;
                                                                                                  const seen = new WeakMap();
                                                                                                  const pending = new WeakSet();

                                                                                                  function readPercent(node){
                                                                                                    const match = (node.textContent || '').replace(',', '.').match(/(\d+(?:\.\d+)?)\s*%/);
                                                                                                    return match ? Number(match[1]) : NaN;
                                                                                                  }
                                                                                                  function showRecommendation(node, stamp){
                                                                                                    if(!node || !node.isConnected || node.textContent.trim() !== stamp) return;
                                                                                                    const anchor = node.parentElement;
                                                                                                    if(!anchor) return;
                                                                                                    const old = anchor.querySelector(':scope > .p23-affiliate-bubble');
                                                                                                    if(old) old.remove();

                                                                                                    const partner = partners[rotation++ % partners.length];
                                                                                                    anchor.classList.add('p23-affiliate-anchor');

                                                                                                    const link = document.createElement('a');
                                                                                                    link.className = 'p23-affiliate-bubble';
                                                                                                    link.classList.add(['p23-neon-green','p23-neon-yellow','p23-neon-red'][(rotation - 1) % 3]);
                                                                                                    link.href = partner.url;
                                                                                                    link.target = '_blank';
                                                                                                    link.rel = 'noopener noreferrer sponsored';
                                                                                                    link.setAttribute('aria-label', 'Promoción de afiliado de ' + partner.name + '. Solo mayores de 18 años.');
                                                                                                    link.innerHTML = '<span class="p23-affiliate-mark" aria-hidden="true">'+partner.mark+'</span>'+
                                                                                                      '<span class="p23-affiliate-copy"><strong>¡Pssst! '+partner.name+'</strong>'+
                                                                                                      '<small>Promoción para este mercado</small><span class="p23-affiliate-disclosure">Enlace afiliado · +18 · </span></span>';
                                                                                                    node.insertAdjacentElement('afterend', link);
                                                                                                  }
                                                                                                  function addRecommendation(node){
                                                                                                    if(!node || !node.isConnected) return;
                                                                                                    const value = readPercent(node);
                                                                                                    const anchor = node.parentElement;
                                                                                                    if(!Number.isFinite(value) || value <= THRESHOLD){
                                                                                                      const old = anchor && anchor.querySelector(':scope > .p23-affiliate-bubble');
                                                                                                      if(old) old.remove();
                                                                                                      node.classList.remove('p23-affiliate-pulse');
                                                                                                      pending.delete(node);
                                                                                                      return;
                                                                                                    }
                                                                                                    const stamp = node.textContent.trim();
                                                                                                    if(seen.get(node) === stamp && (pending.has(node) || (anchor && anchor.querySelector(':scope > .p23-affiliate-bubble')))) return;
                                                                                                    seen.set(node, stamp);
                                                                                                    if(!anchor) return;
                                                                                                    const old = anchor.querySelector(':scope > .p23-affiliate-bubble');
                                                                                                    if(old) old.remove();

                                                                                                    // Secuencia intencional: primero termina el rebote del porcentaje;
                                                                                                    // solo entonces se revela la burbuja de recomendación.
                                                                                                    pending.add(node);
                                                                                                    node.classList.remove('p23-affiliate-pulse');
                                                                                                    void node.offsetWidth;
                                                                                                    node.classList.add('p23-affiliate-pulse');

                                                                                                    let finished = false;
                                                                                                    const reveal = () => {
                                                                                                      if(finished) return;
                                                                                                      finished = true;
                                                                                                      node.removeEventListener('animationend', onAnimationEnd);
                                                                                                      pending.delete(node);
                                                                                                      if(!node.isConnected || node.textContent.trim() !== stamp) return;
                                                                                                      showRecommendation(node, stamp);
                                                                                                    };
                                                                                                    const onAnimationEnd = event => {
                                                                                                      if(event.target === node && event.animationName === 'p23ProbabilityPulse') reveal();
                                                                                                    };
                                                                                                    node.addEventListener('animationend', onAnimationEnd);
                                                                                                    // Respaldo por si el navegador no dispara animationend.
                                                                                                    setTimeout(reveal, 900);
                                                                                                  }
                                                                                                  function scan(){
                                                                                                    // 1X2 markets
                                                                                                    ['prob1','probX','prob2'].forEach(id=>addRecommendation(document.getElementById(id)));
                                                                                                    // All Over/Under lines, both sides
                                                                                                    document.querySelectorAll('#p23OuLines .p23-ou-pct').forEach(addRecommendation);
                                                                                                    // Probability matrix, only percentage cells (not labels)
                                                                                                    document.querySelectorAll('#matrixTableBody td').forEach(cell=>{
                                                                                                      if(/%/.test(cell.textContent || '')) addRecommendation(cell);
                                                                                                    });
                                                                                                  }
                                                                                                  function scheduleScan(){
                                                                                                    requestAnimationFrame(()=>requestAnimationFrame(scan));
                                                                                                  }
                                                                                                  function init(){
                                                                                                    scheduleScan();
                                                                                                    const targets = [
                                                                                                      document.getElementById('prob1'),
                                                                                                      document.getElementById('probX'),
                                                                                                      document.getElementById('prob2'),
                                                                                                      document.getElementById('p23OuLines'),
                                                                                                      document.getElementById('matrixTableBody')
                                                                                                    ].filter(Boolean);
                                                                                                    if(window.MutationObserver){
                                                                                                      const observer = new MutationObserver(scheduleScan);
                                                                                                      targets.forEach(target=>observer.observe(target,{childList:true,subtree:true,characterData:true}));
                                                                                                    }
                                                                                                    // The model writes the 1X2 values directly, so also rescan after its render cycle.
                                                                                                    document.getElementById('selectHomeTeam')?.addEventListener('change',()=>setTimeout(scheduleScan,80));
                                                                                                    document.getElementById('selectAwayTeam')?.addEventListener('change',()=>setTimeout(scheduleScan,80));
                                                                                                  }
                                                                                                  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
                                                                                                  else init();
})();
    
/* ===== END {label} ===== */


/* ===== BEGIN nba-vip-auth-logic ===== */

(function(){
                                                                                                  const client = window.supabase && window.supabase.createClient ? window.supabase.createClient('https://swzkzcolwbqkkcpiavae.supabase.co/','sb_publishable_rwklpjmWZyM9rpumvM75MQ_JDfk1AQG') : null;
                                                                                                  const $ = id => document.getElementById(id);
                                                                                                  let vipActive = false;
                                                                                                  window.P23VipActive = false;
                                                                                                  function message(text, bad=false){ const el=$('nbaVipMessage'); if(el){el.textContent=text;el.style.color=bad?'#fca5a5':'#d1d5db';} }
                                                                                                  function lockVipSections(locked){
                                                                                                    locked=!!locked&&!window.P23FreeMatchActive;
                                                                                                    const selectors=['#nbaMainDashboard > div:first-child .grid.grid-cols-3.gap-3.mb-6','#nbaOuPanel','#nbaAnalyticsCharts > div:nth-child(2)'];
                                                                                                    selectors.forEach(sel=>{const el=document.querySelector(sel);if(!el)return;el.classList.toggle('nba-vip-locked',locked);let content=el.querySelector(':scope > .nba-vip-content');let overlay=el.querySelector(':scope > .nba-vip-lock-overlay');if(locked){if(!content){content=document.createElement('div');content.className='nba-vip-content';while(el.firstChild && !el.firstChild.classList?.contains('nba-vip-lock-overlay'))content.appendChild(el.firstChild);el.appendChild(content);}if(!overlay){overlay=document.createElement('div');overlay.className='nba-vip-lock-overlay';overlay.innerHTML='<div><div style="font-size:22px;margin-bottom:5px">🔒</div><strong style="display:block;color:#f3d69b;font-size:12px;letter-spacing:.08em">MERCADO VIP</strong><span style="display:block;color:#d1d5db;font-size:10px;margin-top:5px">Inicia sesión y solicita la validación de tu membresía por WhatsApp, Telegram o correo.</span></div>';el.appendChild(overlay);}}else{if(content){while(content.firstChild)el.insertBefore(content.firstChild,content);content.remove();}overlay?.remove();}});
                                                                                                  }
                                                                                                  window.P23ApplyVipLocks=()=>lockVipSections(!vipActive);
                                                                                                  async function refresh(session){
                                                                                                    // Publica la sesión que ya valida el módulo de acceso NBA para que
                                                                                                    // el formulario administrativo use exactamente la misma autenticación.
                                                                                                    window.P23AuthSession = session || null;
                                                                                                    window.dispatchEvent(new CustomEvent('p23-auth-session', {detail: window.P23AuthSession}));
                                                                                                    const signed=!!session; $('nbaVipSignedOut').classList.toggle('hidden',signed);$('nbaVipSignedIn').classList.toggle('hidden',!signed);
                                                                                                    if(!session){vipActive=false;window.P23VipActive=false;window.dispatchEvent(new CustomEvent('p23-vip-status',{detail:false}));$('nbaVipStatus').textContent='No has iniciado sesión';$('nbaVipStatus').className='text-[10px] font-bold px-3 py-2 rounded-full border border-white/10 bg-black/20 text-gray-300';lockVipSections(true);return;}
                                                                                                    $('nbaVipUserEmail').textContent=session.user.email||'Cuenta NBA';$('nbaVipStatus').textContent='Cuenta conectada';
                                                                                                    const {data,error}=await client.rpc('nba_is_vip_active');
                                                                                                    vipActive=!error && data===true;
                                                                                                    window.P23VipActive=vipActive;
                                                                                                    window.dispatchEvent(new CustomEvent('p23-vip-status',{detail:vipActive}));
                                                                                                    if(vipActive){$('nbaVipStatus').textContent='VIP ACTIVO';$('nbaVipStatus').className='text-[10px] font-bold px-3 py-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 text-emerald-300';$('nbaVipMembershipText').textContent='Tu membresía está activa. ¡Bienvenido!';message('Acceso VIP validado por Supabase.');}
                                                                                                    else{$('nbaVipStatus').textContent='VIP PENDIENTE';$('nbaVipStatus').className='text-[10px] font-bold px-3 py-2 rounded-full border border-amber-400/40 bg-amber-500/10 text-amber-200';$('nbaVipMembershipText').textContent='Tu cuenta existe, pero todavía no tiene una membresía activa o ya venció.';message(error?'No se pudo consultar la membresía. Verifica que ejecutaste el SQL NBA VIP.':'Cuenta conectada; la membresía aún no está activa. Envía tus comprobantes por WhatsApp, Telegram o correo para solicitar la validación.');}
                                                                                                    lockVipSections(!vipActive);
                                                                                                  }
                                                                                                  if(!client){message('No se pudo cargar Supabase. Revisa tu conexión.',true);return;}
                                                                                                  $('nbaVipLogin').addEventListener('click',async()=>{const email=$('nbaVipEmail').value.trim(),password=$('nbaVipPassword').value;if(!email||!password){message('Escribe tu correo y contraseña.',true);return;}message('Conectando…');const {data,error}=await client.auth.signInWithPassword({email,password});if(error){message(error.message,true);return;}await refresh(data.session);});
                                                                                                  $('nbaVipGoogle').addEventListener('click',async()=>{
                                                                                                    message('Conectando con Google…');
                                                                                                    const redirectTo = `${window.location.origin}${window.location.pathname}`;
                                                                                                    const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo}});
                                                                                                    if(error) message('No se pudo iniciar con Google: '+error.message,true);
                                                                                                  });
                                                                                                  $('nbaVipRegister').addEventListener('click',async()=>{
                                                                                                    const email=$('nbaVipEmail').value.trim(),password=$('nbaVipPassword').value;
                                                                                                    if(!email||password.length<6){message('Escribe un correo válido y una contraseña de al menos 6 caracteres.',true);return;}
                                                                                                    message('Creando tu cuenta…');
                                                                                                    // Fuerza que el enlace de confirmación regrese a ESTA calculadora NBA,
                                                                                                    // no al Site URL general que pudiera estar configurado para Predadiction.
                                                                                                    const nbaEmailRedirectTo = `${window.location.origin}${window.location.pathname}`;
                                                                                                    const {data,error}=await client.auth.signUp({
                                                                                                      email,
                                                                                                      password,
                                                                                                      options:{emailRedirectTo:nbaEmailRedirectTo}
                                                                                                    });
                                                                                                    if(error){message(error.message,true);return;}
                                                                                                    if(data.session){
                                                                                                      await refresh(data.session);
                                                                                                      message('¡Cuenta creada! Envía tus comprobantes por WhatsApp, Telegram o correo. Tu membresía se activará cuando el administrador valide tu solicitud.');
                                                                                                    }else{
                                                                                                      message('¡Cuenta creada! Revisa tu correo y confirma el registro. Al abrir el enlace regresarás a esta calculadora NBA.');
                                                                                                    }
                                                                                                  });
                                                                                                  $('nbaVipLogout').addEventListener('click',async()=>{const {error}=await client.auth.signOut();if(error){message(error.message,true);return;}await refresh(null);message('Sesión cerrada.');});
                                                                                                  client.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>refresh(session),0);});
                                                                                                  client.auth.getSession().then(({data})=>refresh(data.session));
})();
    
/* ===== END {label} ===== */


/* ===== BEGIN nba-daily-picks-logic ===== */

(function(){
                                                                                                  const client = window.supabase && window.supabase.createClient ? window.supabase.createClient('https://swzkzcolwbqkkcpiavae.supabase.co/','sb_publishable_rwklpjmWZyM9rpumvM75MQ_JDfk1AQG') : null;
                                                                                                  const bucket = 'nba-daily-picks';
                                                                                                  const adminEmail = '7games.galaxy@gmail.com';
                                                                                                  const section = document.getElementById('nbaDailyPicksSection');
                                                                                                  const grid = document.getElementById('nbaDailyPicksGrid');
                                                                                                  const status = document.getElementById('nbaDailyPicksAdminStatus');
                                                                                                  const setStatus = (msg, bad=false) => { if(status){status.textContent=msg;status.style.color=bad?'#fca5a5':'#d1d5db';} };
                                                                                                  async function renderPicks(session){
                                                                                                    if(!client || !section || !grid) return;
                                                                                                    section.classList.add('hidden');
                                                                                                    grid.innerHTML = '<p class="col-span-full text-xs text-gray-400">Validando acceso VIP…</p>';
                                                                                                    if(!session){grid.innerHTML='<p class="col-span-full text-xs text-gray-400">Inicia sesión con una membresía VIP activa para ver los pronósticos.</p>';return;}
                                                                                                    const isAdmin=(session.user?.email||'').toLowerCase()===adminEmail;
                                                                                                    let isVip=isAdmin;
                                                                                                    if(!isAdmin){const {data,error}=await client.rpc('nba_is_vip_active');isVip=!error && data===true;}
                                                                                                    if(!isVip){grid.innerHTML='<p class="col-span-full text-xs text-gray-400">🔒 Esta sección es exclusiva para suscriptores VIP con membresía activa.</p>';return;}
                                                                                                    const results=await Promise.all([1,2,3].map(async n=>{const path=`slot-${n}.jpg`;const {data,error}=await client.storage.from(bucket).createSignedUrl(path,3600);return error?null:data?.signedUrl||null;}));
                                                                                                    const available=results.filter(Boolean);
                                                                                                    if(!available.length){grid.innerHTML='<p class="col-span-full text-xs text-gray-400">Los pronósticos de hoy aún no están publicados.</p>';return;}
                                                                                                    grid.innerHTML=results.map((url,i)=>url?`<button type="button" class="nba-pick-open overflow-hidden rounded-xl border border-white/10 bg-black/30" data-pick-index="${i}" aria-label="Ampliar pronóstico ${i+1}"><img src="${url}" alt="Pronóstico VIP ${i+1}" class="block h-auto w-full object-contain" loading="lazy"></button>`:'<div class="rounded-xl border border-white/10 bg-black/20 p-5 text-center text-xs text-gray-500">Pronóstico pendiente</div>').join('');
                                                                                                    grid.querySelectorAll('.nba-pick-open').forEach(btn=>btn.addEventListener('click',()=>{const url=results[Number(btn.dataset.pickIndex)];if(url)window.open(url,'_blank','noopener');}));
                                                                                                    section.classList.remove('hidden');
                                                                                                  }
                                                                                                  async function publish(){
                                                                                                    if(!client)return setStatus('No hay conexión con Supabase.',true);
                                                                                                    const {data:{session}}=await client.auth.getSession();
                                                                                                    if((session?.user?.email||'').toLowerCase()!==adminEmail)return setStatus('Solo el administrador puede publicar.',true);
                                                                                                    const files=[1,2,3].map(n=>document.getElementById(`nbaPickImage${n}`)?.files?.[0]||null);
                                                                                                    if(files.every(f=>!f))return setStatus('Selecciona al menos una imagen.',true);
                                                                                                    for(let i=0;i<3;i++){
                                                                                                      if(!files[i])continue;
                                                                                                      if(!files[i].type.startsWith('image/'))return setStatus(`El archivo ${i+1} no es una imagen válida.`,true);
                                                                                                      if(files[i].size>12*1024*1024)return setStatus(`La imagen ${i+1} supera 12 MB.`,true);
                                                                                                    }
                                                                                                    const button=document.getElementById('nbaPublishDailyPicks');button.disabled=true;button.textContent='PUBLICANDO…';
                                                                                                    try{
                                                                                                      for(let i=0;i<3;i++){if(!files[i])continue;const {error}=await client.storage.from(bucket).upload(`slot-${i+1}.jpg`,files[i],{upsert:true,contentType:files[i].type,cacheControl:'0'});if(error)throw error;}
                                                                                                      setStatus('Imágenes publicadas. Los VIP ya pueden verlas.');
                                                                                                      [1,2,3].forEach(n=>{const el=document.getElementById(`nbaPickImage${n}`);if(el)el.value='';});
                                                                                                      const {data:{session:current}}=await client.auth.getSession();await renderPicks(current);
                                                                                                    }catch(e){console.error(e);setStatus('No se pudo publicar: '+(e.message||'revisa las políticas de Storage.'),true);}
                                                                                                    finally{button.disabled=false;button.textContent='PUBLICAR / REEMPLAZAR IMÁGENES';}
                                                                                                  }
                                                                                                  document.getElementById('nbaPublishDailyPicks')?.addEventListener('click',publish);
                                                                                                  if(client){client.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>renderPicks(session),0);});client.auth.getSession().then(({data})=>renderPicks(data.session));}
})();
    
/* ===== END {label} ===== */


/* ===== BEGIN quantum-value-risk-analyzer-logic ===== */


(function(){
                                                                                                  'use strict';
                                                                                                  const $ = id => document.getElementById(id);
                                                                                                  const ids = ['qvaOpenLine','qvaOpenOver','qvaOpenUnder','qvaCurrentLine','qvaCurrentOver','qvaCurrentUnder'];
                                                                                                  const fmtPct = v => (v*100).toFixed(1)+'%';
                                                                                                  const fmtSigned = (v, digits=1) => (v>0?'+':'')+v.toFixed(digits);
                                                                                                  let modelSnapshot = null;

                                                                                                  function setModelStatus(text, ready=false){const el=$('qvaModelStatus');if(el){el.innerHTML=(ready?'<i class="fa-solid fa-circle-check"></i> ':'<i class="fa-solid fa-lock"></i> ')+text;el.classList.toggle('ready',ready);}}
                                                                                                  function reset(message){modelSnapshot=null;$('qvaMatch').textContent='Selecciona dos equipos';$('qvaProjection').textContent='— PTS';$('qvaModelFreshness').textContent='Sin distribución disponible';setModelStatus('ESPERANDO MODELO VIP',false);$('qvaResults').innerHTML='<div class="qva-empty"><i class="fa-solid fa-chart-line"></i><b>ANÁLISIS PENDIENTE</b><span>'+escapeHtml(message||'Completa los datos del mercado y espera una distribución VIP válida del modelo.')+'</span></div>';}
                                                                                                  function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
                                                                                                  function modelReady(snapshot){
                                                                                                    if(!snapshot || !snapshot.totalDistribution || !Number.isFinite(snapshot.expectedTotal)){reset('No se recibió una distribución estadística válida.');return;}
                                                                                                    modelSnapshot=snapshot;
                                                                                                    $('qvaMatch').textContent=(snapshot.homeName||'Local')+' vs '+(snapshot.awayName||'Visitante');
                                                                                                    $('qvaProjection').textContent=snapshot.expectedTotal.toFixed(1)+' PTS';
                                                                                                    $('qvaModelFreshness').textContent='Distribución VIP recibida';
                                                                                                    setModelStatus('MODELO VIP LISTO',true);
                                                                                                    $('qvaInputMessage').textContent='Modelo listo. Ingresa apertura y precio actual para evaluar el mercado.';
                                                                                                  }
                                                                                                  function parseOdds(raw){
                                                                                                    const n=Number(raw);
                                                                                                    if(!Number.isFinite(n)||n===0) return null;
                                                                                                    if(n>1) return {decimal:n,american:null};
                                                                                                    const decimal=n>0 ? 1+n/100 : 1+100/Math.abs(n);
                                                                                                    return decimal>1 ? {decimal,american:n} : null;
                                                                                                  }
                                                                                                  function implied(odds){return 1/odds.decimal;}
                                                                                                  function noVig(over,under){const a=implied(over),b=implied(under),sum=a+b;return {over:a/sum,under:b/sum,overround:sum-1};}
                                                                                                  function distributionProbabilities(distribution,line){
                                                                                                    const entries=Object.entries(distribution).map(([total,p])=>[Number(total),Number(p)]).filter(([t,p])=>Number.isFinite(t)&&Number.isFinite(p)&&p>=0);
                                                                                                    const mass=entries.reduce((a,[,p])=>a+p,0);
                                                                                                    if(!mass) throw new Error('La distribución de puntos está vacía o no es válida.');
                                                                                                    let over=0,under=0,push=0;
                                                                                                    entries.forEach(([total,p])=>{if(total>line)over+=p;else if(total<line)under+=p;else push+=p;});
                                                                                                    return {over:over/mass,under:under/mass,push:push/mass};
                                                                                                  }
                                                                                                  function expectedValue(winProb,pushProb,odds){
                                                                                                    const lossProb=Math.max(0,1-winProb-pushProb);
                                                                                                    return winProb*(odds.decimal-1)-lossProb;
                                                                                                  }
                                                                                                  function sideData(name,modelP,pushP,odds,fairP){
                                                                                                    const ev=expectedValue(modelP,pushP,odds);
                                                                                                    return {name,modelP,pushP,odds,fairP,edge:modelP-fairP,ev};
                                                                                                  }
                                                                                                  function classify(best,marketMoveAgainst,modelLineGap){
                                                                                                    if(best.ev>=.05 && best.edge>=.03 && !marketMoveAgainst && Math.abs(modelLineGap)>=1.5)
                                                                                                      return {kind:'good',title:'SEÑAL DE VALOR POTENCIAL',text:'La probabilidad del modelo supera la probabilidad justa del mercado y el precio produce EV positivo con margen relevante. Es una discrepancia medible, no una garantía; debe validarse con el historial de calibración del modelo.'};
                                                                                                    if(marketMoveAgainst && best.ev>0)
                                                                                                      return {kind:'bad',title:'NO HAY VALOR',text:'El cálculo del modelo muestra EV positivo, pero el movimiento observable de la línea va en sentido contrario. La divergencia merece cautela y una revisión externa del contexto antes de considerar cualquier ventaja.'};
                                                                                                    if(best.ev>=.02 && best.edge>=.015)
                                                                                                      return {kind:'warn',title:'VALOR MODERADO · REVISAR',text:'Hay una ventaja estimada pequeña o condicionada. El margen no es suficientemente amplio para ignorar incertidumbre, noticias de última hora o cambios posteriores del mercado.'};
                                                                                                    if(best.ev>0)
                                                                                                      return {kind:'warn',title:'VENTAJA MUY DELGADA',text:'El EV estimado es apenas positivo. Un error pequeño de calibración o una variación de cuota puede eliminar la supuesta ventaja. No hay evidencia suficiente para llamarlo valor sólido.'};
                                                                                                    return {kind:'bad',title:'NO SE DETECTA VALOR',text:'Con la probabilidad actual del modelo y la cuota ingresada, el rendimiento esperado no compensa el precio. La diferencia de proyección, por sí sola, no justifica tomar el riesgo.'};
                                                                                                  }
                                                                                                  function analyze(){
                                                                                                    try{
                                                                                                      if(!modelSnapshot) throw new Error('Primero selecciona los dos equipos y espera a que POSESIÓN 23 termine el cálculo VIP.');
                                                                                                      const v=Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]));
                                                                                                      if(ids.some(id=>v[id]==='')) throw new Error('Completa los seis datos: línea de apertura/actual y cuotas Over/Under de apertura/actual.');
                                                                                                      const openLine=Number(v.qvaOpenLine),currentLine=Number(v.qvaCurrentLine);
                                                                                                      if(!Number.isFinite(openLine)||!Number.isFinite(currentLine)) throw new Error('Las líneas deben ser números válidos.');
                                                                                                      const oo=parseOdds(v.qvaOpenOver),ou=parseOdds(v.qvaOpenUnder),co=parseOdds(v.qvaCurrentOver),cu=parseOdds(v.qvaCurrentUnder);
                                                                                                      if(!oo||!ou||!co||!cu) throw new Error('Revisa las cuotas: usa formato americano (-110, +105) o decimal mayor que 1 (1.91).');
                                                                                                      const openFair=noVig(oo,ou),currentFair=noVig(co,cu);
                                                                                                      const probs=distributionProbabilities(modelSnapshot.totalDistribution,currentLine);
                                                                                                      const over=sideData('OVER',probs.over,probs.push,co,currentFair.over);
                                                                                                      const under=sideData('UNDER',probs.under,probs.push,cu,currentFair.under);
                                                                                                      const best=over.ev>=under.ev?over:under;
                                                                                                      const lineMove=currentLine-openLine;
                                                                                                      const modelGap=modelSnapshot.expectedTotal-currentLine;
                                                                                                      // La dirección del movimiento se infiere solo del cambio observable del total.
                                                                                                      // Las cuotas sin margen se muestran en cada corte; al cambiar la línea no se
                                                                                                      // comparan como si fueran el mismo umbral ni se usan para atribuir volumen.
                                                                                                      const marketMoveAgainst=((best.name==='OVER' && lineMove<-.5)||(best.name==='UNDER' && lineMove>.5));
                                                                                                      const verdict=classify(best,marketMoveAgainst,modelGap);
                                                                                                      const moveText=Math.abs(lineMove)<=.5
                                                                                                        ? 'La línea prácticamente no cambió: no hay un desplazamiento relevante del total que permita identificar una dirección del mercado.'
                                                                                                        : lineMove<0
                                                                                                          ? `La casa redujo el total ${Math.abs(lineMove).toFixed(1)} puntos. El número se desplazó hacia el UNDER.`
                                                                                                          : `La casa elevó el total ${lineMove.toFixed(1)} puntos. El número se desplazó hacia el OVER.`;
                                                                                                      const priceText=`Precio sin margen: apertura Over ${fmtPct(openFair.over)} / Under ${fmtPct(openFair.under)}; actual Over ${fmtPct(currentFair.over)} / Under ${fmtPct(currentFair.under)}. Como la línea cambió entre ambos cortes, estas probabilidades corresponden a umbrales distintos y no prueban por sí solas entrada de dinero.`;
                                                                                                      const marketDirection=Math.abs(lineMove)<=.5?'NEUTRAL':lineMove<0?'UNDER':'OVER';
                                                                                                      const modelDirection=modelGap>.5?'OVER':modelGap<-.5?'UNDER':'NEUTRAL';
                                                                                                      let intelTitle='SIN DIVERGENCIA CLARA';
                                                                                                      let intelLead='El movimiento de la línea y la proyección del modelo no muestran una contradicción direccional relevante.';
                                                                                                      let intelTone='warn';
                                                                                                      if(marketDirection!=='NEUTRAL' && modelDirection!=='NEUTRAL' && marketDirection!==modelDirection){
                                                                                                        intelTitle='DIVERGENCIA MODELO · MERCADO';
                                                                                                        intelLead=`El mercado desplazó el total hacia ${marketDirection}, mientras POSESIÓN 23 mantiene una lectura hacia ${modelDirection}. La diferencia es de ${Math.abs(modelGap).toFixed(1)} puntos respecto a la línea actual.`;
                                                                                                        intelTone='good';
                                                                                                      } else if(marketDirection!=='NEUTRAL' && modelDirection===marketDirection){
                                                                                                        intelTitle='MOVIMIENTO Y MODELO EN LA MISMA DIRECCIÓN';
                                                                                                        intelLead=`La línea se movió hacia ${marketDirection} y la proyección de POSESIÓN 23 también apunta hacia ese lado respecto al total actual.`;
                                                                                                        intelTone='good';
                                                                                                      } else if(marketDirection!=='NEUTRAL' && modelDirection==='NEUTRAL'){
                                                                                                        intelTitle='MOVIMIENTO SIN CONFIRMACIÓN DEL MODELO';
                                                                                                        intelLead=`La línea se desplazó hacia ${marketDirection}, pero la proyección del modelo está a menos de medio punto de la línea actual.`;
                                                                                                      } else if(marketDirection==='NEUTRAL' && modelDirection!=='NEUTRAL'){
                                                                                                        intelTitle='DIFERENCIA DEL MODELO SIN MOVIMIENTO CLARO';
                                                                                                        intelLead=`POSESIÓN 23 apunta hacia ${modelDirection}, pero la línea de apertura a actual no muestra un desplazamiento significativo.`;
                                                                                                        intelTone='good';
                                                                                                      }
                                                                                                      const lineSupports=(best.name==='OVER' && lineMove>0)||(best.name==='UNDER' && lineMove<0);
                                                                                                      const alignment=marketMoveAgainst
                                                                                                        ? `La línea se movió en contra del lado con mejor EV estimado (${best.name}). Es una divergencia observable: no demuestra por qué se movió la casa ni cuánto dinero recibió.`
                                                                                                        : lineSupports
                                                                                                          ? `El movimiento de la línea acompaña al lado con mejor EV estimado (${best.name}). Es una coincidencia direccional, no una confirmación de dinero profesional.`
                                                                                                          : 'La línea no confirma claramente el lado con mejor EV estimado. La lectura debe apoyarse principalmente en la distribución del modelo y el precio actual.';
                                                                                                      const fmtEV=x=>fmtSigned(x.ev*100,2)+'%';
                                                                                                      const modelP=best.modelP, fairP=best.fairP;
                                                                                                      const marketNote=`Apertura: ${openLine.toFixed(1)} · Actual: ${currentLine.toFixed(1)} · Proyección: ${modelSnapshot.expectedTotal.toFixed(1)}. Diferencia modelo-línea actual: ${fmtSigned(modelGap)} puntos. Movimiento total: ${fmtSigned(lineMove)} puntos.`;
                                                                                                      $('qvaResults').innerHTML=`
                                                                                                        <div class="qva-result-card">
                                                                                                          <div class="qva-result-heading">02 / CONCLUSIÓN DEL ANÁLISIS</div>
                                                                                                          <div class="qva-verdict ${verdict.kind}"><strong>${verdict.title}</strong><p>${verdict.text}</p></div>
                                                                                                          <div class="qva-metrics">
                                                                                                            <div class="qva-metric"><small>LADO CON MEJOR EV ESTIMADO</small><b>${best.name}</b></div>
                                                                                                            <div class="qva-metric"><small>EV A CUOTA ACTUAL</small><b>${fmtEV(best)}</b></div>
                                                                                                            <div class="qva-metric"><small>PROB. MODELO ${best.name}</small><b>${fmtPct(modelP)}</b></div>
                                                                                                            <div class="qva-metric"><small>PROB. JUSTA MERCADO</small><b>${fmtPct(fairP)}</b></div>
                                                                                                            <div class="qva-metric"><small>EDGE VS MERCADO</small><b>${fmtSigned(best.edge*100,2)} pp</b></div>
                                                                                                            <div class="qva-metric"><small>MARGEN ACTUAL DE LA CASA</small><b>${fmtPct(currentFair.overround)}</b></div>
                                                                                                          </div>
                                                                                                        </div>
                                                                                                        <div class="qva-result-card mt-3">
                                                                                                          <div class="qva-result-heading">03 / COMPARACIÓN OVER · UNDER</div>
                                                                                                          <div class="overflow-x-auto"><table class="qva-side-table"><thead><tr><th>LADO</th><th>MODELO</th><th>MERCADO JUSTO</th><th>EDGE</th><th>EV</th></tr></thead><tbody>
                                                                                                            <tr><td>OVER</td><td>${fmtPct(over.modelP)}</td><td>${fmtPct(over.fairP)}</td><td>${fmtSigned(over.edge*100,2)} pp</td><td>${fmtEV(over)}</td></tr>
                                                                                                            <tr><td>UNDER</td><td>${fmtPct(under.modelP)}</td><td>${fmtPct(under.fairP)}</td><td>${fmtSigned(under.edge*100,2)} pp</td><td>${fmtEV(under)}</td></tr>
                                                                                                          </tbody></table></div>
                                                                                                          <div class="qva-metrics">
                                                                                                            <div class="qva-metric"><small>PROYECCIÓN POSESIÓN 23</small><b>${modelSnapshot.expectedTotal.toFixed(1)} pts</b></div>
                                                                                                            <div class="qva-metric"><small>PROBABILIDAD DE PUSH</small><b>${fmtPct(probs.push)}</b></div>
                                                                                                          </div>
                                                                                                        </div>
                                                                                                        <div class="qva-intel-card mt-3">
                                                                                                          <div class="qva-intel-title"><i class="fa-solid fa-brain mr-2"></i>04 / QUANTUM MARKET INTELLIGENCE</div>
                                                                                                          <span class="qva-intel-pill"><i class="fa-solid fa-arrow-right-arrow-left"></i> MERCADO: ${marketDirection==='NEUTRAL'?'SIN DIRECCIÓN CLARA':marketDirection}</span>
                                                                                                          <span class="qva-intel-pill"><i class="fa-solid fa-microchip"></i> MODELO: ${modelDirection==='NEUTRAL'?'CERCA DE LA LÍNEA':modelDirection}</span>
                                                                                                          <div class="qva-verdict ${intelTone} mt-2"><strong>${escapeHtml(intelTitle)}</strong><p>${escapeHtml(intelLead)}</p></div>
                                                                                                          <p class="qva-intel-detail mt-3">${escapeHtml(moveText)}</p>
                                                                                                          <p class="qva-intel-detail">${escapeHtml(priceText)}</p>
                                                                                                          <p class="qva-intel-detail">${escapeHtml(alignment)}</p>
                                                                                                          <p class="qva-intel-detail">${escapeHtml(marketNote)}</p>
                                                                                                          <div class="qva-check-note"><b>VERIFICACIÓN DEL USUARIO:</b> antes de tomar una decisión, revisa el reporte oficial de lesiones, posibles descansos, quintetos y noticias de última hora. Quantum no analiza ni confirma esas variables.</div>
                                                                                                          <p class="qva-intel-detail">Importante: con una sola casa se describe únicamente el movimiento de esa casa. Para saber si el ajuste es general o aislado, compara el mismo partido y mercado en otros operadores. Ningún movimiento aislado demuestra por sí solo apuestas profesionales, volumen recibido o intención del casino.</p>
                                                                                                        </div>`;
                                                                                                      $('qvaInputMessage').textContent='Análisis calculado con la última distribución VIP recibida.';
                                                                                                    }catch(err){$('qvaInputMessage').textContent=err.message||'No fue posible completar el análisis.';}
                                                                                                  }
                                                                                                  function clearInputs(){ids.forEach(id=>$(id).value='');$('qvaInputMessage').textContent='Datos del casino limpiados. El resultado anterior se ha retirado.';$('qvaResults').innerHTML='<div class="qva-empty"><i class="fa-solid fa-chart-line"></i><b>ANÁLISIS PENDIENTE</b><span>Ingresa apertura y cuotas actuales para comparar el mercado con POSESIÓN 23.</span></div>';}
                                                                                                  window.P23QuantumValueReset=reset;
                                                                                                  window.P23QuantumValueModelReady=modelReady;
                                                                                                  $('qvaAnalyzeBtn')?.addEventListener('click',analyze);
                                                                                                  $('qvaClearBtn')?.addEventListener('click',clearInputs);
                                                                                                  reset('Selecciona dos equipos e inicia sesión con una membresía VIP activa para recibir la distribución completa del modelo.');
})();

    
/* ===== END {label} ===== */


/* ===== BEGIN p23-team-crest-ui ===== */

(function(){
                                                                                                 const root='./assets/nba/';
                                                                                                 const files={
                                                                                                 'Atlanta Hawks':'atlanta-hawks-logo-footylogos.png','Boston Celtics':'boston-celtics-logo-footylogos.png','Brooklyn Nets':'brooklyn-nets-logo-footylogos.png','Charlotte Hornets':'charlotte-hornets-logo-footylogos.png','Chicago Bulls':'chicago-bulls-logo-footylogos.png','Cleveland Cavaliers':'cleveland-cavaliers-logo-footylogos.png','Dallas Mavericks':'dallas-mavericks-logo-footylogos.png','Denver Nuggets':'denver-nuggets-logo-footylogos.png','Detroit Pistons':'detroit-pistons-logo-footylogos.png','Golden State Warriors':'golden-state-warriors-logo-footylogos.png','Houston Rockets':'houston-rockets-logo-footylogos.png','Indiana Pacers':'indiana-pacers-logo-footylogos.png','Los Angeles Clippers':'los-angeles-clippers-logo-footylogos.png','Los Angeles Lakers':'los-angeles-lakers-logo-footylogos.png','Memphis Grizzlies':'memphis-grizzlies-logo-footylogos.png','Miami Heat':'miami-heat-logo-footylogos.png','Milwaukee Bucks':'milwaukee-bucks-logo-footylogos.png','Minnesota Timberwolves':'minnesota-timberwolves-logo-footylogos.png','New Orleans Pelicans':'new-orleans-pelicans-logo-footylogos.png','New York Knicks':'new-york-knicks-logo-footylogos.png','Oklahoma City Thunder':'oklahoma-city-thunder-logo-footylogos.png','Orlando Magic':'orlando-magic-logo-footylogos.png','Philadelphia 76ers':'philadelphia-76ers-logo-footylogos.png','Phoenix Suns':'phoenix-suns-logo-footylogos.png','Portland Trail Blazers':'portland-trail-blazers-logo-footylogos.png','Sacramento Kings':'sacramento-kings-logo-footylogos.png','Toronto Raptors':'toronto-raptors-logo-footylogos.png','Utah Jazz':'utah-jazz-logo-footylogos.png','Washington Wizards':'washington-wizards-logo-footylogos.png'};
                                                                                                 function attach(select){if(!select||select.dataset.p23Crest==='1')return;select.dataset.p23Crest='1';
                                                                                                  const wrap=document.createElement('div');wrap.className='p23-team-select-wrap';
                                                                                                  const img=document.createElement('img');img.alt='Escudo del equipo';img.src='';img.style.visibility='hidden';
                                                                                                  select.parentNode.insertBefore(wrap,select);wrap.append(img,select);
                                                                                                  const update=()=>{const file=files[select.value];if(file){img.src=root+file;img.style.visibility='visible';img.alt='Escudo '+select.value;}else{img.removeAttribute('src');img.style.visibility='hidden';img.alt='Selecciona un equipo';}};
                                                                                                  select.addEventListener('change',update);update();
                                                                                                 }
                                                                                                 function init(){attach(document.getElementById('selectHomeTeam'));attach(document.getElementById('selectAwayTeam'));}
                                                                                                 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{init();setTimeout(init,500);},{once:true});else{init();setTimeout(init,500);}
})();
    
/* ===== END {label} ===== */


/* ===== BEGIN p23-team-crest-dropdowns ===== */

(function(){
                                                                                                 const root='./assets/nba/';
                                                                                                 const teamAbbr={'Atlanta Hawks':'atl','Boston Celtics':'bos','Brooklyn Nets':'bkn','Charlotte Hornets':'cha','Chicago Bulls':'chi','Cleveland Cavaliers':'cle','Dallas Mavericks':'dal','Denver Nuggets':'den','Detroit Pistons':'det','Golden State Warriors':'gs','Houston Rockets':'hou','Indiana Pacers':'ind','Los Angeles Clippers':'lac','Los Angeles Lakers':'lal','Memphis Grizzlies':'mem','Miami Heat':'mia','Milwaukee Bucks':'mil','Minnesota Timberwolves':'min','New Orleans Pelicans':'no','New York Knicks':'ny','Oklahoma City Thunder':'okc','Orlando Magic':'orl','Philadelphia 76ers':'phi','Phoenix Suns':'phx','Portland Trail Blazers':'por','Sacramento Kings':'sac','San Antonio Spurs':'sa','Toronto Raptors':'tor','Utah Jazz':'utah','Washington Wizards':'wsh'};
                                                                                                 const logos={
                                                                                                 'Atlanta Hawks':'atlanta-hawks-logo-footylogos.png','Boston Celtics':'boston-celtics-logo-footylogos.png','Brooklyn Nets':'brooklyn-nets-logo-footylogos.png','Charlotte Hornets':'charlotte-hornets-logo-footylogos.png','Chicago Bulls':'chicago-bulls-logo-footylogos.png','Cleveland Cavaliers':'cleveland-cavaliers-logo-footylogos.png','Dallas Mavericks':'dallas-mavericks-logo-footylogos.png','Denver Nuggets':'denver-nuggets-logo-footylogos.png','Detroit Pistons':'detroit-pistons-logo-footylogos.png','Golden State Warriors':'golden-state-warriors-logo-footylogos.png','Houston Rockets':'houston-rockets-logo-footylogos.png','Indiana Pacers':'indiana-pacers-logo-footylogos.png','Los Angeles Clippers':'los-angeles-clippers-logo-footylogos.png','Los Angeles Lakers':'los-angeles-lakers-logo-footylogos.png','Memphis Grizzlies':'memphis-grizzlies-logo-footylogos.png','Miami Heat':'miami-heat-logo-footylogos.png','Milwaukee Bucks':'milwaukee-bucks-logo-footylogos.png','Minnesota Timberwolves':'minnesota-timberwolves-logo-footylogos.png','New Orleans Pelicans':'new-orleans-pelicans-logo-footylogos.png','New York Knicks':'new-york-knicks-logo-footylogos.png','Oklahoma City Thunder':'oklahoma-city-thunder-logo-footylogos.png','Orlando Magic':'orlando-magic-logo-footylogos.png','Philadelphia 76ers':'philadelphia-76ers-logo-footylogos.png','Phoenix Suns':'phoenix-suns-logo-footylogos.png','Portland Trail Blazers':'portland-trail-blazers-logo-footylogos.png','Sacramento Kings':'sacramento-kings-logo-footylogos.png','San Antonio Spurs':'san-antonio-spurs-logo-footylogos.png','Toronto Raptors':'toronto-raptors-logo-footylogos.png','Utah Jazz':'utah-jazz-logo-footylogos.png','Washington Wizards':'washington-wizards-logo-footylogos.png'};
                                                                                                 function crest(name){return root+(logos[name]||'nba-badge-lettered-logo-footylogos.png')}
                                                                                                 function mount(select){
                                                                                                  if(!select||select.dataset.p23RichPicker==='1')return;
                                                                                                  const wrap=select.closest('.p23-team-select-wrap')||select.parentElement;
                                                                                                  const oldPreview=wrap.querySelector(':scope > img'); if(oldPreview)oldPreview.remove();
                                                                                                  select.classList.add('p23-native-select-accessible'); select.tabIndex=-1;
                                                                                                  const picker=document.createElement('div');picker.className='p23-custom-picker';
                                                                                                  const trigger=document.createElement('button');trigger.type='button';trigger.className='p23-picker-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
                                                                                                  const menu=document.createElement('div');menu.className='p23-picker-menu';menu.hidden=true;
                                                                                                  const search=document.createElement('input');search.type='search';search.className='p23-picker-search';search.placeholder='Buscar equipo…';search.setAttribute('aria-label','Buscar equipo');
                                                                                                  const list=document.createElement('div');list.setAttribute('role','listbox');menu.append(search,list);picker.append(trigger,menu);wrap.appendChild(picker);
                                                                                                  function selected(){
                                                                                                   const name=select.value; trigger.replaceChildren();
                                                                                                   if(name){const im=document.createElement('img');im.src=crest(name);im.alt='';trigger.append(im)}
                                                                                                   const label=document.createElement('span');label.className=name?'p23-picker-name':'p23-picker-placeholder';label.textContent=name||'Selecciona un equipo';trigger.append(label);
                                                                                                   const chev=document.createElement('span');chev.className='p23-picker-chevron';chev.textContent='▾';trigger.append(chev);
                                                                                                   list.querySelectorAll('[role=option]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.value===name)));
                                                                                                  }
                                                                                                  function positionMenu(){
                                                                                                   const r=trigger.getBoundingClientRect();
                                                                                                   menu.style.position='fixed';menu.style.zIndex='2147483000';
                                                                                                   menu.style.left=Math.max(8,r.left)+'px';menu.style.width=Math.min(r.width,window.innerWidth-16)+'px';
                                                                                                   const spaceBelow=window.innerHeight-r.bottom-12, spaceAbove=r.top-12;
                                                                                                   const maxH=Math.max(150,Math.min(310,Math.max(spaceBelow,spaceAbove)));
                                                                                                   menu.style.maxHeight=maxH+'px';menu.style.top=(spaceBelow>=180||spaceBelow>=spaceAbove?r.bottom+6:Math.max(8,r.top-maxH-6))+'px';
                                                                                                   menu.style.overflowY='auto';menu.style.boxSizing='border-box';
                                                                                                  }
                                                                                                  function close(){
                                                                                                   menu.hidden=true;trigger.setAttribute('aria-expanded','false');
                                                                                                   if(menu.parentNode!==picker){menu.remove();picker.appendChild(menu)}
                                                                                                   menu.style.cssText='';
                                                                                                  }
                                                                                                  function open(){
                                                                                                   if(menu.parentNode!==document.body)document.body.appendChild(menu);
                                                                                                   menu.hidden=false;trigger.setAttribute('aria-expanded','true');search.value='';filter('');
                                                                                                   positionMenu();search.focus();
                                                                                                  }
                                                                                                  function filter(q){const term=q.trim().toLocaleLowerCase('es');list.querySelectorAll('.p23-picker-option').forEach(b=>b.hidden=!b.dataset.label.toLocaleLowerCase('es').includes(term))}
                                                                                                  Array.from(select.options).forEach(opt=>{
                                                                                                   if(!opt.value)return;
                                                                                                   const b=document.createElement('button');b.type='button';b.className='p23-picker-option';b.dataset.value=opt.value;b.dataset.label=opt.textContent;b.setAttribute('role','option');
                                                                                                   const im=document.createElement('img');im.src=crest(opt.value);im.alt='';im.loading='lazy';im.onerror=()=>{im.style.visibility='hidden'};
                                                                                                   const label=document.createElement('span');label.textContent=opt.textContent;b.append(im,label);
                                                                                                   b.addEventListener('click',()=>{select.value=opt.value;select.dispatchEvent(new Event('change',{bubbles:true}));selected();close();trigger.focus()});
                                                                                                   list.appendChild(b);
                                                                                                  });
                                                                                                  trigger.addEventListener('click',()=>menu.hidden?open():close());
                                                                                                  search.addEventListener('input',()=>filter(search.value));
                                                                                                  document.addEventListener('click',e=>{if(!picker.contains(e.target)&&!menu.contains(e.target))close()});
                                                                                                  trigger.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='ArrowDown'){e.preventDefault();open()}});
                                                                                                  window.addEventListener('resize',()=>{if(!menu.hidden)positionMenu()});
                                                                                                  window.addEventListener('scroll',()=>{if(!menu.hidden)positionMenu()},true);
                                                                                                  select.addEventListener('change',selected);select.dataset.p23RichPicker='1';selected();
                                                                                                 }
                                                                                                 function init(){['selectHomeTeam','selectAwayTeam'].forEach(id=>mount(document.getElementById(id)))}
                                                                                                 function boot(){let tries=0;const timer=setInterval(()=>{init();tries++;if(document.querySelectorAll('.p23-custom-picker').length===2||tries>60)clearInterval(timer)},100)}
                                                                                                 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
    
/* ===== END {label} ===== */


/* ===== BEGIN p23-functional-screens ===== */

(function(){
                                                                                                 const $=id=>document.getElementById(id);
                                                                                                 const fullNames={"ATL":"Atlanta Hawks","BOS":"Boston Celtics","BKN":"Brooklyn Nets","CHA":"Charlotte Hornets","CHI":"Chicago Bulls","CLE":"Cleveland Cavaliers","DAL":"Dallas Mavericks","DEN":"Denver Nuggets","DET":"Detroit Pistons","GS":"Golden State Warriors","GSW":"Golden State Warriors","HOU":"Houston Rockets","IND":"Indiana Pacers","LAC":"Los Angeles Clippers","LAL":"Los Angeles Lakers","MEM":"Memphis Grizzlies","MIA":"Miami Heat","MIL":"Milwaukee Bucks","MIN":"Minnesota Timberwolves","NOP":"New Orleans Pelicans","NY":"New York Knicks","NYK":"New York Knicks","OKC":"Oklahoma City Thunder","ORL":"Orlando Magic","PHI":"Philadelphia 76ers","PHX":"Phoenix Suns","POR":"Portland Trail Blazers","SAC":"Sacramento Kings","SAS":"San Antonio Spurs","SA":"San Antonio Spurs","TOR":"Toronto Raptors","UTA":"Utah Jazz","WAS":"Washington Wizards"};
                                                                                                 const logoFile={"Atlanta Hawks":"atlanta-hawks-logo-footylogos.png","Boston Celtics":"boston-celtics-logo-footylogos (1).png","Brooklyn Nets":"brooklyn-nets-logo-footylogos.png","Charlotte Hornets":"charlotte-hornets-logo-footylogos.png","Chicago Bulls":"chicago-bulls-logo-footylogos.png","Cleveland Cavaliers":"cleveland-cavaliers-logo-footylogos.png","Dallas Mavericks":"dallas-mavericks-logo-footylogos (1).png","Denver Nuggets":"denver-nuggets-logo-footylogos (1).png","Detroit Pistons":"detroit-pistons-logo-footylogos.png","Golden State Warriors":"golden-state-warriors-logo-footylogos.png","Houston Rockets":"houston-rockets-logo-footylogos.png","Indiana Pacers":"indiana-pacers-logo-footylogos.png","Los Angeles Clippers":"los-angeles-clippers-logo-footylogos.png","Los Angeles Lakers":"los-angeles-lakers-logo-footylogos.png","Memphis Grizzlies":"memphis-grizzlies-logo-footylogos.png","Miami Heat":"miami-heat-logo-footylogos.png","Milwaukee Bucks":"milwaukee-bucks-logo-footylogos.png","Minnesota Timberwolves":"minnesota-timberwolves-logo-footylogos.png","New Orleans Pelicans":"new-orleans-pelicans-logo-footylogos.png","New York Knicks":"new-york-knicks-logo-footylogos.png","Oklahoma City Thunder":"oklahoma-city-thunder-logo-footylogos.png","Orlando Magic":"orlando-magic-logo-footylogos.png","Philadelphia 76ers":"philadelphia-76ers-logo-footylogos.png","Phoenix Suns":"phoenix-suns-logo-footylogos.png","Portland Trail Blazers":"portland-trail-blazers-logo-footylogos.png","Sacramento Kings":"sacramento-kings-logo-footylogos.png","San Antonio Spurs":"san-antonio-spurs-logo-footylogos.png","Toronto Raptors":"toronto-raptors-logo-footylogos.png","Utah Jazz":"utah-jazz-logo-footylogos.png","Washington Wizards":"washington-wizards-logo-footylogos.png"};
                                                                                                 function localDate(d){return new Intl.DateTimeFormat('es-MX',{timeZone:'America/Monterrey',weekday:'long',day:'2-digit',month:'short'}).format(d).replace('.','').toUpperCase()}
                                                                                                 function localTime(d){return new Intl.DateTimeFormat('es-MX',{timeZone:'America/Monterrey',hour:'numeric',minute:'2-digit',hour12:true}).format(d)}
                                                                                                 function showScreen(s){if(s==='login'){s='calc';setTimeout(()=>{const target=$('nbaVipAccess')||$('nbaVipLogin')||$('nbaVipEmail');if(target)target.scrollIntoView({behavior:'smooth',block:'start'});},120)}const screens={home:'p23Home',calc:'p23Calculator',history:'p23History',players:'p23PlayerLab'};Object.entries(screens).forEach(([key,id])=>{const el=$(id);if(el)el.hidden=s!==key});document.querySelectorAll('#p23Bottom button,#p23TopNav button').forEach(b=>b.classList.toggle('active',b.dataset.screen===s||(b.dataset.screen==='login'&&s==='calc')));if(s==='history')loadP23History();if(s==='players')initPlayerLab();if(s!=='login'){const screen=$(screens[s]||'p23Home');if(screen)screen.scrollTop=0;window.scrollTo({top:0,behavior:'smooth'})}}
                                                                                                 async function loadP23History(){
                                                                                                  const host=$('p23HistoryCards');if(!host||host.dataset.loaded==='1')return;
                                                                                                  host.textContent='Consultando historial registrado…';
                                                                                                  try{
                                                                                                   const client=window.supabaseClient||window.supabase;
                                                                                                   if(!client||!client.from)throw new Error('Cliente Supabase no disponible');
                                                                                                   const {data,error}=await client.from('nba_p23_predictions').select('*').not('actual_home','is',null).not('actual_away','is',null).order('game_date',{ascending:false}).limit(100);
                                                                                                   if(error)throw error;host.dataset.loaded='1';const rows=data||[];
                                                                                                   if(!rows.length){host.className='p23h-empty';host.textContent='Aún no hay partidos con proyección y marcador real registrados en nba_p23_predictions.';return}
                                                                                                   const pick=r=>{const ph=Number(r.projected_home),pa=Number(r.projected_away),ah=Number(r.actual_home),aa=Number(r.actual_away);if(![ph,pa,ah,aa].every(Number.isFinite)||ph===pa||ah===aa)return null;return (ph>pa)===(ah>aa)};
                                                                                                   const wins=rows.filter(r=>pick(r)===true).length,losses=rows.filter(r=>pick(r)===false).length,decided=wins+losses,pct=decided?Math.round(wins/decided*100):0;
                                                                                                   $('p23WeekStat').textContent=wins+'-'+losses;$('p23YesterdayStat').textContent='—';$('p23AccuracyStat').textContent=pct+'%';$('p23AccuracyRing').style.setProperty('--pct',pct+'%');
                                                                                                   const teamAbbr={"Atlanta Hawks":"atl","Boston Celtics":"bos","Brooklyn Nets":"bkn","Charlotte Hornets":"cha","Chicago Bulls":"chi","Cleveland Cavaliers":"cle","Dallas Mavericks":"dal","Denver Nuggets":"den","Detroit Pistons":"det","Golden State Warriors":"gs","Houston Rockets":"hou","Indiana Pacers":"ind","Los Angeles Clippers":"lac","Los Angeles Lakers":"lal","Memphis Grizzlies":"mem","Miami Heat":"mia","Milwaukee Bucks":"mil","Minnesota Timberwolves":"min","New Orleans Pelicans":"no","New York Knicks":"ny","Oklahoma City Thunder":"okc","Orlando Magic":"orl","Philadelphia 76ers":"phi","Phoenix Suns":"phx","Portland Trail Blazers":"por","Sacramento Kings":"sac","San Antonio Spurs":"sa","Toronto Raptors":"tor","Utah Jazz":"utah","Washington Wizards":"wsh"};
                                                                                                   const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
                                                                                                   const teamLogo=name=>{const file=logoFile[name],abbr=teamAbbr[name];const local=file?`./assets/nba/${encodeURIComponent(file).replace(/%20/g,'%20')}`:'';const fallback=abbr?`https://a.espncdn.com/i/teamlogos/nba/500/${abbr}.png`:'';const src=local||fallback;return src?`<img class="p23h-team-logo" src="${src}" ${local&&fallback?`data-fallback="${fallback}"`:''} alt="" loading="lazy" decoding="async" onerror="if(this.dataset.fallback){this.src=this.dataset.fallback;this.removeAttribute('data-fallback')}else{this.hidden=true}">`:''};
                                                                                                   const render=()=>{const f=$('p23HistoryFilter').value;const filtered=rows.filter(r=>f==='all'||(f==='win'?pick(r)===true:pick(r)===false));host.innerHTML=filtered.map(r=>{const ok=pick(r),date=new Date(r.game_date||r.created_at),home=r.home_team||'LOCAL',away=r.away_team||'VISITA',ph=Number(r.projected_home)||0,pa=Number(r.projected_away)||0,actualMargin=Number(r.actual_home)-Number(r.actual_away),projectedMargin=ph-pa,dev=(projectedMargin<0?-actualMargin:actualMargin)-Math.abs(projectedMargin),plotX=Math.max(14,Math.min(206,110+dev*3.2)),devText=(dev>0?'+':'')+dev.toFixed(1)+' pts',devMeaning=Math.abs(dev)<0.05?'EN LÍNEA CON LA PROYECCIÓN':dev>0?'MARGEN REAL MAYOR AL PROYECTADO':'MARGEN REAL MENOR AL PROYECTADO',gradId='p23d-'+String(r.id||date.getTime()).replace(/[^a-zA-Z0-9_-]/g,'');return `<article class="p23h-card p23h-card-pro ${ok===true?'win':ok===false?'loss':'pending'}"><div class="p23h-cardtop p23h-cardtop-compare"><time>${isNaN(date)?'NBA':date.toLocaleDateString('es-MX',{day:'2-digit',month:'short'}).toUpperCase()}</time><div class="p23h-scoreboard"><div class="p23h-scorehead"><span></span><span>Marcador real</span><span>Proyección</span></div><div class="p23h-score-row"><div class="p23h-team p23h-home">${teamLogo(home)}<span>${esc(home)}</span></div><strong>${esc(r.actual_home)}</strong><b>${ph.toFixed(1)}</b></div><div class="p23h-score-row"><div class="p23h-team p23h-away">${teamLogo(away)}<span>${esc(away)}</span></div><strong>${esc(r.actual_away)}</strong><b>${pa.toFixed(1)}</b></div></div><span class="p23h-result">${ok===null?'—':ok?'✓ WIN':'× LOSS'}</span></div><div class="p23h-margin p23h-deviation"><div class="p23h-margin-head"><span>DESVIACIÓN DEL MARGEN</span><b>${devText} · ${devMeaning}</b></div><svg class="p23h-margin-curve p23h-deviation-curve" viewBox="0 0 220 58" role="img" aria-label="Desviación de ${devText} entre margen real y margen proyectado. Escala de menos 30 a más 30 puntos"><defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#83b7a5" stop-opacity=".34"/><stop offset="1" stop-color="#83b7a5" stop-opacity=".025"/></linearGradient></defs><path d="M14 38 C42 38 58 8 110 8 C162 8 178 38 206 38 L206 42 L14 42 Z" fill="url(#${gradId})"/><path d="M14 38 C42 38 58 8 110 8 C162 8 178 38 206 38" fill="none" stroke="#83a997" stroke-width="1.5"/><path d="M14 42 H206" stroke="currentColor" stroke-opacity=".38" stroke-width="1"/><path d="M14 39 V46 M46 39 V46 M78 39 V46 M110 35 V47 M142 39 V46 M174 39 V46 M206 39 V46" stroke="currentColor" stroke-opacity=".42" stroke-width="1"/><path d="M110 5 V43" stroke="currentColor" stroke-opacity=".48" stroke-dasharray="2 3"/><path d="M${plotX.toFixed(1)} 5 V43" stroke="${Math.abs(dev)<0.05?'#83a997':dev>0?'#b18b57':'#b87579'}" stroke-width="2.2"/><circle cx="${plotX.toFixed(1)}" cy="8" r="4" fill="${Math.abs(dev)<0.05?'#83a997':dev>0?'#b18b57':'#b87579'}" stroke="var(--p23-panel)" stroke-width="1.5"/><g fill="currentColor" fill-opacity=".82" font-size="7" text-anchor="middle"><text x="14" y="56">−30</text><text x="46" y="56">−20</text><text x="78" y="56">−10</text><text x="110" y="56">0</text><text x="142" y="56">+10</text><text x="174" y="56">+20</text><text x="206" y="56">+30</text></g></svg><div class="p23h-margin-labels"><span>MENOS PUNTOS</span><span>DESVIACIÓN EN PUNTOS</span><span>MÁS PUNTOS</span></div></div></article>`}).join('')||'No hay registros para este filtro.'};
                                                                                                   render();$('p23HistoryFilter').addEventListener('change',render,{once:false});
                                                                                                  }catch(e){host.className='p23h-empty';host.textContent='No se pudo consultar el historial. Verifica que exista nba_p23_predictions y que Supabase permita su lectura.';console.warn('P23 history:',e)}
                                                                                                 }
                                                                                                 
/* PLAYER LAB — búsqueda NBA y últimos 19 partidos. */
function initPlayerLab(){
 const input=$('p23PlayerSearch'),button=$('p23PlayerSearchBtn');if(!input||!button||button.dataset.bound)return;button.dataset.bound='1';
 const status=$('p23PlayerStatus'),results=$('p23PlayerResults'),detail=$('p23PlayerDetail');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const arr=(p,keys)=>{if(Array.isArray(p))return p;for(const k of keys)if(Array.isArray(p?.[k]))return p[k];if(p?.data&&typeof p.data==='object')for(const k of keys)if(Array.isArray(p.data[k]))return p.data[k];return p?.data&&Array.isArray(p.data)?p.data:[]};
 const val=(o,keys)=>{for(const k of keys)if(o?.[k]!=null)return o[k];return null};
 const num=(o,keys)=>{const n=Number(val(o,keys));return Number.isFinite(n)?n:0};
 async function search(){const q=input.value.trim();if(q.length<2){status.textContent='Escribe al menos dos letras del jugador.';return}button.disabled=true;status.textContent='Buscando jugadores…';results.innerHTML='';detail.hidden=true;try{const payload=await window.P23Api.searchNbaPlayers(q);const players=arr(payload,['players','results','data']).slice(0,12);if(!players.length){status.textContent='No encontramos jugadores con ese nombre.';return}status.textContent=players.length+' resultados. Selecciona un jugador.';results.innerHTML=players.map((p,i)=>{const name=val(p,['full_name','fullName','name','display_name'])||'Jugador NBA',team=val(p,['team_name','team','teamName','team_abbreviation'])||'NBA';return '<button type="button" class="p23pl-result" data-index="'+i+'"><span><b>'+esc(name)+'</b><small>'+esc(team)+'</small></span><i>VER ESTADÍSTICAS →</i></button>'}).join('');results.querySelectorAll('[data-index]').forEach(btn=>btn.addEventListener('click',()=>loadPlayer(players[Number(btn.dataset.index)])));}catch(e){status.textContent=e.message||'No se pudo buscar jugadores.'}finally{button.disabled=false}}
 async function loadPlayer(p){const id=val(p,['id','player_id','playerId','uuid']),name=val(p,['full_name','fullName','name','display_name'])||'Jugador NBA';if(!id){status.textContent='El proveedor no devolvió un identificador válido.';return}status.textContent='Consultando los últimos 19 partidos de '+name+'…';detail.hidden=true;try{const payload=await window.P23Api.getNbaPlayerGameLog(id,2026);const logs=arr(payload,['games','game_logs','gamelogs','results','data']).filter(g=>g.postseason!==true).sort((a,b)=>String(val(b,['game_date','date','gameDate'])||'').localeCompare(String(val(a,['game_date','date','gameDate'])||''))).slice(0,19);if(!logs.length)throw new Error('No hay registros de temporada regular disponibles.');const avg=k=>logs.reduce((s,g)=>s+num(g,k),0)/logs.length;const pts=avg(['pts','points']),reb=avg(['reb','rebounds']),ast=avg(['ast','assists']),threes=avg(['fg3m','three_pointers_made','threePointersMade']),pra=pts+reb+ast;$('p23PlayerName').textContent=name;$('p23PlayerMeta').textContent=[val(p,['team_name','team','teamName','team_abbreviation'])||'NBA','Temporada 2026'].join(' · ');$('p23PlayerMetrics').innerHTML=[['PUNTOS',pts],['REBOTES',reb],['ASISTENCIAS',ast],['TRIPLES',threes],['PRA',pra]].map(([label,v])=>'<article><small>'+label+'</small><b>'+v.toFixed(1)+'</b><span>MEDIA · '+logs.length+' JUEGOS</span></article>').join('');$('p23PlayerLogs').innerHTML=logs.map(g=>{const date=val(g,['game_date','date','gameDate'])||'—',opp=val(g,['opponent_abbr','opponent','opponentAbbreviation'])||'—',pnt=num(g,['pts','points']),r=num(g,['reb','rebounds']),a=num(g,['ast','assists']),t=num(g,['fg3m','three_pointers_made','threePointersMade']);return '<tr><td>'+esc(String(date).slice(0,10))+'</td><td>'+esc(opp)+'</td><td>'+pnt+'</td><td>'+r+'</td><td>'+a+'</td><td>'+t+'</td><td><b>'+(pnt+r+a)+'</b></td></tr>'}).join('');detail.hidden=false;status.textContent='Datos cargados correctamente · '+logs.length+' partidos recientes.';}catch(e){status.textContent=e.message||'No se pudieron cargar las estadísticas.'}}
 button.addEventListener('click',search);input.addEventListener('keydown',e=>{if(e.key==='Enter')search()});
}

function buildShell(){
                                                                                                  const header=document.querySelector('body>header'),main=document.querySelector('body>main'),featured=$('nbaFeaturedSection');
                                                                                                  if(!header||!main||$('p23TopNav'))return;
                                                                                                  const headerInner=header.querySelector(':scope > div');
                                                                                                  const brand=header.querySelector('.p23-header-brand');if(brand)brand.style.display='flex';
                                                                                                  const nav=document.createElement('nav');nav.id='p23TopNav';nav.setAttribute('aria-label','Navegación principal');
                                                                                                     nav.innerHTML = '<button type="button" class="active" data-screen="home">🏠</button><button type="button" data-screen="calc">ＰＩＣＫ</button><button type="button" data-screen="players">ＪＵＧＡＤＯＲＥＳ</button><button type="button" data-screen="history">ＨＩＳＴＯＲＩＡＬ</button><button type="button" id="p23AdminNavButton" aria-label="Acceso a tu cuenta">ＡＣＣＥＳＯ</button><button type="button" id="p23CreateNavButton">ÚＮＥＴＥ</button>';
                                                                                                  headerInner.append(nav);
                                                                                                  const createNav=$('p23CreateNavButton');
                                                                                                  if(createNav && !createNav.dataset.bound){
                                                                                                   createNav.dataset.bound='1';
                                                                                                   createNav.addEventListener('click',()=>{
                                                                                                    document.querySelectorAll('#p23TopNav button').forEach(x=>x.classList.toggle('active',x===createNav));
                                                                                                    showScreen('login');
                                                                                                    setTimeout(()=>{
                                                                                                     const panel=$('nbaVipAccess');
                                                                                                     if(panel)panel.scrollIntoView({behavior:'smooth',block:'start'});
                                                                                                     const register=$('nbaVipRegister');
                                                                                                     if(register){register.classList.add('p23-register-highlight');register.focus({preventScroll:true});}
                                                                                                    },260);
                                                                                                   });
                                                                                                  }
                                                                                                  const adminNav=$('p23AdminNavButton');
                                                                                                  if(adminNav && !adminNav.dataset.bound){
                                                                                                   adminNav.dataset.bound='1';
                                                                                                   adminNav.addEventListener('click',()=>{
                                                                                                    document.querySelectorAll('#p23TopNav button').forEach(x=>x.classList.toggle('active',x===adminNav));
                                                                                                    showScreen('login');
                                                                                                    setTimeout(()=>{
                                                                                                     const panel=$('nbaVipAccess');
                                                                                                     if(panel)panel.scrollIntoView({behavior:'smooth',block:'start'});
                                                                                                     const email=$('nbaVipEmail');
                                                                                                     if(email)email.focus({preventScroll:true});
                                                                                                    },220);
                                                                                                   });
                                                                                                  }
                                                                                                     const home = document.createElement('section'); home.id = 'p23Home'; home.innerHTML =`<div id="p23Hero"><h2>𝗛𝗼𝘆 𝗵𝗮𝘆 𝗽𝗮𝗿𝘁𝗶𝗱𝗼𝘀.<br>𝗧𝗲 𝗱𝗶𝗴𝗼 𝗱𝗼𝗻𝗱𝗲 𝗲𝘀𝘁𝗮 𝗲𝗹<span>𝗩𝗔𝗟𝗢𝗥</span></h2><p>— My Very Best - Michael Jordan.</p></div><div id="p23DayLine"><span>🏀 HOY - <b id="p23Today"></b></span><small id="p23GameCount">Consultando partidos…</small></div><div id="p23GameList"><div class="p23-history-note">Consultando cartelera NBA…</div></div><div id="p23SlateStatus">📊 Análisis basado en datos · <strong>Cartelera ESPN</strong></div><section id="p23About" aria-labelledby="p23AboutTitle"><div class="p23-about-kicker">QUIÉNES SOMOS</div><h2 id="p23AboutTitle">Somos<br>Posesión <span>23</span></h2><div class="p23-about-rule"></div><p class="p23-about-lead">Inteligencia aplicada al baloncesto. Análisis independiente basado en datos, contexto competitivo y lectura de mercado.</p><p>POSESIÓN 23 integra estadísticas de rendimiento, proyecciones propias y referencias del mercado para ofrecer una lectura más completa de cada encuentro. El objetivo no es anticipar certezas: es identificar escenarios, medir probabilidades y distinguir cuándo los números respaldan una oportunidad.</p>
<div class="p23-pipeline-card" role="region" aria-label="Arquitectura del modelo estadístico Posesión 23">
          <div class="p23-pipe-header">
            <span class="p23-pipe-badge">ARQUITECTURA DEL MODELO</span>
            <span class="p23-pipe-version">MOTOR v2.3</span>
          </div>
          <div class="p23-pipe-steps">
            <div class="p23-pipe-row">
              <div class="p23-pipe-num">01</div>
              <div class="p23-pipe-info">
                <div class="p23-pipe-title">Variables de Ritmo y Eficiencia</div>
                <div class="p23-pipe-desc">Pace ajustado, ORtg / DRtg local-visita, fatiga B2B y bajas confirmadas.</div>
              </div>
              <div class="p23-pipe-tag">INPUTS</div>
            </div>
            <div class="p23-pipe-row">
              <div class="p23-pipe-num">02</div>
              <div class="p23-pipe-info">
                <div class="p23-pipe-title">Distribución Probabilística</div>
                <div class="p23-pipe-desc">Simulación de margen esperado y desviación estándar por posesión.</div>
              </div>
              <div class="p23-pipe-tag">N(&mu;, &sigma;&sup2;)</div>
            </div>
            <div class="p23-pipe-row p23-pipe-row--accent">
              <div class="p23-pipe-num">03</div>
              <div class="p23-pipe-info">
                <div class="p23-pipe-title">Filtro de Valor vs. Consenso</div>
                <div class="p23-pipe-desc">Comparación contra apertura/cierre para aislar ventaja estadística real.</div>
              </div>
              <div class="p23-pipe-tag p23-pipe-tag--edge">+EV / EDGE</div>
            </div>
          </div>
</div>

                                                                                                   <div class="p23-about-values">
                                                                                                   <article><div class="p23-value-head">
                                                                                                   <span class="p23-check">✓</span>Metodología</div><ul><li>✓ Estadística contextualizada</li><li>✓ Proyecciones y escenarios</li><li>✓ Evaluación frente al mercado</li></ul></article>
                                                                                                   <article><div class="p23-value-head">
                                                                                                   <span class="p23-cross">×</span>Principios</div><ul>
                                                                                                   <li>× No prometemos resultados</li><li>× No presentamos certezas</li><li>× No ocultamos la incertidumbre</li></ul>
                                                                                                   </article>
                                                                                                   </div>
                                                                                                   <div class="p23-about-quote"><span>“</span><em>My Very Best</em><small>— Michael Jordan</small>
                                                                                                   </div>
                                                                                                   <button class="p23-about-cta" type="button" data-screen="calc">EXPLORAR ANÁLISIS <span>→</span></button></section>`;
                                                                                                  header.after(home);
                                                                                                  const calc=document.createElement('section');calc.id='p23Calculator';calc.hidden=true;calc.append(main);
                                                                                                  // El panel administrativo vivía dentro de nbaFeaturedSection, que el rediseño oculta.
                                                                                                  // Reubicarlo dentro de la calculadora conserva sus formularios y sus listeners originales.
                                                                                                  const adminPanel=$('nbaAdminPanel');
                                                                                                  if(adminPanel){adminPanel.classList.add('p23-admin-relocated');calc.append(adminPanel);}
                                                                                                  home.after(calc);
                                                                                                  const hist=document.createElement('section');hist.id='p23History';hist.hidden=true;hist.innerHTML=`
                                                                                                   <div class="p23h-heading"><div><h2>HISTORIAL</h2><p>Tus resultados recientes</p><i></i></div><label class="p23h-filter">▽ <select id="p23HistoryFilter"><option value="all">Todo</option><option value="win">WIN</option><option value="loss">LOSS</option></select></label></div>
                                                                                                   <div class="p23h-stats"><article><span>▦</span><small>Esta semana</small><strong id="p23WeekStat">—</strong><div class="p23h-meter"><i id="p23WeekMeter"></i></div></article><article><span>◷</span><small>Ayer</small><strong id="p23YesterdayStat">—</strong><div class="p23h-meter dual"><i id="p23YesterdayMeter"></i></div></article><article><span>◎</span><small>Acierto</small><strong id="p23AccuracyStat">—</strong><div class="p23h-ring" id="p23AccuracyRing"></div></article></div>
                                                                                                   <section id="p23ManualHistoryForm" class="p23-manual-history">
                                                                                                      <div class="p23-mh-head"><div><small>REGISTRO ADMINISTRATIVO</small><h3>Cargar partido al historial</h3><p>Registra la proyección y después el marcador final. Los valores quedan guardados como fueron capturados.</p></div><span>🏀</span></div>
                                                                                                      <div class="p23-mh-teams">
                                                                                                       <label><span class="p23-mh-shield" id="p23MhHomeBadge">LOC</span><small>EQUIPO LOCAL</small><select id="p23MhHome"></select></label>
                                                                                                       <label class="p23-mh-vs">VS</label>
                                                                                                       <label><span class="p23-mh-shield" id="p23MhAwayBadge">VIS</span><small>EQUIPO VISITANTE</small><select id="p23MhAway"></select></label>
                                                                                                      </div>
                                                                                                      <label class="p23-mh-date">FECHA DEL PARTIDO<input id="p23MhDate" type="date"></label>
                                                                                                      <div class="p23-mh-grid"><fieldset><legend>PROYECCIÓN P23</legend><label>Local<input id="p23MhProjHome" type="number" min="0" step="0.1" placeholder="Ej. 105.5"></label><label>Visitante<input id="p23MhProjAway" type="number" min="0" step="0.1" placeholder="Ej. 107.2"></label></fieldset><fieldset><legend>RESULTADO REAL</legend><label>Local<input id="p23MhRealHome" type="number" min="0" step="1" placeholder="Ej. 108"></label><label>Visitante<input id="p23MhRealAway" type="number" min="0" step="1" placeholder="Ej. 112"></label></fieldset></div>
                                                                                                      <button type="button" id="p23MhSave">GUARDAR EN HISTORIAL</button><p id="p23MhStatus" role="status">Selecciona los equipos y captura los cuatro valores.</p>
                                                                                                     </section>
                                                                                                     <div id="p23HistoryCards" class="p23h-empty">El historial aparecerá cuando existan proyecciones guardadas y marcadores reales registrados. No mostraremos resultados de ejemplo.</div>
                                                                                                   <button id="p23HistoryMore" class="p23h-more" hidden>Ver todo el historial⌄</button><button id="p23HistoryRefresh" class="p23h-more" type="button">ACTUALIZAR HISTORIAL</button>`;calc.after(hist);
                                                                                                  // Unificar la carga manual del historial dentro del panel administrativo existente.
                                                                                                  // Así no queda una sección administrativa separada dentro de la vista pública de HISTORIAL.
                                                                                                  const manualHistoryForm=$('p23ManualHistoryForm');
                                                                                                  const adminForms=$('nbaAdminForms');
                                                                                                  if(manualHistoryForm && adminForms){
                                                                                                    manualHistoryForm.classList.add('p23-admin-history-in-admin');
                                                                                                    adminForms.append(manualHistoryForm);
                                                                                                  }
                                                                                                  const playerLab=document.createElement('section');playerLab.id='p23PlayerLab';playerLab.hidden=true;playerLab.innerHTML=`
<div class="p23pl-head"><div><small>PLAYER PERFORMANCE · DATA LAB</small><h2>PLAYER <span>LAB</span></h2><p>Estadísticas individuales basadas en los últimos 19 partidos.</p></div><b>23</b></div>
<div class="p23pl-search"><label for="p23PlayerSearch">BUSCAR JUGADOR NBA</label><div><input id="p23PlayerSearch" type="search" placeholder="Ej. Nikola Jokic" autocomplete="off"><button id="p23PlayerSearchBtn" type="button">BUSCAR</button></div><p id="p23PlayerStatus" role="status">Busca un jugador para consultar sus estadísticas.</p></div>
<div id="p23PlayerResults" class="p23pl-results" aria-live="polite"></div>
<div id="p23PlayerDetail" class="p23pl-detail" hidden><div class="p23pl-player-title"><div><small>ANÁLISIS INDIVIDUAL</small><h3 id="p23PlayerName">—</h3><p id="p23PlayerMeta">NBA · Temporada 2026</p></div><span>19 JUEGOS</span></div>
<div class="p23pl-metrics" id="p23PlayerMetrics"></div><div class="p23pl-table-wrap"><table class="p23pl-table"><thead><tr><th>FECHA</th><th>RIVAL</th><th>PTS</th><th>REB</th><th>AST</th><th>3PM</th><th>PRA</th></tr></thead><tbody id="p23PlayerLogs"></tbody></table></div><p class="p23pl-foot">Datos de temporada regular. Las estadísticas son descriptivas y no garantizan resultados.</p></div>`;hist.after(playerLab);
const bottom=document.createElement('nav');bottom.id='p23Bottom';bottom.innerHTML='<button class="active" data-screen="home"><span>⌂</span>INICIO</button><button data-screen="calc"><span>▥</span>ANÁLISIS</button><button data-screen="players"><span>◉</span>JUGADORES</button><button data-screen="history"><span>◷</span>HISTORIAL</button><button data-screen="login"><span>♙</span>ENTRAR</button>';document.body.append(bottom);
                                                                                                  const historyRefresh=$('p23HistoryRefresh');if(historyRefresh)historyRefresh.addEventListener('click',()=>{const h=$('p23HistoryCards');if(h)delete h.dataset.loaded;loadP23History()});
                                                                                                  document.querySelectorAll('#p23Bottom button,#p23TopNav button,[data-screen="calc"].p23-about-cta').forEach(b=>{if(b.dataset.screen)b.addEventListener('click',()=>showScreen(b.dataset.screen));});
                                                                                                  document.querySelectorAll('#p23TopNav button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#p23TopNav button').forEach(x=>x.classList.toggle('active',x===b));}));
                                                                                                  $('p23Home').addEventListener('click',e=>{const b=e.target.closest('[data-screen]');if(b&&b.classList.contains('p23-about-cta'))showScreen(b.dataset.screen)});
                                                                                                  if(featured)featured.hidden=true;
                                                                                                  $('p23Today').textContent=localDate(new Date());
                                                                                                 }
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
                                                                                                    const logo=(name,file)=>{const ab=({ 'Atlanta Hawks':'atl','Boston Celtics':'bos','Brooklyn Nets':'bkn','Charlotte Hornets':'cha','Chicago Bulls':'chi','Cleveland Cavaliers':'cle','Dallas Mavericks':'dal','Denver Nuggets':'den','Detroit Pistons':'det','Golden State Warriors':'gs','Houston Rockets':'hou','Indiana Pacers':'ind','Los Angeles Clippers':'lac','Los Angeles Lakers':'lal','Memphis Grizzlies':'mem','Miami Heat':'mia','Milwaukee Bucks':'mil','Minnesota Timberwolves':'min','New Orleans Pelicans':'no','New York Knicks':'ny','Oklahoma City Thunder':'okc','Orlando Magic':'orl','Philadelphia 76ers':'phi','Phoenix Suns':'phx','Portland Trail Blazers':'por','Sacramento Kings':'sac','San Antonio Spurs':'sa','Toronto Raptors':'tor','Utah Jazz':'utah','Washington Wizards':'wsh'})[name]||'';const fallback=ab?`https://a.espncdn.com/i/teamlogos/nba/500/${ab}.png`:'';return `<img loading="lazy" decoding="async" src="${file?`./assets/nba/${file}`:fallback}" data-fallback="${fallback}" onerror="if(this.dataset.fallback&&this.src!==this.dataset.fallback){this.src=this.dataset.fallback}else{this.style.visibility='hidden'}" alt="${name}">`;};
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
                                                                                                   window.addEventListener('p23-vip-status',updateVipButtons);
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
                                                                                                    if(typeof window.P23OpenMatchAnalysis==='function')window.P23OpenMatchAnalysis(btn.dataset.home,btn.dataset.away,btn.dataset.eventId||'',btn.dataset.gameDate||'')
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
                                                                                                  }catch(err){console.error("Posesion 23 UI init:",err);document.body.classList.add("p23-ready")}}
                                                                                                 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
    
/* ===== END {label} ===== */


/* ===== BEGIN p23-analysis-v4-script ===== */

(function(){
                                                                                                                                                                                                                 const $=id=>document.getElementById(id);
                                                                                                                                                                                                                 const names={"Atlanta Hawks":"ATL","Boston Celtics":"BOS","Brooklyn Nets":"BKN","Charlotte Hornets":"CHA","Chicago Bulls":"CHI","Cleveland Cavaliers":"CLE","Dallas Mavericks":"DAL","Denver Nuggets":"DEN","Detroit Pistons":"DET","Golden State Warriors":"GSW","Houston Rockets":"HOU","Indiana Pacers":"IND","Los Angeles Clippers":"LAC","Los Angeles Lakers":"LAL","Memphis Grizzlies":"MEM","Miami Heat":"MIA","Milwaukee Bucks":"MIL","Minnesota Timberwolves":"MIN","New Orleans Pelicans":"NOP","New York Knicks":"NYK","Oklahoma City Thunder":"OKC","Orlando Magic":"ORL","Philadelphia 76ers":"PHI","Phoenix Suns":"PHX","Portland Trail Blazers":"POR","Sacramento Kings":"SAC","San Antonio Spurs":"SAS","Toronto Raptors":"TOR","Utah Jazz":"UTA","Washington Wizards":"WAS"};
                                                                                                                                                                                                                 const logos={"Atlanta Hawks":"atlanta-hawks-logo-footylogos.png","Boston Celtics":"boston-celtics-logo-footylogos (1).png","Brooklyn Nets":"brooklyn-nets-logo-footylogos.png","Charlotte Hornets":"charlotte-hornets-logo-footylogos.png","Chicago Bulls":"chicago-bulls-logo-footylogos.png","Cleveland Cavaliers":"cleveland-cavaliers-logo-footylogos.png","Dallas Mavericks":"dallas-mavericks-logo-footylogos (1).png","Denver Nuggets":"denver-nuggets-logo-footylogos (1).png","Detroit Pistons":"detroit-pistons-logo-footylogos.png","Golden State Warriors":"golden-state-warriors-logo-footylogos.png","Houston Rockets":"houston-rockets-logo-footylogos.png","Indiana Pacers":"indiana-pacers-logo-footylogos.png","Los Angeles Clippers":"los-angeles-clippers-logo-footylogos.png","Los Angeles Lakers":"los-angeles-lakers-logo-footylogos.png","Memphis Grizzlies":"memphis-grizzlies-logo-footylogos.png","Miami Heat":"miami-heat-logo-footylogos.png","Milwaukee Bucks":"milwaukee-bucks-logo-footylogos.png","Minnesota Timberwolves":"minnesota-timberwolves-logo-footylogos.png","New Orleans Pelicans":"new-orleans-pelicans-logo-footylogos.png","New York Knicks":"new-york-knicks-logo-footylogos.png","Oklahoma City Thunder":"oklahoma-city-thunder-logo-footylogos.png","Orlando Magic":"orlando-magic-logo-footylogos.png","Philadelphia 76ers":"philadelphia-76ers-logo-footylogos.png","Phoenix Suns":"phoenix-suns-logo-footylogos.png","Portland Trail Blazers":"portland-trail-blazers-logo-footylogos.png","Sacramento Kings":"sacramento-kings-logo-footylogos.png","San Antonio Spurs":"san-antonio-spurs-logo-footylogos.png","Toronto Raptors":"toronto-raptors-logo-footylogos.png","Utah Jazz":"utah-jazz-logo-footylogos.png","Washington Wizards":"washington-wizards-logo-footylogos.png"};
                                                                                                                                                                                                                 let active={home:'',away:''};
                                                                                                                                                                                                                 function logo(team){const ab=names[team]||'';const f=logos[team];const fallback=ab?`https://a.espncdn.com/i/teamlogos/nba/500/${ab}.png`:'';return `<img src="${f?`./assets/nba/${f}`:fallback}" data-fallback="${fallback}" alt="${team}" onerror="if(this.dataset.fallback&&this.src!==this.dataset.fallback){this.src=this.dataset.fallback}else{this.style.visibility='hidden'}">`}
                                                                                                                                                                                                                 function ensureView(){const calc=$('p23Calculator');if(!calc||$('p23AnalysisView'))return;const v=document.createElement('section');v.id='p23AnalysisView';v.innerHTML=`<button class="p23a-back" id="p23AnalysisBack">← VOLVER A HOY</button><div class="p23a-kicker">ANALIZAR</div><div class="p23a-match"><div class="p23a-team" id="p23aHome"></div><div class="p23a-vs">VS</div><div class="p23a-team" id="p23aAway"></div><div class="p23a-match-meta"><span id="p23aMatchTime">NBA · PROYECCIÓN P23</span></div></div><section class="p23a-section"><h3>▥ TU PROYECCIÓN <small>MODELO P23</small></h3><div class="p23a-score"><div class="p23a-metric p23a-home-metric"><small id="p23aHomeLabel">LOCAL</small><strong id="p23aHomePts">—</strong></div><div class="p23a-score-dash">—</div><div class="p23a-metric p23a-away-metric"><small id="p23aAwayLabel">VISITANTE</small><strong id="p23aAwayPts">—</strong></div></div><div class="p23a-derived"><div><span>◎ SPREAD PROYECTADO</span><b id="p23aSpread">—</b></div><div><span>◉ TOTAL PROYECTADO</span><b id="p23aTotal">—</b></div></div></section><section class="p23a-section"><h3>◇ VES VALOR <small>VS. MERCADO</small></h3><div class="p23a-market-row"><div class="p23a-market-copy"><b>Spread</b><small id="p23aMarketSpread">Esperando análisis</small></div><svg class="p23a-trend" id="p23aSpreadTrend" viewBox="0 0 64 28" aria-label="Tendencia del spread"><path d="M3 23 L18 19 L31 15 L45 9 L60 4"/></svg><span class="p23a-neutral" id="p23aMarketSpreadVerdict">SIN CAPTURA</span></div><div class="p23a-market-row"><div class="p23a-market-copy"><b>Total</b><small id="p23aMarketTotal">Esperando análisis</small></div><svg class="p23a-trend" id="p23aTotalTrend" viewBox="0 0 64 28" aria-label="Tendencia del total"><path d="M3 23 L18 19 L31 15 L45 9 L60 4"/></svg><span class="p23a-neutral" id="p23aMarketTotalVerdict">SIN DICTAMEN</span></div><p class="p23a-market-note">Una señal verde indica ventaja; una roja indica que no hay valor suficiente.</p></section><section class="p23a-section"><h3>PROBABILIDADES DEL MODELO</h3><div class="p23a-probs"><div class="p23a-prob"><small>LOCAL</small><b id="p23aProbHome">—</b></div><div class="p23a-prob"><small>EMPATE*</small><b id="p23aProbTie">—</b></div><div class="p23a-prob"><small>VISITANTE</small><b id="p23aProbAway">—</b></div></div><p class="p23a-state">*Probabilidad del modelo al cierre del tiempo reglamentario.</p></section><section class="p23a-section p23a-calc"><h3>▦ CALCULADORA <small>AJUSTA TU APUESTA</small></h3><label>Cuánto apuestas<input id="p23aStake" type="number" min="1" step="1" value="100"></label><label>Momio decimal<input id="p23aOdds" type="number" min="1.01" step="0.01" placeholder="Ej. 1.91"></label><div class="p23a-payout"><span>Ganancia potencial <b id="p23aProfit">—</b></span><span>Cobro total <b id="p23aPayout">—</b></span></div><p class="p23a-market-note">Calculadora ilustrativa: introduce el momio decimal de la selección que estés evaluando.</p></section><p class="p23a-state" id="p23aStatus">Esperando proyección del modelo…</p>`;calc.prepend(v);$('p23AnalysisBack').onclick=()=>window.P23ShowScreen('home');const updateCalc=()=>{const stake=Number($('p23aStake')?.value),odds=Number($('p23aOdds')?.value),ok=stake>0&&odds>1;if($('p23aProfit'))$('p23aProfit').textContent=ok?`$${(stake*(odds-1)).toFixed(2)}`:'—';if($('p23aPayout'))$('p23aPayout').textContent=ok?`$${(stake*odds).toFixed(2)}`:'—';};$('p23aStake').addEventListener('input',updateCalc);$('p23aOdds').addEventListener('input',updateCalc);}
                                                                                                                                                                                                                 function render(s){if(!s)return;const h=Number(s.expectedHome),a=Number(s.expectedAway),valid=Number.isFinite(h)&&Number.isFinite(a);$('p23aHomePts').textContent=valid?h.toFixed(1):'—';$('p23aAwayPts').textContent=valid?a.toFixed(1):'—';$('p23aTotal').textContent=valid?Number(s.expectedTotal??(h+a)).toFixed(1):'—';const margin=h-a;const favoredTeam=margin>0?active.home:margin<0?active.away:null;const spreadText=Math.abs(margin)<0.05?'Sin ventaja · 0.0':`${favoredTeam} -${Math.abs(margin).toFixed(1)}`;$('p23aSpread').textContent=valid?spreadText:'—';const ph=$('prob1')?.textContent,pt=$('probX')?.textContent,pa=$('prob2')?.textContent;$('p23aProbHome').textContent=ph||'—';$('p23aProbTie').textContent=pt||'—';$('p23aProbAway').textContent=pa||'—';$('p23aStatus').textContent=valid?'Proyección calculada con las estadísticas registradas.':'No se recibió una proyección válida para este encuentro.';}
                                                                                                                                                                                                                 window.P23UpdateAnalysis=render;
                                                                                                                                                                                                                 window.P23OpenMatchAnalysis=async function(home,away){
                                                                                                                                                                                                                  ensureView();active={home,away};
                                                                                                                                                                                                                  $('p23aHome').innerHTML=logo(home)+`<b>${home}</b><small>LOCAL</small>`;
                                                                                                                                                                                                                  $('p23aAway').innerHTML=logo(away)+`<b>${away}</b><small>VISITANTE</small>`;
                                                                                                                                                                                                                  ['p23aHomePts','p23aAwayPts','p23aTotal','p23aProbHome','p23aProbTie','p23aProbAway'].forEach(id=>$(id).textContent='—');
                                                                                                                                                                                                                  $('p23aStatus').textContent='Consultando estadísticas y calculando proyección…';
                                                                                                                                                                                                                  window.P23ShowScreen('calc');
                                                                                                                                                                                                                  const hs=$('selectHomeTeam'),as=$('selectAwayTeam');
                                                                                                                                                                                                                  if(!hs||!as){$('p23aStatus').textContent='No está disponible la conexión con las estadísticas de los equipos.';return;}
                                                                                                                                                                                                                  const hv=[...hs.options].find(o=>o.value===home),av=[...as.options].find(o=>o.value===away);
                                                                                                                                                                                                                  if(!hv||!av){$('p23aStatus').textContent='Faltan estadísticas registradas para uno de los equipos. No se generará una proyección ficticia.';return;}
                                                                                                                                                                                                                  hs.value=home;as.value=away;
                                                                                                                                                                                                                  try{
                                                                                                                                                                                                                   // Load both team records deterministically before presenting the model result.
                                                                                                                                                                                                                   await loadTeamStats(home,'home');
                                                                                                                                                                                                                   await loadTeamStats(away,'away');
                                                                                                                                                                                                                   calculateModel();
                                                                                                                                                                                                                   const snap=window.P23QuantumModelSnapshot;
                                                                                                                                                                                                                   if(snap&&snap.homeName===home&&snap.awayName===away){render(snap);$('p23aStatus').textContent='Proyección calculada con las estadísticas registradas.';}
                                                                                                                                                                                                                   else $('p23aStatus').textContent='Las estadísticas se cargaron, pero el modelo no devolvió una proyección verificable.';
                                                                                                                                                                                                                  }catch(err){console.warn('P23 analysis:',err);$('p23aStatus').textContent='No fue posible calcular este encuentro. Verifica las estadísticas NBA registradas.';}
                                                                                                                                                                                                                 };
                                                                                                                                                                                                                 window.P23ShowScreen=function(screen){if(screen==='home'){window.P23FreeMatchActive=false;if(window.P23ApplyVipLocks)window.P23ApplyVipLocks();}const h=$('p23Home'),c=$('p23Calculator'),r=$('p23History');if(h)h.hidden=screen!=='home';if(c)c.hidden=screen!=='calc';if(r)r.hidden=screen!=='history';document.querySelectorAll('#p23TopNav button').forEach(b=>b.classList.toggle('active',b.dataset.screen===screen));document.querySelectorAll('#p23Bottom button').forEach(b=>b.classList.toggle('active',b.dataset.screen===screen));if(screen==='history'&&typeof window.P23LoadHistory==='function')window.P23LoadHistory();window.scrollTo({top:0,behavior:'smooth'});};
                                                                                                                                                                                                                 document.addEventListener('DOMContentLoaded',()=>{ensureView();const legacy=$('p23Calculator');if(legacy){const children=[...legacy.children];children.forEach(el=>{if(el.id!=='p23AnalysisView'){el.id=el.id||('p23Legacy_'+Math.random().toString(36).slice(2));el.setAttribute('data-p23-legacy','1');}});} });
                                                                                                                                                                                                                 const oldShow=window.showScreen;window.addEventListener('load',()=>{ensureView();});
                                                                                                                                                                                                                 // Replace legacy screen transitions after the original shell has initialized.
                                                                                                                                                                                                                 const navObserver=new MutationObserver(()=>{if($('p23TopNav')&&$('p23Calculator')){ensureView();document.querySelectorAll('#p23TopNav button[data-screen="calc"],#p23Bottom button[data-screen="calc"],.p23-about-cta').forEach(b=>{b.onclick=e=>{e.preventDefault();window.P23ShowScreen('calc');};});}});navObserver.observe(document.body,{childList:true,subtree:true});
                                                                                                                                                                                                                 // Snapshot bridge: update the visible analysis card as soon as the model responds.
                                                                                                                                                                                                                 const prior=window.P23QuantumValueModelReady;window.P23QuantumValueModelReady=function(s){if(typeof prior==='function')try{prior(s)}catch(e){};if(s&&active.home===s.homeName&&active.away===s.awayName)render(s);};
})();
            
/* ===== END {label} ===== */


/* ===== BEGIN p23-manual-history-logic ===== */

(()=>{
                                                                                                                                                                                                                 const $=id=>document.getElementById(id);
                                                                                                                                                                                                                 const norm=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
                                                                                                                                                                                                                 const initials=name=>String(name||'').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'NBA';
                                                                                                                                                                                                                 function init(){
                                                                                                                                                                                                                  const form=$('p23ManualHistoryForm');if(!form||form.dataset.ready==='1')return;
                                                                                                                                                                                                                  const home=$('p23MhHome'),away=$('p23MhAway'),source=$('selectHomeTeam');
                                                                                                                                                                                                                  if(!home||!away||!source)return;
                                                                                                                                                                                                                  const teams=[...source.options].filter(o=>o.value).map(o=>({value:o.value,label:o.textContent}));
                                                                                                                                                                                                                  if(!teams.length){const stats=$('nbaStatsTeam');if(stats&&stats.options.length>1){[...stats.options].filter(o=>o.value).forEach(o=>teams.push({value:o.value,label:o.textContent}));}if(!teams.length)return;}
                                                                                                                                                                                                                  [home,away].forEach(sel=>{sel.innerHTML='<option value="">Seleccionar equipo</option>'+teams.map(t=>`<option value="${t.value.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">${t.label}</option>`).join('')});
                                                                                                                                                                                                                  const refresh=()=>{$('p23MhHomeBadge').textContent=initials(home.value);$('p23MhAwayBadge').textContent=initials(away.value)};
                                                                                                                                                                                                                  home.addEventListener('change',refresh);away.addEventListener('change',refresh);
                                                                                                                                                                                                                  $('p23MhDate').value=new Date().toISOString().slice(0,10);
                                                                                                                                                                                                                  $('p23MhSave').addEventListener('click',async()=>{
                                                                                                                                                                                                                   const status=$('p23MhStatus'),btn=$('p23MhSave');
                                                                                                                                                                                                                   const vals=['p23MhProjHome','p23MhProjAway','p23MhRealHome','p23MhRealAway'].map(id=>Number($(id).value));
                                                                                                                                                                                                                   if(!home.value||!away.value||norm(home.value)===norm(away.value)){status.textContent='Selecciona dos equipos diferentes.';return}
                                                                                                                                                                                                                   if(vals.some((v,i)=>!$(['p23MhProjHome','p23MhProjAway','p23MhRealHome','p23MhRealAway'][i]).value.trim()||!Number.isFinite(v)||v<0)){status.textContent='Completa las dos proyecciones y los dos marcadores reales.';return}
                                                                                                                                                                                                                   const client=window.supabaseClient||window.supabase;
                                                                                                                                                                                                                   if(!client?.from){status.textContent='No hay conexión con Supabase.';return}
                                                                                                                                                                                                                   const date=$('p23MhDate').value||new Date().toISOString().slice(0,10);
                                                                                                                                                                                                                   const key=[date,norm(home.value),norm(away.value)].join('|');
                                                                                                                                                                                                                   const row={match_key:key,game_date:date,home_team:home.value,away_team:away.value,projected_home:vals[0],projected_away:vals[1],projected_total:vals[0]+vals[1],actual_home:vals[2],actual_away:vals[3],model_source:'manual-admin'};
                                                                                                                                                                                                                   btn.disabled=true;status.textContent='Guardando partido…';
                                                                                                                                                                                                                   try{
                                                                                                                                                                                                                    const {error}=await client.from('nba_p23_predictions').insert(row);
                                                                                                                                                                                                                    if(error)throw error;
                                                                                                                                                                                                                    status.textContent='Partido guardado correctamente en el historial.';
                                                                                                                                                                                                                    const host=$('p23HistoryCards');if(host)delete host.dataset.loaded;
                                                                                                                                                                                                                    if(typeof window.loadP23History==='function')await window.loadP23History();
                                                                                                                                                                                                                    else if($('p23HistoryRefresh'))$('p23HistoryRefresh').click();
                                                                                                                                                                                                                   }catch(e){console.warn('P23 historial manual:',e);status.textContent='No se pudo guardar. Revisa permisos y columnas de nba_p23_predictions: '+(e.message||'error de Supabase');}
                                                                                                                                                                                                                   finally{btn.disabled=false}
                                                                                                                                                                                                                  });
                                                                                                                                                                                                                  form.dataset.ready='1';
                                                                                                                                                                                                                 }
                                                                                                                                                                                                                 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,500));else setTimeout(init,500);
                                                                                                                                                                                                                 setTimeout(init,1800);setTimeout(init,3500);setTimeout(init,6000);
})();
            
/* ===== END {label} ===== */


/* ===== BEGIN p23-admin-history-auth-guard ===== */

(()=>{
                                                                                                                                                                                                                  const ADMIN_EMAIL='7games.galaxy@gmail.com';
                                                                                                                                                                                                                  let form=null;
                                                                                                                                                                                                                  let currentSession=window.P23AuthSession||null;

                                                                                                                                                                                                                  const apply=()=>{
                                                                                                                                                                                                                    if(!form)form=document.getElementById('p23ManualHistoryForm');
                                                                                                                                                                                                                    if(!form)return;
                                                                                                                                                                                                                    const email=(currentSession?.user?.email||'').trim().toLowerCase();
                                                                                                                                                                                                                    form.classList.toggle('p23-admin-history-authorized',email===ADMIN_EMAIL);
                                                                                                                                                                                                                  };

                                                                                                                                                                                                                  // El historial se construye dinámicamente después de cargar el documento.
                                                                                                                                                                                                                  // Esperamos a que exista el formulario antes de aplicar su autorización.
                                                                                                                                                                                                                  const observer=new MutationObserver(()=>{
                                                                                                                                                                                                                    if(!form){
                                                                                                                                                                                                                      form=document.getElementById('p23ManualHistoryForm');
                                                                                                                                                                                                                      if(form)apply();
                                                                                                                                                                                                                    }
                                                                                                                                                                                                                  });
                                                                                                                                                                                                                  observer.observe(document.documentElement,{childList:true,subtree:true});

                                                                                                                                                                                                                  window.addEventListener('p23-auth-session',event=>{
                                                                                                                                                                                                                    currentSession=event.detail||null;
                                                                                                                                                                                                                    apply();
                                                                                                                                                                                                                  });

                                                                                                                                                                                                                  // Si el evento de sesión ocurrió antes de que este control se inicializara,
                                                                                                                                                                                                                  // usamos la sesión ya publicada por el módulo de acceso.
                                                                                                                                                                                                                  apply();

                                                                                                                                                                                                                  const attach=client=>{
                                                                                                                                                                                                                    if(!client?.auth || client.__p23HistoryGuardAttached)return false;
                                                                                                                                                                                                                    client.__p23HistoryGuardAttached=true;
                                                                                                                                                                                                                    client.auth.onAuthStateChange((_event,session)=>{
                                                                                                                                                                                                                      currentSession=session||null;
                                                                                                                                                                                                                      apply();
                                                                                                                                                                                                                    });
                                                                                                                                                                                                                    client.auth.getSession().then(({data,error})=>{
                                                                                                                                                                                                                      if(!error){
                                                                                                                                                                                                                        currentSession=data?.session||null;
                                                                                                                                                                                                                        apply();
                                                                                                                                                                                                                      }
                                                                                                                                                                                                                    }).catch(()=>{});
                                                                                                                                                                                                                    return true;
                                                                                                                                                                                                                  };
                                                                                                                                                                                                                  let attempts=0;
                                                                                                                                                                                                                  const wait=()=>{
                                                                                                                                                                                                                    if(attach(window.supabaseClient))return;
                                                                                                                                                                                                                    if(++attempts<40)setTimeout(wait,250);
                                                                                                                                                                                                                  };
                                                                                                                                                                                                                  wait();

                                                                                                                                                                                                                  document.addEventListener('visibilitychange',()=>{
                                                                                                                                                                                                                    if(!document.hidden && window.supabaseClient?.auth){
                                                                                                                                                                                                                      window.supabaseClient.auth.getSession().then(({data,error})=>{
                                                                                                                                                                                                                        if(!error){
                                                                                                                                                                                                                          currentSession=data?.session||null;
                                                                                                                                                                                                                          apply();
                                                                                                                                                                                                                        }
                                                                                                                                                                                                                      }).catch(()=>{});
                                                                                                                                                                                                                    }
                                                                                                                                                                                                                  });
})();
            
/* ===== END {label} ===== */


/* ===== BEGIN p23-manual-market-capture ===== */

(function(){
                                                                                                                                                 'use strict';
                                                                                                                                                 const ADMIN='7games.galaxy@gmail.com';
                                                                                                                                                 const TABLE='nba_p23_market_snapshots';
                                                                                                                                                 const $=id=>document.getElementById(id);
                                                                                                                                                 function mount(){
                                                                                                                                                  const host=$('nbaAdminForms');
                                                                                                                                                  if(!host||$('p23ManualMarketCapture'))return;
                                                                                                                                                  const card=document.createElement('section');
                                                                                                                                                  card.id='p23ManualMarketCapture';
                                                                                                                                                  card.innerHTML=`
                                                                                                                                                   <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap">
                                                                                                                                                    <div><h4>Mercado NBA · captura manual</h4><p>Registra apertura y última cuota disponible. Cada guardado conserva una nueva captura con fecha y hora.</p></div>
                                                                                                                                                    <div style="display:flex;gap:10px;flex-wrap:wrap"><a href="https://www.covers.com/sport/basketball/nba/odds" target="_blank" rel="noopener noreferrer">Abrir Covers ↗</a><a href="https://www.actionnetwork.com/nba/odds" target="_blank" rel="noopener noreferrer">Action Network ↗</a></div>
                                                                                                                                                   </div>
                                                                                                                                                   <div style="margin-top:12px"><label>Partido de la cartelera NBA<select id="p23MarketMatch"><option value="">Primero carga la jornada NBA</option></select></label><small id="p23MarketMatchMeta" style="display:block;color:#aab8cb;margin-top:5px">Elige el evento exacto; no se aceptan nombres escritos manualmente.</small></div>
                                                                                                                                                   <div style="margin-top:16px;padding:12px;border:1px solid rgba(148,163,184,.28);border-radius:12px">
                                                                                                                                                    <h5 style="font-weight:700;margin-bottom:8px">TOTAL DE PUNTOS · OVER / UNDER</h5>
                                                                                                                                                    <div class="p23-mm-grid">
                                                                                                                                                     <label>Línea apertura<input id="p23MarketOpenLine" type="number" step="0.5" placeholder="224.5"></label>
                                                                                                                                                     <label>Over apertura<input id="p23MarketOpenOver" type="text" placeholder="-110 o 1.91"></label>
                                                                                                                                                     <label>Under apertura<input id="p23MarketOpenUnder" type="text" placeholder="-110 o 1.91"></label>
                                                                                                                                                     <label>Línea actual<input id="p23MarketCurrentLine" type="number" step="0.5" placeholder="226.5"></label>
                                                                                                                                                     <label>Over actual<input id="p23MarketCurrentOver" type="text" placeholder="-105 o 1.95"></label>
                                                                                                                                                     <label>Under actual<input id="p23MarketCurrentUnder" type="text" placeholder="-115 o 1.87"></label>
                                                                                                                                                    </div>
                                                                                                                                                    <div class="p23-mm-actions"><button type="button" class="p23-mm-save" id="p23MarketSave">GUARDAR OVER / UNDER</button><button type="button" id="p23MarketClear" style="border:1px solid #46566d;color:#d7e0ed">LIMPIAR</button></div>
                                                                                                                                                   </div>
                                                                                                                                                   <div style="margin-top:12px;padding:12px;border:1px solid rgba(148,163,184,.28);border-radius:12px">
                                                                                                                                                    <h5 style="font-weight:700;margin-bottom:4px">SPREAD / HANDICAP · LOCAL Y VISITANTE</h5>
                                                                                                                                                    <p style="margin:0 0 9px;font-size:12px;opacity:.8">Captura la línea desde la perspectiva del equipo local. Ejemplo: local -3.5; visitante +3.5.</p>
                                                                                                                                                    <div class="p23-mm-grid">
                                                                                                                                                     <label>Handicap apertura (local)<input id="p23SpreadOpenLine" type="number" step="0.5" placeholder="-3.5"></label>
                                                                                                                                                     <label>Momio apertura local<input id="p23SpreadOpenHome" type="text" placeholder="-110 o 1.91"></label>
                                                                                                                                                     <label>Momio apertura visitante<input id="p23SpreadOpenAway" type="text" placeholder="-110 o 1.91"></label>
                                                                                                                                                     <label>Handicap actual (local)<input id="p23SpreadCurrentLine" type="number" step="0.5" placeholder="-4.5"></label>
                                                                                                                                                     <label>Momio actual local<input id="p23SpreadCurrentHome" type="text" placeholder="-105 o 1.95"></label>
                                                                                                                                                     <label>Momio actual visitante<input id="p23SpreadCurrentAway" type="text" placeholder="-115 o 1.87"></label>
                                                                                                                                                    </div>
                                                                                                                                                    <div class="p23-mm-actions"><button type="button" class="p23-mm-save" id="p23SpreadSave">GUARDAR SPREAD / HANDICAP</button><button type="button" id="p23SpreadClear" style="border:1px solid #46566d;color:#d7e0ed">LIMPIAR HANDICAP</button></div>
                                                                                                                                                   </div>
                                                                                                                                                   <p id="p23MarketStatus" role="status" style="display:block;margin-top:10px">Captura disponible para el administrador.</p>
                                                                                                                                                   <p style="margin-top:8px;font-size:12px;opacity:.75">Cada mercado se guarda como un registro independiente en nba_p23_market_snapshots y queda vinculado al ID ESPN del partido.</p>`;
                                                                                                                                                  host.append(card);
                                                                                                                                                  populateMatchOptions();
                                                                                                                                                  const totalIds=['p23MarketOpenLine','p23MarketOpenOver','p23MarketOpenUnder','p23MarketCurrentLine','p23MarketCurrentOver','p23MarketCurrentUnder'];
                                                                                                                                                  const spreadIds=['p23SpreadOpenLine','p23SpreadOpenHome','p23SpreadOpenAway','p23SpreadCurrentLine','p23SpreadCurrentHome','p23SpreadCurrentAway'];
                                                                                                                                                  $('p23MarketClear').addEventListener('click',()=>{totalIds.forEach(id=>$(id).value='');status('Campos de Over/Under limpios.');});
                                                                                                                                                  $('p23SpreadClear').addEventListener('click',()=>{spreadIds.forEach(id=>$(id).value='');status('Campos de handicap limpios.');});
                                                                                                                                                  $('p23MarketMatch').addEventListener('change',()=>{const m=selectedMatch();const meta=$('p23MarketMatchMeta');if(meta)meta.textContent=m?`${m.away} @ ${m.home} · ESPN ID ${m.eventId} · ${m.gameDate||'fecha no disponible'}`:'Selecciona un partido de la cartelera.';});
                                                                                                                                                  $('p23MarketSave').addEventListener('click',()=>save('total'));
                                                                                                                                                  $('p23SpreadSave').addEventListener('click',()=>save('spread'));
                                                                                                                                                 }
                                                                                                                                                 function norm(v){return String(v||'').trim().toLowerCase().replace(/\s+/g,' ')}
                                                                                                                                                 function selectedMatch(){return (window.P23SlateEvents||[]).find(x=>x.eventId===String($('p23MarketMatch')?.value||''))||null;}
                                                                                                                                                 function populateMatchOptions(){const sel=$('p23MarketMatch');if(!sel)return;const prior=sel.value;const events=window.P23SlateEvents||[];sel.innerHTML='<option value="">Selecciona partido de la cartelera</option>'+events.map(m=>`<option value="${String(m.eventId).replace(/"/g,'&quot;')}">${m.away} @ ${m.home} · ${m.gameDate||''}</option>`).join('');if(events.some(m=>m.eventId===prior))sel.value=prior;}
                                                                                                                                                 window.P23RefreshMarketMatchOptions=populateMatchOptions;
                                                                                                                                                 function status(msg,bad=false){const el=$('p23MarketStatus');if(el){el.textContent=msg;el.style.color=bad?'#fca5a5':'#b8d9c5';}}
                                                                                                                                                 async function save(kind){
                                                                                                                                                  const isSpread=kind==='spread';
                                                                                                                                                  const btn=$(isSpread?'p23SpreadSave':'p23MarketSave');
                                                                                                                                                  btn.disabled=true;
                                                                                                                                                  try{
                                                                                                                                                   const client=window.supabaseClient;
                                                                                                                                                   if(!client?.from)throw new Error('No se detectó la conexión con Supabase.');
                                                                                                                                                   const {data:{session}}=await client.auth.getSession();
                                                                                                                                                   if((session?.user?.email||'').toLowerCase()!==ADMIN)throw new Error('Inicia sesión con la cuenta autorizada de administración.');
                                                                                                                                                   const match=selectedMatch();
                                                                                                                                                   if(!match)throw new Error('Selecciona un partido de la cartelera NBA cargada. No escribas el nombre manualmente.');
                                                                                                                                                   const ids=isSpread
                                                                                                                                                    ?['p23SpreadOpenLine','p23SpreadOpenHome','p23SpreadOpenAway','p23SpreadCurrentLine','p23SpreadCurrentHome','p23SpreadCurrentAway']
                                                                                                                                                    :['p23MarketOpenLine','p23MarketOpenOver','p23MarketOpenUnder','p23MarketCurrentLine','p23MarketCurrentOver','p23MarketCurrentUnder'];
                                                                                                                                                   const vals=ids.map(id=>$(id).value.trim());
                                                                                                                                                   if(vals.some(v=>v===''))throw new Error('Completa los seis datos del mercado seleccionado.');
                                                                                                                                                   const [openLine,openHome,openAway,currentLine,currentHome,currentAway]=vals;
                                                                                                                                                   if(![openLine,currentLine].every(v=>Number.isFinite(Number(v))))throw new Error('Las líneas deben ser números válidos.');
                                                                                                                                                   const projection=(window.P23MatchProjectionCache&&window.P23MatchProjectionCache.get(norm(match.home)+'|'+norm(match.away)))||((window.P23QuantumModelSnapshot&&norm(window.P23QuantumModelSnapshot.homeName)===norm(match.home)&&norm(window.P23QuantumModelSnapshot.awayName)===norm(match.away))?window.P23QuantumModelSnapshot:null);
                                                                                                                                                   if(!projection||!Number.isFinite(Number(projection.expectedHome))||!Number.isFinite(Number(projection.expectedAway)))throw new Error('Primero abre ANALIZAR para este mismo partido y espera a que Posesión 23 genere su proyección.');
                                                                                                                                                   const common={event_id:match.eventId,game_date:match.gameDate||null,home_team:match.home,away_team:match.away,match_name:`${match.away} @ ${match.home}`,match_key:[match.gameDate,match.eventId].join('|'),projected_home:Number(projection.expectedHome),projected_away:Number(projection.expectedAway),projected_total:Number(projection.expectedTotal??(Number(projection.expectedHome)+Number(projection.expectedAway))),source:'Manual',captured_at:new Date().toISOString()};
                                                                                                                                                   let payload;
                                                                                                                                                   if(isSpread){
                                                                                                                                                    payload={...common,market:'spread',opening_line:Number(openLine),opening_over_odds:openHome,opening_under_odds:openAway,current_line:Number(currentLine),current_over_odds:currentHome,current_under_odds:currentAway,spread_home_line:Number(currentLine),spread_home_odds:currentHome,spread_away_odds:currentAway};
                                                                                                                                                   }else{
                                                                                                                                                    payload={...common,market:'total_points',opening_line:Number(openLine),opening_over_odds:openHome,opening_under_odds:openAway,current_line:Number(currentLine),current_over_odds:currentHome,current_under_odds:currentAway};
                                                                                                                                                   }
                                                                                                                                                   const {error}=await client.from(TABLE).insert(payload);
                                                                                                                                                   if(error)throw error;
                                                                                                                                                   status(`${isSpread?'Spread / handicap':'Over / Under'} guardado para ${match.away} @ ${match.home}. Registro vinculado al ID ESPN ${match.eventId}.`);
                                                                                                                                                   if(window.P23ActiveMatchContext?.eventId===String(match.eventId)&&typeof window.P23LoadMarketForActiveMatch==='function'){
                                                                                                                                                    await window.P23LoadMarketForActiveMatch();
                                                                                                                                                   }
                                                                                                                                                  }catch(e){status('No se pudo guardar: '+(e.message||'revisa la tabla y sus permisos en Supabase.'),true);}
                                                                                                                                                  finally{btn.disabled=false;}
                                                                                                                                                 }
                                                                                                                                                 function init(){mount();const panel=$('nbaAdminPanel');if(panel&&!panel.classList.contains('hidden'))mount();}
                                                                                                                                                 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{init();setTimeout(init,700);setTimeout(init,1800);});
                                                                                                                                                 else{init();setTimeout(init,700);setTimeout(init,1800);}
                                                                                                                                                 const observer=new MutationObserver(()=>mount());
                                                                                                                                                 const startObserver=()=>{const host=$('nbaAdminForms');if(host)observer.observe(host,{childList:true,subtree:false});};
                                                                                                                                                 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startObserver);else startObserver();
})();
            
/* ===== END {label} ===== */


/* ===== BEGIN p23-market-reader-diagnostic-v46 ===== */

(()=>{
                                                                                                                                                                                                                 'use strict';
                                                                                                                                                                                                                 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
                                                                                                                                                                                                                 const $=id=>document.getElementById(id);
                                                                                                                                                                                                                 const db=()=>window.supabaseClient||window.supabase||null;
                                                                                                                                                                                                                 function panel(){
                                                                                                                                                                                                                  let el=$('p23V42MarketHistory');
                                                                                                                                                                                                                  if(el)return el;
                                                                                                                                                                                                                  const anchor=$('qvaResults')||$('qvaInputMessage')||$('p23AnalysisView');
                                                                                                                                                                                                                  if(!anchor)return null;
                                                                                                                                                                                                                  el=document.createElement('section');el.id='p23V42MarketHistory';
                                                                                                                                                                                                                  el.innerHTML='<strong>HISTORIAL DE MERCADO · ESTE PARTIDO</strong><div class="p23-v42-market-body">Selecciona un partido desde la cartelera para consultar sus capturas.</div>';
                                                                                                                                                                                                                  anchor.parentNode.insertBefore(el,anchor);return el;
                                                                                                                                                                                                                 }
                                                                                                                                                                                                                 function safe(v){return v==null||v===''?'—':String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
                                                                                                                                                                                                                 function render(body,rows,ctx,mode){
                                                                                                                                                                                                                  const f=safe,when=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?f(v):d.toLocaleString('es-MX')};
                                                                                                                                                                                                                  const warning=mode==='id'?'':'<p style="color:#e8c77c">Aviso: se encontraron capturas por los nombres de los equipos, pero el ID ESPN guardado no coincide con el de la cartelera actual. Se muestran para revisión, sin modificar los registros.</p>';
                                                                                                                                                                                                                  body.innerHTML=warning+rows.map((r,i)=>`<div class="p23-v42-cut"><b>${i===0?'ÚLTIMA CAPTURA':'CAPTURA '+(i+1)}</b> · ${when(r.captured_at)}<br><small>ID guardado: ${f(r.event_id)} · ${f(r.away_team)} @ ${f(r.home_team)}</small><br>Proyección guardada: ${f(r.projected_away)} – ${f(r.projected_home)} · Total ${f(r.projected_total)}<br>Apertura ${f(r.opening_line)} (O ${f(r.opening_over_odds)} / U ${f(r.opening_under_odds)})<br><strong>Actual ${f(r.current_line)} (O ${f(r.current_over_odds)} / U ${f(r.current_under_odds)})</strong><br><small>Fuente: ${f(r.source||'Manual')}</small></div>`).join('');
                                                                                                                                                                                                                 }
                                                                                                                                                                                                                 async function loadMarket(){
                                                                                                                                                                                                                  const ctx=window.P23ActiveMatchContext,el=panel();if(!el)return;
                                                                                                                                                                                                                  const body=el.querySelector('.p23-v42-market-body');if(!body)return;
                                                                                                                                                                                                                  if(!ctx?.eventId){body.textContent='No llegó el ID ESPN a la selección. Regresa a la cartelera y pulsa ANALIZAR en el partido.';return;}
                                                                                                                                                                                                                  let client=db();
                                                                                                                                                                                                                  for(let i=0;(!client||!client.from)&&i<20;i++){await new Promise(r=>setTimeout(r,250));client=db();}
                                                                                                                                                                                                                  if(!client?.from){body.textContent='CONEXIÓN NO DISPONIBLE: no se encontró el cliente de Supabase después de esperar 5 segundos.';return;}
                                                                                                                                                                                                                  body.textContent=`Consultando Supabase · ESPN ID ${ctx.eventId}…`;
                                                                                                                                                                                                                  try{
                                                                                                                                                                                                                   // select('*') evita que una columna opcional ausente impida leer capturas históricas.
                                                                                                                                                                                                                   const byId=await client.from('nba_p23_market_snapshots').select('*').eq('event_id',String(ctx.eventId)).order('captured_at',{ascending:false}).limit(50);
                                                                                                                                                                                                                   if(byId.error)throw byId.error;
                                                                                                                                                                                                                                                                                   // Consultar SIEMPRE por ID y por ambos equipos. Un partido puede tener
                                                                                                                                                                                                                   // registros de Spread con el ID actual y capturas de Total guardadas
                                                                                                                                                                                                                   // previamente con otro ID ESPN. No basta con fallback si byId está vacío.
                                                                                                                                                                                                                   const byIdRows=byId.data||[];
                                                                                                                                                                                                                   const byTeams=await client.from('nba_p23_market_snapshots').select('*').eq('home_team',ctx.home).eq('away_team',ctx.away).order('captured_at',{ascending:false}).limit(50);
                                                                                                                                                                                                                   if(byTeams.error)throw byTeams.error;
                                                                                                                                                                                                                   const teamRows=byTeams.data||[];
                                                                                                                                                                                                                   const seen=new Set();
                                                                                                                                                                                                                   let rows=[...byIdRows,...teamRows].filter(r=>{
                                                                                                                                                                                                                    const key=r.id!=null?'id:'+String(r.id):[r.event_id,r.market,r.captured_at,r.opening_line,r.current_line,r.home_team,r.away_team].map(v=>String(v??'')).join('|');
                                                                                                                                                                                                                    if(seen.has(key))return false;seen.add(key);return true;
                                                                                                                                                                                                                   });
                                                                                                                                                                                                                   rows.sort((a,b)=>new Date(b.captured_at||0).getTime()-new Date(a.captured_at||0).getTime());
                                                                                                                                                                                                                   const mode=byIdRows.length&&teamRows.length?'id+teams':byIdRows.length?'id':'teams';
                                                                                                                                                                                                                   if(!rows.length){body.innerHTML=`<strong>No se encontraron capturas.</strong><br>Consulta completada correctamente. ID ESPN: ${safe(ctx.eventId)}. Partido: ${safe(ctx.away)} @ ${safe(ctx.home)}.<br><small>Si las capturas existen con otro ID o con variantes de nombre, esta consulta todavía no las ha localizado. No se ha borrado ni cambiado ningún registro.</small>`;return;}
                                                                                                                                                                                                                   render(body,rows,ctx,mode);
                                                                                                                                                                                                                   const totalRows=rows.filter(r=>!r.market||r.market==='total_points');
                                                                                                                                                                                                                   const spreadRows=rows.filter(r=>r.market==='spread');
                                                                                                                                                                                                                   // Para el veredicto Total, priorizar la captura más reciente que tenga los seis datos
                                                                                                                                                                                                                   // requeridos. Una captura parcial reciente ya no oculta otra captura completa anterior.
                                                                                                                                                                                                                   const totalFields=['opening_line','opening_over_odds','opening_under_odds','current_line','current_over_odds','current_under_odds'];
                                                                                                                                                                                                                   const isCompleteTotal=r=>!!r&&totalFields.every(k=>r[k]!==null&&r[k]!==undefined&&String(r[k]).trim()!=='');
                                                                                                                                                                                                                   const latestCompleteTotal=totalRows.find(isCompleteTotal)||null;
                                                                                                                                                                                                                   window.P23LatestMarketCapture=latestCompleteTotal||totalRows[0]||null;
                                                                                                                                                                                                                   window.P23LatestSpreadCapture=spreadRows[0]||null;
                                                                                                                                                                                                                   console.info('[P23 total verdict source]',{eventId:ctx.eventId,totalCaptures:totalRows.length,selectedComplete:!!latestCompleteTotal,selectedCapturedAt:window.P23LatestMarketCapture?.captured_at,selectedMarket:window.P23LatestMarketCapture?.market});
                                                                                                                                                                                                                   if(typeof window.P23ApplyLatestMarketToValue==='function')window.P23ApplyLatestMarketToValue();
                                                                                                                                                                                                                   console.info('[P23 market diagnostic]',{eventId:ctx.eventId,home:ctx.home,away:ctx.away,mode,count:rows.length,dbRows:rows});
                                                                                                                                                                                                                  }catch(e){
                                                                                                                                                                                                                   console.error('[P23 market read error]',e);
                                                                                                                                                                                                                   const msg=e?.message||e?.details||String(e);
                                                                                                                                                                                                                   body.innerHTML=`<strong>ERROR AL LEER SUPABASE</strong><br>${safe(msg)}<br><small>Revisa permisos SELECT (RLS), nombre de tabla y columnas. El diagnóstico completo quedó en la consola del navegador.</small>`;
                                                                                                                                                                                                                  }
                                                                                                                                                                                                                 }
                                                                                                                                                                                                                 window.P23V42LoadMarket=loadMarket;
                                                                                                                                                                                                                 window.P23LoadMarketForActiveMatch=loadMarket;
                                                                                                                                                                                                                 // Captura la selección ESPN antes de que otros wrappers internos procesen el análisis.
                                                                                                                                                                                                                 const prior=window.P23OpenMatchAnalysis;
                                                                                                                                                                                                                 if(typeof prior==='function'&&!prior.__p23v46Context){
                                                                                                                                                                                                                  const wrapped=function(home,away,eventId='',gameDate=''){
                                                                                                                                                                                                                   window.P23ActiveMatchContext={eventId:String(eventId||''),gameDate:String(gameDate||''),home:String(home||''),away:String(away||''),matchKey:[String(gameDate||''),String(eventId||''),norm(home),norm(away)].join('|')};
                                                                                                                                                                                                                   window.P23V42ActiveEventId=String(eventId||'');
                                                                                                                                                                                                                   const result=prior.apply(this,arguments);
                                                                                                                                                                                                                   Promise.resolve(result).finally(()=>setTimeout(loadMarket,300));
                                                                                                                                                                                                                   return result;
                                                                                                                                                                                                                  };
                                                                                                                                                                                                                  wrapped.__p23v46Context=true;window.P23OpenMatchAnalysis=wrapped;
                                                                                                                                                                                                                 }
                                                                                                                                                                                                                 // Si el contexto ya está activo cuando termina de cargar Supabase, vuelve a intentar la lectura.
                                                                                                                                                                                                                 let attempts=0;const readyTimer=setInterval(()=>{attempts++;if(window.P23ActiveMatchContext?.eventId&&db()?.from){clearInterval(readyTimer);loadMarket();}else if(attempts>=40)clearInterval(readyTimer);},250);
})();
            
/* ===== END {label} ===== */


/* ===== BEGIN p23-v23-login-navigation-fix ===== */

(function(){
                                                                                                                                                                                                                 const $=id=>document.getElementById(id);
                                                                                                                                                                                                                 function init(){
                                                                                                                                                                                                                  const calc=$('p23Calculator'),access=$('nbaVipAccess');
                                                                                                                                                                                                                  if(!calc||!access)return;
                                                                                                                                                                                                                  let view=$('p23LoginView');
                                                                                                                                                                                                                  if(!view){view=document.createElement('section');view.id='p23LoginView';view.innerHTML='<div class="p23-login-heading">POSESIÓN 23 · ACCESO DE USUARIO</div>';calc.appendChild(view);}
                                                                                                                                                                                                                  if(access.parentElement!==view)view.appendChild(access);
                                                                                                                                                                                                                  function show(screen){
                                                                                                                                                                                                                   const login=screen==='login';
                                                                                                                                                                                                                   $('p23Home').hidden=!(screen==='home');
                                                                                                                                                                                                                    
                                                                                                                                                                                                                   $('p23History').hidden=!(screen==='history');
                                                                                                                                                                                                                   calc.hidden=!(screen==='calc'||login);
                                                                                                                                                                                                                   const players=$('p23PlayerLab');
                                                                                                                                                                                                                   if(players) players.hidden=screen!=='players';                                                                                                      
                                                                                                                                                                                                                   view.style.display=login?'block':'none';
                                                                                                                                                                                                                    
                                                                                                                                                                                                                   const analysis=$('p23AnalysisView');if(analysis)analysis.style.display=login?'none':'';
                                                                                                                                                                                                                   if(!login){access.style.setProperty('display','none','important');}
                                                                                                                                                                                                                   else{access.style.setProperty('display','block','important');}
                                                                                                                                                                                                                   document.querySelectorAll('#p23TopNav button,#p23Bottom button').forEach(b=>{
                                                                                                                                                                                                                    const key=b.dataset.screen||(b.id==='p23AdminNavButton'?'login':'');
                                                                                                                                                                                                                    b.classList.toggle('active',key===screen);
                                                                                                                                                                                                                   });
                                                                                                                                                                                                                   if(screen==='history'&&typeof window.P23LoadHistory==='function')window.P23LoadHistory();
                                                                                                                                                                                                                   window.scrollTo({top:0,behavior:'smooth'});
                                                                                                                                                                                                                  }
                                                                                                                                                                                                                  window.P23ShowScreen=show;
                                                                                                                                                                                                                  window.showScreen=show;
                                                                                                                                                                                                                  document.querySelectorAll('#p23TopNav button,#p23Bottom button').forEach(b=>{
                                                                                                                                                                                                                   if(b.dataset.p23V23Bound)return;b.dataset.p23V23Bound='1';
                                                                                                                                                                                                                   b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();const screen=b.dataset.screen||(b.id==='p23AdminNavButton'?'login':'home');show(screen);},true);
                                                                                                                                                                                                                  });
                                                                                                                                                                                                                  // Keep the login panel hidden on first load, while preserving the home screen.
                                                                                                                                                                                                                  view.style.display='none';access.style.setProperty('display','none','important');
                                                                                                                                                                                                                 }
                                                                                                                                                                                                                 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
                                                                                                                                                                                                                 window.addEventListener('load',init,{once:true});
})();
            
/* ===== END {label} ===== */


/* ===== BEGIN p23-dual-theme-ios-navigation-script ===== */

(function(){
                                                                                                                                                                                                                  const KEY='p23-theme-preference';
                                                                                                                                                                                                                  function applyTheme(theme){
                                                                                                                                                                                                                    const chosen=theme==='light'?'light':'dark';
                                                                                                                                                                                                                    document.documentElement.setAttribute('data-p23-theme',chosen);
                                                                                                                                                                                                                    document.documentElement.style.colorScheme=chosen;
                                                                                                                                                                                                                    const toggle=document.getElementById('p23ThemeToggle');
                                                                                                                                                                                                                    if(toggle){
                                                                                                                                                                                                                      toggle.textContent=chosen==='dark'?'☼':'☾';
                                                                                                                                                                                                                      toggle.setAttribute('aria-label',chosen==='dark'?'Cambiar a modo claro':'Cambiar a modo oscuro');
                                                                                                                                                                                                                      toggle.setAttribute('aria-pressed',chosen==='light'?'true':'false');
                                                                                                                                                                                                                      toggle.title=chosen==='dark'?'Activar modo claro':'Activar modo oscuro';
                                                                                                                                                                                                                    }
                                                                                                                                                                                                                    try{localStorage.setItem(KEY,chosen)}catch(e){}
                                                                                                                                                                                                                  }
                                                                                                                                                                                                                  function mount(){
                                                                                                                                                                                                                    const headerInner=document.querySelector('body>header>div');
                                                                                                                                                                                                                    const nav=document.getElementById('p23TopNav');
                                                                                                                                                                                                                    if(!headerInner||!nav)return false;
                                                                                                                                                                                                                    let toggle=document.getElementById('p23ThemeToggle');
                                                                                                                                                                                                                    if(!toggle){
                                                                                                                                                                                                                      toggle=document.createElement('button');
                                                                                                                                                                                                                      toggle.type='button';toggle.id='p23ThemeToggle';toggle.className='p23-theme-toggle';
                                                                                                                                                                                                                      toggle.textContent='☼';toggle.setAttribute('aria-label','Cambiar a modo claro');
                                                                                                                                                                                                                      toggle.addEventListener('click',()=>{
                                                                                                                                                                                                                        const next=document.documentElement.getAttribute('data-p23-theme')==='light'?'dark':'light';
                                                                                                                                                                                                                        applyTheme(next);
                                                                                                                                                                                                                      });
                                                                                                                                                                                                                      headerInner.appendChild(toggle);
                                                                                                                                                                                                                    }
                                                                                                                                                                                                                    let saved='dark';
                                                                                                                                                                                                                    try{saved=localStorage.getItem(KEY)||'dark'}catch(e){}
                                                                                                                                                                                                                    applyTheme(saved);
                                                                                                                                                                                                                    return true;
                                                                                                                                                                                                                  }
                                                                                                                                                                                                                  function start(){
                                                                                                                                                                                                                    if(mount())return;
                                                                                                                                                                                                                    const observer=new MutationObserver(()=>{if(mount())observer.disconnect()});
                                                                                                                                                                                                                    observer.observe(document.documentElement,{childList:true,subtree:true});
                                                                                                                                                                                                                    setTimeout(()=>observer.disconnect(),10000);
                                                                                                                                                                                                                  }
                                                                                                                                                                                                                  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
                                                                                                                                                                                                                  else start();
                                                                                                                                                                                                                  window.addEventListener('load',start,{once:true});
})();
            
/* ===== END {label} ===== */


/* ===== BEGIN p23-market-value-bridge-v47 ===== */

(()=>{
                                                                                                                                                 'use strict';
                                                                                                                                                 const $=id=>document.getElementById(id);
                                                                                                                                                 const fieldMap={
                                                                                                                                                  qvaOpenLine:'opening_line',qvaOpenOver:'opening_over_odds',qvaOpenUnder:'opening_under_odds',
                                                                                                                                                  qvaCurrentLine:'current_line',qvaCurrentOver:'current_over_odds',qvaCurrentUnder:'current_under_odds'
                                                                                                                                                 };
                                                                                                                                                 const text=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
                                                                                                                                                 const safeNum=v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v));
                                                                                                                                                 function updateSummary(totalRow,spreadRow){
                                                                                                                                                  if(totalRow){
                                                                                                                                                   const open=Number(totalRow.opening_line),current=Number(totalRow.current_line);
                                                                                                                                                   text('p23aMarketTotal','Mercado evaluado por Posesión 23.');
                                                                                                                                                  }else{
                                                                                                                                                   text('p23aMarketTotal','Faltan datos para evaluar.');
                                                                                                                                                  }
                                                                                                                                                  if(spreadRow){
                                                                                                                                                   const open=Number(spreadRow.opening_line),current=Number(spreadRow.current_line);
                                                                                                                                                   const homeOdds=spreadRow.current_over_odds??spreadRow.spread_home_odds;
                                                                                                                                                   const awayOdds=spreadRow.current_under_odds??spreadRow.spread_away_odds;
                                                                                                                                                   const home=Number(spreadRow.projected_home),away=Number(spreadRow.projected_away);
                                                                                                                                                   const localMargin=safeNum(home)&&safeNum(away)?home-away:null;
                                                                                                                                                   const gap=localMargin!==null&&safeNum(current)?localMargin+current:null;
                                                                                                                                                   const homeName=spreadRow.home_team||'Local';
                                                                                                                                                   const awayName=spreadRow.away_team||'Visitante';
                                                                                                                                                   const fmtLine=n=>(n>0?'+':'')+Number(n).toFixed(1);
                                                                                                                                                   const fmtOdds=n=>(Number(n)>0?'+':'')+String(n);
                                                                                                                                                   const americanDecimal=raw=>{
                                                                                                                                                    const n=Number(raw); if(!Number.isFinite(n)||n===0)return null;
                                                                                                                                                    return n>0?1+n/100:1+100/Math.abs(n);
                                                                                                                                                   };
                                                                                                                                                   const normalCdf=z=>{
                                                                                                                                                    const x=Math.abs(z)/Math.sqrt(2),t=1/(1+0.3275911*x);
                                                                                                                                                    const erf=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);
                                                                                                                                                    return 0.5*(1+(z<0?-erf:erf));
                                                                                                                                                   };
                                                                                                                                                   const paint=(id,state)=>{
                                                                                                                                                    const el=$(id); if(!el)return;
                                                                                                                                                    el.className='p23a-neutral '+(state==='good'?'p23a-positive':state==='bad'?'p23a-negative':'p23a-caution');
                                                                                                                                                    const row=el.closest('.p23a-market-row');
                                                                                                                                                    if(row)row.classList.remove('p23a-row-positive','p23a-row-negative','p23a-row-caution');
                                                                                                                                                    if(row)row.classList.add(state==='good'?'p23a-row-positive':state==='bad'?'p23a-row-negative':'p23a-row-caution');
                                                                                                                                                   };
                                                                                                                                                   const trend=(id,state)=>{
                                                                                                                                                    const el=$(id); if(!el)return;
                                                                                                                                                    el.classList.remove('trend-good','trend-bad','trend-caution');
                                                                                                                                                    el.classList.add(state==='good'?'trend-good':state==='bad'?'trend-bad':'trend-caution');
                                                                                                                                                    const path=el.querySelector('path');
                                                                                                                                                    if(path)path.setAttribute('d',state==='good'?'M3 23 L18 19 L31 15 L45 9 L60 4':state==='bad'?'M3 4 L18 9 L31 14 L45 19 L60 24':'M3 14 L18 13 L31 15 L45 14 L60 14');
                                                                                                                                                   };
                                                                                                                                                   if(gap===null||americanDecimal(homeOdds)===null||americanDecimal(awayOdds)===null){
                                                                                                                                                    text('p23aMarketSpread','Faltan datos para evaluar.');
                                                                                                                                                    text('p23aMarketSpreadVerdict','DATOS INSUFICIENTES'); paint('p23aMarketSpreadVerdict','caution'); trend('p23aSpreadTrend','caution');
                                                                                                                                                   }else{
                                                                                                                                                    // Spread model: NBA margin sigma 11 pts, as defined for P23's spread valuation.
                                                                                                                                                    const pHome=normalCdf((localMargin+current)/11);
                                                                                                                                                    const pAway=1-pHome;
                                                                                                                                                    const dHome=americanDecimal(homeOdds),dAway=americanDecimal(awayOdds);
                                                                                                                                                    const evHome=pHome*dHome-1, evAway=pAway*dAway-1;
                                                                                                                                                    const best=evHome>=evAway?{ev:evHome,p:pHome,name:homeName,line:current,odds:homeOdds}:{ev:evAway,p:pAway,name:awayName,line:-current,odds:awayOdds};
                                                                                                                                                    text('p23aMarketSpread','Lectura automática del modelo.');
                                                                                                                                                    if(best.ev>=0.03){
                                                                                                                                                     text('p23aMarketSpreadVerdict','HAY VALOR');
                                                                                                                                                     paint('p23aMarketSpreadVerdict','good'); trend('p23aSpreadTrend','good');
                                                                                                                                                     text('p23aMarketSpread','El modelo detecta una ventaja.');
                                                                                                                                                    }else{
                                                                                                                                                     text('p23aMarketSpreadVerdict','NO HAY VALOR');
                                                                                                                                                     paint('p23aMarketSpreadVerdict','bad'); trend('p23aSpreadTrend','bad');
                                                                                                                                                     text('p23aMarketSpread','No hay ventaja suficiente.');
                                                                                                                                                    }
                                                                                                                                                   }
                                                                                                                                                  }else{
                                                                                                                                                   text('p23aMarketSpread','Esperando datos del mercado.');
                                                                                                                                                   text('p23aMarketSpreadVerdict','SIN CAPTURA');
                                                                                                                                                   const el=$('p23aMarketSpreadVerdict'); if(el)el.className='p23a-neutral p23a-caution'; trend('p23aSpreadTrend','caution');
                                                                                                                                                  }
                                                                                                                                                 }
                                                                                                                                                 function apply(){
                                                                                                                                                  const row=window.P23LatestMarketCapture;
                                                                                                                                                  const spreadRow=window.P23LatestSpreadCapture;
                                                                                                                                                  updateSummary(row,spreadRow);
                                                                                                                                                  if(!row)return;
                                                                                                                                                  const ready=$('qvaModelStatus')?.classList.contains('ready');
                                                                                                                                                  if(!ready)return;
                                                                                                                                                  let filled=true;
                                                                                                                                                  Object.entries(fieldMap).forEach(([id,key])=>{
                                                                                                                                                   const el=$(id);
                                                                                                                                                   if(!el){filled=false;return;}
                                                                                                                                                   const value=row[key];
                                                                                                                                                   el.value=value==null?'':String(value);
                                                                                                                                                   if(el.value==='')filled=false;
                                                                                                                                                  });
                                                                                                                                                  if(!filled){text('p23aMarketTotalVerdict','DATOS INCOMPLETOS');return;}
                                                                                                                                                  const btn=$('qvaAnalyzeBtn');
                                                                                                                                                  if(!btn)return;
                                                                                                                                                  btn.click();
                                                                                                                                                  setTimeout(()=>{
                                                                                                                                                   const verdict=$('qvaResults')?.querySelector('.qva-verdict');
                                                                                                                                                   const title=verdict?.querySelector('strong')?.textContent?.trim();
                                                                                                                                                   if(title){
                                                                                                                                                    text('p23aMarketTotalVerdict',title);
                                                                                                                                                    const target=$('p23aMarketTotalVerdict');
                                                                                                                                                    if(target){
                                                                                                                                                     target.className='p23a-neutral';
                                                                                                                                                     if(verdict.classList.contains('good'))target.classList.add('p23a-positive');
                                                                                                                                                     else if(verdict.classList.contains('bad'))target.classList.add('p23a-negative');
                                                                                                                                                     else target.classList.add('p23a-caution');
                                                                                                                                                    }
                                                                                                                                                   }else text('p23aMarketTotalVerdict','ANÁLISIS PENDIENTE');
                                                                                                                                                  },120);
                                                                                                                                                 }
                                                                                                                                                 window.P23ApplyLatestMarketToValue=apply;
                                                                                                                                                 const prior=window.P23QuantumValueModelReady;
                                                                                                                                                 if(typeof prior==='function'&&!prior.__p23MarketBridge){
                                                                                                                                                  const wrapped=function(snapshot){
                                                                                                                                                   const result=prior.apply(this,arguments);
                                                                                                                                                   setTimeout(apply,0);
                                                                                                                                                   return result;
                                                                                                                                                  };
                                                                                                                                                  wrapped.__p23MarketBridge=true;
                                                                                                                                                  window.P23QuantumValueModelReady=wrapped;
                                                                                                                                                 }
                                                                                                                                                 document.addEventListener('click',e=>{
                                                                                                                                                  if(e.target?.closest?.('#qvaAnalyzeBtn'))setTimeout(()=>{
                                                                                                                                                   const verdict=$('qvaResults')?.querySelector('.qva-verdict');
                                                                                                                                                   const title=verdict?.querySelector('strong')?.textContent?.trim();
                                                                                                                                                   if(title){
                                                                                                                                                    text('p23aMarketTotalVerdict',title);
                                                                                                                                                    const target=$('p23aMarketTotalVerdict');
                                                                                                                                                    if(target){
                                                                                                                                                     target.className='p23a-neutral';
                                                                                                                                                     if(verdict.classList.contains('good'))target.classList.add('p23a-positive');
                                                                                                                                                     else if(verdict.classList.contains('bad'))target.classList.add('p23a-negative');
                                                                                                                                                     else target.classList.add('p23a-caution');
                                                                                                                                                    }
                                                                                                                                                   }
                                                                                                                                                  },120);
                                                                                                                                                 });
                                                                                                                                                 const style=document.createElement('style');
                                                                                                                                                 style.textContent='#p23AnalysisView .p23a-positive{color:#86e4b2!important;border-color:#287b59!important;background:rgba(18,61,48,.28)}#p23AnalysisView .p23a-negative{color:#ffaaa5!important;border-color:#9b3c46!important;background:rgba(72,35,38,.28)}#p23AnalysisView .p23a-caution{color:#e7c878!important;border-color:#94763b!important;background:rgba(74,59,27,.20)}#p23AnalysisView .p23a-row-positive{border-color:#287b59;background:rgba(18,61,48,.20)}#p23AnalysisView .p23a-row-negative{border-color:#9b3c46;background:rgba(72,35,38,.20)}#p23AnalysisView .p23a-row-caution{border-color:#94763b;background:rgba(74,59,27,.12)}#p23AnalysisView .p23a-market-row:has(#p23aMarketTotalVerdict.p23a-positive){border-color:#287b59;background:rgba(18,61,48,.20)}#p23AnalysisView .p23a-market-row:has(#p23aMarketTotalVerdict.p23a-negative){border-color:#9b3c46;background:rgba(72,35,38,.20)}#p23AnalysisView .p23a-market-row:has(#p23aMarketTotalVerdict.p23a-caution){border-color:#94763b;background:rgba(74,59,27,.12)}#p23AnalysisView .p23a-market-copy{min-width:0;display:flex;flex-direction:column;gap:4px}#p23AnalysisView .p23a-market-copy small{opacity:.72}#p23AnalysisView .p23a-trend{width:58px;height:26px;flex:0 0 58px;overflow:visible}#p23AnalysisView .p23a-trend path{fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}#p23AnalysisView .p23a-trend.trend-good path{stroke:#55d69a}#p23AnalysisView .p23a-trend.trend-bad path{stroke:#ff6b6b}#p23AnalysisView .p23a-trend.trend-caution path{stroke:#d7b45c}#p23AnalysisView .p23a-market-row{display:flex;align-items:center;gap:12px}#p23AnalysisView .p23a-market-row>div:first-child{flex:1}#p23AnalysisView .p23a-market-row>span{white-space:nowrap}';
                                                                                                                                                 document.head.append(style);
})();

            
/* ===== END {label} ===== */


/* ===== BEGIN p23-nav-session-indicator ===== */

(()=>{const update=()=>{const b=document.getElementById('p23AdminNavButton'),status=document.getElementById('nbaVipStatus');if(!b||!status)return;const logged=/VIP ACTIVO|VIP PENDIENTE|sesión iniciada|conectad[oa]/i.test(status.textContent||'');if(logged){b.classList.add('is-logged');b.setAttribute('aria-label','Mi cuenta');b.title='Mi cuenta';b.innerHTML='<span class="p23-profile-icon" aria-hidden="true">♙</span>';}else{b.classList.remove('is-logged');b.setAttribute('aria-label','Acceso a tu cuenta');b.title='Acceso';b.textContent='ACCESO';}};const init=()=>{update();const st=document.getElementById('nbaVipStatus');if(st)new MutationObserver(update).observe(st,{childList:true,subtree:true,characterData:true});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();})();
            
/* ===== END {label} ===== */
