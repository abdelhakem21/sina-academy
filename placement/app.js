/* Placement test engine for Sina Language Academy.
   Same engine as exam/app.js, with one change: the result shows a CEFR level band
   worked out from the per-question "band" field in questions.js.
   Questions live in questions.js. This file should not need editing. */
(function () {
  var E = window.EXAM || {};
  var qs = Array.isArray(E.questions) ? E.questions : [];
  var CFG = window.PLACEMENT || {};
  function contactMode() {
    var m = String(CFG.contactRequired || "phone").toLowerCase();
    return (m === "email" || m === "both") ? m : "phone";
  }
  var KEY = "sina-exam:" + (E.title || "") + ":" + qs.length;
  var state = { name: "", age: "", email: "", phone: "", i: 0, answers: [], done: false, warnFinish: false, startedAt: 0 };
  var submitWarn = false;

  function $(id) { return document.getElementById(id); }
  function fmt(n) { return (Math.round(Number(n) * 2) / 2).toString(); }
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

  // A suggested mark for a written answer. Never added to the student's score:
  // it is shown beside the answer for the teacher to confirm.
  function suggest(q, text) {
    var marks = Number(q.marks) || 0;
    var t = String(text == null ? "" : text).trim();
    if (!t) return { marks: 0, detail: "no answer written" };
    var toks = tokens(t);
    var kws = q.keywords || [];
    var need = Number(q.minKeywords) || 0;
    var hits = kws.filter(function (k) { return keywordHit(k, toks); });
    var sentences = t.split(/[.!?]+/).filter(function (x) { return x.trim().length > 1; }).length;
    var needSent = Number(q.minSentences) || 1;
    var sentRatio = Math.min(1, sentences / needSent);
    var needWords = Number(q.minWords) || 4;
    var checks = 0;
    if (/^[A-Z"\u201c]/.test(t)) checks++;
    if (/[.!?]$/.test(t)) checks++;
    if (toks.length >= needWords) checks++;
    if (sentences >= needSent) checks++;
    var checkRatio = checks / 4;
    var raw;
    if (kws.length) {
      var kwRatio = need ? Math.min(1, hits.length / need) : Math.min(1, hits.length / kws.length);
      raw = kwRatio * 0.6 + sentRatio * 0.2 + checkRatio * 0.2;
    } else {
      raw = sentRatio * 0.5 + checkRatio * 0.5;
    }
    var m = Math.round(marks * raw * 2) / 2;
    // None of the expected words at all: no suggestion of credit, whatever the length.
    if (kws.length && need && hits.length === 0) m = 0;
    if (m > marks) m = marks;
    var bits = [];
    if (kws.length) {
      bits.push(hits.length + " expected word" + (hits.length === 1 ? "" : "s") + " found" +
        (need ? " (need " + need + ")" : ""));
    }
    bits.push(sentences + (sentences === 1 ? " sentence" : " sentences"));
    bits.push(toks.length + " word" + (toks.length === 1 ? "" : "s"));
    bits.push(checks + " of 4 writing checks");
    return { marks: m, detail: bits.join(" · ") };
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
      out.suggestion = suggest(q, text);
      out.note = out.answered
        ? "Suggested mark shown below; your teacher confirms the final one."
        : "No answer given. Your teacher will see this.";
      return out;
    }
    var toks = tokens(text);
    var hits = (q.keywords || []).filter(function (k) { return keywordHit(k, toks); });
    var need = Number(q.minKeywords) || 1;
    if (hits.length >= need) { out.awarded = marks; out.state = "ok"; }
    else {
      out.review = true; out.state = "rev";
      out.suggestion = suggest(q, text);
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
    $("studentAge").value = state.age || "";
    $("studentEmail").value = state.email || "";
    $("studentPhone").value = state.phone || "";
    var mode = contactMode();
    var cnote = mode === "both" ? "Email and phone are both required."
      : mode === "email" ? "Email is required. Phone is optional."
      : "Phone is required. Email is optional.";
    $("contactNote").textContent = cnote + " Your teacher uses it to send your level and your class time.";
    show("screen-start");
  }

  function renderQuestion() {
    submitWarn = false;
    $("submitNowBtn").textContent = "Finish now and see my level";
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
    lines.push(res.partial
      ? "Attempt: partial, " + res.answered + " of " + res.total + " answered"
      : "Attempt: complete");
    if (res.placed) lines.push("Suggested level: " + res.placed + " (teacher confirms)");
    if (res.reviewTotal > 0) {
      lines.push(res.reviewCount + " answer(s), " + res.reviewTotal + " marks, waiting for the teacher.");
      if (res.suggested > 0) lines.push("Suggested for those: about " + fmt(res.suggested) + " marks (teacher confirms).");
    }
    lines.push("Finished: " + res.when);
    return lines.join("\n");
  }

  function gateText() {
    var gateMap = (CFG.gates && typeof CFG.gates === "object") ? CFG.gates : {};
    var fallbackGate = Number(E.passPerBand) || 4;
    var seen = {};
    bands().forEach(function (b) {
      var need = Number(gateMap[b]) || fallbackGate;
      seen[need] = seen[need] || [];
      seen[need].push(b);
    });
    return Object.keys(seen).sort(function (a, b) { return Number(a) - Number(b); }).map(function (n) {
      return seen[n].join(", ") + " need" + (seen[n].length === 1 ? "s" : "") + " " + n + " of 6";
    }).join("; ") + ". A level also needs every level below it.";
  }

  function bands() {
    return (Array.isArray(E.bands) && E.bands.length) ? E.bands : ["A1", "A2", "B1", "B2", "C1", "C2"];
  }

  function answeredCount() {
    return state.answers.filter(function (a) {
      return a !== null && a !== undefined && String(a).trim() !== "";
    }).length;
  }

  // Sends the finished attempt to the teacher's list. Never blocks the result page.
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
    body.set(f.score, res.awarded + " / " + res.total + " (" + res.percent + "%)");
    body.set(f.level, res.placed || "");
    body.set(f.status, res.partial
      ? "Partial, " + res.answered + " of " + res.total + " answered"
      : "Complete");
    out.textContent = "Sending your result to your teacher...";
    fetch(CFG.endpoint, { method: "POST", mode: "no-cors", body: body })
      .then(function () {
        out.textContent = "Your result was sent to your teacher. Keep this screenshot as a backup.";
      })
      .catch(function () {
        out.textContent = "Could not send automatically. Take a screenshot of this page and send it to your teacher.";
      });
  }

  function finish() {
    var results = qs.map(function (q, k) { return grade(q, state.answers[k]); });
    var total = 0, awarded = 0, reviewTotal = 0, reviewCount = 0, suggested = 0;
    results.forEach(function (r) {
      total += r.marks;
      awarded += r.awarded;
      if (r.review) { reviewTotal += r.marks; reviewCount++; }
      if (r.suggestion) { suggested += r.suggestion.marks; }
    });
    var percent = total ? Math.round((awarded / total) * 100) : 0;
    var when = new Date().toLocaleString();
    var res = { total: total, awarded: awarded, percent: percent, reviewTotal: reviewTotal, reviewCount: reviewCount, suggested: suggested, when: when };
    res.answered = answeredCount();
    res.partial = res.answered < qs.length;

    // Placement: the level band comes from the questions the student got right,
    // band by band. Highest band with enough correct answers wins.
    var bands = Array.isArray(E.bands) && E.bands.length ? E.bands : ["A1", "A2", "B1", "B2", "C1", "C2"];
    var perBand = {}, placed = "Starter (pre-A1)";
    bands.forEach(function (b) { perBand[b] = { ok: 0, total: 0 }; });
    qs.forEach(function (q, k) {
      var b = q.band || bands[0];
      if (!perBand[b]) perBand[b] = { ok: 0, total: 0 };
      perBand[b].total++;
      if (results[k].state === "ok") perBand[b].ok++;
    });
    // A level needs its own gate and every gate below it. A hole anywhere
    // stops the placement there, so a jagged paper cannot jump a band.
    var gateMap = (CFG.gates && typeof CFG.gates === "object") ? CFG.gates : {};
    var fallbackGate = Number(E.passPerBand) || 4;
    var chain = true;
    bands.forEach(function (b) {
      if (!chain) return;
      var need = Number(gateMap[b]) || fallbackGate;
      var passed = perBand[b].total > 0 && perBand[b].ok >= Math.min(need, perBand[b].total);
      if (passed) placed = b; else chain = false;
    });
    res.placed = placed;
    res.perBand = perBand;

    state.done = true;
    save();

    $("resultName").textContent = state.name;
    $("resultScore").textContent = awarded;
    $("resultTotal").textContent = "/ " + total;
    $("resultPercent").textContent = "Suggested level: " + placed;
    $("resultReview").textContent = reviewTotal > 0
      ? reviewCount + " answer" + (reviewCount === 1 ? "" : "s") + " worth " + reviewTotal +
        " mark" + (reviewTotal === 1 ? "" : "s") + " need" + (reviewCount === 1 ? "s" : "") + " your teacher to mark."
      : "";
    var sugEl = $("resultSuggest");
    if (sugEl) {
      sugEl.textContent = "Correct answers by level: " + bands.map(function (b) {
        return b + " " + perBand[b].ok + "/" + perBand[b].total;
      }).join(" · ") + ". " + gateText();
    }
    $("resultMeta").textContent = "Finished " + when;
    var statusEl = $("resultStatus");
    statusEl.textContent = res.partial
      ? "Partial attempt: " + res.answered + " of " + qs.length + " questions answered. The level is only a guide until the test is finished."
      : "Complete attempt: all " + qs.length + " questions answered.";
    statusEl.className = "result-status" + (res.partial ? "" : " ok");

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
      if (r.suggestion) {
        var sp = document.createElement("p");
        sp.className = "a suggest";
        sp.textContent = "Suggested: " + fmt(r.suggestion.marks) + " / " + r.marks +
          " — teacher confirms (" + r.suggestion.detail + ")";
        li.appendChild(sp);
      }
      list.appendChild(li);
    });

    show("screen-result");
    window.__examResult = res;
    send(res);
  }

  function start() {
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
      err.textContent = "Please " + problems.join(", ") + ".";
      err.hidden = false;
      return;
    }
    err.hidden = true;
    state.name = name;
    state.age = age;
    state.email = email;
    state.phone = phone;
    state.i = 0;
    state.done = false;
    state.warnFinish = false;
    state.startedAt = Date.now();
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
  $("submitNowBtn").addEventListener("click", function () {
    var blank = qs.length - answeredCount();
    if (blank > 0 && !submitWarn) {
      submitWarn = true;
      $("submitNowBtn").textContent = blank + " still empty. Tap again to finish anyway.";
      return;
    }
    finish();
  });
  $("againBtn").addEventListener("click", function () {
    clear();
    state = { name: "", age: state.age, email: state.email, phone: state.phone, i: 0, answers: [], done: false, warnFinish: false, startedAt: 0 };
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
