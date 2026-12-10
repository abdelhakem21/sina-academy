/* Sina Academy - picture and word pairs game */
(function () {
  var board = document.getElementById('od-pairs');
  if (!board) return;
  var items = JSON.parse(document.getElementById('od-pairs-data').textContent);
  var base = board.getAttribute('data-img');
  var movesEl = document.getElementById('od-moves');
  var foundEl = document.getElementById('od-found');
  var winEl = document.getElementById('od-win');
  var first = null, lock = false, found = 0, moves = 0;

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function build() {
    board.innerHTML = ''; first = null; lock = false; found = 0; moves = 0;
    winEl.hidden = true;
    movesEl.textContent = '0'; foundEl.textContent = '0 / ' + items.length;
    var cards = [];
    items.forEach(function (it, idx) {
      cards.push({ key: idx, kind: 'pic', word: it.w });
      cards.push({ key: idx, kind: 'word', word: it.w });
    });
    shuffle(cards).forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'od-pcard';
      b.setAttribute('aria-label', c.kind === 'pic' ? 'Picture card' : 'Word card');
      b.innerHTML = '<span class="od-pcard__inner"><span class="od-pcard__back">?</span><span class="od-pcard__face">' +
        (c.kind === 'pic' ? '<img src="' + base + c.word.replace(/ /g, '-') + '.svg" alt="">' : '<b>' + c.word + '</b>') +
        '</span></span>';
      b.dataset.key = c.key; b.dataset.kind = c.kind;
      b.addEventListener('click', function () { pick(b); });
      board.appendChild(b);
    });
    if (window.odWatchPictures) window.odWatchPictures(board);
  }

  function pick(b) {
    if (lock || b.classList.contains('is-open') || b.classList.contains('is-done')) return;
    b.classList.add('is-open');
    if (!first) { first = b; return; }
    moves++; movesEl.textContent = moves;
    if (first.dataset.key === b.dataset.key && first.dataset.kind !== b.dataset.kind) {
      first.classList.add('is-done'); b.classList.add('is-done');
      first = null; found++; foundEl.textContent = found + ' / ' + items.length;
      if (found === items.length) {
        winEl.hidden = false;
        document.getElementById('od-winmsg').textContent = 'You found all ' + items.length + ' pairs in ' + moves + ' moves.';
      }
    } else {
      lock = true;
      var a = first, c = b; first = null;
      setTimeout(function () { a.classList.remove('is-open'); c.classList.remove('is-open'); lock = false; }, 750);
    }
  }

  document.getElementById('od-pairs-again').addEventListener('click', build);
  build();
})();
