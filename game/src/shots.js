// Mossbell Valley — shots.js
// Deterministic staging for screenshots: ?shot=title | play | shop | summary
// Each shot builds a fixed, rich game state (no randomness in the frame)
// so the four screenshots are reproducible renders of the real game.

'use strict';

var Shots = {
  // A seeded PRNG so shot states are identical every run.
  rng: function (seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  },

  apply: function (state, shot) {
    var rnd = this.rng(20261202);
    var i, c;
    if (shot === 'title') {
      state.screen = 'title';
      return;
    }
    if (shot === 'play') {
      state.screen = 'play';
      state.day = 14; // Summer, day 4 — melons & peppers in season.
      state.coins = 342;
      state.totalEarned = 518;
      state.dayEarned = 96;
      state.bestHarvest = 110;
      state.bestDayEarned = 148;
      state.totalHarvested = 47;
      state.weather = Weather.byId('sunny');
      state.weatherTomorrow = Weather.byId('rain');
      state.selectedTool = 'can';
      state.selectedSeed = 'moonmelon';
      state.medals = { m_first: true, m_rich: true };
      state.medalsPoints = 3;
      // Seeds in the pouch.
      state.seedInv = { mossbell: 5, dewlettuce: 4, starcarrot: 6, honeybean: 3, sunpetal: 4, moonmelon: 2, emberpepper: 5, thundercorn: 3, glowcap: 2, cloudberry: 1, ironpumpkin: 1, frostturnip: 4 };
      // Harvest in the basket.
      state.harvestInv = { mossbell: 4, dewlettuce: 6, sunpetal: 3, emberpepper: 6, honeybean: 2, glowcap: 2 };
      // Beds at every stage: a fixed, dense, mid-season garden.
      var plan = [
        ['moonmelon', 1.0], ['sunpetal', 1.0], ['emberpepper', 0.72], ['thundercorn', 0.55],
        ['mossbell', 1.0], ['honeybean', 0.4], ['dewlettuce', 0.15], ['starcarrot', 1.0],
        ['glowcap', 0.85], ['moonmelon', 0.3], ['emberpepper', 1.0], ['sunpetal', 0.62],
        ['thundercorn', 0.9], ['mossbell', 0.5], ['dewlettuce', 1.0], ['honeybean', 0.95],
      ];
      for (i = 0; i < state.beds.length; i++) {
        var bed = state.beds[i];
        bed.crop = plan[i][0];
        bed.growth = plan[i][1];
        bed.moisture = 25 + Math.floor(rnd() * 70);
        bed.fert = rnd() < 0.3 ? 1 : 0;
        bed.weed = false; bed.pest = false; bed.spoiled = false;
      }
      state.beds[6].weed = true;   // one weed to hoe
      state.beds[11].pest = true;  // one pest to shoo
      state.beds[2].moisture = 12; // one thirsty bed
      state.beds[6].moisture = 18; // a second dry bed, so dry soil shows beside wet
      // Mid-action watering: the can is on bed 2 right now — water it and
      // flag it so the frame draws droplets, splash and "+40 moisture".
      Garden.water(state, 2);
      state.stagedWater = 2;
      // Orders part-way along.
      state.orders = Orders.newState();
      Orders.stateOf(state, 'o4').delivered = 4;
      Orders.stateOf(state, 'o5').delivered = 2;
      Orders.stateOf(state, 'o6').delivered = 7;
      Orders.stateOf(state, 'o1').done = true;
      Orders.stateOf(state, 'o2').done = true;
      state.stats.ordersDone = 2;
      state.stats.harvested = 47;
      state.stats.planted = 64;
      state.stats.watered = 88;
      for (c = 0; c < CROPS.length; c++) state.grownCrops.add(CROPS[c].id);
      return;
    }
    if (shot === 'shop') {
      this.apply(state, 'play');
      state.stagedWater = null; // no watering action behind the shop panel
      state.screen = 'play';
      state.overlay = 'shop';
      return;
    }
    if (shot === 'summary') {
      this.apply(state, 'play');
      state.stagedWater = null; // no watering action in the summary frame
      // Two days on from the Day-14 cover: Day 16, growth visibly advanced.
      state.day = 16;
      state.coins = 486;
      state.totalEarned = 690;
      state.screen = 'summary';
      // Advance growth the way real days would: only beds that can actually
      // grow (in-season, moist enough) gain; the rest stall for a named reason.
      var season = seasonOf(state.day).id;
      var grew = 0, ready = 0, stalledDry = 0, stalledSeason = 0;
      for (i = 0; i < state.beds.length; i++) {
        var bed = state.beds[i];
        if (!bed.crop) continue;
        var before = bed.growth;
        var crop = cropById(bed.crop);
        if (Garden.growthRate(state, bed) > 0) bed.growth = Math.min(1, bed.growth + 0.28);
        if (bed.growth >= 1) ready++;
        if (before < 1 && bed.growth >= 1) grew++;
        if (Garden.growthRate(state, bed) === 0) {
          if (crop.noGrow.indexOf(season) >= 0) stalledSeason++;
          else if (bed.moisture < ECON.moistureNeed) stalledDry++;
        }
      }
      state.summary = {
        day: 16, grew: grew, ready: ready,
        stalled: stalledDry + stalledSeason, stalledDry: stalledDry, stalledSeason: stalledSeason,
        rotted: 0, ordersDone: 1,
        earned: 172, weatherName: 'Sunny', newMedals: ['Valley Trader'],
      };
      state.medals.m_rich = true;
      return;
    }
  },
};
