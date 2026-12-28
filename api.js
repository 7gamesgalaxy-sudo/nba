/* Posesión 23 — API adapter. Cartelera ESPN mediante función serverless de Vercel. */
(function (global) {
  'use strict';
  const P23Api = Object.freeze({
    async getEspnNbaScoreboard(date, signal) {
      const response = await fetch('/api/espn-nba?date=' + encodeURIComponent(date), {
        cache: 'no-store', headers: { 'Accept': 'application/json' }, signal
      });
      if (!response.ok) throw new Error('Servicio de cartelera respondió ' + response.status);
      return response.json();
    }
  });
  global.P23Api = P23Api;
})(window);
