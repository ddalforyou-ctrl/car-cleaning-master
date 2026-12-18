/* 카크리닝마스터 — 시공 사례 페이지 공통 동작
   (메인 홈의 헤더·떠 있는 버튼·스크롤 등장 효과와 같은 동작만 담당.
    네트워크 요청·쿠키·저장소 사용 없음. 시공 영상 자동재생은 각 페이지 안 스크립트가 담당.) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('.hd');
    var nav = document.getElementById('nav');
    var burger = document.querySelector('.hd__burger');

    /* 모바일 메뉴 */
    if (header && nav && burger) {
      var setMenu = function (open) {
        nav.classList.toggle('is-open', open);
        header.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
        document.body.classList.toggle('menu-open', open);
      };
      burger.addEventListener('click', function () {
        setMenu(burger.getAttribute('aria-expanded') !== 'true');
      });
      nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setMenu(false);
      });
      var mq = window.matchMedia('(min-width: 861px)');
      if (mq.addEventListener) mq.addEventListener('change', function (m) { if (m.matches) setMenu(false); });

      /* 스크롤 시 헤더 배경 */
      var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    /* 떠 있는 버튼 (맨 위로) */
    var fl = document.querySelector('.float');
    if (fl) {
      var onFl = function () { fl.classList.toggle('is-show', window.scrollY > 500); };
      window.addEventListener('scroll', onFl, { passive: true });
      onFl();
      var topBtn = fl.querySelector('.float__top');
      if (topBtn) topBtn.addEventListener('click', function () {
        var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, left: 0, behavior: still ? 'auto' : 'smooth' });
      });
    }

    /* 스크롤 등장 */
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  });
})();
