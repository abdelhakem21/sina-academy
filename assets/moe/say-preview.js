/* Sina Language Academy - listen buttons for the Ministry unit pages.
   Adds a speaker button to every vocabulary word and a Listen button to the
   reading, using the same clear American voice as the rest of the site:
   US default, rate 0.85, default pitch. Nothing plays without a tap. */
(function () {
  'use strict';

  var box = document.querySelector('.moe-words');
  if (!box || !('speechSynthesis' in window)) return;
  if (document.body.getAttribute('data-moe-say') === 'on') return;
  document.body.setAttribute('data-moe-say', 'on');

  /* ---------- voice: same ranking as the rest of the site ---------- */
  var VOICE_PREF = ['Google UK English Female', 'Microsoft Libby', 'Microsoft Sonia', 'Microsoft Hazel', 'Kate', 'Serena', 'Daniel', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Michelle',
                    'Microsoft Ana', 'Samantha', 'Ava', 'Allison', 'Susan', 'Microsoft Zira'];
  function voices() { try { return window.speechSynthesis.getVoices() || []; } catch (e) { return []; } }
  function pickVoice(want) {
    var vs = voices(), i, j, lang = want || 'en-US';
    var list = vs.filter(function (v) { return new RegExp('^' + lang.replace('-', '[-_]'), 'i').test(v.lang || ''); });
    if (!list.length && lang !== 'en-US') list = vs.filter(function (v) { return /^en[-_]US/i.test(v.lang || ''); });   /* no UK voice on this device: quietly use the US one */
    if (!list.length) list = vs.filter(function (v) { return /^en/i.test(v.lang || ''); });
    for (i = 0; i < VOICE_PREF.length; i++) {
      for (j = 0; j < list.length; j++) {
        if ((list[j].name || '').indexOf(VOICE_PREF[i]) === 0) return list[j];
      }
    }
    for (j = 0; j < list.length; j++) {
      if (!/novelty|bells|bad news|bahh|jester|organ|whisper|albert|fred|ralph|zarvox|trinoids/i.test(list[j].name || '')) return list[j];
    }
    return list[0] || null;
  }
  try { window.speechSynthesis.getVoices(); } catch (e) {}

  var SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  /* ---------- styles ---------- */
  var style = document.createElement('style');
  style.textContent = [
    '.moe-say{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid #cfd8e4;border-radius:12px;background:#fff;color:#012351;font:inherit;font-size:.9rem;font-weight:800;cursor:pointer;touch-action:manipulation}',
    '.moe-say svg{width:18px;height:18px;display:block;flex:0 0 auto}',
    '.moe-say:active{transform:scale(.97)}',
    '.moe-say[aria-pressed="true"]{background:#012351;border-color:#012351;color:#fff}',
    '.moe-say:focus-visible{outline:3px solid #012351;outline-offset:2px}',
    '.moe-say--word{min-width:40px;min-height:40px;padding:0;border-radius:10px;margin:6px 0 0;vertical-align:middle}',
    '.moe-say--word svg{width:17px;height:17px}',
    '.moe-listen{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}',
    '.moe-listen-label{font-size:.72rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#566273}',
    '@media (max-width:640px){.moe-say--word{min-width:38px;min-height:38px;padding:0}.moe-say--word svg{width:15px;height:15px}}',
    '.moe-card{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,background-color .12s ease}.moe-card:active{transform:scale(.97);background:#fff6dd}.moe-card[aria-pressed="true"]{background:#fff6dd;border-color:#f3b64a!important}.moe-card:focus-visible{outline:3px solid #012351;outline-offset:2px}',
    '.moe-card .moe-word-art{background:transparent!important}',
    '.moe-accent{display:flex;align-items:center;gap:8px;margin:0 0 12px}.moe-accent span{font-size:.72rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#566273;margin-right:4px}.moe-accent button{min-height:40px;min-width:52px;border:1px solid #cfd8e4;border-radius:12px;background:#fff;color:#012351;font:inherit;font-weight:700}.moe-accent button[aria-pressed="true"]{background:#012351;border-color:#012351;color:#fff}',
    '@media print{.moe-say,.moe-listen{display:none!important}}'
  ].join('');
  document.head.appendChild(style);

  /* ---------- speaking ---------- */
  var current = null;
  function accent() { try { return localStorage.getItem('sina.accent') === 'uk' ? 'uk' : 'us'; } catch (e) { return 'us'; } }
  function setAccent(a) { try { localStorage.setItem('sina.accent', a); } catch (e) {} }
  var lastTap = 0;
  function stop() {
    try { window.speechSynthesis.cancel(); } catch (e) {}
    if (current) { current.setAttribute('aria-pressed', 'false'); current = null; }
    Array.prototype.forEach.call(document.querySelectorAll('.moe-say--word'), function (x) { x.setAttribute('aria-pressed', 'false'); });
  }
  function say(text, btn) {
    if (!text) return;
    stop();
    try {
      var u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, ' ').trim());
      var v = pickVoice(accent() === 'uk' ? 'en-GB' : 'en-US');
      u.lang = v && v.lang ? v.lang : 'en-US';
      if (v) u.voice = v;
      u.rate = 0.85; u.pitch = 1;
      current = btn || null;
      if (btn) btn.setAttribute('aria-pressed', 'true');
      u.onend = u.onerror = function () {
        if (btn) btn.setAttribute('aria-pressed', 'false');
        Array.prototype.forEach.call(document.querySelectorAll('.moe-say--word'), function (x) { x.setAttribute('aria-pressed', 'false'); });
        if (current === btn) current = null;
      };
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (btn) btn.setAttribute('aria-pressed', 'false');
    }
  }
  function button(label, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'moe-say' + (cls ? ' ' + cls : '');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = SPEAKER + (label ? '<span>' + label + '</span>' : '');
    return b;
  }

  /* ---------- 1. every vocabulary word ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.moe-words'), function (table) {
    Array.prototype.forEach.call(table.querySelectorAll('tbody tr'), function (row) {
      var cell = row.cells && row.cells[0];
      if (!cell || cell.querySelector('.moe-say--word')) return;
      var word = (cell.textContent || '').replace(/\s+/g, ' ').trim();
      if (!word || word.length > 60) return;
      var b = button('', 'moe-say--word');
      b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1;           /* the card is the control, the icon is its sign */
      var strong = cell.querySelector('strong'); if (strong) word = strong.textContent.replace(/\s+/g, ' ').trim();
      row.setAttribute('role', 'button'); row.setAttribute('tabindex', '0');
      row.setAttribute('aria-label', 'Hear ' + word); row.setAttribute('aria-pressed', 'false'); row.classList.add('moe-card');
      function play() {
        var n = Date.now(); if (n - lastTap < 450) return; lastTap = n;   /* a double tap plays once */
        say(word, row); b.setAttribute('aria-pressed', 'true');
      }
      row.addEventListener('click', play);
      row.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
      cell.appendChild(b);
    });
  });
  /* ---------- accent switch, remembered per device ---------- */
  var bar = document.createElement('div'); bar.className = 'moe-accent'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Accent');
  bar.innerHTML = '<span>Accent</span><button type="button" data-a="us">US</button><button type="button" data-a="uk">UK</button>';
  function paint() { Array.prototype.forEach.call(bar.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-a') === accent() ? 'true' : 'false'); }); }
  bar.addEventListener('click', function (e) { var a = e.target.closest('button'); if (!a) return; setAccent(a.getAttribute('data-a')); paint(); stop(); });
  paint(); box.parentNode.insertBefore(bar, box);

  /* ---------- 2. the reading ---------- */
  function englishLength(t) { return /[\u0600-\u06FF]/.test(t) ? 0 : t.trim().length; }
  var passage = null;
  var reading = document.getElementById('reading');
  if (reading) {
    var ps = reading.querySelectorAll('p');
    for (var i = 0; i < ps.length; i++) {
      if (englishLength(ps[i].textContent) >= 80) { passage = ps[i]; break; }
    }
  }
  if (!passage) {
    /* no reading section: take the longest piece of lesson text that is not an
       instruction line and not a note, so the button never reads "Read each word" */
    var best = 0;
    var INSTRUCTION = /^(read|tell|use|ask|say|write|listen|count|practise|practice|match|choose|circle|look|point|draw|complete|fill|work|discuss|talk|answer|repeat|name|try|copy|find|put|tick|underline|order|describe)\b/i;
    Array.prototype.forEach.call(document.querySelectorAll('main p'), function (el) {
      if (el.closest('.moe-practice, .moe-answers, .moe-note, .moe-lesson-note, .moe-listen, aside, .ph-u-nav, footer')) return;
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      var n = englishLength(t);
      if (n >= 70 && n > best && !INSTRUCTION.test(t)) { best = n; passage = el; }
    });
  }
  if (passage && !passage.parentNode.querySelector('.moe-listen')) {
    var wrap = document.createElement('div');
    wrap.className = 'moe-listen';
    var label = document.createElement('span');
    label.className = 'moe-listen-label';
    label.textContent = 'Listen';
    var rb = button('Read it to me');
    rb.setAttribute('aria-label', 'Listen to the reading');
    rb.addEventListener('click', function () { say(passage.textContent, rb); });
    wrap.appendChild(label);
    wrap.appendChild(rb);
    passage.parentNode.insertBefore(wrap, passage);
  }
})();
