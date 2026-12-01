// Mossbell Valley — storage.js
// Persists medals + best-harvest records in localStorage (try/catch:
// private mode, blocked storage and file:// quirks must never crash play).

'use strict';

var SAVE_KEY = 'mossbell-valley-save-v1';

var Storage = {
  load: function () {
    try {
      var raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return null;
      return data;
    } catch (e) {
      return null;
    }
  },

  save: function (state) {
    try {
      var data = {
        medals: state.medals,
        bestHarvest: state.bestHarvest,
        bestDayEarned: state.bestDayEarned,
        totalEarned: state.totalEarned,
        totalHarvested: state.totalHarvested,
        yearsCompleted: state.yearsCompleted,
      };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      // Storage unavailable — the year still plays, nothing is lost in-session.
    }
  },

  clear: function () {
    try { window.localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  },
};
