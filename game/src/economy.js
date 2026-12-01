// Mossbell Valley — economy.js
// Coins, the seed shop, the market stall and inventories.
// Market prices drift a little every day; in-season crops sell double.

'use strict';

var Economy = {
  // Today's sell price for a crop: base x drift x season bonus.
  sellPrice: function (state, crop) {
    var drift = state.marketDrift[crop.id] || 1;
    var price = crop.sellPrice * drift;
    if (seasonOf(state.day).id === crop.season) price *= ECON.seasonSellBonus;
    return Math.max(1, Math.round(price));
  },

  buySeed: function (state, cropId, qty) {
    var crop = cropById(cropId);
    if (!crop) return 'bad';
    var cost = crop.seedPrice * qty;
    if (state.coins < cost) return 'poor';
    state.coins -= cost;
    state.seedInv[cropId] = (state.seedInv[cropId] || 0) + qty;
    return 'ok';
  },

  // Sell harvested units. Returns coins earned (0 when nothing to sell).
  sellHarvest: function (state, cropId, qty) {
    var have = state.harvestInv[cropId] || 0;
    if (have <= 0) return 0;
    var n = Math.min(qty, have);
    var crop = cropById(cropId);
    var earned = n * this.sellPrice(state, crop);
    state.harvestInv[cropId] -= n;
    state.coins += earned;
    state.totalEarned += earned;
    state.dayEarned += earned;
    return earned;
  },

  sellAll: function (state) {
    var total = 0;
    for (var i = 0; i < CROPS.length; i++) {
      total += this.sellHarvest(state, CROPS[i].id, state.harvestInv[CROPS[i].id] || 0);
    }
    return total;
  },

  buyUpgrade: function (state, upgradeId) {
    var up = null;
    for (var i = 0; i < UPGRADES.length; i++) if (UPGRADES[i].id === upgradeId) up = UPGRADES[i];
    if (!up) return 'bad';
    if (state.upgrades[upgradeId]) return 'owned';
    if (state.coins < up.price) return 'poor';
    state.coins -= up.price;
    state.upgrades[upgradeId] = true;
    if (upgradeId === 'beds') {
      for (var b = 0; b < ECON.extraBeds; b++) state.beds.push(Garden.newBed());
    }
    return 'ok';
  },

  // Roll the daily market drift (+/-20%).
  rollMarket: function (state) {
    for (var i = 0; i < CROPS.length; i++) {
      state.marketDrift[CROPS[i].id] = 1 + (Math.random() * 2 - 1) * ECON.marketDrift;
    }
  },

  seedCount: function (state) {
    var n = 0;
    for (var k in state.seedInv) n += state.seedInv[k];
    return n;
  },

  harvestCount: function (state) {
    var n = 0;
    for (var k in state.harvestInv) n += state.harvestInv[k];
    return n;
  },

  harvestValue: function (state) {
    var v = 0;
    for (var i = 0; i < CROPS.length; i++) {
      v += (state.harvestInv[CROPS[i].id] || 0) * this.sellPrice(state, CROPS[i]);
    }
    return v;
  },
};
