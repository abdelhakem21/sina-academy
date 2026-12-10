/* Sina Language Academy - Ministry unit pages as tabs.
   One page, one zoom: the lesson sections become tabs under the unit hero so a
   student opens the part they want instead of scrolling the whole unit. The tab
   lives in the URL (#grammar), so a teacher can send a link straight to it and
   the back button works. Nothing inside a section is touched.

   A sixth tab for the presentation goes here once its shape is agreed; do not
   build it before then. */
(function () {
  'use strict';

  var LABELS = {
    vocabulary: ['Vocabulary', 'Words'],
    grammar: ['Grammar', 'Grammar'],
    reading: ['Reading', 'Reading'],
    writing: ['Writing', 'Writing'],
    checks: ['Checks', 'Checks']
  };

  var sections = Array.prototype.filter.call(
    document.querySelectorAll('main section.ph-u-sec'),
    function (s) { return s.id && LABELS[s.id]; }
  );
  if (sections.length < 2) return;

  /* the unit picture belongs with the reading it illustrates */
  var art = document.querySelector('.hello-hero-art');
  var reading = document.getElementById('reading');
  if (art && reading && !reading.contains(art)) reading.insertBefore(art, reading.firstChild);

  var style = document.createElement('style');
  style.textContent = [
    '.moe-tabs{display:flex;gap:6px;margin:0 0 16px;padding:8px 0;background:var(--ph-canvas,#f7f8fa);border-bottom:1px solid #dfe5ee}',
    '.moe-tab{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 4px;border:1px solid #dfe5ee;border-radius:12px;background:#fff;color:#012351;text-decoration:none;font-weight:800;font-size:12px;letter-spacing:-.01em;line-height:1.1;text-align:center;white-space:nowrap;touch-action:manipulation}',
    '.moe-tab .long{display:none}',
    '.moe-tab .short{display:inline}',
    '.moe-tab[aria-selected="true"]{background:#012351;border-color:#012351;color:#fff}',
    '.moe-tab:focus-visible{outline:3px solid #012351;outline-offset:2px}',
    '.moe-tabpanel[hidden]{display:none!important}',
    '.ph-u-sec{scroll-margin-top:72px}',
    '.moe-tabs-on .hello-path{display:none}',
    '@media (max-width:380px){.moe-tabs{overflow-x:auto;-webkit-overflow-scrolling:touch}.moe-tab{flex:0 0 auto;padding:0 10px}}',
    '@media (min-width:620px){.moe-tabs{gap:8px}.moe-tab{flex:0 0 auto;padding:0 18px;font-size:14.5px;letter-spacing:0}.moe-tab .long{display:inline}.moe-tab .short{display:none}}',
    '@media print{.moe-tabs{display:none}.moe-tabpanel[hidden]{display:block!important}}'
  ].join('');
  document.head.appendChild(style);

  var bar = document.createElement('nav');
  bar.className = 'moe-tabs';
  bar.setAttribute('role', 'tablist');
  bar.setAttribute('aria-label', 'Lesson sections');

  var links = {};
  sections.forEach(function (sec) {
    sec.classList.add('moe-tabpanel');
    sec.setAttribute('role', 'tabpanel');
    var pair = LABELS[sec.id];
    var a = document.createElement('a');
    a.className = 'moe-tab';
    a.href = '#' + sec.id;
    a.setAttribute('role', 'tab');
    a.setAttribute('id', 'tab-' + sec.id);
    a.setAttribute('aria-controls', sec.id);
    a.innerHTML = '<span class="long">' + pair[0] + '</span><span class="short">' + pair[1] + '</span>';
    sec.setAttribute('aria-labelledby', a.id);
    a.addEventListener('click', function (e) {
      e.preventDefault();
      show(sec.id, true);
    });
    bar.appendChild(a);
    links[sec.id] = a;
  });

  var hero = document.querySelector('.hello-hero');
  if (hero && hero.parentNode) hero.parentNode.insertBefore(bar, hero.nextSibling);
  else document.querySelector('main').insertBefore(bar, document.querySelector('main').firstChild);
  document.body.classList.add('moe-tabs-on');

  var first = sections[0].id;
  function show(id, push) {
    if (!links[id]) id = first;
    sections.forEach(function (sec) {
      var on = sec.id === id;
      sec.hidden = !on;
      links[sec.id].setAttribute('aria-selected', on ? 'true' : 'false');
      links[sec.id].setAttribute('tabindex', on ? '0' : '-1');
    });
    if (push && location.hash !== '#' + id) {
      location.hash = id;            /* the back button walks the tabs */
      return;
    }
    /* land the section under the sticky bar, never behind it */
    if (location.hash || push) {
      var sec = document.getElementById(id);
      var y = sec.getBoundingClientRect().top + window.pageYOffset - 8;
      window.scrollTo(0, Math.max(0, y));
    }
  }

  window.addEventListener('hashchange', function () {
    show((location.hash || '').replace('#', ''), false);
  });

  show((location.hash || '').replace('#', ''), false);
})();
