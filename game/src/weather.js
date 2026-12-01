// Mossbell Valley — weather.js
// Daily weather: sunny, cloudy or rain. Rain waters every bed free.
// Also rolls the next day's forecast so the calendar can show it.

'use strict';

var Weather = {
  roll: function () {
    var total = 0;
    for (var i = 0; i < WEATHER.length; i++) total += WEATHER[i].weight;
    var r = Math.random() * total;
    for (var j = 0; j < WEATHER.length; j++) {
      r -= WEATHER[j].weight;
      if (r <= 0) return WEATHER[j];
    }
    return WEATHER[0];
  },

  byId: function (id) {
    for (var i = 0; i < WEATHER.length; i++) if (WEATHER[i].id === id) return WEATHER[i];
    return WEATHER[0];
  },

  // Icon drawn in code: sun / cloud / rain cloud.
  drawIcon: function (ctx, weatherId, x, y, s) {
    if (weatherId === 'sunny') {
      ctx.fillStyle = '#f2a93b';
      ctx.beginPath(); ctx.arc(x, y, s * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f2a93b'; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42);
        ctx.lineTo(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = weatherId === 'rain' ? '#7d9bbd' : '#aab6c0';
      ctx.beginPath();
      ctx.arc(x - s * 0.18, y, s * 0.22, 0, Math.PI * 2);
      ctx.arc(x + s * 0.12, y - s * 0.08, s * 0.28, 0, Math.PI * 2);
      ctx.arc(x + s * 0.3, y + s * 0.04, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      if (weatherId === 'rain') {
        ctx.strokeStyle = '#4a7fb5'; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
        for (var d = 0; d < 3; d++) {
          var dx = x - s * 0.25 + d * s * 0.25;
          ctx.beginPath(); ctx.moveTo(dx, y + s * 0.3); ctx.lineTo(dx - s * 0.06, y + s * 0.48); ctx.stroke();
        }
      }
    }
  },
};
