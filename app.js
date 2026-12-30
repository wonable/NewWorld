(function () {
  'use strict';

  /* ---------- 다크/라이트 테마 토글 ---------- */
  var root = document.documentElement;
  var toggle = document.querySelector('[data-theme-toggle]');

  function currentTheme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') {
      return root.dataset.theme;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function paintToggle() {
    if (!toggle) return;
    var dark = currentTheme() === 'dark';
    toggle.textContent = dark ? '☀️ 라이트' : '🌙 다크';
    toggle.setAttribute('aria-label', dark ? '라이트 모드로 전환' : '다크 모드로 전환');
  }

  if (toggle) {
    paintToggle();
    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      root.style.colorScheme = next;
      try { localStorage.setItem('rp-theme', next); } catch (e) {}
      paintToggle();
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onMq = function () { if (!root.dataset.theme) paintToggle(); };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
    }
  }

  /* ---------- 메인 목록: 검색 + 카테고리 필터 ---------- */
  var search = document.querySelector('[data-search]');
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));
  var count = document.querySelector('[data-count]');
  var empty = document.querySelector('[data-empty]');

  if (cards.length) {
    var activeFilter = 'all';

    var applyFilter = function () {
      var q = ((search && search.value) || '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var cats = (card.dataset.category || '').split(/\s+/);
        var okCat = activeFilter === 'all' || cats.indexOf(activeFilter) !== -1;
        var hay = ((card.dataset.keywords || '') + ' ' + card.textContent).toLowerCase();
        var okQ = !q || hay.indexOf(q) !== -1;
        var show = okCat && okQ;
        card.hidden = !show;
        if (show) shown++;
      });
      if (count) {
        count.textContent = '전체 ' + cards.length + '편 중 ' + shown + '편 표시';
      }
      if (empty) empty.classList.toggle('is-visible', shown === 0);
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        activeFilter = chip.dataset.filter || 'all';
        chips.forEach(function (c) {
          c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
        });
        applyFilter();
      });
    });

    if (search) search.addEventListener('input', applyFilter);

    /* 주소 끝의 #해시로 카테고리 진입 (예: #beauty) */
    var fromHash = (window.location.hash || '').replace('#', '');
    if (fromHash && chips.some(function (c) { return c.dataset.filter === fromHash; })) {
      activeFilter = fromHash;
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', c.dataset.filter === fromHash ? 'true' : 'false');
      });
    }

    applyFilter();
  }

  /* ---------- 제휴 링크 슬롯: 클릭 시 페이지 내 안내 + 이 글 주소 복사 ---------- */
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  var slots = Array.prototype.slice.call(document.querySelectorAll('[data-affiliate-slot]'));
  slots.forEach(function (slot) {
    var btn = slot.querySelector('.affiliate-btn');
    var status = slot.querySelector('.affiliate-status');
    if (!btn || !status) return;

    btn.addEventListener('click', function () {
      var id = slot.dataset.affiliateSlot || '';
      var label = btn.dataset.label || '쿠팡 파트너스 링크';
      slot.dataset.affiliateStatus = 'pending';

      copyText(window.location.href).then(function (copied) {
        var msg = '이 자리는 「' + label + '」 파트너스 링크 연결 대기 자리입니다 (슬롯: ' + id + '). '
          + '아직 발급된 쿠팡 파트너스 단축 URL이 없어 실제 구매 링크가 아닙니다. ';
        msg += copied
          ? '대신 이 글의 주소를 복사했습니다: ' + window.location.href
          : '이 글의 주소: ' + window.location.href;
        status.textContent = msg;
        status.classList.add('is-visible', 'is-ok');
      });
    });
  });
})();
