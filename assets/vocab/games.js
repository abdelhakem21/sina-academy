/* Sina Language Academy - picture vocabulary games.
   One content set (the words of the unit) and five games built from it:
   Picture match, Memory, Picture quiz, Word puzzle, Slide puzzle.
   No libraries, no network: works on a phone and in class offline. */
(function () {
  'use strict';

  var dataEl = document.getElementById('vocab-data');
  var host = document.getElementById('game-host');
  if (!dataEl || !host) return;

  var DATA = JSON.parse(dataEl.textContent);
  var WORDS = (DATA.words || []).slice();
  var bar = document.querySelector('[data-game-bar]');
  var tabs = bar ? bar.querySelectorAll('[data-game]') : [];
  var started = false;

  /* ---------- small helpers ---------- */

  function shuffle(list) {
    var a = list.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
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

  function speak(word) {
    if (!window.speechSynthesis) return;
    try {
      var u = new SpeechSynthesisUtterance(word);
      var v = pickVoice('en-US');
      u.lang = v && v.lang ? v.lang : 'en-US';
      if (v) u.voice = v;
      u.rate = 0.85; u.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { /* no voice on this device */ }
  }

  function clear() {
    while (host.firstChild) host.removeChild(host.firstChild);
  }

  function panel(extraClass) {
    var p = el('div', 'ph-game-panel' + (extraClass ? ' ' + extraClass : ''));
    return p;
  }

  function bar_row() {
    var row = el('div', 'ph-game-bar-row');
    return row;
  }

  function sayBtn(word) {
    var b = el('button', 'ph-game-say');
    b.type = 'button';
    b.setAttribute('aria-label', 'Hear the word ' + word);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    b.addEventListener('click', function (e) { e.stopPropagation(); speak(word); });
    return b;
  }

  function progress(text) {
    return el('p', 'ph-game-score', text);
  }

  /* ---------- 1. Picture match ---------- */

  function gameMatch() {
    var set = shuffle(WORDS).slice(0, 8);
    var p = panel();
    var head = el('div', 'ph-game-head');
    head.appendChild(el('h3', null, 'Picture match'));
    head.appendChild(el('p', 'ph-game-hint', 'Tap a picture, then tap the word that names it.'));
    p.appendChild(head);

    var score = progress('0 of ' + set.length + ' matched');
    var done = 0, pickedPic = null, locked = false;

    var board = el('div', 'ph-match');
    var left = el('div', 'ph-match-col');
    var right = el('div', 'ph-match-col');

    shuffle(set).forEach(function (w) {
      var cell = el('button', 'ph-match-item ph-match-pic');
      cell.type = 'button';
      var img = el('img');
      img.src = w.img; img.alt = w.word; img.loading = 'lazy';
      cell.appendChild(img);
      cell.dataset.word = w.word;
      cell.addEventListener('click', function () {
        if (locked || cell.classList.contains('ok')) return;
        if (pickedPic) pickedPic.classList.remove('picked');
        pickedPic = cell;
        cell.classList.add('picked');
      });
      left.appendChild(cell);
    });

    shuffle(set).forEach(function (w) {
      var cell = el('button', 'ph-match-item ph-match-word', w.word);
      cell.type = 'button';
      cell.dataset.word = w.word;
      cell.addEventListener('click', function () {
        if (locked || cell.classList.contains('ok')) return;
        if (!pickedPic) { cell.classList.add('nudge'); setTimeout(function () { cell.classList.remove('nudge'); }, 400); return; }
        if (cell.dataset.word === pickedPic.dataset.word) {
          cell.classList.add('ok'); pickedPic.classList.add('ok'); pickedPic.classList.remove('picked');
          speak(cell.dataset.word);
          pickedPic = null; done++;
          score.textContent = done + ' of ' + set.length + ' matched';
          if (done === set.length) {
            score.textContent = 'All matched. Well done!';
            var again = el('button', 'ph-game-btn', 'Play again');
            again.type = 'button';
            again.addEventListener('click', gameMatch);
            p.appendChild(again);
          }
        } else {
          locked = true;
          cell.classList.add('bad'); pickedPic.classList.add('bad');
          var pic = pickedPic;
          setTimeout(function () {
            cell.classList.remove('bad'); pic.classList.remove('bad', 'picked');
            pickedPic = null; locked = false;
          }, 650);
        }
      });
      right.appendChild(cell);
    });

    board.appendChild(left); board.appendChild(right);
    p.appendChild(score);
    p.appendChild(board);
    clear(); host.appendChild(p);
  }

  /* ---------- 2. Memory ---------- */

  function gameMemory() {
    var set = shuffle(WORDS).slice(0, 6);
    var cards = [];
    set.forEach(function (w) {
      cards.push({ word: w.word, kind: 'pic', img: w.img });
      cards.push({ word: w.word, kind: 'word' });
    });
    cards = shuffle(cards);

    var p = panel();
    var head = el('div', 'ph-game-head');
    head.appendChild(el('h3', null, 'Memory'));
    head.appendChild(el('p', 'ph-game-hint', 'Turn two cards. Find the picture and its word.'));
    p.appendChild(head);

    var score = progress('0 of ' + set.length + ' pairs');
    var open = [], lock = false, found = 0;
    var grid = el('div', 'ph-memory');

    cards.forEach(function (c) {
      var card = el('button', 'ph-memory-card');
      card.type = 'button';
      var inner = el('span', 'ph-memory-inner');
      var front = el('span', 'ph-memory-front', '?');
      var back = el('span', 'ph-memory-back');
      if (c.kind === 'pic') {
        var img = el('img'); img.src = c.img; img.alt = ''; img.loading = 'lazy';
        back.appendChild(img);
      } else {
        back.appendChild(el('span', 'ph-memory-word', c.word));
      }
      inner.appendChild(front); inner.appendChild(back);
      card.appendChild(inner);
      card.dataset.word = c.word;
      card.addEventListener('click', function () {
        if (lock || card.classList.contains('open') || card.classList.contains('ok')) return;
        card.classList.add('open');
        speak(c.word);
        open.push(card);
        if (open.length === 2) {
          if (open[0].dataset.word === open[1].dataset.word) {
            open[0].classList.add('ok'); open[1].classList.add('ok');
            open = []; found++;
            score.textContent = found + ' of ' + set.length + ' pairs';
            if (found === set.length) {
              score.textContent = 'All pairs found. Well done!';
              var again = el('button', 'ph-game-btn', 'Play again');
              again.type = 'button';
              again.addEventListener('click', gameMemory);
              p.appendChild(again);
            }
          } else {
            lock = true;
            var pair = open;
            setTimeout(function () {
              pair.forEach(function (c2) { c2.classList.remove('open'); });
              open = []; lock = false;
            }, 850);
          }
        }
      });
      grid.appendChild(card);
    });

    p.appendChild(score);
    p.appendChild(grid);
    clear(); host.appendChild(p);
  }

  /* ---------- 3. Picture quiz ---------- */

  function gameQuiz() {
    var set = shuffle(WORDS).slice(0, 8);
    var p = panel();
    var head = el('div', 'ph-game-head');
    head.appendChild(el('h3', null, 'Picture quiz'));
    head.appendChild(el('p', 'ph-game-hint', 'Look at the picture. Tap the right word.'));
    p.appendChild(head);

    var score = progress('0 / 0');
    p.appendChild(score);
    var body = el('div', 'ph-quiz-body');
    p.appendChild(body);
    clear(); host.appendChild(p);

    var i = 0, right = 0;

    function ask() {
      while (body.firstChild) body.removeChild(body.firstChild);
      if (i >= set.length) {
        body.appendChild(el('p', 'ph-quiz-end', 'You got ' + right + ' of ' + set.length + '. ' + (right === set.length ? 'Perfect!' : 'Try again to beat it.')));
        var again = el('button', 'ph-game-btn', 'Play again');
        again.type = 'button';
        again.addEventListener('click', gameQuiz);
        body.appendChild(again);
        return;
      }
      var w = set[i];
      var frame = el('div', 'ph-quiz-pic');
      var img = el('img'); img.src = w.img; img.alt = 'picture'; frame.appendChild(img);
      body.appendChild(frame);

      var others = shuffle(WORDS.filter(function (x) { return x.word !== w.word; })).slice(0, 3);
      var options = shuffle([w].concat(others));
      var opts = el('div', 'ph-quiz-opts');
      options.forEach(function (o) {
        var b = el('button', 'ph-quiz-opt', o.word);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (opts.classList.contains('answered')) return;
          opts.classList.add('answered');
          if (o.word === w.word) {
            b.classList.add('ok'); right++;
            speak(w.word);
          } else {
            b.classList.add('bad');
            Array.prototype.forEach.call(opts.children, function (c) {
              if (c.textContent === w.word) c.classList.add('ok');
            });
            speak(w.word);
          }
          score.textContent = right + ' / ' + (i + 1);
          i++;
          setTimeout(ask, 900);
        });
        opts.appendChild(b);
      });
      body.appendChild(opts);
      var next = el('p', 'ph-quiz-count', 'Question ' + (i + 1) + ' of ' + set.length);
      body.appendChild(next);
    }

    ask();
  }

  /* ---------- 4. Word puzzle (spell with tiles) ---------- */

  function gameSpell() {
    var usable = WORDS.filter(function (w) { return /^[a-zA-Z -]+$/.test(w.word); });
    var w = shuffle(usable)[0];
    if (!w) { host.appendChild(el('p', null, 'No words for this game in this unit.')); return; }

    var p = panel();
    var head = el('div', 'ph-game-head');
    head.appendChild(el('h3', null, 'Word puzzle'));
    head.appendChild(el('p', 'ph-game-hint', 'Look at the picture. Tap the letters in the right order.'));
    p.appendChild(head);

    var frame = el('div', 'ph-quiz-pic');
    var img = el('img'); img.src = w.img; img.alt = 'picture'; frame.appendChild(img);
    p.appendChild(frame);

    var target = w.word.replace(/[^a-zA-Z]/g, '').toLowerCase();
    var slots = el('div', 'ph-spell-slots');
    var tray = el('div', 'ph-spell-tray');
    var picked = [];

    for (var s = 0; s < target.length; s++) {
      var slot = el('span', 'ph-spell-slot');
      slots.appendChild(slot);
    }

    shuffle(target.split('')).forEach(function (ch) {
      var t = el('button', 'ph-spell-tile', ch);
      t.type = 'button';
      t.addEventListener('click', function () {
        if (t.disabled) return;
        t.disabled = true;
        picked.push({ ch: ch, tile: t });
        var slot = slots.children[picked.length - 1];
        if (slot) slot.textContent = ch;
        if (picked.length === target.length) check();
      });
      tray.appendChild(t);
    });

    var msg = el('p', 'ph-spell-msg', '');

    function reset() {
      picked = [];
      Array.prototype.forEach.call(slots.children, function (s2) { s2.textContent = ''; });
      Array.prototype.forEach.call(tray.children, function (t) { t.disabled = false; });
      msg.textContent = '';
      msg.className = 'ph-spell-msg';
    }

    function check() {
      var guess = picked.map(function (x) { return x.ch; }).join('');
      if (guess === target) {
        msg.textContent = 'Yes! ' + w.word;
        msg.className = 'ph-spell-msg ok';
        speak(w.word);
        var again = el('button', 'ph-game-btn', 'Next word');
        again.type = 'button';
        again.addEventListener('click', gameSpell);
        p.appendChild(again);
      } else {
        msg.textContent = 'Not yet. Try again.';
        msg.className = 'ph-spell-msg bad';
        setTimeout(reset, 900);
      }
    }

    p.appendChild(slots);
    p.appendChild(tray);
    p.appendChild(msg);
    var undo = el('button', 'ph-game-btn ph-game-btn-quiet', 'Clear');
    undo.type = 'button';
    undo.addEventListener('click', reset);
    p.appendChild(undo);
    clear(); host.appendChild(p);
  }

  /* ---------- 5. Slide puzzle ---------- */

  function gameSlide() {
    var w = shuffle(WORDS)[0];
    var p = panel();
    var head = el('div', 'ph-game-head');
    head.appendChild(el('h3', null, 'Slide puzzle'));
    head.appendChild(el('p', 'ph-game-hint', 'Slide the squares to rebuild the picture. Tap a square next to the empty space.'));
    p.appendChild(head);

    var N = 3;
    var board = el('div', 'ph-slide');
    var moves = progress('0 moves');
    var state = [];
    var blank = N * N - 1;

    function solved() {
      for (var i = 0; i < blank; i++) if (state[i] !== i) return false;
      return true;
    }

    function draw() {
      while (board.firstChild) board.removeChild(board.firstChild);
      state.forEach(function (tileIndex, pos) {
        var cell = el('button', 'ph-slide-cell');
        cell.type = 'button';
        if (tileIndex === blank) {
          cell.classList.add('blank');
          cell.disabled = true;
        } else {
          var r = Math.floor(tileIndex / N), c = tileIndex % N;
          cell.style.backgroundImage = 'url("' + w.img + '")';
          cell.style.backgroundSize = (N * 100) + '% ' + (N * 100) + '%';
          cell.style.backgroundPosition = (c * 100 / (N - 1)) + '% ' + (r * 100 / (N - 1)) + '%';
          cell.addEventListener('click', function () { move(pos); });
        }
        board.appendChild(cell);
      });
    }

    function move(pos) {
      var br = Math.floor(state.indexOf(blank) / N), bc = state.indexOf(blank) % N;
      var r = Math.floor(pos / N), c = pos % N;
      if (Math.abs(br - r) + Math.abs(bc - c) !== 1) return;
      var t = state[pos]; state[pos] = state[state.indexOf(blank)]; state[state.indexOf(t)] = t;
      moves.dataset.m = (parseInt(moves.dataset.m || '0', 10) + 1);
      moves.textContent = moves.dataset.m + ' moves';
      draw();
      if (solved()) {
        moves.textContent = 'Solved in ' + moves.dataset.m + ' moves!';
        speak(w.word);
        var again = el('button', 'ph-game-btn', 'New picture');
        again.type = 'button';
        again.addEventListener('click', gameSlide);
        p.appendChild(again);
      }
    }

    function start() {
      state = [];
      for (var i = 0; i < N * N; i++) state.push(i);
      for (var k = 0; k < 80; k++) {
        var b = state.indexOf(blank);
        var nb = [];
        if (b % N > 0) nb.push(b - 1);
        if (b % N < N - 1) nb.push(b + 1);
        if (b - N >= 0) nb.push(b - N);
        if (b + N < N * N) nb.push(b + N);
        var pick = nb[Math.floor(Math.random() * nb.length)];
        var tmp = state[b]; state[b] = state[pick]; state[pick] = tmp;
      }
      moves.dataset.m = '0';
      moves.textContent = '0 moves';
      draw();
    }

    p.appendChild(moves);
    p.appendChild(board);
    clear(); host.appendChild(p);
    start();
  }

  /* ---------- tab wiring ---------- */

  var games = {
    match: gameMatch,
    memory: gameMemory,
    quiz: gameQuiz,
    spell: gameSpell,
    slide: gameSlide
  };

  function start(name) {
    Array.prototype.forEach.call(tabs, function (t) {
      var on = t.dataset.game === name;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    (games[name] || gameMatch)();
  }

  Array.prototype.forEach.call(tabs, function (t) {
    t.addEventListener('click', function () { start(t.dataset.game); });
  });

  /* open on the first game once the reader reaches the games, else right away */
  if (tabs.length) {
    var target = document.querySelector('[data-game-bar]');
    if ('IntersectionObserver' in window && target) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !started) { started = true; start(tabs[0].dataset.game); io.disconnect(); }
        });
      }, { rootMargin: '120px' });
      io.observe(target);
    } else {
      start(tabs[0].dataset.game);
    }
  }

  /* tap a word card to hear it */
  Array.prototype.forEach.call(document.querySelectorAll('[data-say]'), function (card) {
    card.addEventListener('click', function () { speak(card.dataset.say); });
  });
})();
