// Mossbell Valley — hud.js
// The interface chrome: layout constants, button helper, top bar,
// season calendar strip, sidebar (tools / harvest / orders / medals)
// and the bottom seed pouch. All text is drawn, no DOM.

'use strict';

// Layout (canvas is 1280 x 720).
var LAY = {
  W: 1280, H: 720,
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  cal: { x: 0, y: 56, w: 1280, h: 42 },
  garden: { x: 16, y: 106, w: 884, h: 454 },
  side: { x: 916, y: 106, w: 348, h: 454 },
  bottom: { x: 0, y: 568, w: 1280, h: 152 },
};

var Hud = {
  buttons: [], // {rect, id} registered this frame

  reset: function () { this.buttons = []; },

  font: function (size, bold) {
    return (bold ? 'bold ' : '') + size + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
  },

  panel: function (ctx, x, y, w, h, fill) {
    ctx.fillStyle = fill || PAL.panel;
    ctx.strokeStyle = PAL.bedEdge;
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
  },

  roundRect: function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  // Immediate-mode button: draws, registers, returns true when clicked.
  button: function (ctx, x, y, w, h, label, opts) {
    opts = opts || {};
    var click = opts.click || null;
    var hover = Input.hover({ x: x, y: y, w: w, h: h });
    var bg = opts.bg || (hover ? '#ffe9b0' : PAL.white);
    var fg = opts.fg || PAL.ink;
    if (opts.disabled) bg = '#d8d2c0';
    ctx.fillStyle = bg;
    ctx.strokeStyle = opts.border || PAL.bedEdge;
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, x, y, w, h, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = opts.disabled ? '#9a917c' : fg;
    ctx.font = this.font(opts.size || 14, true);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    var hit = click && !opts.disabled &&
      click.x >= x && click.x <= x + w && click.y >= y && click.y <= y + h;
    return !!hit;
  },

  coinIcon: function (ctx, x, y, r) {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b98a1d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#b98a1d';
    ctx.font = this.font(Math.round(r * 1.1), true);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('C', x, y + 1);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  },

  // ---- top bar ------------------------------------------------------------
  drawTopBar: function (ctx, state, click) {
    var b = LAY.topBar;
    ctx.fillStyle = '#3f6b4f';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#2e5238';
    ctx.fillRect(b.x, b.y + b.h - 4, b.w, 4);
    // Title
    ctx.fillStyle = '#fffdf5';
    ctx.font = this.font(21, true);
    ctx.fillText('MOSSBELL VALLEY', 16, 26);
    ctx.font = this.font(13, false);
    ctx.fillStyle = '#cfe8c0';
    ctx.fillText('苔铃谷 · Keeper\'s Garden', 16, 45);
    // Coins
    this.coinIcon(ctx, 300, 28, 13);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = this.font(22, true);
    ctx.fillText(String(state.coins), 320, 35);
    ctx.font = this.font(12, false);
    ctx.fillStyle = '#cfe8c0';
    ctx.fillText('earned ' + state.totalEarned, 320, 50);
    // Day / season
    var season = seasonOf(state.day);
    ctx.fillStyle = '#fffdf5';
    ctx.font = this.font(17, true);
    ctx.fillText('Day ' + state.day + ' / 40', 470, 25);
    ctx.font = this.font(13, false);
    ctx.fillStyle = season.color;
    ctx.fillText(season.name + ' · Day ' + seasonDayOf(state.day) + ' of 10', 470, 45);
    // Weather
    Weather.drawIcon(ctx, state.weather.id, 640, 28, 34);
    ctx.fillStyle = '#fffdf5';
    ctx.font = this.font(14, true);
    ctx.fillText(state.weather.name, 662, 32);
    // Buttons
    var bx = 780;
    if (this.button(ctx, bx, 12, 86, 32, 'SHOP', { click: click, bg: '#ffe9b0' })) Main.openOverlay('shop');
    if (this.button(ctx, bx + 94, 12, 86, 32, 'ORDERS (' + Orders.activeList(state).length + ')', { click: click, bg: '#d8ecff' })) Main.openOverlay('orders');
    if (this.button(ctx, bx + 188, 12, 86, 32, 'ALMANAC', { click: click })) Main.openOverlay('almanac');
    if (this.button(ctx, bx + 282, 12, 86, 32, 'END DAY', { click: click, bg: '#8fd14f' })) Main.endDay();
    if (this.button(ctx, bx + 376, 12, 34, 32, state.paused ? '▶' : 'II', { click: click })) Main.togglePause();
    if (this.button(ctx, bx + 418, 12, 34, 32, state.muted ? '✕' : '♪', { click: click })) Main.toggleMute();
  },

  // ---- season calendar strip ----------------------------------------------
  drawCalendar: function (ctx, state) {
    var c = LAY.cal;
    ctx.fillStyle = PAL.panelDark;
    ctx.fillRect(c.x, c.y, c.w, c.h);
    var cellW = 22, cellH = 24, gap = 1;
    var x0 = 16, y0 = c.y + 9;
    for (var d = 1; d <= YEAR_DAYS; d++) {
      var s = seasonOf(d);
      var x = x0 + (d - 1) * (cellW + gap);
      ctx.fillStyle = s.color;
      if (d === state.day) {
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
        this.roundRect(ctx, x - 1, y0 - 1, cellW + 2, cellH + 2, 5);
        ctx.fill(); ctx.stroke();
      } else {
        ctx.globalAlpha = d < state.day ? 0.45 : 0.9;
        this.roundRect(ctx, x, y0, cellW, cellH, 5);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (d === state.day) {
        ctx.fillStyle = PAL.ink;
        ctx.font = this.font(11, true);
        ctx.textAlign = 'center';
        ctx.fillText(String(seasonDayOf(d)), x + cellW / 2, y0 + 16);
        ctx.textAlign = 'left';
      }
    }
    // Season labels + bonus line
    var season = seasonOf(state.day);
    var lx = x0 + YEAR_DAYS * (cellW + gap) + 14;
    ctx.fillStyle = PAL.ink;
    ctx.font = this.font(13, true);
    ctx.fillText(season.blurb, lx, c.y + 17);
    ctx.font = this.font(12, false);
    ctx.fillStyle = PAL.inkSoft;
    var next = SEASONS[(seasonIndexOf(state.day) + 1) % SEASONS.length];
    ctx.fillText('Tomorrow: ' + state.weatherTomorrow.name + ' · Next season: ' + next.name, lx, c.y + 34);
  },

  // ---- sidebar --------------------------------------------------------------
  drawSidebar: function (ctx, state, click) {
    var s = LAY.side;
    var y = s.y;
    // Tools
    this.panel(ctx, s.x, y, s.w, 92);
    ctx.fillStyle = PAL.ink;
    ctx.font = this.font(13, true);
    ctx.fillText('TOOLS  (keys 1-4)', s.x + 12, y + 20);
    var toolNames = ['trowel', 'can', 'hoe', 'basket'];
    var toolLabels = ['种 Trowel', '浇水 Water', '锄 Hoe', '收 Basket'];
    for (var i = 0; i < 4; i++) {
      var t = TOOLS[i];
      var tx = s.x + 12 + i * 82;
      var sel = state.selectedTool === t.id;
      if (this.button(ctx, tx, y + 30, 76, 46, toolLabels[i], { click: click, bg: sel ? '#ffe9b0' : PAL.white, size: 11 })) {
        Main.selectTool(t.id);
      }
    }
    ctx.font = this.font(11, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText(TOOLS.filter(function (t) { return t.id === state.selectedTool; })[0].hint, s.x + 12, y + 86);
    y += 100;
    // Harvest inventory
    this.panel(ctx, s.x, y, s.w, 150);
    ctx.fillStyle = PAL.ink;
    ctx.font = this.font(13, true);
    ctx.fillText('HARVEST  ·  value ' + Economy.harvestValue(state) + ' coins', s.x + 12, y + 20);
    ctx.font = this.font(11, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('Sell at the market stall (SHOP) or deliver to orders', s.x + 12, y + 36);
    var hx = s.x + 12, hy = y + 46;
    for (var c = 0; c < CROPS.length; c++) {
      var crop = CROPS[c];
      var count = state.harvestInv[crop.id] || 0;
      var cx = hx + (c % 6) * 55, cy = hy + Math.floor(c / 6) * 48;
      ctx.fillStyle = count > 0 ? '#fff' : '#e9e2cd';
      ctx.strokeStyle = PAL.bedEdge;
      this.roundRect(ctx, cx, cy, 50, 42, 6);
      ctx.fill(); ctx.stroke();
      Crops.drawCrop(ctx, crop, 3, cx + 25, cy + 30, 26, state.time);
      if (count > 0) {
        ctx.fillStyle = PAL.ink;
        ctx.font = this.font(12, true);
        ctx.textAlign = 'center';
        ctx.fillText('x' + count, cx + 25, cy + 14);
        ctx.textAlign = 'left';
      }
    }
    y += 158;
    // Orders (top 3 active)
    this.panel(ctx, s.x, y, s.w, 118);
    ctx.fillStyle = PAL.ink;
    ctx.font = this.font(13, true);
    ctx.fillText('ORDERS  ·  ' + Orders.doneCount(state) + ' / 12 done', s.x + 12, y + 20);
    var act = Orders.activeList(state);
    for (var o = 0; o < Math.min(3, act.length); o++) {
      var def = act[o];
      var os = Orders.stateOf(state, def.id);
      var oy = y + 30 + o * 26;
      ctx.font = this.font(12, false);
      ctx.fillStyle = PAL.ink;
      var oc = cropById(def.crop);
      ctx.fillText(os.delivered + '/' + def.qty + ' ' + oc.name + ' — ' + def.reward + 'c', s.x + 12, oy + 12);
      var barX = s.x + 240, barW = 92;
      ctx.fillStyle = '#ddd5bd';
      this.roundRect(ctx, barX, oy + 2, barW, 10, 5); ctx.fill();
      ctx.fillStyle = '#4d9e4d';
      this.roundRect(ctx, barX, oy + 2, barW * (os.delivered / def.qty), 10, 5); ctx.fill();
    }
    if (act.length === 0) {
      ctx.font = this.font(12, false);
      ctx.fillStyle = PAL.inkSoft;
      ctx.fillText('All contracts done or expired. A fine year!', s.x + 12, y + 48);
    }
    y += 126;
    // Medals + records
    this.panel(ctx, s.x, y, s.w, 70);
    var earned = 0;
    for (var m = 0; m < MEDALS.length; m++) if (state.medals[MEDALS[m].id]) earned++;
    ctx.fillStyle = PAL.ink;
    ctx.font = this.font(13, true);
    ctx.fillText('MEDALS  ' + earned + ' / ' + MEDALS.length + '   ·   ★ ' + state.medalsPoints + ' pts', s.x + 12, y + 22);
    ctx.font = this.font(12, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('Best harvest ' + state.bestHarvest + 'c  ·  Best day ' + state.bestDayEarned + 'c  ·  Harvested ' + state.totalHarvested, s.x + 12, y + 44);
    ctx.fillText('Years completed: ' + state.yearsCompleted, s.x + 12, y + 62);
  },

  // ---- bottom seed pouch -----------------------------------------------------
  drawSeedBar: function (ctx, state, click) {
    var b = LAY.bottom;
    ctx.fillStyle = '#3f6b4f';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#2e5238';
    ctx.fillRect(b.x, b.y, b.w, 4);
    ctx.fillStyle = '#fffdf5';
    ctx.font = this.font(14, true);
    ctx.fillText('SEED POUCH — click a seed, then a bed (Trowel)', 16, b.y + 24);
    ctx.font = this.font(12, false);
    ctx.fillStyle = '#cfe8c0';
    var season = seasonOf(state.day);
    ctx.fillText('In-season crops sell DOUBLE · ' + season.name + ' pays double for ' +
      CROPS.filter(function (c) { return c.season === season.id; }).map(function (c) { return c.name; }).join(', '), 16, b.y + 42);
    // Seed slots
    var x0 = 16, y0 = b.y + 52;
    for (var i = 0; i < CROPS.length; i++) {
      var crop = CROPS[i];
      var n = state.seedInv[crop.id] || 0;
      var sx = x0 + i * 88;
      var sel = state.selectedSeed === crop.id;
      ctx.fillStyle = sel ? '#ffe9b0' : (n > 0 ? '#fffdf5' : '#d8d2c0');
      ctx.strokeStyle = sel ? '#e8a13a' : PAL.bedEdge;
      ctx.lineWidth = sel ? 3 : 1.5;
      this.roundRect(ctx, sx, y0, 80, 82, 8);
      ctx.fill(); ctx.stroke();
      Crops.drawCrop(ctx, crop, 2, sx + 40, y0 + 48, 34, state.time);
      ctx.fillStyle = PAL.ink;
      ctx.font = this.font(11, true);
      ctx.textAlign = 'center';
      ctx.fillText(crop.name, sx + 40, y0 + 14);
      ctx.font = this.font(11, false);
      ctx.fillText('x' + n + ' · ' + crop.seedPrice + 'c', sx + 40, y0 + 72);
      ctx.textAlign = 'left';
      if (click && click.x >= sx && click.x <= sx + 80 && click.y >= y0 && click.y <= y0 + 82) {
        Main.selectSeed(crop.id);
      }
    }
    // End Day button
    if (this.button(ctx, 1080, b.y + 52, 184, 82, 'END DAY →', { click: click, bg: '#8fd14f', size: 18 })) Main.endDay();
    ctx.fillStyle = '#cfe8c0';
    ctx.font = this.font(10, false);
    ctx.fillText('Space: End Day · P: Pause · M: Mute', 1080, b.y + 148);
  },
};
