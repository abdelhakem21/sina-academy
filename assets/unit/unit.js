/* Sina Language Academy - unit experience */
(function () {

    /* The stage register for a page that does not declare one. The shell reads it
       for the card radius and depth, so a Primary 4 unit page is not dressed as a
       Primary 1 one. Nothing else on the page depends on it. */
    (function () {
        var b = document.body;
        if (!b || b.getAttribute('data-stage')) return;
        var p = location.pathname, m, st = 'brand';
        if (/(^|\/)kg[12]\//.test(p)) st = 'kg';
        else if ((m = p.match(/\/primary-([1-6])\//))) st = (+m[1] <= 3) ? 'primary-lower' : 'primary-upper';
        else if (/\/prep-[1-3]\//.test(p)) st = 'prep';
        else if (/\/courses\/phonics\//.test(p)) st = 'kg';
        else if (/\/courses\/oxford-discover\//.test(p)) {
            m = p.match(/\/l([1-6])[-\/]/) || p.match(/level-([1-6])\.html/);
            st = m ? ((+m[1] <= 3) ? 'primary-lower' : 'primary-upper') : 'primary-lower';
        } else if (/\/courses\/(levels|grammar|og)\//.test(p)) st = 'adult';
        b.setAttribute('data-stage', st);
    })();  'use strict';
  var D = JSON.parse(document.getElementById('unit-data').textContent);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SPEAKER = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M16 8a5 5 0 0 1 0 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var KEY = 'sina:u:' + D.course + ':' + D.level + ':' + D.unit;

  /* ---------- store ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  state.stars = state.stars || {};
  state.seen = state.seen || [];
  function floatStar() {
    var el = document.createElement('div');
    el.className = 'float-star';
    el.textContent = '+1 \u2605';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1200);
  }
  function star(name) {
    var isNew = !state.stars[name];
    state.stars[name] = true; save(state); paint();
    if (isNew) { floatStar(); try { sndWin(); } catch (e) {} try { confetti(28); } catch (e) {} }
  }

  /* ---------- voice ---------- */
  var accent = 'US';
  try { accent = localStorage.getItem('sina:accent') || 'US'; } catch (e) {}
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
  function say(text) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      var want = accent === 'UK' ? 'en-GB' : 'en-US';
      u.lang = want;
      var v = pickVoice(want);
      if (v) { u.voice = v; u.lang = v.lang || want; }
      u.rate = 0.85; u.pitch = 1;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  if ('speechSynthesis' in window) { window.speechSynthesis.onvoiceschanged = function () {}; }
  function paintAccent() {
    $$('[data-acc]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-acc') === accent); });
  }
  $$('[data-acc]').forEach(function (b) {
    b.addEventListener('click', function () {
      accent = b.getAttribute('data-acc');
      try { localStorage.setItem('sina:accent', accent); } catch (e) {}
      paintAccent(); say(D.title);
    });
  });
  paintAccent();

  /* ---------- sound ---------- */
  var ac = null;
  function tone(f, d, type, vol) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      g.gain.value = vol || 0.06;
      o.connect(g); g.connect(ac.destination); o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
      o.stop(ac.currentTime + d);
    } catch (e) {}
  }
  function sndOk() { tone(660, .1); setTimeout(function () { tone(990, .14); }, 95); }
  function sndNo() { tone(200, .18, 'triangle', .05); }
  function sndWin() { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, .16); }, i * 110); }); }

  /* ---------- helpers ---------- */
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var COLORS = ['#ff6b6b', '#2ec4b6', '#4ea3d6', '#78c043', '#8e6bd6', '#ffb703', '#e0679b', '#3aa7a0'];
  function confetti(n) {
    var box = document.createElement('div');
    box.className = 'confetti';
    for (var i = 0; i < (n || 60); i++) {
      var b = document.createElement('i');
      b.style.left = Math.random() * 100 + 'vw';
      b.style.top = '-30px';
      b.style.background = COLORS[i % COLORS.length];
      b.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
      b.style.animationDelay = (Math.random() * .5) + 's';
      box.appendChild(b);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3600);
  }

  /* ---------- progress ---------- */
  var STOPS = ['words', 'listen', 'grammar', 'pairs', 'spell', 'quiz'];
  function paint() {
    var n = STOPS.filter(function (s) { return state.stars[s]; }).length;
    $$('.stop').forEach(function (el) {
      var s = el.getAttribute('data-stop');
      el.classList.toggle('is-done', !!state.stars[s]);
    });
    var firstOpen = STOPS.filter(function (s) { return !state.stars[s]; })[0];
    $$('.stop').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-stop') === firstOpen);
    });
    var mini = $('#starCount'); if (mini) mini.textContent = n + '/6';
    var album = $('#album');
    if (album && !album.childElementCount) {
      var LABEL = { words: 'Words', listen: 'Listen', grammar: 'Grammar', pairs: 'Pairs', spell: 'Spell', quiz: 'Quiz' };
      STOPS.forEach(function (k) {
        var cell = document.createElement('span');
        cell.className = 'album__slot';
        cell.setAttribute('data-slot', k);
        cell.innerHTML = '<i>\u2605</i>' + LABEL[k];
        album.appendChild(cell);
      });
    }
    $$('.album__slot').forEach(function (cell) {
      cell.classList.toggle('is-on', !!state.stars[cell.getAttribute('data-slot')]);
    });
    var badge = $('#finishBadge');
    if (badge) badge.hidden = n < 6;
    var ft = $('#finishMsg');
    if (ft) {
      ft.textContent = n === 6 ? 'You finished the whole unit. Show your teacher!' :
        n >= 4 ? 'Great work. ' + (6 - n) + ' more to go.' : 'You are on your way. Keep going!';
    }
  }

  /* ---------- word cards ---------- */
  var words = D.words || [];
  var grid = $('#wgrid');
  if (grid) {
    words.forEach(function (w, i) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'wcard';
      card.style.animationDelay = (i * 45) + 'ms';
      var TINTS = ['#ffd3bd', '#bdeee6', '#c9e2fb', '#d6f0bd', '#ded0fa', '#ffe4a3', '#fbc9dd', '#c3ecf0'];
      var pic = w.img
        ? '<div class="wcard__pic" style="--tint:' + TINTS[i % TINTS.length] + '"><img src="' + w.img + '" alt="' + w.word + '" loading="lazy"></div>'
        : '<div class="wcard__pic wcard__pic--none" style="--tint:' + TINTS[i % TINTS.length] + '"><span class="letter" style="color:' + COLORS[i % COLORS.length] + '">' + w.word.charAt(0).toUpperCase() + '</span></div>';
      card.innerHTML =
        '<div class="wcard__in">' +
          '<div class="wcard__face wcard__face--front">' +
            '<span class="tap-hint">tap</span>' +
            '<button class="say" type="button" aria-label="Hear ' + w.word + '">' + SPEAKER + '</button>' +
            pic +
            '<p class="wcard__word">' + w.word + '</p>' +
            '<p class="wcard__ar ar">' + (w.ar || '') + '</p>' +
          '</div>' +
          '<div class="wcard__face wcard__face--back">' +
            '<span class="wcard__badge">meaning</span>' +
            '<p class="wcard__word">' + w.word + '</p>' +
            (w.ar ? '<p class="wcard__arback ar">' + w.ar + '</p>' : '') +
            '<p class="wcard__def">' + (w.def || '') + '</p>' +
            (w.ex ? '<p class="wcard__ex">' + w.ex + '</p>' : '') +
          '</div>' +
        '</div>';
      card.addEventListener('click', function (e) {
        if (e.target.closest('.say')) { e.stopPropagation(); say(w.word); return; }
        card.classList.toggle('is-flip');
        tone(520, .06, 'sine', .03);
        if (state.seen.indexOf(w.word) < 0) {
          state.seen.push(w.word);
          if (state.seen.length >= words.length) { star('words'); confetti(40); sndWin(); }
          save(state);
        }
      });
      grid.appendChild(card);
    });
  }
  $$('[data-say]').forEach(function (el) {
    el.addEventListener('click', function () { say(el.getAttribute('data-say')); });
  });

  /* ---------- listen & find ---------- */
  (function () {
    var host = $('#listen');
    if (!host) return;
    var pool = words.filter(function (w) { return w.img; });
    if (pool.length < 4) pool = words.slice();
    var extra = (D.moreWords || []).map(function (w) { return { word: w.word, ar: w.ar }; });
    if (pool.length < 4) pool = pool.concat(extra).slice(0, 6);
    var ROUNDS = Math.min(6, Math.max(3, pool.length));
    var hasPics = pool.some(function (w) { return w.img; });
    var round = 0, right = 0, target = null, locked = false;
    var qEl = $('#lq'), gridEl = $('#pickgrid'), fbEl = $('#lfb'), progEl = $('#lprog'), countEl = $('#lcount');

    function tile(w) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick';
      b.innerHTML = w.img
        ? '<img src="' + w.img + '" alt="' + w.word + '">'
        : '<span class="pick__word">' + w.word + '</span>';
      b.addEventListener('click', function () {
        if (locked) return;
        if (w.word === target.word) {
          locked = true; right++;
          b.classList.add('is-ok'); sndOk();
          fbEl.className = 'fb ok';
          fbEl.textContent = 'Yes! ' + target.word + ' — ' + (target.ar || '');
          $$('.pick', gridEl).forEach(function (x) { if (x !== b) x.classList.add('is-off'); });
          setTimeout(next, 1150);
        } else {
          b.classList.add('is-no'); sndNo();
          fbEl.className = 'fb no';
          fbEl.textContent = 'That is ' + w.word + '. Listen again and try.';
          setTimeout(function () { b.classList.remove('is-no'); }, 700);
        }
      });
      return b;
    }
    function next() {
      if (round >= ROUNDS) { finish(); return; }
      round++; locked = false;
      fbEl.textContent = ''; fbEl.className = 'fb';
      target = pool[Math.floor(Math.random() * pool.length)];
      var others = shuffle(pool.filter(function (w) { return w !== target; })).slice(0, 3);
      var opts = shuffle([target].concat(others));
      gridEl.innerHTML = '';
      opts.forEach(function (w) { gridEl.appendChild(tile(w)); });
      qEl.innerHTML = (hasPics ? 'Tap the picture you hear' : 'Tap the word you hear') +
        '<small>Round ' + round + ' of ' + ROUNDS + '</small>';
      countEl.textContent = right + ' right';
      progEl.style.width = ((round - 1) / ROUNDS * 100) + '%';
      setTimeout(function () { say(target.word); }, 260);
    }
    function finish() {
      progEl.style.width = '100%';
      qEl.innerHTML = 'Well done!<small>You found ' + right + ' of ' + ROUNDS + '</small>';
      fbEl.className = 'fb ok';
      fbEl.textContent = right >= ROUNDS - 1 ? 'Super listening!' : 'Good try. Play again for more stars.';
      gridEl.innerHTML = '';
      if (right >= ROUNDS - 1) { star('listen'); confetti(50); sndWin(); }
      var again = document.createElement('button');
      again.type = 'button'; again.className = 'u-btn u-btn--gold u-btn--sm'; again.textContent = 'Play again';
      again.style.margin = '16px auto 0';
      again.addEventListener('click', function () { again.remove(); round = 0; right = 0; next(); });
      gridEl.parentNode.appendChild(again);
    }
    var playBtn = $('#lplay');
    if (playBtn) playBtn.addEventListener('click', function () { if (target) say(target.word); });
    next();
  })();

  /* ---------- grammar mini game ---------- */
  (function () {
    var host = $('#gapq');
    if (!host) return;
    var qs = (D.questions || []).filter(function (q) { return q.skill === 'grammar'; });
    if (!qs.length) qs = (D.questions || []).slice(0, 3);
    qs = qs.slice(0, 4);
    var i = 0, ok = 0;
    var sentEl = $('#gapsent'), optsEl = $('#gapopts'), fbEl = $('#gapfb'), countEl = $('#gapcount');

    function render() {
      if (i >= qs.length) {
        sentEl.textContent = 'You did it! ' + ok + ' of ' + qs.length;
        optsEl.innerHTML = ''; fbEl.textContent = '';
        if (ok >= qs.length - 1) { star('grammar'); confetti(50); sndWin(); }
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'u-btn u-btn--gold u-btn--sm'; b.textContent = 'Play again';
        b.addEventListener('click', function () { b.remove(); i = 0; ok = 0; render(); });
        optsEl.appendChild(b);
        return;
      }
      var q = qs[i];
      countEl.textContent = (i + 1) + ' of ' + qs.length;
      sentEl.innerHTML = q.prompt.replace(/___/g, '<span style="color:#e0679b">___</span>');
      fbEl.textContent = ''; fbEl.className = 'fb';
      optsEl.innerHTML = '';
      q.options.forEach(function (opt, idx) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'gapq__opt'; b.textContent = opt;
        b.addEventListener('click', function () {
          $$('.gapq__opt', optsEl).forEach(function (x) { x.disabled = true; });
          if (idx === q.answer) {
            b.classList.add('is-ok'); ok++; sndOk();
            fbEl.className = 'fb ok'; fbEl.textContent = q.reason || 'Correct!';
          } else {
            b.classList.add('is-no'); sndNo();
            $$('.gapq__opt', optsEl)[q.answer].classList.add('is-ok');
            fbEl.className = 'fb no'; fbEl.textContent = q.reason || ('The answer is ' + q.options[q.answer] + '.');
          }
          setTimeout(function () { i++; render(); }, 1500);
        });
        optsEl.appendChild(b);
      });
    }
    render();
  })();

  /* ---------- picture pairs ---------- */
  (function () {
    var host = $('#pairgrid');
    if (!host) return;
    var picks = words.slice(0, 8);
    var deck = [];
    picks.forEach(function (w, i) {
      deck.push({ k: w.word, type: 'pic', w: w, c: COLORS[i % COLORS.length] });
      deck.push({ k: w.word, type: 'word', w: w, c: COLORS[i % COLORS.length] });
    });
    var movesEl = $('#pmoves'), foundEl = $('#pfound'), winEl = $('#pwin');
    var open = [], done = 0, moves = 0, lock = false;
    function build() {
      host.innerHTML = ''; open = []; done = 0; moves = 0; lock = false;
      movesEl.textContent = '0'; foundEl.textContent = '0 / ' + picks.length;
      winEl.hidden = true;
      shuffle(deck).forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'pair'; b.setAttribute('aria-label', 'card');
        var front = c.type === 'pic'
          ? (c.w.img ? '<img src="' + c.w.img + '" alt="' + c.w.word + '">'
                     : '<span class="pair__ar ar">' + (c.w.ar || c.w.word) + '</span>')
          : '<span>' + c.w.word + '</span>';
        b.innerHTML = '<div class="pair__in">' +
          '<div class="pair__f pair__f--back">?</div>' +
          '<div class="pair__f pair__f--front">' + front + '</div></div>';
        b.addEventListener('click', function () {
          if (lock || b.classList.contains('is-open') || b.classList.contains('is-done')) return;
          b.classList.add('is-open'); tone(600, .06, 'sine', .03);
          open.push({ el: b, k: c.k });
          if (open.length === 2) {
            moves++; movesEl.textContent = moves;
            if (open[0].k === open[1].k) {
              open.forEach(function (o) { o.el.classList.add('is-done'); });
              open = []; done++; foundEl.textContent = done + ' / ' + picks.length; sndOk();
              if (done === picks.length) {
                sndWin(); confetti(60); star('pairs');
                winEl.hidden = false;
                $('#pwinmsg').textContent = 'All pairs found in ' + moves + ' moves!';
              }
            } else {
              lock = true; sndNo();
              setTimeout(function () {
                open.forEach(function (o) { o.el.classList.remove('is-open'); });
                open = []; lock = false;
              }, 750);
            }
          }
        });
        host.appendChild(b);
      });
    }
    var again = $('#pairs-again');
    if (again) again.addEventListener('click', build);
    build();
  })();

  /* ---------- quiz ---------- */
  (function () {
    var host = $('#quiz');
    if (!host) return;
    var qs = D.questions || [];
    var i = 0, ok = 0;
    var numEl = $('#qnum'), textEl = $('#qtext'), optsEl = $('#qopts'), whyEl = $('#qwhy'),
        nextEl = $('#qnext'), endEl = $('#qend'), progEl = $('#qprog');
    function render() {
      if (i >= qs.length) { end(); return; }
      var q = qs[i];
      numEl.textContent = 'Question ' + (i + 1) + ' of ' + qs.length;
      progEl.style.width = (i / qs.length * 100) + '%';
      textEl.textContent = q.prompt;
      whyEl.className = 'qwhy'; whyEl.textContent = '';
      nextEl.className = 'qnext';
      optsEl.innerHTML = '';
      var order = shuffle(q.options.map(function (o, idx) { return { o: o, idx: idx }; }));
      order.forEach(function (item, n) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'qopt';
        b.innerHTML = '<span class="qopt__k">' + String.fromCharCode(65 + n) + '</span><span>' + item.o + '</span>';
        b.addEventListener('click', function () {
          $$('.qopt', optsEl).forEach(function (x) { x.disabled = true; });
          if (item.idx === q.answer) { b.classList.add('is-ok'); ok++; sndOk(); }
          else {
            b.classList.add('is-no'); sndNo();
            $$('.qopt', optsEl).forEach(function (x, xi) {
              if (order[xi].idx === q.answer) x.classList.add('is-ok');
            });
          }
          whyEl.textContent = q.reason || '';
          whyEl.className = 'qwhy is-on';
          nextEl.className = 'qnext is-on';
        });
        optsEl.appendChild(b);
      });
    }
    function end() {
      progEl.style.width = '100%';
      $('#quizbody').style.display = 'none';
      endEl.className = 'qend is-on';
      var stars = ok >= qs.length ? 3 : ok >= qs.length - 2 ? 2 : 1;
      $('#qendstars').textContent = ['★', '★', '★'].map(function (s, n) { return n < stars ? s : '☆'; }).join('');
      $('#qendbig').textContent = ok + ' of ' + qs.length + ' right';
      $('#qendmsg').textContent = stars === 3 ? 'Perfect! You know this unit.' : stars === 2 ? 'Very good. Look again at the ones you missed.' : 'Good start. Try the words once more, then play again.';
      if (stars >= 2) { star('quiz'); confetti(70); sndWin(); }
    }
    nextEl.addEventListener('click', function () { i++; render(); });
    $('#qagain').addEventListener('click', function () {
      i = 0; ok = 0; $('#quizbody').style.display = '';
      endEl.className = 'qend'; render();
    });
    render();
  })();

  /* ---------- build the word ---------- */
  (function () {
    var host = $('#sptiles');
    if (!host) return;
    var clean = words.filter(function (w) { return w.word && /^[A-Za-z]{3,10}$/.test(w.word); });
    if (!clean.length) clean = words.filter(function (w) { return w.word && /^[A-Za-z]+$/.test(w.word); });
    if (!clean.length) { host.parentNode.parentNode.remove(); return; }
    var picked = [], usedLen = {};
    shuffle(clean).forEach(function (w) {
      if (picked.length < 4 && !usedLen[w.word.length]) { usedLen[w.word.length] = 1; picked.push(w); }
    });
    shuffle(clean).forEach(function (w) { if (picked.length < 4 && picked.indexOf(w) < 0) picked.push(w); });
    var chosen = picked.sort(function (a, b) { return a.word.length - b.word.length; });
    var ROUNDS = chosen.length;
    var qEl = $('#spq'), slotsEl = $('#spslots'), fbEl = $('#spfb'), progEl = $('#spprog'), countEl = $('#spcount');
    var round = 0, right = 0, target = null, typed = [];

    function paintSlots() {
      slotsEl.innerHTML = '';
      target.word.split('').forEach(function (ch, i) {
        var s = document.createElement('span');
        s.className = 'spell__slot' + (typed[i] ? ' is-fill' : '');
        s.textContent = typed[i] || '';
        slotsEl.appendChild(s);
      });
    }
    function buildTiles() {
      var letters = target.word.split('');
      var bag = letters.slice();
      var add = Math.min(3, Math.max(2, Math.round(letters.length / 3)));
      var abc = 'abcdefghijklmnopqrstuvwxyz';
      for (var i = 0; i < add; i++) bag.push(abc.charAt(Math.floor(Math.random() * 26)));
      host.innerHTML = '';
      shuffle(bag).forEach(function (ch) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'spell__tile'; b.textContent = ch;
        b.addEventListener('click', function () {
          if (!target || typed.length >= target.word.length || b.disabled) return;
          var want = target.word.charAt(typed.length);
          if (ch === want) {
            typed.push(ch); sndOk(); paintSlots();
            b.classList.add('is-used'); b.disabled = true; say(ch);
            fbEl.className = 'fb'; fbEl.textContent = '';
            if (typed.length === target.word.length) {
              right++; sndWin();
              fbEl.className = 'fb ok';
              fbEl.textContent = 'Yes! ' + target.word + ' \u2014 ' + (target.ar || '');
              setTimeout(function () { say(target.word); }, 380);
              setTimeout(next, 1600);
            }
          } else {
            sndNo();
            b.classList.add('is-no');
            setTimeout(function () { b.classList.remove('is-no'); }, 500);
            fbEl.className = 'fb no'; fbEl.textContent = 'Not that one. Listen again and try.';
          }
        });
        host.appendChild(b);
      });
    }
    function next() {
      if (round >= ROUNDS) { finish(); return; }
      target = chosen[round]; typed = []; round++;
      countEl.textContent = round + ' of ' + ROUNDS;
      progEl.style.width = ((round - 1) / ROUNDS * 100) + '%';
      fbEl.className = 'fb'; fbEl.textContent = '';
      qEl.innerHTML = 'Tap the letters you hear<small>' + target.word.length + ' letters</small>';
      paintSlots(); buildTiles();
      setTimeout(function () { say(target.word); }, 260);
    }
    function finish() {
      progEl.style.width = '100%';
      qEl.innerHTML = 'Well done!<small>You built ' + right + ' of ' + ROUNDS + ' words</small>';
      slotsEl.innerHTML = ''; host.innerHTML = '';
      fbEl.className = 'fb ok';
      fbEl.textContent = right >= ROUNDS - 1 ? 'Great spelling!' : 'Good try. Play again for more stars.';
      if (right >= ROUNDS - 1) { star('spell'); confetti(50); sndWin(); }
      var again = document.createElement('button');
      again.type = 'button'; again.className = 'u-btn u-btn--gold u-btn--sm'; again.textContent = 'Play again';
      again.style.margin = '16px auto 0';
      again.addEventListener('click', function () {
        again.remove(); round = 0; right = 0;
        chosen = shuffle(chosen);
        next();
      });
      host.parentNode.appendChild(again);
    }
    var playBtn = $('#spplay');
    if (playBtn) playBtn.addEventListener('click', function () { if (target) say(target.word); });
    next();
  })();

  paint();
})();
