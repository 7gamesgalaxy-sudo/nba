/* Posesión 23 — API adapter. ESPN + PLAYER LAB (proxy server-side). */
(function (global) {
  'use strict';
  async function requestJson(url, signal, label) {
    const response = await fetch(url, {
      cache: 'no-store',
      headers: { 'Accept': 'application/json' },
      signal
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = payload && payload.error ? payload.error : ('HTTP ' + response.status);
      throw new Error(label + ': ' + detail);
    }
    return payload;
  }
  const P23Api = Object.freeze({
    async getEspnNbaScoreboard(date, signal) {
      return requestJson('/api/espn-nba?date=' + encodeURIComponent(date), signal, 'Servicio de cartelera');
    },
    async getNbaPlayerLeaders(stat = 'pts', limit = 30, signal) {
      const allowed = ['pts', 'reb', 'ast'];
      const category = allowed.includes(String(stat)) ? String(stat) : 'pts';
      const count = Math.max(1, Math.min(50, Number(limit) || 30));
      return requestJson('/api/player-lab?action=leaders&stat=' + category + '&limit=' + count, signal, 'Líderes NBA');
    },
    async searchNbaPlayers(name, signal) {
      const cleanName = String(name || '').trim();
      if (cleanName.length < 2) throw new Error('Escribe al menos 2 letras del jugador.');
      return requestJson('/api/player-lab?action=search&name=' + encodeURIComponent(cleanName), signal, 'Búsqueda de jugadores');
    },
    async getNbaPlayerSeasonAverages(playerId, signal) {
      const id = String(playerId || '').trim();
      if (!id) throw new Error('Falta el identificador del jugador.');
      return requestJson('/api/player-lab?action=averages&playerId=' + encodeURIComponent(id), signal, 'Promedios del jugador');
    },    async getNbaPlayerGameLog(playerId, season, signal) {
      const id = String(playerId || '').trim();
      if (!id) throw new Error('Falta el identificador del jugador.');
      const params = new URLSearchParams({ action: 'gamelog' });
      params.set('playerId', id);
      if (season != null && season !== '') params.set('season', String(season));
      return requestJson('/api/player-lab?' + params.toString(), signal, 'Game log del jugador');
    }
  });
  global.P23Api = P23Api;
})(window);
