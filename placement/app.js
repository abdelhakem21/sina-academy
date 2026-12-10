/* Sina Language Academy - adaptive placement engine.
   The taker starts at A1. Two right answers at a level move them up.
   Two wrong answers at a level stop the test and place them at the level below.
   Three questions decide a level when it is 1-1.

   Questions live in bank.js. Settings live in config.js. This file should
   not need editing. */
(function () {
  var B = window.BANK || {};
  var CFG = window.PLACEMENT || {};
  var LEVELS = (Array.isArray(B.levels) && B.levels.length) ? B.levels : ["A1", "A2", "B1", "B2", "C1", "C2"];
  var ITEMS = Array.isArray(B.items) ? B.items : [];
  var PASS = Number(B.passOf) || 2;
  var MAXQ = Number(B.maxPerLevel) || 3;
  var KEY = "sina-placement-v2";
  var state = {
    name: "", age: "", email: "", phone: "",
    level: 0, asked: [], answers: {}, passed: [], current: -1,
    done: false, finished: false, partial: false, startedAt: 0
  };

  function $(id) { return document.getElementById(id); }
  function show(id) {
    ["screen-start", "screen-quiz", "screen-result"].forEach(function (s) {
      var el = $(s); if (el) el.hidden = s !== id;
    });
    window.scrollTo(0, 0);
  }
  function contactMode() {
    var m = String(CFG.contactRequired || "phone").toLowerCase();
    return (m === "email" || m === "both") ? m : "phone";
  }
  function levelName(i) { return LEVELS[i] || ""; }
  function pool(band) {
    var out = [];
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].band === band) out.push(i);
    return out;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function unusedAt(band) {
    var p = pool(band).filter(function (i) { return state.asked.indexOf(i) === -1; });
    return p.length ? p[Math.floor(Math.random() * p.length)] : -1;
  }
  function stats(band) {
    var asked = 0, correct = 0;
    state.asked.forEach(function (i) {
      if (ITEMS[i].band !== band) return;
      asked++;
      if (state.answers[i] === ITEMS[i].answer) correct++;
    });
    return { asked: asked, correct: correct };
  }
  function totalCorrect() {
    var n = 0;
    state.asked.forEach(function (i) { if (state.answers[i] === ITEMS[i].answer) n++; });
    return n;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return false;
      var s = JSON.parse(raw);
      if (!s || !Array.isArray(s.asked) || s.finished) return false;
      state = s;
      return true;
    } catch (e) { return false; }
  }

  function renderStart() {
    if ($("startTitle")) $("startTitle").textContent = "English Placement Test";
    if ($("examLine")) $("examLine").textContent = "English Placement Test";
    if ($("startNote")) $("startNote").textContent = "About 12 questions, 5 minutes.";
    if ($("studentName")) $("studentName").value = state.name || "";
    if ($("studentAge")) $("studentAge").value = state.age || "";
    if ($("studentEmail")) $("studentEmail").value = state.email || "";
    if ($("studentPhone")) $("studentPhone").value = state.phone || "";
    var mode = contactMode();
    var cnote = mode === "both" ? "Email and phone are both required."
      : mode === "email" ? "Email is required. Phone is optional."
      : "Phone is required. Email is optional.";
    if ($("contactNote")) $("contactNote").textContent = cnote + " Your teacher uses it to send your level and your class time.";
    show("screen-start");
  }

  function validate() {
    var name = $("studentName").value.trim();
    var age = $("studentAge").value.trim();
    var email = $("studentEmail").value.trim();
    var phone = $("studentPhone").value.trim();
    var mode = contactMode();
    var ageMin = Number(CFG.ageMin) || 6;
    var ageMax = Number(CFG.ageMax) || 99;
    var problems = [];
    if (!name) problems.push("write your full name");
    if (CFG.ageRequired !== false && !age) problems.push("write your age");
    if (age && (Number(age) < ageMin || Number(age) > ageMax)) problems.push("write an age between " + ageMin + " and " + ageMax);
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) problems.push("check the email address");
    if ((mode === "email" || mode === "both") && !email) problems.push("write your email");
    if ((mode === "phone" || mode === "both") && !phone) problems.push("write your phone number");
    if (phone && phone.replace(/[^0-9]/g, "").length < 8) problems.push("check the phone number");
    var err = $("startErr");
    if (problems.length) {
      if (err) { err.textContent = "Please " + problems.join(", ") + "."; err.hidden = false; }
      return false;
    }
    if (err) err.hidden = true;
    state.name = name; state.age = age; state.email = email; state.phone = phone;
    return true;
  }

  function start() {
    if (!validate()) return;
    state.level = 0;
    state.asked = [];
    state.answers = {};
    state.passed = [];
    state.current = -1;
    state.done = false;
    state.finished = false;
    state.partial = false;
    state.startedAt = Date.now();
    save();
    nextQuestion();
  }

  function nextQuestion() {
    var idx = unusedAt(levelName(state.level));
    if (idx === -1) {
      // No fresh question left at this level: try any unused one anywhere.
      for (var i = 0; i < ITEMS.length; i++) if (state.asked.indexOf(i) === -1) { idx = i; break; }
    }
    if (idx === -1) { finish(true); return; }
    state.current = idx;
    state.asked.push(idx);
    state.answers[idx] = null;
    save();
    renderQuestion();
  }

  function renderQuestion() {
    var q = ITEMS[state.current];
    if (!q) { finish(true); return; }
    var lv = levelName(state.level);
    if ($("progressText")) $("progressText").textContent = "Question " + state.asked.length + " · Level " + lv;
    if ($("progressFill")) $("progressFill").style.width = Math.round(((state.level + 0.5) / LEVELS.length) * 100) + "%";
    if ($("qText")) $("qText").textContent = q.text || "";
    if ($("qMarks")) $("qMarks").textContent = "Level " + lv;
    var body = $("qBody");
    if (!body) return;
    body.innerHTML = "";
    (q.options || []).forEach(function (label, k) {
      var row = document.createElement("label");
      row.className = "opt" + (state.answers[state.current] === k ? " sel" : "");
      var input = document.createElement("input");
      input.type = "radio";
      input.name = "q";
      input.checked = state.answers[state.current] === k;
      input.addEventListener("change", function () { answer(k); });
      var span = document.createElement("span");
      span.textContent = label;
      row.appendChild(input);
      row.appendChild(span);
      body.appendChild(row);
    });
    show("screen-quiz");
  }

  function answer(k) {
    if (state.done) return;
    state.answers[state.current] = k;
    save();
    state.done = true;
    setTimeout(function () {
      state.done = false;
      advance();
    }, 260);
  }

  function advance() {
    var lv = levelName(state.level);
    var r = stats(lv);
    var wrong = r.asked - r.correct;
    if (r.correct >= PASS) {
      state.passed.push(lv);
      if (state.level >= LEVELS.length - 1) { finish(false); return; }
      state.level++;
      nextQuestion();
      return;
    }
    if (wrong >= 2 || r.asked >= MAXQ) { finish(false); return; }
    nextQuestion();
  }

  function placedLevel() {
    if (state.passed.length) return state.passed[state.passed.length - 1];
    return "Starter (pre-A1)";
  }

  function levelLine() {
    return LEVELS.map(function (b) {
      var r = stats(b);
      if (!r.asked) return "";
      return b + " " + r.correct + "/" + r.asked;
    }).filter(Boolean).join(" · ");
  }

  function resultText(res) {
    var lines = [];
    lines.push("Sina Language Academy");
    lines.push("English Placement Test");
    lines.push("Student: " + state.name);
    lines.push("Suggested level: " + res.level + " (teacher confirms)");
    lines.push("Score: " + res.correct + " of " + res.answered + " correct");
    lines.push(res.partial
      ? "Attempt: partial, " + res.answered + " questions answered"
      : "Attempt: complete, " + res.answered + " questions");
    lines.push("By level: " + res.byLevel);
    lines.push("Finished: " + res.when);
    return lines.join("\n");
  }

  function send(res) {
    var out = $("resultSaved");
    if (!out) return;
    if (!CFG.endpoint || !CFG.fields) {
      out.textContent = "This result was not sent: the test has no saving address set.";
      return;
    }
    var f = CFG.fields;
    var body = new URLSearchParams();
    body.set(f.name, state.name || "");
    body.set(f.age, state.age || "");
    body.set(f.email, state.email || "");
    body.set(f.phone, state.phone || "");
    body.set(f.score, res.correct + " of " + res.answered + " correct");
    body.set(f.level, res.level || "");
    body.set(f.status, (res.partial ? "Partial" : "Complete") + ", " + res.answered + " questions" +
      (res.partial ? ", stopped at " + res.level : ""));
    out.textContent = "Sending your result to your teacher...";
    fetch(CFG.endpoint, { method: "POST", mode: "no-cors", body: body })
      .then(function () { out.textContent = "Your result was sent to your teacher. Keep this screenshot as a backup."; })
      .catch(function () { out.textContent = "Could not send automatically. Take a screenshot of this page and send it to your teacher."; });
  }

  function finish(manual) {
    state.finished = true;
    state.partial = !!manual;
    var answered = state.asked.length;
    var correct = totalCorrect();
    var res = {
      level: placedLevel(),
      answered: answered,
      correct: correct,
      partial: !!manual,
      byLevel: levelLine(),
      when: new Date().toLocaleString()
    };
    save();

    if ($("resultName")) $("resultName").textContent = state.name;
    if ($("resultScore")) $("resultScore").textContent = correct;
    if ($("resultTotal")) $("resultTotal").textContent = " / " + answered;
    if ($("resultPercent")) $("resultPercent").textContent = "Suggested level: " + res.level;
    if ($("resultReview")) $("resultReview").textContent = "";
    var st = $("resultStatus");
    if (st) {
      st.textContent = manual
        ? "Partial attempt: " + answered + " questions answered. The level is only a guide until the test is finished."
        : "Complete attempt: " + answered + " questions answered.";
      st.className = "result-status" + (manual ? "" : " ok");
    }
    if ($("resultSuggest")) $("resultSuggest").textContent = "Correct by level: " + res.byLevel + ". A level needs " + PASS + " right answers to pass, and the level below has to pass too.";
    if ($("resultMeta")) $("resultMeta").textContent = "Finished " + res.when;

    var list = $("breakdown");
    if (list) {
      list.innerHTML = "";
      state.asked.forEach(function (i, n) {
        var q = ITEMS[i];
        var given = state.answers[i];
        var ok = given === q.answer;
        var li = document.createElement("li");
        var m = document.createElement("span");
        m.className = "m " + (ok ? "ok" : "no");
        m.textContent = ok ? "1 / 1" : "0 / 1";
        var qp = document.createElement("p");
        qp.className = "q";
        qp.textContent = (n + 1) + ". [" + q.band + "] " + (q.text || "");
        var ap = document.createElement("p");
        ap.className = "a";
        ap.textContent = "Your answer: " + (given === null || given === undefined ? "(no answer)" : (q.options || [])[given]);
        li.appendChild(m); li.appendChild(qp); li.appendChild(ap);
        list.appendChild(li);
      });
    }

    show("screen-result");
    window.__examResult = res;
    send(res);
  }

  if ($("startBtn")) $("startBtn").addEventListener("click", start);
  if ($("studentName")) $("studentName").addEventListener("keydown", function (e) { if (e.key === "Enter") start(); });
  if ($("submitNowBtn")) $("submitNowBtn").addEventListener("click", function () {
    var btn = $("submitNowBtn");
    if (!state.warned) {
      state.warned = true;
      if (btn) btn.textContent = "Tap again to finish now";
      return;
    }
    finish(true);
  });
  if ($("againBtn")) $("againBtn").addEventListener("click", function () {
    clear();
    var keep = { age: state.age, email: state.email, phone: state.phone };
    state = {
      name: "", age: keep.age, email: keep.email, phone: keep.phone,
      level: 0, asked: [], answers: {}, passed: [], current: -1,
      done: false, finished: false, partial: false, startedAt: 0
    };
    if ($("studentName")) $("studentName").value = "";
    renderStart();
  });
  if ($("copyBtn")) $("copyBtn").addEventListener("click", function () {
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

  if (load()) { renderQuestion(); } else { renderStart(); }
})();
