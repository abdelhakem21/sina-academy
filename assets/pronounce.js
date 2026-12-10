/* Sina Language Academy - spoken pronunciation for phonics word cards.
   Adds a speaker badge to every .ph-word card and a Normal/Slow speed switch.
   Audio is pre-generated American English in assets/audio/ (one file per word per speed),
   so it works on any phone without a voice engine installed. */
(function () {
  'use strict';

  var script = document.currentScript;
  if (!script || !document.querySelector('.ph-words')) return;

  var AUDIO_BASE = new URL('audio/', script.src).href;
  var MODE_KEY = 'sina-speak-mode';
  var SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function slug(word) {
    return word.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function readMode() {
    try { return localStorage.getItem(MODE_KEY) === 'slow' ? 'slow' : 'normal'; } catch (e) { return 'normal'; }
  }

  function writeMode(m) {
    try { localStorage.setItem(MODE_KEY, m); } catch (e) {}
  }

  var style = document.createElement('style');
  style.textContent = [
    '.ph-word{position:relative;cursor:pointer;touch-action:manipulation}',
    '.ph-word-say{position:absolute;top:10px;right:10px;width:46px;height:46px;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.94);box-shadow:0 2px 10px rgba(0,0,0,.18);color:var(--ph-accent,var(--ph-ink));cursor:pointer;transition:transform .12s ease,background .12s ease}',
    '.ph-word-say svg{width:24px;height:24px;display:block}',
    '.ph-word:active .ph-word-say{transform:scale(.93)}',
    '.ph-word[data-say="on"] .ph-word-say{background:var(--ph-accent,var(--ph-ink));color:#fff}',
    '.ph-word[data-say="on"] .ph-word-say svg{animation:ph-say-pulse .9s ease-in-out infinite}',
    '@keyframes ph-say-pulse{0%,100%{opacity:1}50%{opacity:.4}}',
    '.ph-speak{display:flex;align-items:center;gap:10px;margin:0 0 16px;flex-wrap:wrap}',
    '.ph-speak-label{font-size:14px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ph-ink-2)}',
    '.ph-speak button{min-height:46px;padding:0 20px;border:2px solid var(--ph-line);border-radius:14px;background:#fff;color:var(--ph-ink);font:inherit;font-size:16px;font-weight:700;cursor:pointer;touch-action:manipulation}',
    '.ph-speak button[aria-pressed="true"]{background:var(--ph-accent,var(--ph-ink));border-color:var(--ph-accent,var(--ph-ink));color:#fff}',
    '.ph-word:focus-visible .ph-word-say,.ph-speak button:focus-visible{outline:3px solid var(--ph-ink);outline-offset:3px}',
    '@media (prefers-reduced-motion:reduce){.ph-word[data-say="on"] .ph-word-say svg{animation:none}}'
  ].join('');
  document.head.appendChild(style);

  /* ---- speed switch ---- */
  var switchEl = document.createElement('div');
  switchEl.className = 'ph-speak';
  switchEl.setAttribute('role', 'group');
  switchEl.setAttribute('aria-label', 'Pronunciation speed');
  switchEl.innerHTML = '<span class="ph-speak-label">Speed</span>' +
    '<button type="button" data-mode="normal">Normal</button>' +
    '<button type="button" data-mode="slow">Slow</button>';

  var switchButtons = switchEl.querySelectorAll('button');
  function paintSwitch() {
    var m = readMode();
    for (var i = 0; i < switchButtons.length; i++) {
      switchButtons[i].setAttribute('aria-pressed', switchButtons[i].getAttribute('data-mode') === m ? 'true' : 'false');
    }
  }
  for (var b = 0; b < switchButtons.length; b++) {
    switchButtons[b].addEventListener('click', function () {
      writeMode(this.getAttribute('data-mode'));
      paintSwitch();
      warm(this.getAttribute('data-mode'));
    });
  }
  paintSwitch();
  var wordsList = document.querySelector('.ph-words');
  wordsList.parentNode.insertBefore(switchEl, wordsList);

  /* ---- audio ---- */
  var cache = {};
  var playing = null;
  var currentCard = null;

  function urlFor(word, mode) {
    return AUDIO_BASE + slug(word) + '-' + mode + '.mp3';
  }

  function audioFor(url) {
    if (!cache[url]) {
      var a = new Audio();
      a.preload = 'auto';
      a.src = url;
      cache[url] = a;
    }
    return cache[url];
  }

  function stopAll() {
    for (var k in cache) {
      if (cache[k] !== playing && !cache[k].paused) cache[k].pause();
    }
    if (playing) {
      playing.pause();
      playing.currentTime = 0;
      playing = null;
    }
    if (currentCard) {
      currentCard.removeAttribute('data-say');
      currentCard = null;
    }
  }

  function clearCard(card) {
    if (card && card.getAttribute('data-say') === 'on') card.removeAttribute('data-say');
  }

  function voices() { try { return window.speechSynthesis.getVoices() || []; } catch (e) { return []; } }
  /* one clear, unhurried American voice everywhere the site speaks */
  var VOICE_PREF = ['Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Michelle',
                    'Microsoft Ana', 'Samantha', 'Ava', 'Allison', 'Susan', 'Microsoft Zira'];
  function pickVoice(want) {
    var vs = voices(), i, j, lang = want || 'en-US';
    var list = vs.filter(function (v) { return new RegExp('^' + lang.replace('-', '[-_]'), 'i').test(v.lang || ''); });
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
  try { if ('speechSynthesis' in window) window.speechSynthesis.getVoices(); } catch (e) {}

  function speakFallback(word, mode, card) {
    if (!('speechSynthesis' in window)) { clearCard(card); return; }
    var u = new SpeechSynthesisUtterance(word);
    var v = pickVoice('en-US');
    u.lang = v && v.lang ? v.lang : 'en-US';
    if (v) u.voice = v;
    u.rate = mode === 'slow' ? 0.6 : 0.85;
    u.pitch = 1;
    u.onend = u.onerror = function () { clearCard(card); };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  function play(card, word) {
    stopAll();
    var mode = readMode();
    var a = audioFor(urlFor(word, mode));
    playing = a;
    currentCard = card;
    card.setAttribute('data-say', 'on');
    a.onended = function () { if (currentCard === card) clearCard(card); };
    a.onerror = function () { clearCard(card); speakFallback(word, mode, card); };
    try { a.currentTime = 0; } catch (e) {}
    var p = a.play();
    if (p && p.catch) {
      p.catch(function () { clearCard(card); speakFallback(word, mode, card); });
    }
  }

  function warm(mode) {
    var cards = wordsList.querySelectorAll('.ph-word');
    for (var i = 0; i < cards.length; i++) {
      var t = cards[i].querySelector('.ph-word-text');
      if (t) audioFor(urlFor(t.textContent.trim(), mode));
    }
  }

  var cards = wordsList.querySelectorAll('.ph-word');
  for (var c = 0; c < cards.length; c++) {
    (function (card) {
      if (card.classList.contains('ph-word--empty')) return;
      var textEl = card.querySelector('.ph-word-text');
      if (!textEl) return;
      var word = textEl.textContent.trim();
      if (!word) return;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ph-word-say';
      btn.setAttribute('aria-label', 'Play the word ' + word);
      btn.innerHTML = SPEAKER;
      card.appendChild(btn);

      card.addEventListener('click', function (ev) {
        if (ev.target.closest && ev.target.closest('a')) return;
        play(card, word);
      });
      btn.addEventListener('click', function (ev) { ev.stopPropagation(); });
    })(cards[c]);
  }

  /* Preload both speeds for this page's four words once the page is idle. */
  var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 400); };
  idle(function () { warm('normal'); warm('slow'); });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopAll();
  });
})();
