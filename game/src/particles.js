// Mossbell Valley — particles.js
// Juice: water droplets, harvest sparkles, floating coin text, petal
// drift, screen shake. Purely cosmetic, cleared every frame.

'use strict';

var Particles = {
  list: [],
  floats: [],
  shake: 0,

  burst: function (x, y, n, color, speed, life, grav) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var v = (speed || 60) * (0.4 + Math.random() * 0.8);
      this.list.push({
        x: x, y: y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
        life: (life || 0.7) * (0.6 + Math.random() * 0.7),
        max: life || 0.7,
        size: 2 + Math.random() * 3,
        color: color, grav: grav === undefined ? 180 : grav,
      });
    }
  },

  water: function (x, y) { this.burst(x, y, 14, '#5aa9e6', 70, 0.6, 260); },
  harvestBurst: function (x, y, color) { this.burst(x, y, 18, color, 80, 0.8, 120); },
  sparkle: function (x, y) { this.burst(x, y, 8, '#fff7ae', 40, 0.9, 20); },

  floatText: function (x, y, text, color) {
    this.floats.push({ x: x, y: y, text: text, color: color || '#2e2a20', life: 1.1, max: 1.1 });
  },

  addShake: function (n) { this.shake = Math.max(this.shake, n); },

  update: function (dt) {
    for (var i = this.list.length - 1; i >= 0; i--) {
      var p = this.list[i];
      p.life -= dt;
      if (p.life <= 0) { this.list.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (var j = this.floats.length - 1; j >= 0; j--) {
      var f = this.floats[j];
      f.life -= dt;
      f.y -= 34 * dt;
      if (f.life <= 0) this.floats.splice(j, 1);
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
  },

  draw: function (ctx) {
    for (var i = 0; i < this.list.length; i++) {
      var p = this.list[i];
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (var j = 0; j < this.floats.length; j++) {
      var f = this.floats[j];
      ctx.globalAlpha = Math.max(0, f.life / f.max);
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
