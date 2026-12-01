// Mossbell Valley — input.js
// Keyboard + mouse, one place. Keys: 1-4 tools, Space end day,
// P pause, M mute, Enter start/confirm, R new year, Esc close overlay.
// Mouse: click beds / seed pouch / buttons; hover tracked for tooltips.

'use strict';

var Input = {
  mouse: { x: 0, y: 0, down: false, clicked: false, clickX: 0, clickY: 0 },
  clickQueue: [],
  keys: {},

  init: function (canvas) {
    var self = this;
    canvas.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      self.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      self.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', function (e) {
      var r = canvas.getBoundingClientRect();
      self.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      self.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
      self.mouse.down = true;
      // Queue every click: a fast second click must not overwrite the first.
      self.clickQueue.push({ x: self.mouse.x, y: self.mouse.y });
      if (e.preventDefault) e.preventDefault();
    });
    window.addEventListener('mouseup', function () { self.mouse.down = false; });
    window.addEventListener('keydown', function (e) {
      if (e.repeat) return;
      self.keys[e.code] = true;
      Main.onKey(e.code, e.key);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) >= 0) {
        if (e.preventDefault) e.preventDefault();
      }
    });
    window.addEventListener('keyup', function (e) { self.keys[e.code] = false; });
    window.addEventListener('blur', function () { self.mouse.down = false; });
  },

  // Consume one click (true once per mousedown). Callers poll this per frame.
  // Queued, so rapid clicks are never lost between frames.
  takeClick: function () {
    if (this.clickQueue.length === 0) return null;
    return this.clickQueue.shift();
  },

  hover: function (rect) {
    return this.mouse.x >= rect.x && this.mouse.x <= rect.x + rect.w &&
      this.mouse.y >= rect.y && this.mouse.y <= rect.y + rect.h;
  },

  clickedRect: function (click, rect) {
    return click && click.x >= rect.x && click.x <= rect.x + rect.w &&
      click.y >= rect.y && click.y <= rect.y + rect.h;
  },
};
