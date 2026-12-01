// Mossbell Valley — garden.js
// Beds, soil, water and growth. Water and soil carry between days:
// moisture dries overnight, fertilizer lingers, a dry bed stalls,
// an overwatered bed can rot. Weeds slow growth, pests nibble it.

'use strict';

var Garden = {
  newBed: function () {
    return { crop: null, growth: 0, moisture: 45, fert: 0, weed: false, pest: false, spoiled: false };
  },

  newBeds: function (n) {
    var beds = [];
    for (var i = 0; i < n; i++) beds.push(this.newBed());
    return beds;
  },

  // Growth rate for one bed this day: 0 when stalled.
  growthRate: function (state, bed) {
    if (!bed.crop) return 0;
    var crop = cropById(bed.crop);
    var season = seasonOf(state.day).id;
    if (crop.noGrow.indexOf(season) >= 0) return 0; // refuses this season
    if (bed.moisture < ECON.moistureNeed) return 0; // too dry, stalls
    var rate = 1 / crop.growDays;
    if (bed.weed) rate *= 0.5;
    if (bed.pest) rate *= 0.5;
    if (bed.fert > 0) rate += ECON.fertBonus / crop.growDays;
    if (season === crop.season) rate *= 1.25; // in-season vigour
    return rate;
  },

  // One overnight tick. Returns a summary of what happened.
  endDay: function (state) {
    var grew = 0, stalled = 0, stalledDry = 0, stalledSeason = 0, rotted = 0, composted = 0;
    var weather = state.weather;
    for (var i = 0; i < state.beds.length; i++) {
      var bed = state.beds[i];
      // Rain waters free; sprinkler waters every morning.
      if (weather.id === 'rain') bed.moisture = Math.min(100, bed.moisture + weather.water);
      if (state.upgrades.sprinkler) bed.moisture = Math.min(100, bed.moisture + 25);
      if (bed.crop) {
        var before = bed.growth;
        var rate = this.growthRate(state, bed);
        if (rate > 0) {
          bed.growth = Math.min(1, bed.growth + rate);
          if (bed.growth >= 1 && before < 1) grew++;
        } else {
          stalled++;
          // Name the stall reason so the day summary can label it.
          if (crop.noGrow.indexOf(seasonOf(state.day).id) >= 0) stalledSeason++;
          else if (bed.moisture < ECON.moistureNeed) stalledDry++;
        }
        // Rot: overwatered beds can spoil.
        if (bed.moisture >= ECON.overwaterAt && Math.random() < ECON.rotChance) {
          bed.spoiled = true;
          rotted++;
        }
        if (bed.fert > 0) bed.fert--;
      }
      // Dry out overnight (cloudy dries slower).
      var dry = ECON.moistureDryPerDay;
      if (weather.id === 'cloudy') dry = 15;
      if (weather.id === 'rain') dry = 5;
      bed.moisture = Math.max(0, bed.moisture - dry);
    }
    // Fertilizer sack: 3 random beds gain fertilizer each morning.
    if (state.upgrades.fertsack) {
      for (var f = 0; f < 3; f++) {
        var b = state.beds[Math.floor(Math.random() * state.beds.length)];
        if (b) b.fert = Math.min(3, b.fert + 1);
      }
    }
    return { grew: grew, stalled: stalled, stalledDry: stalledDry, stalledSeason: stalledSeason, rotted: rotted, composted: composted };
  },

  plant: function (state, bedIdx) {
    var bed = state.beds[bedIdx];
    if (!bed || bed.crop) return 'occupied';
    var seed = state.selectedSeed;
    if (!seed) return 'noseed';
    if ((state.seedInv[seed] || 0) <= 0) return 'noseed';
    var crop = cropById(seed);
    var season = seasonOf(state.day).id;
    if (crop.noGrow.indexOf(season) >= 0) return 'noseason';
    state.seedInv[seed]--;
    bed.crop = seed;
    bed.growth = 0;
    bed.spoiled = false;
    state.stats.planted++;
    state.grownCrops.add(seed);
    return 'ok';
  },

  water: function (state, bedIdx) {
    var bed = state.beds[bedIdx];
    if (!bed) return 'empty';
    var amount = state.upgrades.can2 ? ECON.waterPerCanUpgraded : ECON.waterPerCan;
    bed.moisture = Math.min(100, bed.moisture + amount);
    state.stats.watered++;
    return 'ok';
  },

  clearBed: function (state, bedIdx) {
    var bed = state.beds[bedIdx];
    if (!bed) return 'empty';
    if (bed.spoiled) {
      if (state.upgrades.compost) {
        bed.fert = Math.min(3, bed.fert + 2);
        bed.spoiled = false;
        bed.crop = null; bed.growth = 0;
        return 'compost';
      }
      bed.spoiled = false; bed.crop = null; bed.growth = 0;
      return 'cleared';
    }
    if (bed.weed) { bed.weed = false; return 'weed'; }
    if (bed.pest) { bed.pest = false; return 'pest'; }
    return 'nothing';
  },

  harvest: function (state, bedIdx) {
    var bed = state.beds[bedIdx];
    if (!bed || !bed.crop) return null;
    if (bed.growth < 1 || bed.spoiled) return null;
    var crop = cropById(bed.crop);
    var qty = crop.yield;
    if (state.upgrades.basket2 && Math.random() < 0.25) qty += 1;
    state.harvestInv[bed.crop] = (state.harvestInv[bed.crop] || 0) + qty;
    state.stats.harvested += qty;
    state.totalHarvested += qty;
    var value = qty * Economy.sellPrice(state, crop);
    if (value > state.bestHarvest) state.bestHarvest = value;
    bed.crop = null; bed.growth = 0; bed.fert = 0;
    return { crop: crop, qty: qty, value: value };
  },

  // Random trouble: weeds and pests appear on planted beds.
  spawnTrouble: function (state) {
    var planted = [];
    for (var i = 0; i < state.beds.length; i++) {
      if (state.beds[i].crop && !state.beds[i].weed && !state.beds[i].pest) planted.push(i);
    }
    if (planted.length === 0) return;
    if (Math.random() < 0.35) {
      var idx = planted[Math.floor(Math.random() * planted.length)];
      if (Math.random() < 0.5) state.beds[idx].weed = true;
      else state.beds[idx].pest = true;
    }
  },

  readyCount: function (state) {
    var n = 0;
    for (var i = 0; i < state.beds.length; i++) {
      var b = state.beds[i];
      if (b.crop && b.growth >= 1 && !b.spoiled) n++;
    }
    return n;
  },

  plantedCount: function (state) {
    var n = 0;
    for (var i = 0; i < state.beds.length; i++) if (state.beds[i].crop) n++;
    return n;
  },
};
