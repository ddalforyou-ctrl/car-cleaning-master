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

    /* 공유하기 — 모바일은 네이티브 공유창, PC·미지원 환경은 링크 복사 + 토스트 */
    var toastEl = null, toastTimer = null;
    var showShareToast = function (msg) {
      if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.className = 'share-toast';
        toastEl.setAttribute('role', 'status');
        toastEl.setAttribute('aria-live', 'polite');
        document.body.appendChild(toastEl);
      }
      toastEl.textContent = msg || '링크를 복사했어요! 카톡·문자에 붙여 넣어 보세요.';
      toastEl.classList.remove('is-show');
      void toastEl.offsetWidth;
      toastEl.classList.add('is-show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2200);
    };
    var legacyShareCopy = function (text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    };
    var copyShareUrl = function (url) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(url).then(function () { return true; }, function () { return legacyShareCopy(url); });
      }
      return Promise.resolve(legacyShareCopy(url));
    };
    var shareMeta = function (sel) {
      var el = document.querySelector(sel);
      return el ? (el.getAttribute('content') || '').trim() : '';
    };
    var doShare = function () {
      var can = document.querySelector('link[rel="canonical"]');
      var url = (can && can.href) ? can.href : location.href;
      var title = shareMeta('meta[property="og:title"]') || document.title;
      var desc = shareMeta('meta[property="og:description"]') || shareMeta('meta[name="description"]');
      var track = function (method) {
        if (typeof window.gtag === 'function') {
          try { window.gtag('event', 'share', { method: method, content_type: 'case', item_id: location.pathname }); } catch (err) {}
        }
      };
      if (navigator.share) {
        navigator.share({ title: title, text: desc, url: url }).then(function () {
          track('web_share');
        }, function (err) {
          if (err && err.name === 'AbortError') return;   /* 사용자가 공유창을 닫음: 조용히 무시 */
          copyShareUrl(url).then(function (ok) {
            if (ok) { showShareToast(); track('copy_link'); }
            else showShareToast('링크 복사에 실패했어요. 주소창의 주소를 복사해 주세요.');
          });
        });
      } else {
        copyShareUrl(url).then(function (ok) {
          if (ok) { showShareToast(); track('copy_link'); }
          else showShareToast('링크 복사에 실패했어요. 주소창의 주소를 복사해 주세요.');
        });
      }
    };
    document.addEventListener('click', function (e) {
      var btn = (e.target && e.target.closest) ? e.target.closest('[data-share]') : null;
      if (!btn) return;
      e.preventDefault();
      doShare();
    });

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
