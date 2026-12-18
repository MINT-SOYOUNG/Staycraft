/* =========================================================
   QR 코드 생활 활용법 — 슬라이드 컨트롤러
   · #1 ~ #20 해시 이동 / 새로고침·직접 링크로 해당 장 열기
   · ←→ Space PageUp/Down Home End · F 전체화면 · B 화면 가리기
   · G 목차 · ? 도움말 · 터치 스와이프 · 이전/다음 버튼
   ========================================================= */
(function () {
  'use strict';

  var stage   = document.getElementById('stage');
  var slides  = Array.prototype.slice.call(stage.querySelectorAll('.slide'));
  var total   = slides.length;
  var curEl   = document.getElementById('cur');
  var totalEl = document.getElementById('total');
  var bar     = document.getElementById('progress-bar');
  var btnPrev = document.getElementById('btn-prev');
  var btnNext = document.getElementById('btn-next');
  var btnFull = document.getElementById('btn-full');
  var btnIdx  = document.getElementById('btn-index');
  var btnHelp = document.getElementById('btn-help');
  var indexEl = document.getElementById('index');
  var idxGrid = document.getElementById('index-grid');
  var helpEl  = document.getElementById('help');
  var viewport= document.getElementById('viewport');

  var index = 0;
  var idleTimer = null;

  /* ---------- 화면 맞춤 ---------- */
  function fit() {
    var w = viewport.clientWidth || window.innerWidth;
    var h = viewport.clientHeight || window.innerHeight;
    var s = Math.min(w / 1600, h / 900);
    stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 120); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);

  /* ---------- 목차 ---------- */
  slides.forEach(function (s, i) {
    var label = s.getAttribute('data-label') || ('슬라이드 ' + (i + 1));
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'index__item';
    b.setAttribute('data-goto', String(i));
    b.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b><span>' + label + '</span>';
    idxGrid.appendChild(b);
  });
  var idxItems = Array.prototype.slice.call(idxGrid.querySelectorAll('.index__item'));

  /* ---------- 슬라이드 전환 ---------- */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function show(i, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(total - 1, i));

    slides.forEach(function (s, k) {
      var on = (k === i);
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });

    // 다른 장으로 넘어가면 재생 중인 영상 멈춤
    slides.forEach(function (s, k) {
      if (k === i) return;
      Array.prototype.forEach.call(s.querySelectorAll('video'), function (v) {
        if (!v.paused) v.pause();
      });
    });

    index = i;
    curEl.textContent = pad2(i + 1);
    bar.style.width = (((i + 1) / total) * 100).toFixed(2) + '%';
    btnPrev.disabled = (i === 0);
    btnNext.disabled = (i === total - 1);
    idxItems.forEach(function (it, k) {
      it.classList.toggle('is-current', k === i);
      it.setAttribute('aria-current', k === i ? 'true' : 'false');
    });

    var label = slides[i].getAttribute('data-label') || '';
    document.title = pad2(i + 1) + ' · ' + label + ' — QR 코드 생활 활용법';

    var hash = '#' + (i + 1);
    if (location.hash !== hash) {
      try { history.replaceState(null, '', hash); }
      catch (e) { location.hash = hash; }
    }
    if (opts.scroll !== false) {
      // 목차에서 이동한 경우 목차 닫기
      closeIndex();
    }
  }

  function next() { show(index + 1); }
  function prev() { show(index - 1); }

  function fromHash() {
    var m = /^#(\d+)$/.exec(location.hash || '');
    if (!m) return 0;
    var n = parseInt(m[1], 10);
    if (!isFinite(n)) return 0;
    return Math.max(0, Math.min(total - 1, n - 1));
  }

  /* ---------- 오버레이 ---------- */
  function openIndex() { indexEl.hidden = false; poke(); }
  function closeIndex() { indexEl.hidden = true; }
  function toggleIndex() { indexEl.hidden ? openIndex() : closeIndex(); }
  function toggleHelp() { helpEl.hidden = !helpEl.hidden; poke(); }

  /* ---------- 전체화면 ---------- */
  function toggleFull() {
    var d = document;
    if (!d.fullscreenElement && !d.webkitFullscreenElement) {
      var el = d.documentElement;
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) {
        var p = req.call(el);
        if (p && p.catch) p.catch(function () {});
      }
    } else {
      var exit = d.exitFullscreen || d.webkitExitFullscreen;
      if (exit) {
        var q = exit.call(d);
        if (q && q.catch) q.catch(function () {});
      }
    }
  }

  /* ---------- 조작 바 자동 숨김 ---------- */
  function poke() {
    document.body.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (!indexEl.hidden || !helpEl.hidden) return;
      document.body.classList.add('is-idle');
    }, 2800);
  }
  ['mousemove', 'mousedown', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, poke, { passive: true });
  });
  poke();

  /* ---------- OX 퀴즈 정답 ----------
     원본 PPT 처럼 정답(O·X)은 처음에는 숨겨 두고, 문제를 누르면 페이드 인 한다. */
  function revealAnswer(n) {
    Array.prototype.forEach.call(document.querySelectorAll('.slide .ans[data-ans="' + n + '"]'),
      function (img) { img.classList.toggle('is-on'); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.slide .hot, .slide .ans'), function (el) {
    function act(e) {
      e.preventDefault();
      e.stopPropagation();
      revealAnswer(el.getAttribute('data-ans'));
    }
    el.addEventListener('click', act);
    if (el.tagName !== 'BUTTON') {
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') act(e);
      });
    }
  });

  /* ---------- 이벤트 ---------- */
  btnPrev.addEventListener('click', prev);
  btnNext.addEventListener('click', next);
  btnFull.addEventListener('click', toggleFull);
  btnIdx.addEventListener('click', toggleIndex);
  btnHelp.addEventListener('click', toggleHelp);
  document.getElementById('help-close').addEventListener('click', function () { helpEl.hidden = true; });

  idxGrid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-goto]');
    if (!b) return;
    show(parseInt(b.getAttribute('data-goto'), 10));
  });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;

    if (k === 'Escape') {
      if (!helpEl.hidden) { helpEl.hidden = true; return; }
      if (!indexEl.hidden) { closeIndex(); return; }
      if (document.body.classList.contains('is-black')) { document.body.classList.remove('is-black'); return; }
      return;
    }
    if (!helpEl.hidden && (k === '?' || k === '/')) { helpEl.hidden = true; return; }

    switch (k) {
      case 'ArrowRight':
      case 'PageDown':
      case 'ArrowDown':
        e.preventDefault(); next(); break;
      case 'ArrowLeft':
      case 'PageUp':
      case 'ArrowUp':
        e.preventDefault(); prev(); break;
      case ' ':
        e.preventDefault(); e.shiftKey ? prev() : next(); break;
      case 'Home':
        e.preventDefault(); show(0); break;
      case 'End':
        e.preventDefault(); show(total - 1); break;
      case 'f': case 'F':
        e.preventDefault(); toggleFull(); break;
      case 'b': case 'B':
        e.preventDefault(); document.body.classList.toggle('is-black'); break;
      case 'g': case 'G':
        e.preventDefault(); toggleIndex(); break;
      case '?': case '/':
        e.preventDefault(); toggleHelp(); break;
      default: break;
    }
  });

  /* ---------- 터치 스와이프 ---------- */
  var tx = 0, ty = 0, tt = 0;
  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    tx = e.touches[0].clientX; ty = e.touches[0].clientY; tt = Date.now();
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0];
    var dx = t.clientX - tx, dy = t.clientY - ty, dt = Date.now() - tt;
    if (dt > 700) return;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 80) {
      // 영상 위에서의 조작은 건드리지 않음
      if (e.target.closest && e.target.closest('video')) return;
      dx < 0 ? next() : prev();
    }
  }, { passive: true });

  /* ---------- 해시 변화(주소 직접 입력·뒤로가기) ---------- */
  window.addEventListener('hashchange', function () {
    var i = fromHash();
    if (i !== index) show(i, { scroll: false });
  });

  /* ---------- 시작 ---------- */
  totalEl.textContent = String(total);
  show(fromHash(), { scroll: false });

  // 이전/다음 외부 제어용(발표 리모컨 앱 등에서 사용할 수 있게)
  window.qrdeck = { go: function (n) { show(n - 1); }, next: next, prev: prev, total: total };
})();
