/* STAYCRAFT — 랜딩페이지 인터랙션 */
(function () {
  'use strict';

  var CONTACT_EMAIL = 'yangstaycraft@gmail.com';

  /* ---------------- header ---------------- */
  var header = document.getElementById('siteHeader');
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('primaryNav');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '메뉴 열기');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = navToggle.getAttribute('aria-expanded') === 'true';
      nav.classList.toggle('is-open', !open);
      navToggle.setAttribute('aria-expanded', String(!open));
      navToggle.setAttribute('aria-label', open ? '메뉴 열기' : '메뉴 닫기');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeNav();
    });
  }

  /* ---------------- 수수료 계산기 ---------------- */
  var won = function (n) { return Math.round(n).toLocaleString('ko-KR') + '원'; };

  var rateEl = document.getElementById('rate');
  var nightsEl = document.getElementById('nights');
  var feeEl = document.getElementById('fee');

  function updateCalc() {
    if (!rateEl || !nightsEl || !feeEl) return;
    var rate = Number(rateEl.value);
    var nights = Number(nightsEl.value);
    var feeRate = Number(feeEl.value);

    var gross = rate * nights;
    var fees = gross * feeRate / 100;
    var net = gross - fees;

    document.getElementById('rateOut').textContent = won(rate);
    document.getElementById('nightsOut').textContent = nights + '박';
    document.getElementById('feeOut').textContent = feeRate + '%';
    document.getElementById('gross').textContent = won(gross);
    document.getElementById('fees').textContent = '-' + won(fees);
    document.getElementById('net').textContent = won(net);
    document.getElementById('yearly').textContent = won(fees * 12);

    [rateEl, nightsEl, feeEl].forEach(function (el) {
      var pct = (el.value - el.min) / (el.max - el.min) * 100;
      el.style.background = 'linear-gradient(to right, #2E4A3F 0%, #2E4A3F ' + pct + '%, rgba(30,30,30,0.14) ' + pct + '%)';
    });
  }
  [rateEl, nightsEl, feeEl].forEach(function (el) {
    if (el) el.addEventListener('input', updateCalc);
  });
  updateCalc();

  /* ---------------- 브랜드 미리보기 ---------------- */
  var BRANDS = {
    'pension-sea':     { name: '물비늘 스테이', tag: '물비늘 · 바다 앞에서 머무는 하루' },
    'pension-forest':  { name: '이끼재',       tag: '이끼재 · 숲이 머무는 자리' },
    'pension-village': { name: '다옴',         tag: '다옴 · 마을에 다다른 하루' },
    'guest-sea':       { name: '파도칸',       tag: '파도칸 · 파도가 머무는 방' },
    'guest-forest':    { name: '그늘집',       tag: '그늘집 · 나무 그늘 아래 하루' },
    'guest-village':   { name: '마루채',       tag: '마루채 · 마루에 앉은 저녁' },
    'house-sea':       { name: '여울채',       tag: '여울채 · 머무는 물결' },
    'house-forest':    { name: '고요재',       tag: '고요재 · 소리 없는 숲' },
    'house-village':   { name: '온마을',       tag: '온마을 · 마을을 빌린 하루' }
  };

  var choice = { type: 'pension', mood: 'sea' };
  var nameOut = document.getElementById('previewName');
  var mockName = document.getElementById('mockName');
  var mockTag = document.getElementById('mockTag');

  function paintPreview() {
    var brand = BRANDS[choice.type + '-' + choice.mood];
    if (!brand) return;
    if (nameOut) nameOut.textContent = brand.name;
    if (mockName) mockName.textContent = brand.name.split(' ')[0];
    if (mockTag) mockTag.textContent = brand.tag;
  }

  document.querySelectorAll('.chips').forEach(function (group) {
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      group.querySelectorAll('.chip').forEach(function (c) {
        c.classList.toggle('is-on', c === btn);
      });
      var key = group.getAttribute('data-group');
      choice[key] = btn.getAttribute('data-value');
      paintPreview();
    });
  });

  /* 미리보기 조합을 상담 신청 폼으로 넘김 */
  var previewCta = document.getElementById('previewCta');
  if (previewCta) {
    previewCta.addEventListener('click', function () {
      var typeSelect = document.getElementById('type');
      var msg = document.getElementById('message');
      var typeMap = { pension: '펜션', guest: '게스트하우스', house: '독채숙소' };
      var moodMap = { sea: '바다', forest: '숲', village: '마을' };
      if (typeSelect) typeSelect.value = typeMap[choice.type] || '';
      if (msg && !msg.value) {
        msg.value = '브랜드 미리보기에서 ' + (typeMap[choice.type] || '') + ' · ' + (moodMap[choice.mood] || '') + ' 조합으로 상담을 신청합니다.';
      }
    });
  }

  /* ---------------- 패키지 선택 ---------------- */
  var PKG = {
    starter: '브랜드 스타터',
    launch: '런칭 패키지',
    full: '풀 런칭'
  };
  var pkgCta = document.getElementById('packageCta');
  var pkgSelect = document.getElementById('pkg');

  function roParticle(word) {
    var code = word.charCodeAt(word.length - 1);
    if (code < 0xAC00 || code > 0xD7A3) return '로';
    var jong = (code - 0xAC00) % 28;
    return (jong === 0 || jong === 8) ? '로' : '으로';
  }

  document.querySelectorAll('.pkg-card').forEach(function (card) {
    card.addEventListener('click', function () {
      var key = card.getAttribute('data-pkg');

      document.querySelectorAll('.pkg-card').forEach(function (c) {
        var on = c === card;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-selected', String(on));
        var pick = c.querySelector('.pkg-pick');
        if (pick) pick.textContent = on ? '선택됨' : '';
      });

      document.querySelectorAll('.compare [data-col]').forEach(function (cell) {
        cell.classList.toggle('is-active', cell.getAttribute('data-col') === key);
      });

      if (pkgCta) pkgCta.textContent = PKG[key] + roParticle(PKG[key]) + ' 상담 신청';
      if (pkgSelect && PKG[key]) pkgSelect.value = PKG[key];
    });
  });

  /* ---------------- FAQ ---------------- */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var answer = document.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') === 'true';

      btn.setAttribute('aria-expanded', String(!open));
      item.classList.toggle('is-open', !open);
      if (answer) answer.hidden = open;
    });
  });

  /* ---------------- 상담 신청 ---------------- */
  var form = document.getElementById('inquiryForm');
  var status = document.getElementById('formStatus');

  function markInvalid(el, invalid) {
    if (!el) return;
    el.classList.toggle('is-invalid', invalid);
    el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = document.getElementById('name');
      var phone = document.getElementById('phone');
      var consent = document.getElementById('consent');
      var invalid = [];

      [name, phone].forEach(function (el) {
        var bad = !el.value.trim();
        markInvalid(el, bad);
        if (bad) invalid.push(el);
      });
      if (!consent.checked) invalid.push(consent);

      if (invalid.length) {
        if (status) {
          status.className = 'form-status is-error';
          status.textContent = '성함과 연락처를 적어 주시고, 개인정보 수집·이용에 동의해 주세요.';
        }
        invalid[0].focus();
        return;
      }

      var body = [
        'STAYCRAFT 상담 신청',
        '',
        '성함: ' + name.value.trim(),
        '연락처: ' + phone.value.trim(),
        '숙소 지역: ' + (document.getElementById('region').value || '-'),
        '숙소 형태: ' + (document.getElementById('type').value || '-'),
        '준비 단계: ' + (document.getElementById('stage').value || '-'),
        '관심 패키지: ' + (document.getElementById('pkg').value || '-'),
        '',
        '하고 싶은 말:',
        (document.getElementById('message').value.trim() || '-')
      ].join('\n');

      var subject = '[STAYCRAFT 상담 신청] ' + name.value.trim();
      var mailto = 'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      window.location.href = mailto;

      if (status) {
        status.className = 'form-status';
        status.textContent = '메일 앱이 열리면 그대로 보내 주세요. 열리지 않으면 ' + CONTACT_EMAIL + ' 또는 010-2593-1131로 내용을 보내 주셔도 됩니다.';
      }
    });
  }

  /* ---------------- 스크롤 등장 ---------------- */
  var revealTargets = document.querySelectorAll(
    '.h2, .lead, .pain-list, .calc-grid, .reveal-body, .work-card, .pkg-card, ' +
    '.table-wrap, .process-steps, .info-card, .team-card, .status-grid li, .faq-list, .inquiry'
  );

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealTargets.forEach(function (el) {
      el.classList.add('reveal-on');
      io.observe(el);
    });
  }
})();
