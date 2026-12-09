/* Exam engine for Sina Language Academy.
   Questions live in exam.js. This file should not need editing. */
(function () {
  var E = window.EXAM || {};
  var qs = Array.isArray(E.questions) ? E.questions : [];
  var KEY = "sina-exam:" + (E.title || "") + ":" + qs.length;
  var state = { name: "", i: 0, answers: [], done: false, warnFinish: false };

  function $(id) { return document.getElementById(id); }
  function show(id) {
    ["screen-start", "screen-quiz", "screen-result"].forEach(function (s) {
      $(s).hidden = s !== id;
    });
    window.scrollTo(0, 0);
  }
  function norm(s) {
    return String(s == null ? "" : s).toLowerCase()
      .replace(/[\u2019']/g, "")
      .replace(/[.,!?;:"\u201c\u201d()\[\]{}]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function lev(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }
  function sim(a, b) {
    if (!a || !b) return 0;
    return 1 - lev(a, b) / Math.max(a.length, b.length);
  }
  function tokens(s) { return norm(s).split(" ").filter(Boolean); }
  function keywordHit(kw, toks) {
    var k = norm(kw);
    if (!k) return false;
    return toks.some(function (t) {
      if (t === k) return true;
      if (k.length >= 4 && t.indexOf(k) === 0) return true;      // desks, chairs
      if (t.length >= 4 && k.indexOf(t) === 0) return true;      // wrote "chair" for "chairs"
      return false;
    });
  }

  function grade(q, ans) {
    var marks = Number(q.marks) || 0;
    var out = { marks: marks, awarded: 0, state: "no", note: "", review: false, answered: false };
    if (q.type === "choice" || q.type === "truefalse") {
      out.answered = ans !== null && ans !== undefined;
      if (out.answered && ans === q.answer) { out.awarded = marks; out.state = "ok"; }
      return out;
    }
    var text = String(ans == null ? "" : ans).trim();
    out.answered = text.length > 0;
    if (q.type === "fill") {
      var list = (q.accept || []).map(norm);
      var n = norm(text);
      if (!out.answered) return out;
      if (list.indexOf(n) !== -1) { out.awarded = marks; out.state = "ok"; return out; }
      var best = 0;
      list.forEach(function (a) { best = Math.max(best, sim(n, a)); });
      if (best >= 0.8) {
        out.awarded = marks; out.state = "ok";
        out.note = "Accepted with a small spelling slip.";
      }
      return out;
    }
    // short answer
    if (q.manual) {
      out.review = true; out.state = "rev";
      out.note = out.answered ? "Your teacher will mark this answer." : "No answer given. Your teacher will see this.";
      return out;
    }
    var toks = tokens(text);
    var hits = (q.keywords || []).filter(function (k) { return keywordHit(k, toks); });
    var need = Number(q.minKeywords) || 1;
    if (hits.length >= need) { out.awarded = marks; out.state = "ok"; }
    else {
      out.review = true; out.state = "rev";
      out.note = out.answered
        ? "Not enough of the expected words, so your teacher will check this one."
        : "No answer given.";
    }
    return out;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return false;
      var s = JSON.parse(raw);
      if (!s || !s.answers || s.answers.length !== qs.length) return false;
      state = s;
      return !state.done;
    } catch (e) { return false; }
  }
  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  function renderStart() {
    $("startTitle").textContent = E.title || "Exam";
    $("startLevel").textContent = E.level ? E.level : "";
    $("examLine").textContent = (E.title || "Exam") + (E.level ? " · " + E.level : "");
    var note = E.timeNote || "";
    var total = qs.reduce(function (a, q) { return a + (Number(q.marks) || 0); }, 0);
    $("startNote").textContent = (note ? note + " " : "") + qs.length + " questions, " + total + " marks.";
    $("studentName").value = state.name || "";
    show("screen-start");
  }

  function renderQuestion() {
    var q = qs[state.i];
    $("progressText").textContent = "Question " + (state.i + 1) + " of " + qs.length;
    $("progressFill").style.width = Math.round(((state.i) / qs.length) * 100) + "%";
    $("qText").textContent = q.text || "";
    var marks = Number(q.marks) || 0;
    $("qMarks").textContent = marks + (marks === 1 ? " mark" : " marks") +
      (q.manual ? " · marked by your teacher" : "");
    var body = $("qBody");
    body.innerHTML = "";
    var ans = state.answers[state.i];

    if (q.type === "choice" || q.type === "truefalse") {
      var opts = q.type === "truefalse" ? ["True", "False"] : (q.options || []);
      var values = q.type === "truefalse" ? [true, false] : opts.map(function (_, k) { return k; });
      opts.forEach(function (label, k) {
        var row = document.createElement("label");
        row.className = "opt" + (ans === values[k] ? " sel" : "");
        var input = document.createElement("input");
        input.type = "radio";
        input.name = "q" + state.i;
        input.checked = ans === values[k];
        input.addEventListener("change", function () {
          state.answers[state.i] = values[k];
          state.warnFinish = false;
          save();
          renderQuestion();
        });
        var span = document.createElement("span");
        span.textContent = label;
        row.appendChild(input);
        row.appendChild(span);
        body.appendChild(row);
      });
    } else if (q.type === "short") {
      var ta = document.createElement("textarea");
      ta.className = "answer";
      ta.placeholder = "Write your answer here";
      ta.value = ans == null ? "" : ans;
      ta.addEventListener("input", function () {
        state.answers[state.i] = ta.value;
        state.warnFinish = false;
        save();
      });
      body.appendChild(ta);
    } else {
      var inp = document.createElement("input");
      inp.type = "text";
      inp.className = "answer";
      inp.placeholder = "Your answer";
      inp.autocapitalize = "off";
      inp.spellcheck = false;
      inp.value = ans == null ? "" : ans;
      inp.addEventListener("input", function () {
        state.answers[state.i] = inp.value;
        state.warnFinish = false;
        save();
      });
      body.appendChild(inp);
    }

    $("backBtn").disabled = state.i === 0;
    $("nextBtn").textContent = state.i === qs.length - 1
      ? (state.warnFinish ? "Finish anyway" : "Finish and see my score")
      : "Next";
    show("screen-quiz");
  }

  function resultText(res) {
    var lines = [];
    lines.push(E.school || "Sina Language Academy");
    lines.push((E.title || "Exam") + (E.level ? " · " + E.level : ""));
    lines.push("Student: " + state.name);
    lines.push("Score: " + res.awarded + " / " + res.total + " (" + res.percent + "%)");
    if (res.reviewTotal > 0) lines.push(res.reviewCount + " answer(s), " + res.reviewTotal + " marks, waiting for the teacher.");
    lines.push("Finished: " + res.when);
    return lines.join("\n");
  }

  function finish() {
    var results = qs.map(function (q, k) { return grade(q, state.answers[k]); });
    var total = 0, awarded = 0, reviewTotal = 0, reviewCount = 0;
    results.forEach(function (r) {
      total += r.marks;
      awarded += r.awarded;
      if (r.review) { reviewTotal += r.marks; reviewCount++; }
    });
    var percent = total ? Math.round((awarded / total) * 100) : 0;
    var when = new Date().toLocaleString();
    var res = { total: total, awarded: awarded, percent: percent, reviewTotal: reviewTotal, reviewCount: reviewCount, when: when };

    state.done = true;
    save();

    $("resultName").textContent = state.name;
    $("resultScore").textContent = awarded;
    $("resultTotal").textContent = "/ " + total;
    $("resultPercent").textContent = percent + "%" + (percent >= 50 ? " · Pass" : " · Below half");
    $("resultReview").textContent = reviewTotal > 0
      ? reviewCount + " answer" + (reviewCount === 1 ? "" : "s") + " worth " + reviewTotal +
        " mark" + (reviewTotal === 1 ? "" : "s") + " need" + (reviewCount === 1 ? "s" : "") + " your teacher to mark."
      : "";
    $("resultMeta").textContent = "Finished " + when;

    var list = $("breakdown");
    list.innerHTML = "";
    qs.forEach(function (q, k) {
      var r = results[k];
      var li = document.createElement("li");
      var m = document.createElement("span");
      m.className = "m " + r.state;
      m.textContent = (r.state === "rev" ? "review" : r.awarded) + " / " + r.marks;
      var qp = document.createElement("p");
      qp.className = "q";
      qp.textContent = (k + 1) + ". " + (q.text || "");
      var ap = document.createElement("p");
      ap.className = "a";
      var given = state.answers[k];
      var shown = given === null || given === undefined || given === "" ? "(no answer)"
        : (q.type === "choice" ? (q.options || [])[given]
          : q.type === "truefalse" ? (given ? "True" : "False")
          : String(given));
      ap.textContent = "Your answer: " + shown + (r.note ? " — " + r.note : "");
      li.appendChild(m);
      li.appendChild(qp);
      li.appendChild(ap);
      list.appendChild(li);
    });

    show("screen-result");
    window.__examResult = res;
  }

  function start() {
    var name = $("studentName").value.trim();
    if (!name) {
      $("studentName").focus();
      $("studentName").style.borderColor = "#a3211b";
      return;
    }
    state.name = name;
    state.i = 0;
    state.done = false;
    state.warnFinish = false;
    save();
    renderQuestion();
  }

  $("startBtn").addEventListener("click", start);
  $("studentName").addEventListener("keydown", function (e) {
    if (e.key === "Enter") start();
  });
  $("backBtn").addEventListener("click", function () {
    if (state.i > 0) { state.i--; state.warnFinish = false; save(); renderQuestion(); }
  });
  $("nextBtn").addEventListener("click", function () {
    if (state.i < qs.length - 1) { state.i++; state.warnFinish = false; save(); renderQuestion(); return; }
    var blank = state.answers.filter(function (a) { return a === null || a === undefined || String(a).trim() === ""; }).length;
    if (blank > 0 && !state.warnFinish) {
      state.warnFinish = true;
      $("nextBtn").textContent = "Finish anyway";
      $("progressText").textContent = blank + " answer" + (blank === 1 ? " is" : "s are") + " still empty. Tap again to finish.";
      return;
    }
    finish();
  });
  $("againBtn").addEventListener("click", function () {
    clear();
    state = { name: "", i: 0, answers: [], done: false, warnFinish: false };
    $("studentName").value = "";
    renderStart();
  });
  $("copyBtn").addEventListener("click", function () {
    if (!window.__examResult) return;
    var text = resultText(window.__examResult);
    var done = function () { $("copyBtn").textContent = "Copied"; setTimeout(function () { $("copyBtn").textContent = "Copy result text"; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  });

  state.answers = new Array(qs.length).fill(null);
  var resumed = load();
  if (resumed && state.answers.length === qs.length) {
    if (state.done) { finish(); } else { renderQuestion(); }
  } else {
    renderStart();
  }
})();
