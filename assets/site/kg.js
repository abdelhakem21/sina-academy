/* KG sticker book: a sticker is collected when a child opens a phonics letter page. */
(function () {
  var KEY = 'sina:kg:letters';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  var m = location.pathname.match(/phonics-world\/level-(\d+)\/([a-z-]+)\//i);
  if (m) {
    var id = m[1] + '/' + m[2];
    var got = load();
    if (got.indexOf(id) < 0) { got.push(id); save(got); }
    return;
  }

  var box = document.getElementById('kg-album');
  if (!box) return;
  var got = load();
  var count = document.getElementById('kg-count');
  if (count) count.textContent = got.length + (got.length === 1 ? ' sticker' : ' stickers') + ' collected';
  var grid = document.getElementById('kg-stickers');
  if (!grid) return;
  grid.innerHTML = '';
  got.slice().sort().forEach(function (id) {
    var letter = id.split('/')[1];
    var cell = document.createElement('span');
    cell.className = 'kg-sticker';
    cell.textContent = letter.charAt(0).toUpperCase();
    cell.title = 'Level ' + id.split('/')[0] + ' · ' + letter;
    grid.appendChild(cell);
  });
  if (!got.length) {
    grid.innerHTML = '<p class="kg-empty">No stickers yet. Open a letter in Phonics World and its sticker lands here.</p>';
  }
})();
