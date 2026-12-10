/* Sina Academy - Oxford Discover unit quiz: one question at a time, progress bar, score screen */
(function () {
  var root = document.getElementById('od-quiz');
  if (!root) return;
  var data = JSON.parse(document.getElementById('od-quiz-data').textContent);
  var i = 0, score = 0, locked = false;
  var elCount = document.getElementById('od-qcount');
  var elFill = document.getElementById('od-progfill');
  var elText = document.getElementById('od-qtext');
  var elAns = document.getElementById('od-answers');
  var elFb = document.getElementById('od-fb');
  var elBody = document.getElementById('od-quizbody');
  var elEnd = document.getElementById('od-quizend');

  function paintProgress() {
    var pct = Math.round((i / data.length) * 100);
    elFill.style.width = pct + '%';
    elCount.textContent = 'Question ' + Math.min(i + 1, data.length) + ' of ' + data.length;
  }

  function render() {
    locked = false;
    elFb.className = 'od-fb';
    elFb.textContent = '';
    var q = data[i];
    paintProgress();
    elText.innerHTML = q.q + (q.ar ? ' <span class="od-qar od-ar">' + q.ar + '</span>' : '');
    elAns.innerHTML = '';
    q.c.forEach(function (choice, j) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'od-answer';
      b.textContent = choice;
      b.addEventListener('click', function () { answer(j, b); });
      elAns.appendChild(b);
    });
  }

  function answer(j, btn) {
    if (locked) return;
    locked = true;
    var q = data[i];
    var buttons = elAns.querySelectorAll('.od-answer');
    if (j === q.a) {
      score++;
      btn.classList.add('is-right');
      elFb.className = 'od-fb od-fb--ok is-on';
      elFb.textContent = 'Correct! ' + (q.why || '');
    } else {
      btn.classList.add('is-wrong');
      buttons[q.a].classList.add('is-right');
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
    i = 0; score = 0;
    elEnd.hidden = true;
    elBody.hidden = false;
    render();
  });
  render();
})();

/* tap a word card to hear it (browser speech, no downloads) */
(function () {
  if (!('speechSynthesis' in window)) return;
  document.querySelectorAll('.od-say').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var w = btn.getAttribute('data-say') || '';
      var u = new SpeechSynthesisUtterance(w);
      u.lang = 'en-GB'; u.rate = 0.85;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    });
  });
})();
