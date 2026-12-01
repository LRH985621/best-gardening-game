// Mossbell Valley — main.js
// Main loop + state machine. Screens: title, play, summary, season,
// yearend. Overlays: shop, orders, almanac. Pause sits above play.
// Exposes window.G (state) and window.Main (actions) for testing.

'use strict';

var G = null;

function newGameState() {
  var seedInv = {};
  for (var k in ECON.startSeeds) seedInv[k] = ECON.startSeeds[k];
  var harvestInv = {};
  for (var i = 0; i < CROPS.length; i++) harvestInv[CROPS[i].id] = 0;
  var marketDrift = {};
  for (var j = 0; j < CROPS.length; j++) marketDrift[CROPS[j].id] = 1;
  return {
    screen: 'title',
    overlay: null,
    paused: false,
    muted: false,
    day: 1,
    coins: ECON.startCoins,
    totalEarned: 0,
    dayEarned: 0,
    bestHarvest: 0,
    bestDayEarned: 0,
    totalHarvested: 0,
    yearsCompleted: 0,
    medals: {},
    medalsPoints: 0,
    beds: Garden.newBeds(ECON.startingBeds),
    seedInv: seedInv,
    harvestInv: harvestInv,
    marketDrift: marketDrift,
    selectedTool: 'trowel',
    selectedSeed: 'mossbell',
    upgrades: {},
    orders: Orders.newState(),
    weather: Weather.roll(),
    weatherTomorrow: Weather.roll(),
    stats: { planted: 0, watered: 0, harvested: 0, ordersDone: 0 },
    grownCrops: new Set(),
    summary: null,
    seasonExpired: 0,
    time: 0,
    errors: [],
  };
}

