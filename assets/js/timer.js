/* 수능 D-Day & 교시별 타이머 */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- D-Day ---------- */
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function updateDday() {
    var sel = $("examSelect").value;
    var dateStr = sel === "custom" ? $("customDate").value : sel;
    $("customDateBox").classList.toggle("hide", sel !== "custom");
    if (!dateStr) return;

    var parts = dateStr.split("-").map(Number);
    var exam = new Date(parts[0], parts[1] - 1, parts[2]);
    var today = startOfDay(new Date());
    var diff = Math.round((exam - today) / 86400000);

    var numEl = $("ddayNum");
    var labelEl = $("ddayLabel");
    var box = numEl.parentNode;

    if (diff > 0) {
      numEl.innerHTML = diff + "<span>일</span>";
      labelEl.textContent = "시험일까지 " + diff + "일 남았습니다";
      box.classList.remove("past");
    } else if (diff === 0) {
      numEl.innerHTML = "D<span>-DAY</span>";
      labelEl.textContent = "오늘이 시험일입니다";
      box.classList.remove("past");
    } else {
      numEl.innerHTML = "D+" + Math.abs(diff) + "<span>일</span>";
      labelEl.textContent = "시험이 " + Math.abs(diff) + "일 지났습니다";
      box.classList.add("past");
    }

    var days = ["일", "월", "화", "수", "목", "금", "토"];
    $("examDateText").textContent = exam.getFullYear() + ". " + (exam.getMonth() + 1) + ". " + exam.getDate() + ".";
    $("examDayText").textContent = days[exam.getDay()] + "요일";

    var weeks = diff > 0 ? Math.ceil(diff / 7) : 0;
    $("weekNum").innerHTML = weeks + "<span>주</span>";
  }

  $("examSelect").addEventListener("change", updateDday);
  $("customDate").addEventListener("change", updateDday);
  updateDday();

  /* ---------- 타이머 ---------- */
  var totalSec = 80 * 60;
  var remain = totalSec;
  var endAt = 0;
  var running = false;
  var tick = null;

  function paint() {
    var s = Math.max(0, Math.ceil(remain));
    var mm = Math.floor(s / 60);
    var ss = s % 60;
    var clock = $("timerClock");
    clock.textContent = (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss;
    clock.classList.toggle("warning", s <= 300 && s > 0);
    var pct = totalSec > 0 ? ((totalSec - s) / totalSec) * 100 : 0;
    $("timerBar").style.width = Math.min(100, Math.max(0, pct)) + "%";
  }

  function beep() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      [0, 0.45, 0.9].forEach(function (t) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.001, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.32);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + t);
        o.stop(ctx.currentTime + t + 0.34);
      });
      setTimeout(function () { ctx.close(); }, 2000);
    } catch (e) { /* 소리 재생 실패는 무시 */ }
  }

  function loop() {
    remain = (endAt - Date.now()) / 1000;
    if (remain <= 0) {
      remain = 0;
      stop(true);
      paint();
      return;
    }
    paint();
  }

  function start() {
    if (running) return;
    if (remain <= 0) remain = totalSec; // 종료 후 바로 시작하면 처음부터 다시
    if (remain >= totalSec) remain = totalSec;
    endAt = Date.now() + remain * 1000;
    running = true;
    tick = setInterval(loop, 200);
    $("startBtn").textContent = "진행 중";
    $("startBtn").disabled = true;
    $("pauseBtn").disabled = false;
  }

  function pause() {
    if (!running) return;
    running = false;
    clearInterval(tick);
    remain = Math.max(0, (endAt - Date.now()) / 1000);
    $("startBtn").textContent = "계속";
    $("startBtn").disabled = false;
    $("pauseBtn").disabled = true;
    paint();
  }

  function stop(finished) {
    running = false;
    clearInterval(tick);
    $("startBtn").textContent = finished ? "시작" : "시작";
    $("startBtn").disabled = false;
    $("pauseBtn").disabled = true;
    if (finished) {
      $("timerSubject").textContent = "시간 종료 · 수고했습니다";
      beep();
    }
  }

  function reset() {
    running = false;
    clearInterval(tick);
    remain = totalSec;
    $("startBtn").textContent = "시작";
    $("startBtn").disabled = false;
    $("pauseBtn").disabled = true;
    paint();
  }

  function setMinutes(min, name) {
    totalSec = Math.max(1, Math.round(min * 60));
    reset();
    $("timerSubject").textContent = name + " · " + Math.max(1, Math.round(min)) + "분";
  }

  $("startBtn").addEventListener("click", start);
  $("pauseBtn").addEventListener("click", pause);
  $("resetBtn").addEventListener("click", reset);

  document.querySelectorAll("#presets button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("#presets button").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      setMinutes(parseFloat(btn.getAttribute("data-min")), btn.getAttribute("data-name"));
    });
  });

  $("setCustom").addEventListener("click", function () {
    var v = parseFloat($("customMin").value);
    if (isNaN(v) || v <= 0) return;
    document.querySelectorAll("#presets button").forEach(function (b) { b.classList.remove("active"); });
    setMinutes(v, "직접 설정");
  });

  // 화면 전환 시 타이머 오차 보정
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && running) loop();
  });

  paint();
})();
