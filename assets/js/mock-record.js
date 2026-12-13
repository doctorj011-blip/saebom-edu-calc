/* 모의고사·수능 성적 기록 플래너 */
(function () {
  "use strict";

  var body = document.getElementById("recBody");
  var rowCount = document.getElementById("rowCount");
  var AREAS = [
    { key: "korean", label: "국어" },
    { key: "math", label: "수학" },
    { key: "english", label: "영어" },
    { key: "history", label: "한국사" },
    { key: "t1", label: "탐구1" },
    { key: "t2", label: "탐구2" }
  ];
  var COMBO = ["korean", "math", "english", "t1", "t2"]; // 최저 조합 대상(한국사 제외)

  function gradeOpts(selected) {
    var html = '<option value=""' + (selected === "" ? " selected" : "") + ">—</option>";
    for (var g = 1; g <= 9; g++) {
      html += '<option value="' + g + '"' + (String(g) === selected ? " selected" : "") + ">" + g + "</option>";
    }
    return html;
  }

  function addRow(data) {
    data = data || {};
    var tr = document.createElement("tr");
    var cells =
      '<td><input class="f-name" type="text" placeholder="예: 2026 9월 모평" value="' +
      String(data.name || "").replace(/"/g, "&quot;") + '"></td>';
    AREAS.forEach(function (a) {
      cells += '<td class="num"><select class="input-sm f-' + a.key + '">' + gradeOpts(data[a.key] == null ? "" : String(data[a.key])) + "</select></td>";
    });
    cells += '<td class="num"><button class="row-del" type="button" aria-label="행 삭제">✕</button></td>';
    tr.innerHTML = cells;
    body.appendChild(tr);
  }

  function readRows() {
    var rows = [];
    Array.prototype.forEach.call(body.querySelectorAll("tr"), function (tr) {
      var row = { name: tr.querySelector(".f-name").value.trim() };
      AREAS.forEach(function (a) {
        var v = parseInt(tr.querySelector(".f-" + a.key).value, 10);
        row[a.key] = isNaN(v) ? null : v;
      });
      rows.push(row);
    });
    return rows;
  }

  function avg(values) {
    if (!values.length) return null;
    var sum = values.reduce(function (a, b) { return a + b; }, 0);
    return sum / values.length;
  }

  function rowAverage(row) {
    return avg(["korean", "math", "english"].map(function (k) { return row[k]; }).filter(function (v) { return v != null; }));
  }

  function lowestSum(row, n) {
    var vals = COMBO.map(function (k) { return row[k]; }).filter(function (v) { return v != null; });
    if (vals.length < n) return null;
    vals.sort(function (a, b) { return a - b; });
    return vals.slice(0, n).reduce(function (a, b) { return a + b; }, 0);
  }

  function fmt1(n) {
    if (n == null) return "-";
    return (Math.round(n * 100) / 100).toFixed(2);
  }

  function calc() {
    var rows = readRows();
    var n = parseInt(document.getElementById("nSubj").value, 10);
    var m = parseFloat(document.getElementById("mSum").value);
    var target = parseFloat(document.getElementById("target").value);
    rowCount.textContent = rows.length + "회차";

    var filled = rows.filter(function (r) {
      return AREAS.some(function (a) { return r[a.key] != null; });
    });

    // 요약: 가장 아래(최근) 회차
    var recent = filled.length ? filled[filled.length - 1] : null;
    var recentAvg = recent ? rowAverage(recent) : null;
    var recentBest = recent ? lowestSum(recent, n) : null;

    document.getElementById("recentAvg").textContent = recentAvg == null ? "-" : fmt1(recentAvg);
    document.querySelector("#recentAvg + .unit").style.display = recentAvg == null ? "none" : "";
    document.getElementById("recCount").textContent = filled.length + "회";

    var sub = document.getElementById("recentSub");
    if (!recent) {
      sub.textContent = "회차를 입력하면 자동으로 계산됩니다.";
    } else {
      sub.textContent = (recent.name || "최근 회차") + " · 응시 영역 기준";
    }

    var bestEl = document.getElementById("recentBest");
    bestEl.textContent = recentBest == null ? "-" : n + "과목 합 " + recentBest + " (기준 " + m + " 이하)";

    var vEl = document.getElementById("recentVerdict");
    if (recentBest == null || isNaN(m)) {
      vEl.textContent = "-";
      vEl.style.color = "";
    } else if (recentBest <= m) {
      vEl.textContent = "충족 (여유 " + (m - recentBest) + ")";
      vEl.style.color = "#047857";
    } else {
      vEl.textContent = "미충족 (" + (recentBest - m) + " 초과)";
      vEl.style.color = "#b91c1c";
    }

    var gapEl = document.getElementById("goalGap");
    if (recentAvg == null || isNaN(target)) {
      gapEl.textContent = "-";
      gapEl.style.color = "";
    } else {
      var gap = target - recentAvg;
      if (Math.abs(gap) < 0.005) {
        gapEl.textContent = "목표와 같음";
        gapEl.style.color = "#047857";
      } else if (gap > 0) {
        gapEl.textContent = "-" + fmt1(gap) + " 필요";
        gapEl.style.color = "#b45309";
      } else {
        gapEl.textContent = "+" + fmt1(-gap) + " 여유";
        gapEl.style.color = "#047857";
      }
    }

    // 영역별 평균·최근·변화
    var areaBody = document.getElementById("areaBody");
    var prev = filled.length >= 2 ? filled[filled.length - 2] : null;
    var html = "";
    AREAS.forEach(function (a) {
      var vals = filled.map(function (r) { return r[a.key]; }).filter(function (v) { return v != null; });
      if (!vals.length) return;
      var mean = avg(vals);
      var last = recent ? recent[a.key] : null;
      var change = (last != null && prev && prev[a.key] != null) ? last - prev[a.key] : null;
      var changeText = "-";
      if (change != null) {
        if (Math.abs(change) < 1e-9) changeText = "유지";
        else changeText = (change < 0 ? "▲ " : "▼ ") + fmt1(Math.abs(change));
      }
      html += "<tr><td><strong>" + a.label + "</strong></td><td class='num'>" + fmt1(mean) +
        "</td><td class='num'>" + (last == null ? "-" : last + "등급") +
        "</td><td class='num'>" + changeText + "</td></tr>";
    });
    areaBody.innerHTML = html || "<tr><td colspan='4' class='muted small'>데이터 없음</td></tr>";

    // 상세 표
    var detail = document.getElementById("detailBody");
    var dhtml = "";
    rows.forEach(function (r) {
      var hasAny = AREAS.some(function (a) { return r[a.key] != null; });
      if (!hasAny) return;
      var avgRow = rowAverage(r);
      var best = lowestSum(r, n);
      var verdict = "-";
      if (best != null && !isNaN(m)) verdict = best <= m ? "충족" : "미충족";
      dhtml += "<tr><td>" + (r.name || "(이름 없음)") + "</td>";
      ["korean", "math", "english", "history", "t1", "t2"].forEach(function (k) {
        dhtml += "<td class='num'>" + (r[k] == null ? "-" : r[k]) + "</td>";
      });
      dhtml += "<td class='num'>" + fmt1(avgRow) + "</td>";
      dhtml += "<td class='num'>" + (best == null ? "-" : best) + "</td>";
      dhtml += "<td class='num'>" + verdict + "</td></tr>";
    });
    detail.innerHTML = dhtml || "<tr><td colspan='10' class='muted small'>데이터 없음</td></tr>";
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
  ["target", "nSubj", "mSum"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", calc);
    document.getElementById(id).addEventListener("change", calc);
  });

  document.getElementById("addRow").addEventListener("click", function () {
    addRow({});
    calc();
  });

  document.getElementById("fillSample").addEventListener("click", function () {
    body.innerHTML = "";
    [
      { name: "2026 6월 모평", korean: 3, math: 4, english: 2, history: 3, t1: 3, t2: 4 },
      { name: "2026 9월 모평", korean: 2, math: 3, english: 2, history: 2, t1: 3, t2: 3 },
      { name: "2027 6월 모평", korean: 2, math: 3, english: 1, history: 2, t1: 2, t2: 3 }
    ].forEach(addRow);
    calc();
  });

  document.getElementById("clearAll").addEventListener("click", function () {
    body.innerHTML = "";
    for (var i = 0; i < 3; i++) addRow({});
    calc();
  });

  document.querySelectorAll("#presetChips .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      document.querySelectorAll("#presetChips .chip").forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      document.getElementById("nSubj").value = chip.getAttribute("data-n");
      document.getElementById("mSum").value = chip.getAttribute("data-m");
      calc();
    });
  });

  // 초기 상태
  for (var i = 0; i < 3; i++) addRow({});
  calc();
})();