var Main = {
  canvas: null,
  ctx: null,
  lastTs: 0,
  shot: null,

  init: function () {
    var params = new URLSearchParams(window.location.search);
    this.shot = params.get('shot');
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    G = newGameState();
    // Restore saved medals + records.
    var saved = Storage.load();
    if (saved) {
      if (saved.medals) G.medals = saved.medals;
      if (saved.bestHarvest) G.bestHarvest = saved.bestHarvest;
      if (saved.bestDayEarned) G.bestDayEarned = saved.bestDayEarned;
      if (saved.totalEarned) G.totalEarned = saved.totalEarned;
      if (saved.totalHarvested) G.totalHarvested = saved.totalHarvested;
      if (saved.yearsCompleted) G.yearsCompleted = saved.yearsCompleted;
    }
    G.muted = false;
    Input.init(this.canvas);
    var self = this;
    window.addEventListener('error', function (e) {
      G.errors.push(String(e.message || e.error || 'error'));
    });
    if (this.shot) {
      Shots.apply(G, this.shot);
      if (G.screen === 'title') { /* title shot stays on title */ }
      AudioSys.ensure();
      this.draw(0);
      return; // deterministic shot: one frame, no loop needed for screenshots
    }
    window.requestAnimationFrame(function (ts) { self.loop(ts); });
  },

  loop: function (ts) {
    var dt = Math.min(0.05, (ts - this.lastTs) / 1000 || 0.016);
    this.lastTs = ts;
    this.update(dt);
    this.draw(dt);
    var self = this;
    window.requestAnimationFrame(function (t2) { self.loop(t2); });
  },

  update: function (dt) {
    G.time += dt;
    Particles.update(dt);
    var click = Input.takeClick();
    if (click) AudioSys.ensure();
    if (G.screen === 'title') {
      if (click || this._enterPressed) { this.startGame(); }
      this._enterPressed = false;
      return;
    }
    if (G.screen === 'summary') {
      if (click) this.drawSummaryClick(click);
      return;
    }
    if (G.screen === 'season') {
      if (click) this.drawSeasonClick(click);
      return;
    }
    if (G.screen === 'yearend') {
      if (click) this.drawYearEndClick(click);
      return;
    }
    // Play screen.
    if (G.paused) {
      if (click) Render.drawPaused(this.ctx, G, click);
      return;
    }
    if (click) this.handlePlayClick(click);
  },

  draw: function (dt) {
    var ctx = this.ctx;
    ctx.save();
    if (Particles.shake > 0) {
      ctx.translate((Math.random() - 0.5) * Particles.shake, (Math.random() - 0.5) * Particles.shake);
    }
    if (G.screen === 'title') {
      Render.drawTitle(ctx, G, null);
      ctx.restore();
      return;
    }
    Render.drawBackground(ctx, G);
    Hud.drawTopBar(ctx, G, null);
    Hud.drawCalendar(ctx, G);
    Render.drawGarden(ctx, G);
    Hud.drawSidebar(ctx, G, null);
    Hud.drawSeedBar(ctx, G, null);
    Render.drawHandTool(ctx, G);
    Particles.draw(ctx);
    if (G.overlay === 'shop') Render.drawShop(ctx, G, null);
    else if (G.overlay === 'orders') Render.drawOrders(ctx, G, null);
    else if (G.overlay === 'almanac') Render.drawAlmanac(ctx, G, null);
    if (G.screen === 'summary') Render.drawSummary(ctx, G, null);
    else if (G.screen === 'season') Render.drawSeason(ctx, G, null);
    else if (G.screen === 'yearend') Render.drawYearEnd(ctx, G, null);
    if (G.paused && G.screen === 'play') Render.drawPaused(ctx, G, null);
    ctx.restore();
  },

  // Clicks are handled in update(); drawing also needs click positions for
  // buttons, so the frame's click is re-passed to the draw pass via G._click.
  handlePlayClick: function (click) {
    // Overlays eat clicks first.
    if (G.overlay === 'shop') { Render.drawShop(this.ctx, G, click); return; }
    if (G.overlay === 'orders') { Render.drawOrders(this.ctx, G, click); return; }
    if (G.overlay === 'almanac') { Render.drawAlmanac(this.ctx, G, click); return; }
    // Top bar + seed bar buttons.
    Hud.drawTopBar(this.ctx, G, click);
    Hud.drawSidebar(this.ctx, G, click);
    Hud.drawSeedBar(this.ctx, G, click);
    // Beds.
    var bedIdx = Render.bedAt(G, click.x, click.y);
    if (bedIdx < 0) return;
    var bed = G.beds[bedIdx];
    var r = Render.bedRect(G, bedIdx);
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    if (G.selectedTool === 'trowel') {
      var res = Garden.plant(G, bedIdx);
      if (res === 'ok') {
        AudioSys.plant();
        Particles.burst(cx, cy, 8, '#8a6a42', 40, 0.5, 120);
      } else if (res === 'noseed') {
        AudioSys.error();
        Particles.floatText(cx, r.y + 10, 'No seeds — buy some in the SHOP', '#d64545');
      } else if (res === 'noseason') {
        AudioSys.error();
        Particles.floatText(cx, r.y + 10, 'Won\'t grow in ' + seasonOf(G.day).name, '#d64545');
      } else if (res === 'occupied') {
        AudioSys.error();
      }
    } else if (G.selectedTool === 'can') {
      Garden.water(G, bedIdx);
      AudioSys.water();
      Particles.water(cx, cy);
    } else if (G.selectedTool === 'hoe') {
      var cleared = Garden.clearBed(G, bedIdx);
      if (cleared === 'compost') {
        AudioSys.hoe();
        Particles.floatText(cx, r.y + 10, 'Composted! +fertilizer', '#4d9e4d');
      } else if (cleared === 'weed' || cleared === 'pest') {
        AudioSys.shoo();
        Particles.burst(cx, cy, 10, '#4d9e4d', 60, 0.6, 100);
      } else if (cleared === 'cleared') {
        AudioSys.hoe();
      } else {
        AudioSys.error();
      }
    } else if (G.selectedTool === 'basket') {
      var h = Garden.harvest(G, bedIdx);
      if (h) {
        AudioSys.harvest();
        Particles.harvestBurst(cx, cy, h.crop.color);
        Particles.floatText(cx, r.y + 10, '+' + h.qty + ' ' + h.crop.name + ' (' + h.value + 'c)', '#4d9e4d');
        this.checkMedals();
      } else {
        AudioSys.error();
        Particles.floatText(cx, r.y + 10, bed.crop ? 'Not ready yet' : 'Nothing to harvest', '#d64545');
      }
    }
  },

  drawSummaryClick: function (click) { Render.drawSummary(this.ctx, G, click); },
  drawSeasonClick: function (click) { Render.drawSeason(this.ctx, G, click); },
  drawYearEndClick: function (click) { Render.drawYearEnd(this.ctx, G, click); },

  // ---- actions ---------------------------------------------------------------
  startGame: function () {
    AudioSys.ensure();
    AudioSys.startMusic();
    AudioSys.click();
    G.screen = 'play';
    G.overlay = null;
  },

  selectTool: function (id) {
    G.selectedTool = id;
    AudioSys.click();
  },

  selectSeed: function (id) {
    G.selectedSeed = id;
    G.selectedTool = 'trowel';
    AudioSys.click();
  },

  openOverlay: function (name) {
    G.overlay = name;
    AudioSys.click();
  },

  closeOverlay: function () {
    G.overlay = null;
    AudioSys.click();
  },

  togglePause: function () {
    if (G.screen !== 'play') return;
    G.paused = !G.paused;
    AudioSys.click();
  },

  toggleMute: function () {
    G.muted = AudioSys.toggleMute();
  },

  endDay: function () {
    if (G.screen !== 'play' || G.overlay) return;
    AudioSys.ensure();
    var ordersBefore = Orders.doneCount(G);
    var result = Garden.endDay(G);
    Garden.spawnTrouble(G);
    var earned = G.dayEarned;
    if (earned > G.bestDayEarned) G.bestDayEarned = earned;
    G.dayEarned = 0;
    var newMedals = this.checkMedals();
    var endedSeason = seasonOf(G.day).id;
    var seasonChanged = seasonDayOf(G.day) === DAYS_PER_SEASON;
    var yearDone = G.day >= YEAR_DAYS;
    Storage.save(G);
    G.summary = {
      day: G.day,
      grew: result.grew,
      ready: Garden.readyCount(G),
      stalled: result.stalled,
      stalledDry: result.stalledDry,
      stalledSeason: result.stalledSeason,
      rotted: result.rotted,
      ordersDone: Orders.doneCount(G) - ordersBefore,
      earned: earned,
      weatherName: G.weather.name,
      newMedals: newMedals,
    };
    // Advance the calendar.
    G.day++;
    G.weather = G.weatherTomorrow;
    G.weatherTomorrow = Weather.roll();
    Economy.rollMarket(G);
    if (yearDone) {
      G.yearsCompleted++;
      this.checkMedals();
      Storage.save(G);
      G.screen = 'yearend';
      AudioSys.season();
      return;
    }
    if (seasonChanged) {
      G.seasonExpired = Orders.expireSeason(G, endedSeason);
      G.screen = 'season';
      AudioSys.season();
      return;
    }
    G.screen = 'summary';
    AudioSys.click();
  },

  closeSummary: function () {
    G.screen = 'play';
    G.summary = null;
    AudioSys.click();
  },

  closeSeasonCard: function () {
    G.screen = 'play';
    AudioSys.click();
  },

  newYear: function () {
    var keep = {
      medals: G.medals, medalsPoints: G.medalsPoints,
      bestHarvest: G.bestHarvest, bestDayEarned: G.bestDayEarned,
      totalEarned: G.totalEarned, totalHarvested: G.totalHarvested,
      yearsCompleted: G.yearsCompleted,
    };
    var fresh = newGameState();
    fresh.medals = keep.medals;
    fresh.medalsPoints = keep.medalsPoints;
    fresh.bestHarvest = keep.bestHarvest;
    fresh.bestDayEarned = keep.bestDayEarned;
    fresh.totalEarned = keep.totalEarned;
    fresh.totalHarvested = keep.totalHarvested;
    fresh.yearsCompleted = keep.yearsCompleted;
    G = fresh;
    G.screen = 'play';
    window.G = G;
    AudioSys.season();
  },

  checkMedals: function () {
    var won = [];
    for (var i = 0; i < MEDALS.length; i++) {
      var m = MEDALS[i];
      if (!G.medals[m.id] && m.test(G)) {
        G.medals[m.id] = true;
        won.push(m.name);
        Particles.floatText(LAY.W / 2, 130, '★ Medal: ' + m.name, '#e8a13a');
        AudioSys.order();
      }
    }
    if (won.length > 0) Storage.save(G);
    return won;
  },

  onKey: function (code, key) {
    if (!G) return;
    AudioSys.ensure();
    if (code === 'KeyM') { this.toggleMute(); return; }
    if (G.screen === 'title') {
      if (code === 'Enter' || code === 'Space') this.startGame();
      return;
    }
    if (G.screen === 'summary') {
      if (code === 'Enter' || code === 'Space') this.closeSummary();
      return;
    }
    if (G.screen === 'season') {
      if (code === 'Enter' || code === 'Space') this.closeSeasonCard();
      return;
    }
    if (G.screen === 'yearend') {
      if (code === 'KeyR' || code === 'Enter') this.newYear();
      return;
    }
    // Play screen.
    if (code === 'Escape') { this.closeOverlay(); return; }
    if (code === 'KeyP') { this.togglePause(); return; }
    if (G.paused) return;
    if (code === 'Digit1') this.selectTool('trowel');
    else if (code === 'Digit2') this.selectTool('can');
    else if (code === 'Digit3') this.selectTool('hoe');
    else if (code === 'Digit4') this.selectTool('basket');
    else if (code === 'Space') this.endDay();
    else if (code === 'KeyS') this.openOverlay('shop');
    else if (code === 'KeyO') this.openOverlay('orders');
    else if (code === 'KeyA') this.openOverlay('almanac');
  },
};

window.G = null;
window.Main = Main;
window.addEventListener('DOMContentLoaded', function () { Main.init(); });
