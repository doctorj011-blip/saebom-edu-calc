/* 새봄 입시계산기 — 공통 스크립트 */
(function () {
  "use strict";

  // 모바일 메뉴
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("siteNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "✕" : "☰";
    });
  }

  // 현재 페이지 네비게이션 표시
  var path = location.pathname.replace(/\/index\.html$/, "/");
  var links = document.querySelectorAll(".site-nav a");
  for (var i = 0; i < links.length; i++) {
    var href = links[i].getAttribute("href");
    if (!href) continue;
    var target = new URL(href, location.href).pathname.replace(/\/index\.html$/, "/");
    if (target === path) links[i].classList.add("active");
  }

  // 연도
  var years = document.querySelectorAll("[data-year]");
  for (var y = 0; y < years.length; y++) {
    years[y].textContent = String(new Date().getFullYear());
  }
})();

/* 숫자 포맷 도우미 (여러 계산기에서 공용) */
function fmt(n, digits) {
  if (!isFinite(n)) return "-";
  var d = typeof digits === "number" ? digits : 2;
  return n.toLocaleString("ko-KR", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function fmtInt(n) {
  if (!isFinite(n)) return "-";
  return Math.round(n).toLocaleString("ko-KR");
}
