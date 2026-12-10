/* Sina Academy - Oxford Discover unit pages: quiz (options shuffled at render), speech with US/UK accent */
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
    })();  var ACCENT_KEY = 'od-accent';
  function accent() {
    try { return localStorage.getItem(ACCENT_KEY) === 'UK' ? 'en-GB' : 'en-US'; } catch (e) { return 'en-US'; }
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

  function say(text, lang) {
    if (!('speechSynthesis' in window) || !text) return;
    var u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, ' ').trim());
    var want = lang || accent();
    var v = pickVoice(want);
    u.lang = v && v.lang ? v.lang : want;
    if (v) u.voice = v;
    u.rate = 0.85; u.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
  window.odSay = say;
  window.odAccent = accent;

  /* ---- accent switch (US / UK), remembered ---- */
  var accBox = document.getElementById('od-acc');
  if (accBox) {
    var cur = accent() === 'en-GB' ? 'UK' : 'US';
    var accBtns = accBox.querySelectorAll('button');
    function paintAcc() {
      Array.prototype.forEach.call(accBtns, function (b) {
        var on = b.getAttribute('data-acc') === cur;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    Array.prototype.forEach.call(accBtns, function (b) {
      b.addEventListener('click', function () {
        cur = b.getAttribute('data-acc');
        try { localStorage.setItem(ACCENT_KEY, cur); } catch (e) {}
        paintAcc();
      });
    });
    paintAcc();
  }

  function speakerButton(getText, label, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'od-spk' + (cls ? ' ' + cls : '');
    b.innerHTML = '&#9834;';
    b.setAttribute('aria-label', label || 'Hear this');
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      say(getText());
    });
    return b;
  }

  /* ---- every word card ---- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-say]'), function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      say(btn.getAttribute('data-say'));
    });
  });

  /* ---- any text marked .od-enh gets a speaker button ---- */
  Array.prototype.forEach.call(document.querySelectorAll('.od-enh'), function (el) {
    if (el.querySelector('.od-spk')) return;
    el.appendChild(speakerButton(function () {
      return el.getAttribute('data-say') || el.textContent;
    }, 'Hear this text'));
  });

  /* ---- a word with no picture: a quiet placeholder, never a broken icon ---- */
  function markMissing(img) {
    var s = document.createElement('span');
    s.className = 'od-nopic';
    s.setAttribute('aria-hidden', 'true');
    if (img.parentNode) img.parentNode.replaceChild(s, img);
  }
  function watchPictures(scope) {
    var imgs = (scope || document).querySelectorAll('img[src*="/assets/od/"]');
    Array.prototype.forEach.call(imgs, function (img) {
      if (img.complete && img.naturalWidth === 0) { markMissing(img); return; }
      img.addEventListener('error', function () { markMissing(img); });
    });
  }
  window.odWatchPictures = watchPictures;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { watchPictures(); });
  } else {
    watchPictures();
  }

  /* ---- a word card with no picture keeps its shape, with a quiet tile ---- */
  Array.prototype.forEach.call(document.querySelectorAll('.od-card'), function (card) {
    if (card.querySelector('.od-card__pic')) return;
    var pic = document.createElement('div');
    pic.className = 'od-card__pic';
    pic.innerHTML = '<span class="od-nopic" aria-hidden="true"></span>';
    card.insertBefore(pic, card.firstChild);
  });

  /* ---- quiz ---- */
  var root = document.getElementById('od-quiz');
  if (!root) return;
  var data = JSON.parse(document.getElementById('od-quiz-data').textContent);
  var i = 0, score = 0, locked = false, lastPos = -1;
  var elCount = document.getElementById('od-qcount');
  var elFill = document.getElementById('od-progfill');
  var elText = document.getElementById('od-qtext');
  var elAns = document.getElementById('od-answers');
  var elFb = document.getElementById('od-fb');
  var elBody = document.getElementById('od-quizbody');
  var elEnd = document.getElementById('od-quizend');

  function paintProgress() {
    elFill.style.width = Math.round((i / data.length) * 100) + '%';
    elCount.textContent = 'Question ' + Math.min(i + 1, data.length) + ' of ' + data.length;
  }

  /* shuffle the option order at render; the answer stays attached to its option */
  function rnd(n) {
    if (window.crypto && window.crypto.getRandomValues) {
      var a = new Uint32Array(1);
      window.crypto.getRandomValues(a);
      return a[0] % n;
    }
    return Math.floor(Math.random() * n);
  }

  function order(n, correct) {
    var arr = [], k;
    for (k = 0; k < n; k++) arr.push(k);
    for (var tries = 0; tries < 20; tries++) {
      for (k = n - 1; k > 0; k--) {
        var j = rnd(k + 1);
        var t = arr[k]; arr[k] = arr[j]; arr[j] = t;
      }
      if (n < 2 || arr.indexOf(correct) !== lastPos) break;
    }
    lastPos = arr.indexOf(correct);
    return arr;
  }

  function render() {
    locked = false;
    elFb.className = 'od-fb';
    elFb.textContent = '';
    var q = data[i];
    paintProgress();
    elText.textContent = q.q;
    elText.appendChild(speakerButton(function () {
      return q.q.replace(/_{2,}/g, ' blank ');
    }, 'Hear the question', 'od-qspk'));
    elAns.innerHTML = '';
    var ord = order(q.c.length, q.a);
    ord.forEach(function (optIndex) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'od-answer';
      b.setAttribute('data-opt', optIndex);
      b.textContent = q.c[optIndex];
      b.addEventListener('click', function () { answer(optIndex, b, q); });
      elAns.appendChild(b);
    });
  }

  function answer(optIndex, btn, q) {
    if (locked) return;
    locked = true;
    var buttons = elAns.querySelectorAll('.od-answer');
    var rightBtn = elAns.querySelector('.od-answer[data-opt="' + q.a + '"]');
    if (optIndex === q.a) {
      score++;
      btn.classList.add('is-right');
      elFb.className = 'od-fb od-fb--ok is-on';
      elFb.textContent = 'Correct! ' + (q.why || '');
    } else {
      btn.classList.add('is-wrong');
      if (rightBtn) rightBtn.classList.add('is-right');
      elFb.className = 'od-fb od-fb--no is-on';
      elFb.textContent = 'Not quite. The answer is "' + q.c[q.a] + '". ' + (q.why || '');
    }
    setTimeout(function () {
      i++;
      if (i < data.length) { render(); } else { finish(); }
    }, 1400);
  }

  function finish() {
    elFill.style.width = '100%';
    elCount.textContent = 'Finished';
    elBody.hidden = true;
    elEnd.hidden = false;
    var pct = score / data.length;
    var stars = pct === 1 ? '★★★' : pct >= 0.7 ? '★★☆' : pct >= 0.4 ? '★☆☆' : '☆☆☆';
    document.getElementById('od-stars').textContent = stars;
    document.getElementById('od-scorebig').textContent = 'You got ' + score + ' out of ' + data.length;
    document.getElementById('od-scoremsg').textContent =
      pct === 1 ? 'Perfect! You know this unit.' : pct >= 0.7 ? 'Well done. One more try and you will have them all.' : 'Good start. Play it again after the vocabulary page.';
  }

  document.getElementById('od-again').addEventListener('click', function () {
    i = 0; score = 0; lastPos = -1;
    elEnd.hidden = true;
    elBody.hidden = false;
    render();
  });
  render();
})();
