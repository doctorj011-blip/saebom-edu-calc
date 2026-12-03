/* 내신 등급 평균 계산기 */
(function () {
  "use strict";

  var body = document.getElementById("gpaBody");
  var rowCount = document.getElementById("rowCount");
  var filter = "all";
  var ratioMode = "1:1:1";
  var custom = [1, 1, 1];

  var GROUPS = {
    korean: "국어", math: "수학", english: "영어", social: "사회",
    science: "과학", history: "한국사", other: "기타"
  };
  var FILTERS = {
    all: ["korean", "math", "english", "social", "science", "history", "other"],
    kme: ["korean", "math", "english"],
    kmes: ["korean", "math", "english", "social", "science"]
  };

  function opt(value, label, selected) {
    return '<option value="' + value + '"' + (selected ? " selected" : "") + ">" + label + "</option>";
  }

  function addRow(data) {
    data = data || {};
    var tr = document.createElement("tr");
    var year = String(data.year || 1);
    var term = data.term || "1-1";
    var group = data.group || "korean";
    var unit = data.unit == null ? 4 : data.unit;
    var level = data.level == null ? "" : String(data.level);

    var yearOpts = "", termOpts = "", groupOpts = "", levelOpts = "";
    for (var y = 1; y <= 3; y++) yearOpts += opt(y, y + "학년", String(y) === year);
    for (var t = 1; t <= 3; t++) {
      for (var s = 1; s <= 2; s++) {
        var key = t + "-" + s;
        termOpts += opt(key, key, key === term);
      }
    }
    Object.keys(GROUPS).forEach(function (g) {
      groupOpts += opt(g, GROUPS[g], g === group);
    });
    levelOpts = opt("", "선택", level === "");
    for (var l = 1; l <= 9; l++) levelOpts += opt(l, l + "등급", String(l) === level);

    tr.innerHTML =
      '<td class="num"><select class="f-year">' + yearOpts + "</select></td>" +
      '<td class="num"><select class="f-term">' + termOpts + "</select></td>" +
      '<td><select class="f-group">' + groupOpts + "</select></td>" +
      '<td><input class="f-name" type="text" placeholder="과목명" value="' + (data.name || "") + '"></td>' +
      '<td class="num"><input class="f-unit" type="number" min="1" max="16" step="1" value="' + unit + '"></td>' +
      '<td class="num"><select class="f-level">' + levelOpts + "</select></td>" +
      '<td class="num"><button class="row-del" type="button" aria-label="행 삭제">✕</button></td>';
    body.appendChild(tr);
  }

  function readRows() {
    var rows = [];
    Array.prototype.forEach.call(body.querySelectorAll("tr"), function (tr) {
      var year = parseInt(tr.querySelector(".f-year").value, 10);
      var term = tr.querySelector(".f-term").value;
      var group = tr.querySelector(".f-group").value;
      var name = tr.querySelector(".f-name").value.trim();
      var unit = parseFloat(tr.querySelector(".f-unit").value);
      var level = parseInt(tr.querySelector(".f-level").value, 10);
      var valid = unit > 0 && level >= 1 && level <= 9 && FILTERS[filter].indexOf(group) >= 0;
      rows.push({ year: year, term: term, group: group, name: name, unit: unit, level: level, valid: valid });
    });
    return rows;
  }

  function weighted(rows) {
    var su = 0, sd = 0;
    rows.forEach(function (r) { su += r.unit; sd += r.unit * r.level; });
    return su > 0 ? sd / su : null;
  }

  function ratios() {
    if (ratioMode === "custom") return custom.slice();
    return ratioMode.split(":").map(Number);
  }

  function calc() {
    var all = readRows();
    var termFilter = document.getElementById("termFilter").value;
    var validRows = all.filter(function (r) { return r.valid; });
    var rows = termFilter === "all" ? validRows : validRows.filter(function (r) { return r.term === termFilter; });
    rowCount.textContent = all.length + "과목";

    var byYear = { 1: [], 2: [], 3: [] };
    rows.forEach(function (r) { if (byYear[r.year]) byYear[r.year].push(r); });

    var r = ratios();
    var sumRatio = 0, sumScore = 0, usedYears = 0;
    var yearStats = [];
    [1, 2, 3].forEach(function (y) {
      var avg = weighted(byYear[y]);
      yearStats.push({ year: y, count: byYear[y].length, unit: byYear[y].reduce(function (a, b) { return a + b.unit; }, 0), avg: avg });
      if (avg != null && r[y - 1] > 0) {
        sumRatio += r[y - 1];
        sumScore += r[y - 1] * avg;
        usedYears++;
      }
    });

    var overall;
    if (termFilter !== "all") {
      overall = weighted(rows);            // 학기 단위: 해당 학기 가중평균
    } else {
      overall = sumRatio > 0 ? sumScore / sumRatio : null;
    }
    var units = rows.reduce(function (a, b) { return a + b.unit; }, 0);
    var simple = rows.length ? rows.reduce(function (a, b) { return a + b.level; }, 0) / rows.length : null;

    document.getElementById("gpaValue").textContent = overall == null ? "-" : fmt(overall, 2);
    document.querySelector(".result-big .unit").style.display = overall == null ? "none" : "";
    document.getElementById("subjectCount").textContent = rows.length + "과목";
    document.getElementById("unitSum").textContent = units + "단위";
    document.getElementById("simpleAvg").textContent = simple == null ? "-" : fmt(simple, 2) + " 등급";
    document.getElementById("truncValue").textContent = overall == null ? "-" : fmt(Math.floor(overall * 100) / 100, 2) + " 등급";

    var sub = document.getElementById("gpaSub");
    if (overall == null) {
      sub.textContent = "등급과 단위수를 입력하면 자동으로 계산됩니다.";
    } else if (termFilter !== "all") {
      var label2 = filter === "all" ? "전과목" : (filter === "kme" ? "국영수" : "국영수사과");
      sub.textContent = label2 + " 기준 · " + termFilter + " 학기만 계산";
    } else {
      var label = filter === "all" ? "전과목" : (filter === "kme" ? "국영수" : "국영수사과");
      var missing = 3 - usedYears;
      sub.textContent = label + " 기준 · " + usedYears + "개 학년 반영" + (missing > 0 ? " (" + missing + "개 학년 데이터 없음)" : "");
    }

    // 학년·학기별 표
    var tb = document.getElementById("breakdownBody");
    var html = "";
    if (termFilter !== "all") {
      html = rows.length
        ? "<tr><td><strong>" + termFilter + "</strong></td><td class='num'>" + rows.length + "</td><td class='num'>" + units +
          "</td><td class='num'><strong>" + fmt(overall, 2) + "</strong></td></tr>"
        : "<tr><td colspan='4' class='muted small'>해당 학기 데이터 없음</td></tr>";
      tb.innerHTML = html;
      return;
    }
    yearStats.forEach(function (s) {
      if (s.count === 0) return;
      html += "<tr><td><strong>" + s.year + "학년</strong></td><td class='num'>" + s.count + "</td><td class='num'>" + s.unit + "</td><td class='num'><strong>" +
        fmt(s.avg, 2) + "</strong></td></tr>";
      var termMap = {};
      rows.filter(function (x) { return x.year === s.year; }).forEach(function (x) {
        (termMap[x.term] = termMap[x.term] || []).push(x);
      });
      Object.keys(termMap).sort().forEach(function (t) {
        var a = weighted(termMap[t]);
        html += "<tr><td class='muted small' style='padding-left:22px'>" + t + "</td><td class='num muted small'>" + termMap[t].length +
          "</td><td class='num muted small'>" + termMap[t].reduce(function (q, w) { return q + w.unit; }, 0) + "</td><td class='num muted small'>" + fmt(a, 2) + "</td></tr>";
      });
    });
    tb.innerHTML = html || "<tr><td colspan='4' class='muted small'>데이터 없음</td></tr>";
  }

  // 이벤트
  body.addEventListener("input", calc);
  body.addEventListener("change", calc);
  body.addEventListener("click", function (e) {
    if (e.target && e.target.classList.contains("row-del")) {
      var tr = e.target.closest("tr");
      if (tr) tr.parentNode.removeChild(tr);
      calc();
    }
  });

  document.getElementById("addRow").addEventListener("click", function () {
    addRow({});
    calc();
  });

  document.getElementById("fillSample").addEventListener("click", function () {
    body.innerHTML = "";
    [
      [1, "1-1", "korean", "국어", 3, 2], [1, "1-1", "math", "수학", 4, 3], [1, "1-1", "english", "영어", 3, 2],
      [1, "1-1", "social", "통합사회", 3, 4], [1, "1-1", "science", "통합과학", 3, 3], [1, "1-1", "history", "한국사", 3, 3],
      [1, "1-1", "other", "음악", 2, 1],
      [1, "1-2", "korean", "문학", 3, 2], [1, "1-2", "math", "수학Ⅱ", 4, 2], [1, "1-2", "english", "영어Ⅰ", 3, 3],
      [1, "1-2", "social", "한국지리", 3, 3], [1, "1-2", "science", "생명과학Ⅰ", 3, 3],
      [2, "2-1", "korean", "독서", 3, 2], [2, "2-1", "math", "미적분", 4, 3], [2, "2-1", "english", "영어Ⅱ", 3, 2],
      [2, "2-1", "social", "세계사", 3, 2], [2, "2-1", "science", "화학Ⅰ", 3, 4],
      [2, "2-2", "korean", "언어와 매체", 3, 2], [2, "2-2", "math", "기하", 3, 3], [2, "2-2", "english", "영어 독해와 작문", 3, 2],
      [2, "2-2", "science", "물리학Ⅰ", 3, 3]
    ].forEach(function (d) {
      addRow({ year: d[0], term: d[1], group: d[2], name: d[3], unit: d[4], level: d[5] });
    });
    calc();
  });

  document.getElementById("clearAll").addEventListener("click", function () {
    body.innerHTML = "";
    for (var i = 0; i < 3; i++) addRow({});
    calc();
  });

  document.querySelectorAll("#filterChips .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      document.querySelectorAll("#filterChips .chip").forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      filter = chip.getAttribute("data-filter");
      calc();
    });
  });

  var preset = document.getElementById("ratioPreset");
  preset.addEventListener("change", function () {
    ratioMode = preset.value;
    var customBox = document.getElementById("customRatio");
    if (ratioMode === "custom") {
      customBox.classList.remove("hide");
    } else {
      customBox.classList.add("hide");
      calc();
    }
  });

  document.getElementById("termFilter").addEventListener("change", function () {
    var single = this.value !== "all";
    preset.disabled = single;
    preset.style.opacity = single ? ".45" : "1";
    calc();
  });
  ["r1", "r2", "r3"].forEach(function (id, idx) {
    document.getElementById(id).addEventListener("input", function (e) {
      var v = parseFloat(e.target.value);
      custom[idx] = isNaN(v) || v < 0 ? 0 : v;
      calc();
    });
  });

  // 초기 상태
  for (var i = 0; i < 3; i++) addRow({});
  calc();
})();
