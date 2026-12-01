// Mossbell Valley — crops.js
// Crop art: every crop drawn by hand in code at 4 growth stages.
// stage 0 = seed (dots in soil), 1 = sprout (two leaves),
// 2 = growing (young plant, half size), 3 = ready (full plant + fruit
// or flower + sparkle). drawCrop(ctx, crop, stage, x, y, s) draws the
// plant centred at (x, y) with size s (height in px).

'use strict';

var Crops = {
  // stage thresholds on growth 0..1
  stageOf: function (growth) {
    if (growth <= 0.001) return 0;
    if (growth < 0.34) return 1;
    if (growth < 0.999) return 2;
    return 3;
  },

  stageName: function (stage) {
    return ['Seed', 'Sprout', 'Growing', 'Ready'][stage] || 'Seed';
  },

  // Draw a small leaf.
  leaf: function (ctx, x, y, len, ang, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  stem: function (ctx, x, yBase, h, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, h * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.quadraticCurveTo(x + h * 0.06, yBase - h * 0.55, x, yBase - h);
    ctx.stroke();
  },

  sparkle: function (ctx, x, y, s, t) {
    var a = 0.5 + 0.5 * Math.sin(t * 3 + x);
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.45 * a;
    ctx.fillStyle = '#fff7ae';
    var r = s * 0.09;
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
    ctx.restore();
  },

  // Main entry: draw one crop at a growth stage.
  drawCrop: function (ctx, crop, stage, x, y, s, t) {
    // (x, y) = soil line centre; s = plant height in px.
    if (stage === 0) {
      ctx.fillStyle = crop.dark;
      ctx.beginPath(); ctx.arc(x - s * 0.08, y - s * 0.03, s * 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + s * 0.09, y - s * 0.01, s * 0.045, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - s * 0.05, s * 0.04, 0, Math.PI * 2); ctx.fill();
      return;
    }
    var h = s * (stage === 1 ? 0.35 : stage === 2 ? 0.62 : 1);
    var green = '#4d9e4d', green2 = '#6cbf5e';
    if (stage === 1) {
      this.leaf(ctx, x - 2, y, h * 0.9, -0.7, green2);
      this.leaf(ctx, x + 2, y, h * 0.9, 0.7, green);
      this.stem(ctx, x, y, h * 0.5, green);
      return;
    }
    // stage 2/3 share the plant body; stage 3 adds the fruit/flower.
    switch (crop.art) {
      case 'bell': { // Mossbell: tall stem, hanging bell flowers
        this.stem(ctx, x, y, h, green);
        this.leaf(ctx, x, y - h * 0.35, h * 0.45, -0.9, green2);
        this.leaf(ctx, x, y - h * 0.5, h * 0.45, 0.9, green);
        if (stage === 3) {
          for (var i = 0; i < 3; i++) {
            var bx = x + (i - 1) * h * 0.22, by = y - h * (0.95 - i * 0.06);
            ctx.fillStyle = crop.color;
            ctx.beginPath();
            ctx.moveTo(bx - h * 0.11, by - h * 0.12);
            ctx.quadraticCurveTo(bx, by - h * 0.28, bx + h * 0.11, by - h * 0.12);
            ctx.quadraticCurveTo(bx + h * 0.05, by + h * 0.06, bx, by + h * 0.1);
            ctx.quadraticCurveTo(bx - h * 0.05, by + h * 0.06, bx - h * 0.11, by - h * 0.12);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.arc(bx, by + h * 0.02, h * 0.035, 0, Math.PI * 2); ctx.fill();
            this.sparkle(ctx, bx + h * 0.18, by - h * 0.15, h, t);
          }
        }
        break;
      }
      case 'lettuce': { // Dew Lettuce: leafy rosette
        for (var j = 0; j < 5; j++) {
          var a = -Math.PI / 2 + (j - 2) * 0.55;
          this.leaf(ctx, x, y, h * (stage === 3 ? 0.85 : 0.6), a, j % 2 ? green2 : green);
        }
        if (stage === 3) {
          ctx.fillStyle = '#d9f2c0';
          ctx.beginPath(); ctx.arc(x, y - h * 0.25, h * 0.22, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          for (var d = 0; d < 4; d++) { ctx.beginPath(); ctx.arc(x + Math.cos(d * 1.7) * h * 0.12, y - h * 0.25 + Math.sin(d * 1.7) * h * 0.12, h * 0.04, 0, Math.PI * 2); ctx.fill(); }
        }
        break;
      }
      case 'carrot': { // Star Carrot: feathery tops, orange shoulder
        this.leaf(ctx, x - 3, y - h * 0.2, h * 0.7, -0.5, green2);
        this.leaf(ctx, x + 3, y - h * 0.2, h * 0.7, 0.5, green);
        this.leaf(ctx, x, y - h * 0.25, h * 0.8, 0, green);
        if (stage === 3) {
          ctx.fillStyle = crop.color;
          ctx.beginPath();
          ctx.moveTo(x - h * 0.16, y - h * 0.15);
          ctx.lineTo(x + h * 0.16, y - h * 0.15);
          ctx.lineTo(x, y + h * 0.18);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = crop.dark; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x - h * 0.1, y - h * 0.05); ctx.lineTo(x + h * 0.1, y - h * 0.05); ctx.stroke();
        }
        break;
      }
      case 'bean': { // Honey Bean: vine with pods
        this.stem(ctx, x, y, h, green);
        this.leaf(ctx, x, y - h * 0.4, h * 0.4, -0.8, green2);
        this.leaf(ctx, x, y - h * 0.6, h * 0.4, 0.8, green);
        if (stage === 3) {
          for (var p = 0; p < 3; p++) {
            var px = x + (p - 1) * h * 0.2, py = y - h * (0.55 + (p % 2) * 0.2);
            ctx.fillStyle = crop.color;
            ctx.beginPath();
            ctx.ellipse(px, py, h * 0.07, h * 0.22, (p - 1) * 0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = crop.dark;
            ctx.beginPath(); ctx.arc(px, py - h * 0.14, h * 0.03, 0, Math.PI * 2); ctx.fill();
          }
        }
        break;
      }
      case 'petal': { // Sunpetal: big daisy face
        this.stem(ctx, x, y, h, green);
        this.leaf(ctx, x, y - h * 0.3, h * 0.4, -0.9, green2);
        if (stage === 3) {
          var cx = x, cy = y - h * 0.95;
          ctx.fillStyle = crop.color;
          for (var pet = 0; pet < 8; pet++) {
            var pa = pet * Math.PI / 4;
            ctx.beginPath();
            ctx.ellipse(cx + Math.cos(pa) * h * 0.22, cy + Math.sin(pa) * h * 0.22, h * 0.16, h * 0.08, pa, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#8a5a12';
          ctx.beginPath(); ctx.arc(cx, cy, h * 0.16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#5d3a08';
          ctx.beginPath(); ctx.arc(cx - h * 0.05, cy - h * 0.03, h * 0.03, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + h * 0.06, cy + h * 0.04, h * 0.03, 0, Math.PI * 2); ctx.fill();
          this.sparkle(ctx, cx + h * 0.35, cy - h * 0.2, h, t);
        }
        break;
      }
      case 'melon': { // Moonmelon: low vine, one big pale melon
        ctx.strokeStyle = green; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - h * 0.4, y); ctx.quadraticCurveTo(x, y - h * 0.35, x + h * 0.4, y); ctx.stroke();
        this.leaf(ctx, x - h * 0.2, y - h * 0.15, h * 0.4, -0.6, green2);
        this.leaf(ctx, x + h * 0.25, y - h * 0.12, h * 0.4, 0.6, green);
        if (stage === 3) {
          ctx.fillStyle = crop.color;
          ctx.beginPath(); ctx.ellipse(x, y - h * 0.12, h * 0.34, h * 0.28, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = crop.dark; ctx.lineWidth = 1.5;
          for (var m = 0; m < 3; m++) {
            ctx.beginPath(); ctx.ellipse(x, y - h * 0.12, h * (0.12 + m * 0.09), h * (0.1 + m * 0.07), 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.ellipse(x - h * 0.12, y - h * 0.22, h * 0.08, h * 0.04, -0.5, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case 'pepper': { // Ember Pepper: bush with red peppers
        this.stem(ctx, x, y, h * 0.7, green);
        this.leaf(ctx, x, y - h * 0.3, h * 0.5, -0.7, green2);
        this.leaf(ctx, x, y - h * 0.35, h * 0.5, 0.7, green);
        this.leaf(ctx, x, y - h * 0.5, h * 0.45, 0, green);
        if (stage === 3) {
          for (var r = 0; r < 3; r++) {
            var rx = x + (r - 1) * h * 0.22, ry = y - h * (0.45 + (r % 2) * 0.15);
            ctx.fillStyle = crop.color;
            ctx.beginPath();
            ctx.moveTo(rx - h * 0.09, ry - h * 0.16);
            ctx.quadraticCurveTo(rx + h * 0.12, ry - h * 0.1, rx + h * 0.06, ry + h * 0.14);
            ctx.quadraticCurveTo(rx, ry + h * 0.2, rx - h * 0.04, ry + h * 0.12);
            ctx.quadraticCurveTo(rx - h * 0.1, ry, rx - h * 0.09, ry - h * 0.16);
            ctx.fill();
          }
        }
        break;
      }
      case 'corn': { // Thunder Corn: tall stalk, yellow cob
        this.stem(ctx, x, y, h, green);
        this.leaf(ctx, x, y - h * 0.35, h * 0.55, -1.0, green2);
        this.leaf(ctx, x, y - h * 0.55, h * 0.55, 1.0, green);
        this.leaf(ctx, x, y - h * 0.7, h * 0.45, -0.9, green);
        if (stage === 3) {
          ctx.fillStyle = crop.color;
          ctx.beginPath(); ctx.ellipse(x + h * 0.12, y - h * 0.55, h * 0.11, h * 0.3, 0.15, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = crop.dark; ctx.lineWidth = 1;
          for (var c = 0; c < 3; c++) {
            ctx.beginPath(); ctx.moveTo(x + h * 0.02, y - h * (0.75 - c * 0.12)); ctx.lineTo(x + h * 0.22, y - h * (0.75 - c * 0.12)); ctx.stroke();
          }
          ctx.fillStyle = '#f7e08b';
          ctx.beginPath(); ctx.arc(x, y - h * 1.02, h * 0.09, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case 'mushroom': { // Glowcap: glowing violet cap
        ctx.fillStyle = '#f2ead8';
        ctx.fillRect(x - h * 0.06, y - h * 0.45, h * 0.12, h * 0.45);
        if (stage === 3) {
          ctx.save();
          ctx.shadowColor = crop.color; ctx.shadowBlur = h * 0.35;
          ctx.fillStyle = crop.color;
          ctx.beginPath();
          ctx.moveTo(x - h * 0.42, y - h * 0.4);
          ctx.quadraticCurveTo(x, y - h * 0.95, x + h * 0.42, y - h * 0.4);
          ctx.quadraticCurveTo(x, y - h * 0.25, x - h * 0.42, y - h * 0.4);
          ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(x - h * 0.18, y - h * 0.58, h * 0.07, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x + h * 0.14, y - h * 0.5, h * 0.05, 0, Math.PI * 2); ctx.fill();
          this.sparkle(ctx, x + h * 0.45, y - h * 0.6, h, t);
        } else {
          ctx.fillStyle = crop.color;
          ctx.beginPath(); ctx.arc(x, y - h * 0.5, h * 0.22, Math.PI, 0); ctx.fill();
        }
        break;
      }
      case 'berry': { // Cloudberry: bush with white berries
        ctx.fillStyle = green;
        ctx.beginPath(); ctx.arc(x, y - h * 0.35, h * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = green2;
        ctx.beginPath(); ctx.arc(x - h * 0.2, y - h * 0.25, h * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + h * 0.2, y - h * 0.25, h * 0.22, 0, Math.PI * 2); ctx.fill();
        if (stage === 3) {
          ctx.fillStyle = '#ffffff';
          for (var b = 0; b < 5; b++) {
            var ba = b * 1.256 - 0.6;
            ctx.beginPath(); ctx.arc(x + Math.cos(ba) * h * 0.26, y - h * 0.35 + Math.sin(ba) * h * 0.2, h * 0.09, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f1fa8c';
            ctx.beginPath(); ctx.arc(x + Math.cos(ba) * h * 0.26 - h * 0.02, y - h * 0.35 + Math.sin(ba) * h * 0.2 - h * 0.02, h * 0.03, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
          }
        }
        break;
      }
      case 'pumpkin': { // Iron Pumpkin: huge ribbed pumpkin
        this.stem(ctx, x, y, h * 0.5, green);
        this.leaf(ctx, x - h * 0.2, y - h * 0.2, h * 0.45, -0.8, green2);
        this.leaf(ctx, x + h * 0.25, y - h * 0.15, h * 0.45, 0.8, green);
        if (stage === 3) {
          ctx.fillStyle = crop.color;
          ctx.beginPath(); ctx.ellipse(x, y - h * 0.08, h * 0.42, h * 0.32, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = crop.dark; ctx.lineWidth = 2;
          for (var k = 0; k < 3; k++) {
            ctx.beginPath(); ctx.ellipse(x, y - h * 0.08, h * (0.14 + k * 0.13), h * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.strokeStyle = '#5d8a3c'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x, y - h * 0.38); ctx.quadraticCurveTo(x + h * 0.08, y - h * 0.5, x + h * 0.16, y - h * 0.45); ctx.stroke();
        }
        break;
      }
      case 'turnip': { // Frost Turnip: purple-white root + frosty leaves
        this.leaf(ctx, x - 3, y - h * 0.3, h * 0.6, -0.6, '#7fb3d9');
        this.leaf(ctx, x + 3, y - h * 0.3, h * 0.6, 0.6, green2);
        this.leaf(ctx, x, y - h * 0.35, h * 0.7, 0, green);
        if (stage === 3) {
          ctx.fillStyle = crop.color;
          ctx.beginPath();
          ctx.moveTo(x - h * 0.2, y - h * 0.1);
          ctx.lineTo(x + h * 0.2, y - h * 0.1);
          ctx.lineTo(x, y + h * 0.22);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = crop.dark;
          ctx.beginPath(); ctx.moveTo(x - h * 0.2, y - h * 0.1); ctx.lineTo(x + h * 0.2, y - h * 0.1); ctx.lineTo(x + h * 0.14, y - h * 0.02); ctx.lineTo(x - h * 0.14, y - h * 0.02); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(x - h * 0.08, y - h * 0.28, h * 0.035, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      default: {
        this.stem(ctx, x, y, h, green);
        this.leaf(ctx, x, y - h * 0.4, h * 0.4, -0.8, green2);
        if (stage === 3) {
          ctx.fillStyle = crop.color;
          ctx.beginPath(); ctx.arc(x, y - h, h * 0.2, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  },
};
