// Mossbell Valley — audio.js
// All sound is synthesized WebAudio: no audio files, no network.
// Pluck / splash / chime / coin / thud + a gentle pentatonic music loop.

'use strict';

var AudioSys = {
  ctx: null,
  muted: false,
  musicTimer: null,
  musicStep: 0,

  ensure: function () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch (e) { this.ctx = null; }
  },

  toggleMute: function () {
    this.muted = !this.muted;
    return this.muted;
  },

  tone: function (freq, dur, type, vol, when, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      var t = this.ctx.currentTime + (when || 0);
      var o = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* audio is cosmetic */ }
  },

  noise: function (dur, vol, freq) {
    if (!this.ctx || this.muted) return;
    try {
      var t = this.ctx.currentTime;
      var len = Math.floor(this.ctx.sampleRate * dur);
      var buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = this.ctx.createBufferSource();
      src.buffer = buf;
      var f = this.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = freq || 1200;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(vol || 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.ctx.destination);
      src.start(t);
    } catch (e) { /* ignore */ }
  },

  plant: function () { this.tone(520, 0.12, 'triangle', 0.12, 0, 340); this.noise(0.08, 0.05, 900); },
  water: function () { this.noise(0.28, 0.10, 1600); this.tone(700, 0.2, 'sine', 0.05, 0.05, 420); },
  harvest: function () { this.tone(660, 0.1, 'triangle', 0.12); this.tone(880, 0.14, 'triangle', 0.12, 0.08); this.tone(1320, 0.18, 'sine', 0.08, 0.16); },
  coin: function () { this.tone(988, 0.09, 'square', 0.06); this.tone(1319, 0.16, 'square', 0.06, 0.07); },
  hoe: function () { this.noise(0.12, 0.12, 700); this.tone(180, 0.1, 'triangle', 0.1, 0, 120); },
  error: function () { this.tone(160, 0.16, 'sawtooth', 0.07, 0, 110); },
  shoo: function () { this.tone(900, 0.07, 'square', 0.06, 0, 1400); },
  season: function () { var n = [523, 659, 784, 1047]; for (var i = 0; i < n.length; i++) this.tone(n[i], 0.35, 'triangle', 0.1, i * 0.12); },
  order: function () { var n = [784, 988, 1175]; for (var i = 0; i < n.length; i++) this.tone(n[i], 0.22, 'triangle', 0.1, i * 0.09); },
  click: function () { this.tone(800, 0.05, 'triangle', 0.07); },

  startMusic: function () {
    if (this.musicTimer || !this.ctx) return;
    var self = this;
    // Gentle pentatonic walk, one note per beat, quiet.
    var scale = [262, 294, 330, 392, 440, 523, 587, 659];
    var melody = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 3, 5, 7, 5, 3, 2];
    this.musicTimer = window.setInterval(function () {
      if (self.muted || !self.ctx) return;
      var idx = melody[self.musicStep % melody.length];
      self.tone(scale[idx], 0.5, 'sine', 0.035);
      if (self.musicStep % 4 === 0) self.tone(scale[idx] / 2, 0.8, 'sine', 0.02);
      self.musicStep++;
    }, 420);
  },
};
