/* STAYCRAFT — 랜딩페이지 인터랙션 */
(function () {
  'use strict';

  var CONTACT_EMAIL = 'yangstaycraft@gmail.com';

  /* ---------------- GA4 이벤트 기록 (Google 태그 dataLayer로 전달) ---------------- */
  function pushDataLayer(payload) {
    try { (window.dataLayer = window.dataLayer || []).push(payload); } catch (e) {}
  }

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

  /* 수수료 계산기 사용 이벤트: 슬라이더를 멈추거나 값이 확정됐을 때 1회만 전송 */
  var calcPushTimer = null;
  var lastCalcSig = rateEl && nightsEl && feeEl
    ? [Number(rateEl.value), Number(nightsEl.value), Number(feeEl.value)].join('|')
    : '';

  function pushCalcUse() {
    calcPushTimer = null;
    if (!rateEl || !nightsEl || !feeEl) return;
    var values = [Number(rateEl.value), Number(nightsEl.value), Number(feeEl.value)];
    var sig = values.join('|');
    if (sig === lastCalcSig) return;
    lastCalcSig = sig;
    pushDataLayer({
      event: 'fee_calculator_use',
      nightly_rate: values[0],
      nights_per_month: values[1],
      commission_rate: values[2]
    });
  }

  function scheduleCalcUse() {
    if (calcPushTimer) clearTimeout(calcPushTimer);
    calcPushTimer = setTimeout(pushCalcUse, 700);
  }

  [rateEl, nightsEl, feeEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', scheduleCalcUse);
    el.addEventListener('change', function () {
      if (calcPushTimer) {
        clearTimeout(calcPushTimer);
        pushCalcUse();
      }
    });
  });

  /* ---------------- 브랜드 미리보기 (LUMINA · GROVE · PALETTE) ---------------- */
  var BRANDS = {
    'pension-sea':     { name: '윤슬 스테이', tag: '윤슬 · 바다 빛이 머무는 하루' },
    'pension-forest':  { name: '담숲 스테이', tag: '담숲 · 숲의 숨을 담은 자리' },
    'pension-village': { name: '온기 스테이', tag: '온기 · 햇살이 머무는 마당' },
    'guest-sea':       { name: '해담',         tag: '해담 · 바다를 담은 작은 집' },
    'guest-forest':    { name: '우드노트',     tag: '우드노트 · 나무 결이 흐르는 방' },
    'guest-village':   { name: '테라 하우스',  tag: '테라 · 골목의 색을 담은 방' },
    'house-sea':       { name: '서안',         tag: '서안 · 바다 곁 고요한 독채' },
    'house-forest':    { name: '포레온',       tag: '포레온 · 숲 안에 놓인 독채' },
    'house-village':   { name: '사유',         tag: '사유 · 온전히 머무는 한 채' }
  };

  /* 분위기별 3대 데모 콘셉트 */
  var CONCEPTS = {
    sea: {
      key: 'lumina', name: 'LUMINA', tagline: '빛의 물결',
      font: '명조체 · Noto Serif KR',
      palette: ['#FBFAF7', '#DCE4EC', '#3D5068', '#142438']
    },
    forest: {
      key: 'grove', name: 'GROVE', tagline: '숲의 숨',
      font: '고딕체 · Pretendard',
      palette: ['#FBFAF7', '#DDE5DF', '#B5927A', '#2E4A3F']
    },
    village: {
      key: 'palette', name: 'PALETTE', tagline: '마을의 색',
      font: '모던 세리프 · Noto Serif KR',
      palette: ['#FAF7F2', '#ECE8E1', '#C27D5E', '#4A3428']
    }
  };

  /* 조합별 미니 브라우저 카드 사진 */
  var MOCK_PHOTOS = {
    'pension-sea':     ['assets/img/concept-lumina.jpg', '바다를 담은 통창 앞 펜션 침실'],
    'guest-sea':       ['assets/img/concept-lumina.jpg', '바다 빛이 드는 게스트하우스 객실'],
    'house-sea':       ['assets/img/concept-lumina.jpg', '바다를 품은 독채 스테이 침실'],
    'pension-forest':  ['assets/img/concept-grove.jpg', '숲을 마주한 우드 톤 객실'],
    'guest-forest':    ['assets/img/concept-grove.jpg', '숲이 창으로 들어오는 게스트하우스 객실'],
    'house-forest':    ['assets/img/concept-grove.jpg', '숲에 앉은 독채 스테이 거실'],
    'pension-village': ['assets/img/concept-palette.jpg', '마을 한옥을 고친 스테이 마루'],
    'guest-village':   ['assets/img/concept-palette.jpg', '마을집을 고친 게스트하우스 거실'],
    'house-village':   ['assets/img/concept-palette.jpg', '마을을 빌린 한옥 독채 스테이']
  };

  var TYPE_LABEL = { pension: '펜션', guest: '게스트하우스', house: '독채숙소' };
  var MOOD_LABEL = { sea: '바다', forest: '숲', village: '마을' };

  var choice = { type: 'pension', mood: 'sea' };
  var solutionEl = document.getElementById('solution');
  var nameOut = document.getElementById('previewName');
  var conceptOut = document.getElementById('previewConcept');
  var fontOut = document.getElementById('previewFont');
  var hexOut = document.getElementById('previewHex');
  var swatchOut = document.getElementById('previewSwatches');
  var mockName = document.getElementById('mockName');
  var mockTag = document.getElementById('mockTag');
  var mockConcept = document.getElementById('mockConcept');
  var mockPalette = document.getElementById('mockPalette');
  var mockImg = document.getElementById('mockImg');
  var mockReserveBtn = document.getElementById('mockReserveBtn');

  function currentBrand() { return BRANDS[choice.type + '-' + choice.mood]; }
  function currentConcept() { return CONCEPTS[choice.mood]; }

  var photoToken = 0;

  function setMockPhoto(src, alt) {
    if (!mockImg || mockImg.getAttribute('src') === src) {
      if (mockImg && alt) mockImg.alt = alt;
      return;
    }
    var token = ++photoToken;
    mockImg.classList.add('is-fading');
    var pre = new Image();
    pre.onload = function () {
      if (token !== photoToken) return;
      mockImg.src = src;
      mockImg.alt = alt;
      requestAnimationFrame(function () { mockImg.classList.remove('is-fading'); });
    };
    pre.onerror = function () {
      if (token === photoToken) mockImg.classList.remove('is-fading');
    };
    pre.src = src;
  }

  function paintPreview() {
    var brand = currentBrand();
    var concept = currentConcept();
    if (!brand || !concept) return;

    if (solutionEl) solutionEl.setAttribute('data-concept', concept.key);
    if (conceptOut) conceptOut.textContent = concept.name + ' · ' + concept.tagline;
    if (nameOut) nameOut.textContent = brand.name;
    if (fontOut) fontOut.textContent = concept.font;
    if (hexOut) hexOut.textContent = concept.palette.join(' · ');

    if (swatchOut) {
      Array.prototype.forEach.call(swatchOut.querySelectorAll('span'), function (sp, i) {
        if (!concept.palette[i]) return;
        sp.style.setProperty('--sw', concept.palette[i]);
        sp.title = concept.palette[i];
      });
    }
    if (mockPalette) {
      Array.prototype.forEach.call(mockPalette.querySelectorAll('i'), function (dot, i) {
        if (concept.palette[i]) dot.style.setProperty('--sw', concept.palette[i]);
      });
    }

    if (mockConcept) mockConcept.textContent = concept.name;
    if (mockName) mockName.textContent = brand.name.split(' ')[0];
    if (mockTag) mockTag.textContent = brand.tag;

    var photo = MOCK_PHOTOS[choice.type + '-' + choice.mood];
    if (photo) setMockPhoto(photo[0], photo[1]);

    if (mockReserveBtn) {
      mockReserveBtn.setAttribute('aria-label', concept.name + ' · ' + brand.name + ' 조합으로 상담 신청');
    }
  }

  document.querySelectorAll('.chips').forEach(function (group) {
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      var wasOn = btn.classList.contains('is-on');
      group.querySelectorAll('.chip').forEach(function (c) {
        c.classList.toggle('is-on', c === btn);
      });
      var key = group.getAttribute('data-group');
      choice[key] = btn.getAttribute('data-value');
      paintPreview();

      /* 분위기 칩으로 콘셉트(테마)를 바꿀 때 기록 */
      if (key === 'mood' && !wasOn) {
        var themeConcept = currentConcept();
        if (themeConcept) {
          pushDataLayer({ event: 'preview_theme_click', theme_name: themeConcept.name });
        }
      }
    });
  });

  paintPreview();

  /* 미리보기 조합을 상담 신청 폼으로 넘기기 */
  function fillInquiry() {
    var brand = currentBrand();
    var concept = currentConcept();
    if (!brand || !concept) return;
    var typeSelect = document.getElementById('type');
    var msg = document.getElementById('message');
    if (typeSelect) typeSelect.value = TYPE_LABEL[choice.type] || '';
    if (msg && !msg.value) {
      msg.value = '브랜드 미리보기에서 ' + concept.name + ' · ' + brand.name +
        ' (' + (TYPE_LABEL[choice.type] || '') + ' · ' + (MOOD_LABEL[choice.mood] || '') +
        ') 조합으로 상담을 신청합니다.';
    }
  }

  var previewCta = document.getElementById('previewCta');
  if (previewCta) previewCta.addEventListener('click', fillInquiry);
  if (mockReserveBtn) mockReserveBtn.addEventListener('click', fillInquiry);

  /* ---------------- 패키지 선택 ---------------- */
  var PKG = {
    starter: '브랜드 스타터',
    launch: '런칭 패키지',
    full: '풀 런칭'
  };
  var PKG_PRICE = {
    starter: 800000,
    launch: 2500000,
    full: 3500000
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
      var wasOn = card.classList.contains('is-on');

      document.querySelectorAll('.pkg-card').forEach(function (c) {
        var on = c === card;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
        var pick = c.querySelector('.pkg-pick');
        if (pick) pick.textContent = on ? '선택됨' : '';
      });

      document.querySelectorAll('.compare [data-col]').forEach(function (cell) {
        cell.classList.toggle('is-active', cell.getAttribute('data-col') === key);
      });

      if (pkgCta) pkgCta.textContent = PKG[key] + roParticle(PKG[key]) + ' 상담 신청';
      if (pkgSelect && PKG[key]) pkgSelect.value = PKG[key];

      /* 다른 패키지를 새로 선택했을 때만 기록 */
      if (!wasOn && PKG[key]) {
        pushDataLayer({
          event: 'package_select',
          package_name: PKG[key],
          package_price: PKG_PRICE[key] || 0
        });
      }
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

      if (window.dataLayer) {
        try {
          window.dataLayer.push({
            event: 'inquiry_form_submit',
            inquiry_region: document.getElementById('region').value || '',
            inquiry_type: document.getElementById('type').value || '',
            inquiry_stage: document.getElementById('stage').value || '',
            inquiry_package: document.getElementById('pkg').value || ''
          });
        } catch (err) {}
      }

      window.location.href = mailto;

      if (status) {
        status.className = 'form-status';
        status.textContent = '메일 앱이 열리면 그대로 보내 주세요. 열리지 않으면 ' + CONTACT_EMAIL + '로 내용을 보내 주셔도 됩니다.';
      }
    });
  }

  /* ---------------- GA4: 스크롤 75% 도달 (페이지당 1회) ---------------- */
  var scroll75Sent = false;

  function checkScroll75() {
    if (scroll75Sent) return;
    var docEl = document.documentElement;
    var body = document.body;
    var scrollTop = window.pageYOffset || docEl.scrollTop || (body ? body.scrollTop : 0);
    var viewport = window.innerHeight || docEl.clientHeight;
    var height = Math.max(docEl.scrollHeight, body ? body.scrollHeight : 0);
    if (height <= viewport) return;
    if ((scrollTop + viewport) / height >= 0.75) {
      scroll75Sent = true;
      pushDataLayer({ event: 'scroll_75', page_path: window.location.pathname });
    }
  }
  window.addEventListener('scroll', checkScroll75, { passive: true });
  window.addEventListener('resize', checkScroll75, { passive: true });
  checkScroll75();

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
