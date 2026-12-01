// Mossbell Valley — render.js
// All drawing of the game world: misty valley background, garden beds
// with moisture bars and growth, the watering can in hand, and every
// overlay screen (title, shop, orders, almanac, day summary, season
// card, year-end, pause). No DOM, no images — canvas only.

'use strict';

var Render = {
  // Bed geometry for the current bed count (4 cols, rows grow to 6).
  bedLayout: function (state) {
    var g = LAY.garden;
    var cols = 4;
    var rows = Math.ceil(state.beds.length / cols);
    var gapX = 12, gapY = 10;
    var bw = (g.w - (cols - 1) * gapX) / cols;
    var bh = (g.h - (rows - 1) * gapY) / rows;
    return { cols: cols, rows: rows, bw: bw, bh: bh, gapX: gapX, gapY: gapY };
  },

  bedRect: function (state, i) {
    var L = this.bedLayout(state);
    var col = i % L.cols, row = Math.floor(i / L.cols);
    return {
      x: LAY.garden.x + col * (L.bw + L.gapX),
      y: LAY.garden.y + row * (L.bh + L.gapY),
      w: L.bw, h: L.bh,
    };
  },

  bedAt: function (state, x, y) {
    for (var i = 0; i < state.beds.length; i++) {
      var r = this.bedRect(state, i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  },

  // ---- background ------------------------------------------------------------
  drawBackground: function (ctx, state) {
    var season = seasonOf(state.day);
    // Sky gradient tinted by season.
    var grad = ctx.createLinearGradient(0, 0, 0, LAY.H);
    grad.addColorStop(0, season.light);
    grad.addColorStop(0.5, PAL.sky);
    grad.addColorStop(1, '#8fbf7a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LAY.W, LAY.H);
    // Distant hills.
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.quadraticCurveTo(200, 210, 420, 290);
    ctx.quadraticCurveTo(640, 360, 860, 280);
    ctx.quadraticCurveTo(1080, 210, 1280, 300);
    ctx.lineTo(1280, 720); ctx.lineTo(0, 720);
    ctx.closePath(); ctx.fill();
    // Mist bands.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    var mx = (state.time * 12) % 300;
    ctx.fillRect(-mx, 120, 1280, 26);
    ctx.fillRect(1280 - mx, 170, 1280, 20);
    // Grass field under the garden.
    ctx.fillStyle = PAL.grass;
    ctx.fillRect(0, LAY.garden.y - 8, LAY.W, LAY.bottom.y - LAY.garden.y + 8);
    ctx.fillStyle = PAL.grassDark;
    for (var i = 0; i < 60; i++) {
      var gx = (i * 97) % 1280, gy = LAY.garden.y + 6 + (i * 53) % 440;
      ctx.fillRect(gx, gy, 3, 8);
    }
  },

  // ---- garden ------------------------------------------------------------------
  drawBed: function (ctx, state, i) {
    var bed = state.beds[i];
    var r = this.bedRect(state, i);
    var wet = bed.moisture >= ECON.moistureNeed;
    // Soil.
    ctx.fillStyle = wet ? PAL.soilWet : PAL.soil;
    ctx.strokeStyle = PAL.bedEdge;
    ctx.lineWidth = 2;
    Hud.roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill(); ctx.stroke();
    // Soil furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    for (var f = 1; f <= 2; f++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 3) * f);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * f);
      ctx.stroke();
    }
    var cx = r.x + r.w / 2, soilY = r.y + r.h - 16;
    if (bed.crop) {
      var crop = cropById(bed.crop);
      var stage = Crops.stageOf(bed.growth);
      var s = Math.min(r.h * 0.62, 58);
      if (bed.spoiled) {
        // Spoiled: grey wilted plant.
        ctx.save();
        ctx.globalAlpha = 0.75;
        Crops.drawCrop(ctx, crop, 2, cx, soilY, s, state.time);
        ctx.restore();
        ctx.fillStyle = '#3a3a3a';
        ctx.font = Hud.font(13, true);
        ctx.textAlign = 'center';
        ctx.fillText('SPOILED — hoe to compost', cx, r.y + 16);
        ctx.textAlign = 'left';
      } else {
        Crops.drawCrop(ctx, crop, stage, cx, soilY, s, state.time);
        if (stage === 3) {
          ctx.save();
          ctx.globalAlpha = 0.5 + 0.3 * Math.sin(state.time * 4);
          ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.5;
          Hud.roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 7);
          ctx.stroke();
          ctx.restore();
          Crops.sparkle(ctx, cx + s * 0.5, soilY - s * 0.9, s, state.time);
        }
        // Crop name + stage.
        ctx.fillStyle = '#fffdf5';
        ctx.font = Hud.font(11, true);
        ctx.textAlign = 'center';
        ctx.fillText(crop.name + ' · ' + Crops.stageName(stage), cx, r.y + 14);
        ctx.textAlign = 'left';
        // Growth percent (bottom-left, above the moisture bar).
        ctx.fillStyle = '#ffe9a8';
        ctx.font = Hud.font(11, false);
        ctx.fillText(Math.round(bed.growth * 100) + '%', r.x + 8, r.y + r.h - 16);
        // Fertilizer (bottom-right, above the moisture bar).
        if (bed.fert > 0) {
          ctx.fillStyle = '#ffd27d';
          ctx.font = Hud.font(11, true);
          ctx.textAlign = 'right';
          ctx.fillText('✦ fert x' + bed.fert, r.x + r.w - 8, r.y + r.h - 16);
          ctx.textAlign = 'left';
        }
        // Won't grow this season.
        var season = seasonOf(state.day).id;
        if (crop.noGrow.indexOf(season) >= 0) {
          ctx.fillStyle = '#ff9d9d';
          ctx.font = Hud.font(11, true);
          ctx.textAlign = 'center';
          ctx.fillText('won\'t grow in ' + seasonOf(state.day).name, cx, r.y + 28);
          ctx.textAlign = 'left';
        } else if (!wet) {
          ctx.fillStyle = '#ffd27d';
          ctx.font = Hud.font(11, true);
          ctx.textAlign = 'center';
          ctx.fillText('THIRSTY — water me', cx, r.y + 28);
          ctx.textAlign = 'left';
        }
      }
    } else {
      ctx.fillStyle = 'rgba(255,253,245,0.55)';
      ctx.font = Hud.font(12, false);
      ctx.textAlign = 'center';
      ctx.fillText('empty bed', cx, r.y + r.h / 2);
      ctx.textAlign = 'left';
    }
    // Weed / pest flags.
    if (bed.weed) {
      ctx.fillStyle = '#3f7a1e';
      ctx.beginPath(); ctx.arc(r.x + r.w - 18, r.y + 14, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = Hud.font(10, true);
      ctx.textAlign = 'center';
      ctx.fillText('W', r.x + r.w - 18, r.y + 18);
      ctx.fillStyle = '#3f7a1e';
      ctx.fillText('WEED', r.x + r.w - 20, r.y + 36);
      ctx.textAlign = 'left';
    }
    if (bed.pest) {
      ctx.fillStyle = '#d64545';
      ctx.beginPath(); ctx.arc(r.x + r.w - 18, r.y + 14, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = Hud.font(10, true);
      ctx.textAlign = 'center';
      ctx.fillText('P', r.x + r.w - 18, r.y + 18);
      ctx.fillStyle = '#d64545';
      ctx.fillText('PEST', r.x + r.w - 20, r.y + 36);
      ctx.textAlign = 'left';
    }
    // Moisture bar.
    var barW = r.w - 16;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    Hud.roundRect(ctx, r.x + 8, r.y + r.h - 12, barW, 6, 3);
    ctx.fill();
    ctx.fillStyle = bed.moisture >= ECON.moistureNeed ? '#5aa9e6' : '#e8a13a';
    if (barW * (bed.moisture / 100) > 4) {
      Hud.roundRect(ctx, r.x + 8, r.y + r.h - 12, barW * (bed.moisture / 100), 6, 3);
      ctx.fill();
    }
    // Hover highlight.
    if (Input.hover(r)) {
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 2.5;
      Hud.roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 9);
      ctx.stroke();
    }
  },

  drawGarden: function (ctx, state) {
    for (var i = 0; i < state.beds.length; i++) this.drawBed(ctx, state, i);
    // Staged mid-action watering (screenshots only): droplets, splash and
    // a floating "+40 moisture" over the bed named in state.stagedWater.
    if (state.stagedWater !== undefined && state.stagedWater !== null) this.drawStagedWater(ctx, state);
  },

  drawStagedWater: function (ctx, state) {
    var r = this.bedRect(state, state.stagedWater);
    var cx = r.x + r.w / 2, soilY = r.y + r.h - 16;
    ctx.save();
    // Bed highlight: bright gold border so the watered bed pops.
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3.5;
    Hud.roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
    ctx.stroke();
    // Falling droplets: one fixed column, right of the crop, top to soil.
    var dx = cx + 62;
    var drops = [[0, 0, 4], [4, 15, 3.5], [-3, 30, 4], [3, 45, 3], [-4, 60, 4], [2, 74, 3.5]];
    for (var d = 0; d < drops.length; d++) {
      var px = dx + drops[d][0], py = r.y + 12 + drops[d][1];
      ctx.fillStyle = '#5aa9e6';
      ctx.beginPath(); ctx.arc(px, py, drops[d][2], 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cfe8ff';
      ctx.beginPath(); ctx.arc(px - 1, py - 1, drops[d][2] * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    // Splash where the stream hits the soil.
    ctx.fillStyle = '#7cc0f0';
    var spl = [[-8, 0, 2.5], [0, -3, 3], [8, 0, 2.5], [-4, -6, 2], [5, -5, 2]];
    for (var s = 0; s < spl.length; s++) {
      ctx.beginPath(); ctx.arc(dx + spl[s][0], soilY - 2 + spl[s][1], spl[s][2], 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(124,192,240,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(dx, soilY - 1, 16, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
    // Floating text: the watering payoff, white-outlined so it reads over the crop.
    ctx.font = Hud.font(15, true);
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fffdf5';
    ctx.strokeText('+40 moisture', cx, r.y + 42);
    ctx.fillStyle = '#1f6fb2';
    ctx.fillText('+40 moisture', cx, r.y + 42);
    ctx.textAlign = 'left';
    ctx.restore();
  },

  // ---- watering can in hand ---------------------------------------------------
  drawHandTool: function (ctx, state) {
    if (state.selectedTool !== 'can') return;
    var mx = Input.mouse.x, my = Input.mouse.y;
    if (my < LAY.garden.y || my > LAY.bottom.y) return;
    ctx.save();
    ctx.translate(mx + 14, my - 6);
    ctx.rotate(-0.25);
    // Can body.
    ctx.fillStyle = '#7d9bbd';
    ctx.beginPath();
    ctx.moveTo(-14, -8); ctx.lineTo(14, -8); ctx.lineTo(18, 14); ctx.lineTo(-10, 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a6a8a'; ctx.lineWidth = 2;
    ctx.stroke();
    // Spout.
    ctx.strokeStyle = '#4a6a8a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(30, -14); ctx.stroke();
    ctx.fillStyle = '#5aa9e6';
    ctx.beginPath(); ctx.arc(31, -15, 4, 0, Math.PI * 2); ctx.fill();
    // Handle.
    ctx.strokeStyle = '#4a6a8a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-16, 2, 10, Math.PI * 0.4, Math.PI * 1.6); ctx.stroke();
    // Droplets while hovering a bed.
    if (Render.bedAt(state, mx, my) >= 0) {
      ctx.fillStyle = '#5aa9e6';
      for (var d = 0; d < 3; d++) {
        var dy = ((state.time * 90 + d * 14) % 34);
        ctx.globalAlpha = 1 - dy / 34;
        ctx.beginPath(); ctx.arc(31 - d * 2, -8 + dy, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(12, true);
    ctx.fillText('Watering Can — click a bed to water', mx + 34, my + 26);
  },

  // ---- dim + centred panel helpers --------------------------------------------
  dim: function (ctx, alpha) {
    ctx.fillStyle = 'rgba(30,35,25,' + (alpha === undefined ? 0.55 : alpha) + ')';
    ctx.fillRect(0, 0, LAY.W, LAY.H);
  },

  centred: function (ctx, w, h) {
    var x = (LAY.W - w) / 2, y = (LAY.H - h) / 2;
    Hud.panel(ctx, x, y, w, h);
    return { x: x, y: y, w: w, h: h };
  },

  // ---- title screen --------------------------------------------------------------
  drawTitle: function (ctx, state, click) {
    this.drawBackground(ctx, state);
    this.dim(ctx);
    var p = this.centred(ctx, 1060, 620);
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center';
    ctx.font = Hud.font(44, true);
    ctx.fillText('MOSSBELL VALLEY', LAY.W / 2, p.y + 62);
    ctx.font = Hud.font(20, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('苔铃谷 · a misty valley garden · 12 crops · 4 seasons · 12 contracts · 7 medals', LAY.W / 2, p.y + 92);
    ctx.textAlign = 'left';
    // How to play (left) + almanac (right).
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(15, true);
    ctx.fillText('HOW TO PLAY', p.x + 30, p.y + 130);
    var lines = [
      '1 · Pick a seed in the pouch, click a bed to plant it.',
      '2 · Water with the can (key 2) — dry beds stall, wet beds grow.',
      '3 · Hoe (key 3) clears weeds, pests and spoiled crops.',
      '4 · Basket (key 4) harvests ready crops. Sell at the market.',
      '5 · Space / END DAY grows the garden. Rain waters free!',
      '6 · In-season crops sell DOUBLE. Some crops refuse off-season.',
      '7 · Finish 12 contracts on the orders board for coins + medals.',
    ];
    ctx.font = Hud.font(13, false);
    for (var l = 0; l < lines.length; l++) ctx.fillText(lines[l], p.x + 30, p.y + 156 + l * 22);
    ctx.font = Hud.font(15, true);
    ctx.fillText('CROP ALMANAC — all 12, at every stage', p.x + 560, p.y + 130);
    for (var c = 0; c < CROPS.length; c++) {
      var crop = CROPS[c];
      var ax = p.x + 560 + (c % 4) * 125, ay = p.y + 142 + Math.floor(c / 4) * 118;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = PAL.bedEdge;
      Hud.roundRect(ctx, ax, ay, 116, 108, 8); ctx.fill(); ctx.stroke();
      Crops.drawCrop(ctx, crop, 3, ax + 58, ay + 56, 34, state.time);
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(11, true);
      ctx.textAlign = 'center';
      ctx.fillText(crop.name, ax + 58, ay + 16);
      ctx.font = Hud.font(10, false);
      ctx.fillStyle = PAL.inkSoft;
      ctx.fillText(crop.season, ax + 58, ay + 88);
      ctx.fillText(crop.growDays + 'd · x' + crop.yield + ' · ' + crop.sellPrice + 'c', ax + 58, ay + 102);
      ctx.textAlign = 'left';
    }
    // Records + start.
    ctx.fillStyle = PAL.inkSoft;
    ctx.font = Hud.font(13, false);
    ctx.textAlign = 'center';
    ctx.fillText('Best harvest ' + state.bestHarvest + 'c · Best day ' + state.bestDayEarned + 'c · Years completed ' + state.yearsCompleted +
      ' · Medals ' + Object.keys(state.medals).length + ' / ' + MEDALS.length, LAY.W / 2, p.y + 560);
    if (Hud.button(ctx, LAY.W / 2 - 130, p.y + 572, 260, 40, 'START THE YEAR  (Enter)', { click: click, bg: '#8fd14f', size: 16 })) Main.startGame();
    ctx.textAlign = 'left';
  },

  // ---- shop overlay ---------------------------------------------------------------
  drawShop: function (ctx, state, click) {
    this.dim(ctx);
    var p = this.centred(ctx, 1120, 640);
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(22, true);
    ctx.fillText('SEED SHOP & MARKET STALL', p.x + 24, p.y + 36);
    Hud.coinIcon(ctx, p.x + 560, p.y + 28, 12);
    ctx.font = Hud.font(18, true);
    ctx.fillStyle = PAL.ink;
    ctx.fillText(String(state.coins) + ' coins', p.x + 580, p.y + 34);
    if (Hud.button(ctx, p.x + p.w - 120, p.y + 14, 96, 30, 'CLOSE (Esc)', { click: click })) Main.closeOverlay();
    // Seed shop grid (left).
    ctx.font = Hud.font(15, true);
    ctx.fillText('SEEDS — buy 1 or 5', p.x + 24, p.y + 66);
    for (var i = 0; i < CROPS.length; i++) {
      var crop = CROPS[i];
      var sx = p.x + 24 + (i % 4) * 200, sy = p.y + 76 + Math.floor(i / 4) * 108;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = PAL.bedEdge;
      Hud.roundRect(ctx, sx, sy, 190, 98, 8); ctx.fill(); ctx.stroke();
      Crops.drawCrop(ctx, crop, 2, sx + 30, sy + 62, 40, state.time);
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(12, true);
      ctx.fillText(crop.name, sx + 56, sy + 22);
      ctx.font = Hud.font(11, false);
      ctx.fillStyle = PAL.inkSoft;
      ctx.fillText(crop.growDays + ' days · yield x' + crop.yield, sx + 56, sy + 38);
      ctx.fillText('sells ' + crop.sellPrice + 'c (' + (crop.sellPrice * 2) + 'c ' + crop.season + ')', sx + 56, sy + 54);
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(11, true);
      ctx.fillText('owned x' + (state.seedInv[crop.id] || 0), sx + 56, sy + 70);
      if (Hud.button(ctx, sx + 56, sy + 76, 56, 20, '1 × ' + crop.seedPrice + 'c', { click: click, size: 11, disabled: state.coins < crop.seedPrice })) Economy.buySeed(state, crop.id, 1), AudioSys.coin();
      if (Hud.button(ctx, sx + 120, sy + 76, 62, 20, '5 × ' + crop.seedPrice * 5 + 'c', { click: click, size: 11, disabled: state.coins < crop.seedPrice * 5 })) Economy.buySeed(state, crop.id, 5), AudioSys.coin();
    }
    // Market (right column).
    var mx = p.x + 840;
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(15, true);
    ctx.fillText('MARKET — sell harvest', mx, p.y + 66);
    var my = p.y + 76;
    for (var j = 0; j < CROPS.length; j++) {
      var c2 = CROPS[j];
      var have = state.harvestInv[c2.id] || 0;
      var price = Economy.sellPrice(state, c2);
      var inSeason = seasonOf(state.day).id === c2.season;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = PAL.bedEdge;
      Hud.roundRect(ctx, mx, my, 256, 34, 6); ctx.fill(); ctx.stroke();
      Crops.drawCrop(ctx, c2, 3, mx + 18, my + 28, 22, state.time);
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(12, false);
      ctx.fillText(c2.name + ' x' + have + '  ·  ' + price + 'c' + (inSeason ? '  ★x2' : ''), mx + 34, my + 22);
      if (have > 0) {
        if (Hud.button(ctx, mx + 196, my + 5, 52, 24, 'SELL', { click: click, size: 11, bg: '#ffe9b0' })) {
          var earned = Economy.sellHarvest(state, c2.id, have);
          AudioSys.coin();
          Particles.floatText(mx + 220, my - 4, '+' + earned + 'c', '#4d9e4d');
        }
      }
      my += 38;
    }
    if (Hud.button(ctx, mx, my + 4, 256, 30, 'SELL ALL  (+' + Economy.harvestValue(state) + 'c)', { click: click, bg: '#8fd14f', disabled: Economy.harvestCount(state) === 0 })) {
      Economy.sellAll(state);
      AudioSys.coin();
    }
    // Upgrades (bottom).
    var uy = p.y + 76 + 3 * 108 + 14;
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(15, true);
    ctx.fillText('TOOL & BED UPGRADES', p.x + 24, uy);
    for (var u = 0; u < UPGRADES.length; u++) {
      var up = UPGRADES[u];
      var owned = !!state.upgrades[up.id];
      var ux = p.x + 24 + (u % 3) * 268, uyy = uy + 10 + Math.floor(u / 3) * 56;
      ctx.fillStyle = owned ? '#e3f2d8' : '#fff';
      ctx.strokeStyle = PAL.bedEdge;
      Hud.roundRect(ctx, ux, uyy, 258, 48, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(12, true);
      ctx.fillText(up.name + (owned ? '  ✓ OWNED' : '  ·  ' + up.price + 'c'), ux + 10, uyy + 18);
      ctx.font = Hud.font(11, false);
      ctx.fillStyle = PAL.inkSoft;
      ctx.fillText(up.desc, ux + 10, uyy + 36);
      if (!owned && Hud.button(ctx, ux + 196, uyy + 8, 54, 32, 'BUY', { click: click, size: 12, bg: '#ffe9b0', disabled: state.coins < up.price })) {
        Economy.buyUpgrade(state, up.id);
        AudioSys.coin();
      }
    }
  },

  // ---- orders overlay --------------------------------------------------------------
  drawOrders: function (ctx, state, click) {
    this.dim(ctx);
    var p = this.centred(ctx, 900, 620);
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(22, true);
    ctx.fillText('ORDERS BOARD — 12 garden contracts', p.x + 24, p.y + 38);
    ctx.font = Hud.font(13, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('Deliver from your harvest before the season ends. Rewards pay coins + medal points.', p.x + 24, p.y + 58);
    if (Hud.button(ctx, p.x + p.w - 120, p.y + 14, 96, 30, 'CLOSE (Esc)', { click: click })) Main.closeOverlay();
    var oy = p.y + 72;
    for (var i = 0; i < ORDERS.length; i++) {
      var def = ORDERS[i];
      var s = Orders.stateOf(state, def.id);
      var crop = cropById(def.crop);
      var active = Orders.isActive(state, def);
      ctx.fillStyle = s.done ? '#e3f2d8' : s.expired || !active ? '#e9e2cd' : '#fff';
      ctx.strokeStyle = PAL.bedEdge;
      Hud.roundRect(ctx, p.x + 24, oy, p.w - 48, 38, 8); ctx.fill(); ctx.stroke();
      Crops.drawCrop(ctx, crop, 3, p.x + 48, oy + 30, 26, state.time);
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(13, false);
      ctx.fillText(def.text, p.x + 70, oy + 24);
      ctx.font = Hud.font(12, true);
      ctx.fillText(s.delivered + ' / ' + def.qty + '   ·   +' + def.reward + 'c   ·   +' + def.medal + '★', p.x + 560, oy + 24);
      if (s.done) {
        ctx.fillStyle = '#4d9e4d';
        ctx.font = Hud.font(13, true);
        ctx.fillText('DONE ✓', p.x + 780, oy + 24);
      } else if (s.expired || !active) {
        ctx.fillStyle = '#9a917c';
        ctx.font = Hud.font(13, true);
        ctx.fillText('EXPIRED', p.x + 780, oy + 24);
      } else {
        var have = state.harvestInv[def.crop] || 0;
        if (Hud.button(ctx, p.x + 760, oy + 6, 92, 26, 'DELIVER (' + have + ')', { click: click, size: 12, bg: '#ffe9b0', disabled: have <= 0 })) {
          var before = Orders.doneCount(state);
          Orders.deliver(state, def.id);
          AudioSys.order();
          if (Orders.doneCount(state) > before) {
            Particles.floatText(LAY.W / 2, 120, 'Contract complete! +' + def.reward + 'c', '#4d9e4d');
          }
        }
      }
      oy += 42;
    }
    ctx.fillStyle = PAL.inkSoft;
    ctx.font = Hud.font(13, false);
    ctx.fillText('Completed ' + Orders.doneCount(state) + ' / 12  ·  Medal points ' + state.medalsPoints, p.x + 24, oy + 16);
  },

  // ---- almanac overlay ----------------------------------------------------------------
  drawAlmanac: function (ctx, state, click) {
    this.dim(ctx);
    var p = this.centred(ctx, 1060, 620);
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(22, true);
    ctx.fillText('CROP ALMANAC — all 12 crops, every stage', p.x + 24, p.y + 38);
    if (Hud.button(ctx, p.x + p.w - 120, p.y + 14, 96, 30, 'CLOSE (Esc)', { click: click })) Main.closeOverlay();
    for (var i = 0; i < CROPS.length; i++) {
      var crop = CROPS[i];
      var ax = p.x + 24 + (i % 4) * 258, ay = p.y + 56 + Math.floor(i / 4) * 182;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = PAL.bedEdge;
      Hud.roundRect(ctx, ax, ay, 248, 172, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(14, true);
      ctx.fillText(crop.name + ' · ' + crop.cn, ax + 12, ay + 24);
      ctx.font = Hud.font(11, false);
      ctx.fillStyle = PAL.inkSoft;
      ctx.fillText(crop.desc, ax + 12, ay + 42);
      // 4 stages in a row.
      for (var st = 0; st < 4; st++) {
        var sx = ax + 14 + st * 58;
        Crops.drawCrop(ctx, crop, st, sx + 24, ay + 118, 40, state.time);
        ctx.fillStyle = PAL.inkSoft;
        ctx.font = Hud.font(10, false);
        ctx.textAlign = 'center';
        ctx.fillText(['Seed', 'Sprout', 'Growing', 'Ready'][st], sx + 24, ay + 138);
        ctx.textAlign = 'left';
      }
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(12, false);
      ctx.fillText(crop.growDays + ' days · yield x' + crop.yield + ' · seed ' + crop.seedPrice + 'c · sell ' + crop.sellPrice + 'c', ax + 12, ay + 154);
      ctx.fillStyle = crop.season === seasonOf(state.day).id ? '#4d9e4d' : PAL.inkSoft;
      ctx.font = Hud.font(11, false);
      ctx.fillText(crop.season + ' · x2 sell' + (crop.noGrow.length ? ' · no ' + crop.noGrow.join('/') : ''), ax + 12, ay + 170);
    }
  },

  // ---- day summary ---------------------------------------------------------------------
  drawSummary: function (ctx, state, click) {
    // Lighter dim + narrower panel than the other overlays, so the garden
    // (and how far it has grown) stays visible around the summary.
    this.dim(ctx, 0.35);
    var s = state.summary;
    var rows = [
      ['Crops that grew a stage', String(s.grew)],
      ['Crops ready to harvest', String(s.ready)],
      ['Beds stalled — too dry', String(s.stalledDry != null ? s.stalledDry : s.stalled)],
    ];
    if (s.stalledSeason > 0) rows.push(['Beds stalled — wrong season', String(s.stalledSeason)]);
    rows.push(
      ['Crops rotted (overwatered)', String(s.rotted)],
      ['Contracts completed today', String(s.ordersDone)],
      ['Coins earned today', s.earned + 'c'],
      ['Coins in purse', state.coins + 'c'],
    );
    var h = 128 + rows.length * 40 + (s.newMedals.length > 0 ? 30 : 0) + 62;
    var p = this.centred(ctx, 560, h);
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center';
    ctx.font = Hud.font(28, true);
    ctx.fillText('Day ' + s.day + ' ends — ' + seasonOf(s.day).name, LAY.W / 2, p.y + 52);
    ctx.font = Hud.font(15, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText(s.weatherName + ' today · tomorrow: ' + state.weatherTomorrow.name, LAY.W / 2, p.y + 78);
    ctx.textAlign = 'left';
    var y = p.y + 110;
    for (var i = 0; i < rows.length; i++) {
      ctx.fillStyle = i % 2 ? '#f3edd8' : '#fff';
      Hud.roundRect(ctx, p.x + 40, y, p.w - 80, 34, 6); ctx.fill();
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(15, false);
      ctx.fillText(rows[i][0], p.x + 56, y + 22);
      ctx.font = Hud.font(15, true);
      ctx.textAlign = 'right';
      ctx.fillText(rows[i][1], p.x + p.w - 56, y + 22);
      ctx.textAlign = 'left';
      y += 40;
    }
    if (s.newMedals.length > 0) {
      ctx.fillStyle = '#4d9e4d';
      ctx.font = Hud.font(15, true);
      ctx.textAlign = 'center';
      ctx.fillText('★ Medal earned: ' + s.newMedals.join(', '), LAY.W / 2, y + 22);
      ctx.textAlign = 'left';
    }
    if (Hud.button(ctx, LAY.W / 2 - 120, p.y + p.h - 56, 240, 40, 'START DAY ' + (s.day + 1) + '  (Enter)', { click: click, bg: '#8fd14f', size: 15 })) Main.closeSummary();
  },

  // ---- season card ------------------------------------------------------------------------
  drawSeason: function (ctx, state, click) {
    this.dim(ctx);
    var season = seasonOf(state.day);
    var p = this.centred(ctx, 620, 340);
    ctx.fillStyle = season.color;
    ctx.fillRect(p.x, p.y, p.w, 8);
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center';
    ctx.font = Hud.font(32, true);
    ctx.fillText(season.name + ' has arrived', LAY.W / 2, p.y + 70);
    ctx.font = Hud.font(16, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText(season.blurb, LAY.W / 2, p.y + 102);
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(15, false);
    ctx.fillText('New contracts open on the orders board.', LAY.W / 2, p.y + 140);
    ctx.fillText('Weather today: ' + state.weather.name + ' — ' + state.weather.desc, LAY.W / 2, p.y + 168);
    if (state.seasonExpired > 0) {
      ctx.fillStyle = '#d64545';
      ctx.fillText(state.seasonExpired + ' unfinished contract(s) from last season expired.', LAY.W / 2, p.y + 196);
    }
    ctx.textAlign = 'left';
    if (Hud.button(ctx, LAY.W / 2 - 110, p.y + 240, 220, 42, 'INTO ' + season.name.toUpperCase() + '  (Enter)', { click: click, bg: '#8fd14f', size: 15 })) Main.closeSeasonCard();
  },

  // ---- year-end ------------------------------------------------------------------------------
  drawYearEnd: function (ctx, state, click) {
    this.dim(ctx);
    var p = this.centred(ctx, 680, 560);
    var score = state.totalEarned + Orders.doneCount(state) * 50 + state.medalsPoints * 25;
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center';
    ctx.font = Hud.font(30, true);
    ctx.fillText('The year ends — Mossbell rests', LAY.W / 2, p.y + 56);
    ctx.font = Hud.font(15, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('40 days, 4 seasons, one valley kept alive by your hands.', LAY.W / 2, p.y + 82);
    ctx.textAlign = 'left';
    var rows = [
      ['Coins earned all year', state.totalEarned + 'c'],
      ['Crops harvested', String(state.totalHarvested)],
      ['Contracts completed', Orders.doneCount(state) + ' / 12'],
      ['Medals earned', Object.keys(state.medals).length + ' / ' + MEDALS.length + '  (' + state.medalsPoints + ' pts)'],
      ['Best single harvest', state.bestHarvest + 'c'],
      ['Best day earnings', state.bestDayEarned + 'c'],
      ['FINAL SCORE', String(score)],
    ];
    var y = p.y + 110;
    for (var i = 0; i < rows.length; i++) {
      var last = i === rows.length - 1;
      ctx.fillStyle = last ? '#ffe9b0' : (i % 2 ? '#f3edd8' : '#fff');
      Hud.roundRect(ctx, p.x + 40, y, p.w - 80, 36, 6); ctx.fill();
      ctx.fillStyle = PAL.ink;
      ctx.font = Hud.font(last ? 17 : 15, last);
      ctx.fillText(rows[i][0], p.x + 56, y + 23);
      ctx.font = Hud.font(last ? 17 : 15, true);
      ctx.textAlign = 'right';
      ctx.fillText(rows[i][1], p.x + p.w - 56, y + 23);
      ctx.textAlign = 'left';
      y += 42;
    }
    // Medals earned this year.
    ctx.fillStyle = PAL.ink;
    ctx.font = Hud.font(14, true);
    ctx.fillText('MEDALS', p.x + 40, y + 22);
    var mx = p.x + 40;
    for (var m = 0; m < MEDALS.length; m++) {
      var got = !!state.medals[MEDALS[m].id];
      ctx.fillStyle = got ? '#ffe9a8' : '#e9e2cd';
      ctx.strokeStyle = PAL.bedEdge;
      Hud.roundRect(ctx, mx, y + 32, 88, 40, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = got ? PAL.ink : '#9a917c';
      ctx.font = Hud.font(10, true);
      ctx.textAlign = 'center';
      ctx.fillText((got ? '★ ' : '☆ ') + MEDALS[m].name, mx + 44, y + 55);
      ctx.textAlign = 'left';
      mx += 94;
    }
    if (Hud.button(ctx, LAY.W / 2 - 130, p.y + p.h - 56, 260, 40, 'START A NEW YEAR  (R)', { click: click, bg: '#8fd14f', size: 15 })) Main.newYear();
  },

  // ---- pause -----------------------------------------------------------------------------------
  drawPaused: function (ctx, state, click) {
    this.dim(ctx);
    var p = this.centred(ctx, 420, 220);
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center';
    ctx.font = Hud.font(28, true);
    ctx.fillText('Paused', LAY.W / 2, p.y + 60);
    ctx.font = Hud.font(14, false);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('The garden waits. P to resume.', LAY.W / 2, p.y + 92);
    ctx.textAlign = 'left';
    if (Hud.button(ctx, LAY.W / 2 - 100, p.y + 130, 200, 40, 'RESUME  (P)', { click: click, bg: '#8fd14f', size: 15 })) Main.togglePause();
  },
};
