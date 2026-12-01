// Mossbell Valley — orders.js
// The orders board: 12 garden contracts. Each asks for a number of one
// crop delivered before its season ends. Delivering from the harvest
// inventory pays coins and medal points; a missed season expires the order.

'use strict';

var Orders = {
  newState: function () {
    return ORDERS.map(function (o) {
      return { id: o.id, delivered: 0, done: false, expired: false };
    });
  },

  defOf: function (id) {
    for (var i = 0; i < ORDERS.length; i++) if (ORDERS[i].id === id) return ORDERS[i];
    return null;
  },

  stateOf: function (state, id) {
    for (var i = 0; i < state.orders.length; i++) if (state.orders[i].id === id) return state.orders[i];
    return null;
  },

  // Active = not done, not expired, season not yet over.
  isActive: function (state, def) {
    var s = this.stateOf(state, def.id);
    if (!s || s.done || s.expired) return false;
    var cur = seasonIndexOf(state.day);
    var defSeason = -1;
    for (var i = 0; i < SEASONS.length; i++) if (SEASONS[i].id === def.season) defSeason = i;
    return cur <= defSeason;
  },

  // Deliver as many units as the player has, up to the remaining need.
  deliver: function (state, id) {
    var def = this.defOf(id);
    var s = this.stateOf(state, id);
    if (!def || !s || s.done || s.expired) return 0;
    var have = state.harvestInv[def.crop] || 0;
    var need = def.qty - s.delivered;
    if (have <= 0 || need <= 0) return 0;
    var n = Math.min(have, need);
    state.harvestInv[def.crop] -= n;
    s.delivered += n;
    if (s.delivered >= def.qty) {
      s.done = true;
      state.coins += def.reward;
      state.totalEarned += def.reward;
      state.dayEarned += def.reward;
      state.medalsPoints += def.medal;
      state.stats.ordersDone++;
      return n; // caller checks done-ness for the fanfare
    }
    return n;
  },

  // At season change, expire unfinished orders of the season that ended.
  expireSeason: function (state, endedSeasonId) {
    var n = 0;
    for (var i = 0; i < ORDERS.length; i++) {
      var def = ORDERS[i];
      if (def.season !== endedSeasonId) continue;
      var s = this.stateOf(state, def.id);
      if (s && !s.done && !s.expired) { s.expired = true; n++; }
    }
    return n;
  },

  activeList: function (state) {
    var out = [];
    for (var i = 0; i < ORDERS.length; i++) {
      if (this.isActive(state, ORDERS[i])) out.push(ORDERS[i]);
    }
    return out;
  },

  doneCount: function (state) {
    var n = 0;
    for (var i = 0; i < state.orders.length; i++) if (state.orders[i].done) n++;
    return n;
  },
};
