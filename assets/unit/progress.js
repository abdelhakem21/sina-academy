/* Sina Language Academy - unit progress on the level pages */
(function () {
  'use strict';
  var NAMES = ['words', 'listen', 'grammar', 'pairs', 'spell', 'quiz'];

  function stars(level, unit) {
    try {
      var raw = localStorage.getItem('sina:u:oxford-discover:' + level + ':' + unit);
      var st = (JSON.parse(raw || '{}') || {}).stars || {};
      var n = 0;
      for (var i = 0; i < NAMES.length; i++) if (st[NAMES[i]]) n++;
      return n;
    } catch (e) { return 0; }
  }

  var cards = document.querySelectorAll('.ph-ox-unit');
  var done = 0, total = 0;
  Array.prototype.forEach.call(cards, function (card) {
    var link = card.querySelector('a.ph-ox-go');
    if (!link) return;
    var m = (link.getAttribute('href') || '').match(/l(\d+)\/unit-(\d+)\//);
    if (!m) return;
    total++;
    var n = stars(m[1], parseInt(m[2], 10));
    if (!n) return;
    var head = card.querySelector('.ph-ox-unit-head');
    if (head) {
      var el = document.createElement('span');
      el.className = 'ph-ox-stars';
      el.title = n + ' of ' + NAMES.length + ' stops done';
      el.setAttribute('aria-label', el.title);
      el.textContent = new Array(n + 1).join('\u2605') + new Array(NAMES.length - n + 1).join('\u2606');
      head.appendChild(el);
    }
    if (n === NAMES.length) { done++; card.classList.add('is-done'); }
  });

  var summary = document.querySelector('[data-progress-summary]');
  if (summary) {
    summary.textContent = done
      ? done + ' of ' + total + ' units finished in this level'
      : (total ? 'Start any unit below. Your stars are saved on this device.' : '');
  }

  /* hide placeholder links and worksheet links whose PDF is not there yet */
  Array.prototype.forEach.call(document.querySelectorAll('.ph-ox-unitlink--todo'), function (el) {
    el.remove();
  });
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    Array.prototype.forEach.call(document.querySelectorAll('a.ph-ox-unitlink[href$=".pdf"]'), function (a) {
      fetch(a.getAttribute('href'), { method: 'HEAD', cache: 'force-cache' })
        .then(function (r) { if (r.status === 404) a.remove(); })
        .catch(function () {});
    });
  }
})();
