/* 기말고사 목표점수 역산기 */
(function () {
  "use strict";

  var el = function (id) { return document.getElementById(id); };
  var inputs = ["midWeight", "midScore", "perfWeight", "perfScore", "finWeight", "targetScore", "finMax"];
  // 부동소수점 오차 허용치. 75.6*0.3 + 89.6*0.45 = 62.99999999999999 처럼
  // 경계값이 아주 작게 어긋나 '불가능'으로 잘못 판정되는 것을 막는다.
  var EPS = 1e-9;

  function num(id) {
    var v = parseFloat(el(id).value);
    return isNaN(v) ? 0 : v;
  }

  function calc() {
    var mw = num("midWeight"), ms = num("midScore");
    var pw = num("perfWeight"), ps = num("perfScore");
    var fw = num("finWeight");
    var target = num("targetScore");
    var finMax = num("finMax") || 100;

    var totalW = mw + pw + fw;
    var note = el("weightNote");
    if (Math.abs(totalW - 100) > 0.01) {
      note.innerHTML = "<strong style='color:var(--danger)'>반영비율 합계: " + fmt(totalW, 1) + "%</strong> — 세 평가의 반영비율 합이 100%가 되어야 정확합니다.";
    } else {
      note.textContent = "반영비율 합계: 100%";
    }

    var midC = ms * mw / 100;
    var perfC = ps * pw / 100;
    var secured = midC + perfC;
    var perPoint = fw / 100;

    el("midContrib").textContent = fmt(midC, 2);
    el("perfContrib").textContent = fmt(perfC, 2);
    el("secured").textContent = fmt(secured, 2) + "점";
    el("remaining").textContent = fmt(target - secured, 2) + "점";
    el("perPoint").textContent = perPoint === 0 ? "-" : "+" + fmt(perPoint, 2) + "점";
    el("maxPossible").textContent = fmt(secured + fw, 2) + "점";
    el("minPossible").textContent = fmt(secured, 2) + "점";

    var need = perPoint > 0 ? (target - secured) / perPoint : Infinity;
    var needScaled = need / 100 * finMax; // 기말 만점이 100이 아닐 때

    // 소수 첫째 자리 기준 올림. 99.333…을 99.3으로 반올림해 표시하면 그 점수로는 목표에 미달한다.
    function ceil1(v) {
      if (!isFinite(v)) return v;
      return Math.ceil(v * 10 - 1e-9) / 10;
    }

    var big = el("needScore");
    var sub = el("needSub");
    var unitEl = document.querySelector(".result-big .unit");

    if (perPoint <= 0) {
      big.textContent = "-";
      if (unitEl) unitEl.style.display = "none";
      sub.textContent = "기말고사 반영비율이 0%입니다. 반영비율을 확인하세요.";
      el("targetTable").innerHTML = "<tr><td colspan='3' class='muted small'>기말 반영비율이 없어 계산할 수 없습니다.</td></tr>";
      return;
    }

    if (need > 100 + EPS) {
      big.textContent = "불가능";
      if (unitEl) unitEl.style.display = "none";
      big.style.fontSize = "34px";
      big.style.color = "var(--danger)";
      sub.innerHTML = "기말에서 <strong>" + fmt(Math.min(ceil1(need), 999), 1) + "점</strong>이 필요해 100점으로도 목표에 닿지 않습니다. 최대 달성 가능 총점은 " +
        fmt(secured + fw, 1) + "점입니다.";
    } else if (need <= EPS) {
      big.textContent = "0";
      if (unitEl) unitEl.style.display = "";
      big.style.fontSize = "";
      big.style.color = "var(--ok)";
      sub.innerHTML = "기말 0점이어도 목표 " + fmt(target, 1) + "점을 넘습니다. 이미 확보한 점수가 충분합니다.";
    } else {
      big.textContent = fmt(ceil1(need), 1);
      if (unitEl) unitEl.style.display = "";
      big.style.fontSize = "";
      big.style.color = "var(--navy)";
      sub.innerHTML = "100점 만점 기준이며, 소수 첫째 자리에서 <strong>올림</strong>한 값입니다(반올림하면 목표에 미달할 수 있습니다)." +
        (finMax !== 100 ? " 기말 만점 " + finMax + "점 기준으로는 <strong>" + fmt(ceil1(needScaled), 1) + "점</strong>입니다." : "");
    }

    // 목표별 표
    var targets = [100, 95, 90, 85, 80, 75, 70];
    if (targets.indexOf(target) < 0) targets.push(target);
    targets = targets.filter(function (v, I, arr) { return arr.indexOf(v) === I; }).sort(function (a, b) { return b - a; });

    el("targetTable").innerHTML = targets.map(function (t) {
      var n = (t - secured) / perPoint;
      var status, cls;
      if (t <= secured + EPS) { status = "이미 달성"; cls = "badge-ok"; n = 0; }
      else if (n > 100 + EPS) { status = "불가능"; cls = "badge-fail"; }
      else if (n > 90 + EPS) { status = "매우 어려움"; cls = "badge-warn"; }
      else { status = "가능"; cls = "badge-ok"; }
      var cell = t <= secured + EPS ? "0점" : (n > 100 + EPS ? "100점 초과" : fmt(ceil1(n), 1) + "점");
      return "<tr" + (t === target ? " style='background:#f8fbff'" : "") + "><td>" + t + "점" + (t === target ? " <span class='small muted'>(목표)</span>" : "") +
        "</td><td class='num'>" + cell + "</td><td class='num'><span class='badge " + cls + "'>" + status + "</span></td></tr>";
    }).join("");
  }

  inputs.forEach(function (id) {
    el(id).addEventListener("input", calc);
    el(id).addEventListener("change", calc);
  });

  calc();
})();
