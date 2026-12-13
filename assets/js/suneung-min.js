/* 수능 최저학력기준 계산기 */
(function () {
  "use strict";

  var ids = ["gKorean", "gMath", "gEnglish", "gHistory", "gT1", "gT2"];
  var defaults = { gKorean: 2, gMath: 2, gEnglish: 3, gHistory: 3, gT1: 3, gT2: 3 };

  ids.forEach(function (id) {
    var sel = document.getElementById(id);
    var html = '<option value="">미응시</option>';
    for (var i = 1; i <= 9; i++) {
      html += '<option value="' + i + '"' + (i === defaults[id] ? " selected" : "") + ">" + i + "등급</option>";
    }
    sel.innerHTML = html;
    sel.addEventListener("change", calc);
  });

  function grade(id) {
    var v = document.getElementById(id).value;
    return v === "" ? null : parseInt(v, 10);
  }

  function combinations(arr, k) {
    var out = [];
    (function pick(start, cur) {
      if (cur.length === k) { out.push(cur.slice()); return; }
      for (var i = start; i < arr.length; i++) {
        cur.push(arr[i]);
        pick(i + 1, cur);
        cur.pop();
      }
    })(0, []);
    return out;
  }

  function calc() {
    var korean = grade("gKorean");
    var math = grade("gMath");
    var english = grade("gEnglish");
    var history = grade("gHistory");
    var t1 = grade("gT1");
    var t2 = grade("gT2");

    var n = parseInt(document.getElementById("nSubj").value, 10);
    var m = parseInt(document.getElementById("mSum").value, 10) || 0;
    var tamguMode = document.getElementById("tamguMode").value;
    var engMode = document.getElementById("engMode").value;

    // 탐구 반영 값
    // 평균(반올림·절사)·합산 방식은 2과목을 모두 입력해야 한 영역 값이 나온다.
    // 한 과목만 입력된 상태를 그 과목 등급으로 대신 쓰면 실제보다 유리하게(또는 불리하게) 판정되므로,
    // 두 칸 중 하나라도 비어 있으면 탐구를 계산 대상에서 제외한다. (상위 1과목 방식은 예외)
    var tamguModeLabel = { avg_round: "탐구 2과목 평균(반올림)", avg_floor: "탐구 2과목 평균(절사)", sum: "탐구 2과목 합산", best: "탐구 2과목 중 상위 1과목" }[tamguMode] || "탐구";
    var tamguNeedsBoth = tamguMode === "sum" || tamguMode === "avg_round" || tamguMode === "avg_floor";
    var tamguIncomplete = tamguNeedsBoth && !(t1 != null && t2 != null) && (t1 != null || t2 != null);
    var tamguValue = null, tamguLabel = "";
    if (t1 != null && t2 != null) {
      if (tamguMode === "sum") { tamguValue = t1 + t2; tamguLabel = "탐구 " + t1 + "+" + t2 + " 합산"; }
      else if (tamguMode === "avg_floor") { tamguValue = Math.floor((t1 + t2) / 2); tamguLabel = "탐구 평균 절사"; }
      else if (tamguMode === "best") { tamguValue = Math.min(t1, t2); tamguLabel = "탐구 상위 1과목"; }
      else { tamguValue = Math.round((t1 + t2) / 2); tamguLabel = "탐구 평균 반올림"; }
    } else if (tamguMode === "best" && (t1 != null || t2 != null)) {
      tamguValue = t1 != null ? t1 : t2; tamguLabel = "탐구 1과목(상위 1과목 기준)";
    }

    var candidates = [];
    if (korean != null) candidates.push({ key: "국어", value: korean, grade: korean });
    if (math != null) candidates.push({ key: "수학", value: math, grade: math });
    if (english != null && engMode === "include") candidates.push({ key: "영어", value: english, grade: english });
    if (tamguValue != null) candidates.push({ key: "탐구", value: tamguValue, grade: tamguValue });

    // 영역별 표
    var areaRows = [];
    areaRows.push({ name: "국어", grade: korean, applied: korean == null ? null : korean });
    areaRows.push({ name: "수학", grade: math, applied: math == null ? null : math });
    areaRows.push({ name: "영어", grade: english, applied: english == null ? null : (engMode === "include" ? english : "제외") });
    areaRows.push({ name: "탐구", grade: t1 == null && t2 == null ? null : [t1, t2].filter(function (x) { return x != null; }).join("·"), applied: tamguValue == null ? (tamguIncomplete ? "제외" : null) : tamguValue });
    areaRows.push({ name: "한국사", grade: history, applied: history == null ? "미응시" : "별도 요건" });

    var body = document.getElementById("areaBody");
    body.innerHTML = areaRows.map(function (r) {
      return "<tr><td>" + r.name + "</td><td class='num'>" + (r.grade == null ? "-" : r.grade) +
        "</td><td class='num'>" + (r.applied == null ? "-" : r.applied) + "</td></tr>";
    }).join("") +
      "<tr><td colspan='3' class='small muted'>" + (tamguLabel ? "탐구 반영: " + tamguLabel : (tamguIncomplete ? "탐구 반영: 입력 부족으로 제외" : "탐구 미선택")) + "</td></tr>";

    // 탐구 입력 부족 안내
    var tNote = document.getElementById("tamguNote");
    if (tNote) {
      if (tamguIncomplete) {
        tNote.innerHTML = "<strong>탐구 2과목 반영 기준에서는 탐구1·탐구2를 모두 입력해야 반영됩니다.</strong> " +
          "지금은 한 과목만 입력되어 탐구 영역을 계산에서 제외했습니다. 선택한 방식은 ‘" + tamguModeLabel + "’입니다." +
          (tamguMode === "best" ? "" : " 두 과목을 모두 입력하거나, 대학이 ‘상위 1과목’을 반영한다면 탐구 반영 방식을 바꿔 보세요.");
        tNote.style.color = "var(--warn)";
      } else if (tamguMode === "best" && (t1 == null || t2 == null)) {
        tNote.textContent = "‘상위 1과목’ 기준이라 입력된 1과목으로 계산했습니다. 2과목을 모두 입력하면 더 좋은 쪽이 자동 반영됩니다.";
        tNote.style.color = "";
      } else {
        tNote.textContent = "";
      }
    }

    // 한국사 안내
    var hNote = document.getElementById("historyNote");
    if (history == null) {
      hNote.innerHTML = "<strong>한국사 미응시:</strong> 대부분의 대학이 한국사 응시를 필수로 요구합니다. 미응시는 결격 사유가 될 수 있습니다.";
    } else if (history >= 5) {
      hNote.innerHTML = "<strong>한국사 " + history + "등급:</strong> ‘4등급 이내’ 등 별도 최소 등급을 두는 대학이 많습니다. 지원 대학 요강을 확인하세요.";
    } else {
      hNote.textContent = "한국사는 대개 등급 합에 포함하지 않고 응시 여부·최소 등급만 확인합니다.";
    }

    // 조합 계산
    var combos = candidates.length >= n ? combinations(candidates, n) : [];
    var results = combos.map(function (c) {
      var sum = c.reduce(function (a, b) { return a + b.value; }, 0);
      return { names: c.map(function (x) { return x.key; }).join(" + "), sum: sum, pass: sum <= m };
    }).sort(function (a, b) { return a.sum - b.sum; });

    var verdictBig = document.getElementById("verdictBig");
    var verdictBox = document.getElementById("verdictBox");
    var bestSumEl = document.getElementById("bestSum");
    var marginEl = document.getElementById("marginText");
    document.getElementById("criteriaText").textContent = n + "과목 합 " + m + " 이하";

    if (candidates.length < n) {
      verdictBig.textContent = "판정 불가";
      verdictBig.style.color = "var(--warn)";
      verdictBox.innerHTML = "<div class='verdict warn'><span class='big'>과목 수 부족</span><p>" + n + "과목 기준인데 반영 가능한 영역이 " +
        candidates.length + "개뿐입니다. 영어 포함 여부·응시 영역을 확인하세요." +
        (tamguIncomplete ? " 탐구 2과목 반영 기준에서는 탐구1·탐구2를 모두 입력해야 탐구가 반영됩니다." : "") + "</p></div>";
      bestSumEl.textContent = "-";
      marginEl.textContent = "-";
      document.getElementById("comboBody").innerHTML = "<tr><td colspan='3' class='muted small'>조합을 만들 수 없습니다.</td></tr>";
      return;
    }

    var best = results[0];
    var pass = best.pass;
    verdictBig.textContent = pass ? "충족" : "미충족";
    verdictBig.style.color = pass ? "var(--ok)" : "var(--danger)";
    verdictBox.innerHTML = "<div class='verdict " + (pass ? "ok" : "fail") + "'><span class='big'>" + best.sum + "등급</span><p>" +
      (pass ? "가장 유리한 조합(" + best.names + ")으로 기준을 충족합니다."
            : "가장 유리한 조합(" + best.names + ")으로도 " + (best.sum - m) + "등급이 부족합니다.") + "</p></div>";

    bestSumEl.textContent = best.sum + "등급 (" + best.names + ")";
    marginEl.textContent = pass ? (m - best.sum) + "등급 여유" : (best.sum - m) + "등급 초과";

    document.getElementById("comboBody").innerHTML = results.map(function (r) {
      return "<tr><td>" + r.names + "</td><td class='num'>" + r.sum + "</td><td class='num'>" +
        "<span class='badge " + (r.pass ? "badge-ok" : "badge-fail") + "'>" + (r.pass ? "충족" : "미충족") + "</span></td></tr>";
    }).join("");
  }

  document.querySelectorAll("#presetChips .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      document.querySelectorAll("#presetChips .chip").forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      if (chip.getAttribute("data-n") === "custom") return;
      document.getElementById("nSubj").value = chip.getAttribute("data-n");
      document.getElementById("mSum").value = chip.getAttribute("data-m");
      calc();
    });
  });

  ["nSubj", "mSum", "tamguMode", "engMode"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      document.querySelectorAll("#presetChips .chip").forEach(function (c) {
        c.classList.toggle("active", c.getAttribute("data-n") === document.getElementById("nSubj").value &&
          c.getAttribute("data-m") === document.getElementById("mSum").value);
      });
      calc();
    });
    document.getElementById(id).addEventListener("change", calc);
  });

  calc();
})();
