/* =========================================================
   SHINJU — 공통 레이아웃 + 페이지별 렌더링
   - 헤더/푸터/메뉴는 이 파일에서 한 번에 관리합니다.
   - 콘텐츠 데이터: data/site.json, data/products.json
   - 각 HTML의 <body data-page="..."> 값으로 페이지 기능을 실행합니다.
   ========================================================= */
(function () {
  'use strict';

  // 사이트 루트 경로 계산 (하위 폴더·GitHub Pages 하위 경로에서도 동작)
  var scriptEl = document.currentScript || document.querySelector('script[src*="assets/js/app.js"]');
  var ROOT = new URL('../../', scriptEl.src).href;
  var url = function (p) { return p ? new URL(p, ROOT).href : ''; };
  var page = document.body.getAttribute('data-page') || '';

  var NAV = [
    { href: 'company/', en: 'COMPANY', ko: '기업소개' },
    { href: 'business/', en: 'BUSINESS', ko: '사업소개' },
    { href: 'products/', en: 'PRODUCTS', ko: '제품소개' },
    { href: 'technology/', en: 'TECHNOLOGY', ko: '기술·품질' },
    { href: 'projects/', en: 'PROJECTS', ko: '사업실적' },
    { href: 'resources/', en: 'RESOURCES', ko: '자료실' },
    { href: 'contact/', en: 'CONTACT', ko: '문의하기' }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var ARROW = '<span class="arrow" aria-hidden="true">→</span>';

  function getJSON(path) {
    return fetch(url(path), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    });
  }

  /* ---------------- Layout ---------------- */
  function currentSection() {
    var path = location.href.replace(ROOT, '');
    for (var i = 0; i < NAV.length; i++) if (path.indexOf(NAV[i].href) === 0) return NAV[i].href;
    return '';
  }

  function logo(extra) {
    return '<a class="logo ' + (extra || '') + '" href="' + url('') + '" aria-label="SHINJU 신주기업 홈">' +
      '<span class="logo__mark">SHINJU</span><span class="logo__sub">ELECTRICAL &amp; ENERGY SOLUTIONS</span></a>';
  }

  function renderHeader(site) {
    var cur = currentSection();
    var items = NAV.map(function (n) {
      return '<li><a class="nav__link" href="' + url(n.href) + '"' + (cur === n.href ? ' aria-current="page"' : '') +
        '><small>' + n.en + '</small>' + n.ko + '</a></li>';
    }).join('');
    var mobile = NAV.map(function (n) {
      return '<a href="' + url(n.href) + '"' + (cur === n.href ? ' aria-current="page"' : '') + '>' + n.ko + '<small>' + n.en + '</small></a>';
    }).join('');
    var preview = site && site.settings.previewMode
      ? '<div class="preview-bar" role="note"><strong>PREVIEW</strong>' + esc(site.settings.previewNotice) + '</div>' : '';
    var html =
      '<a class="skip-link" href="#main">본문 바로가기</a>' +
      '<header class="site-header" id="siteHeader">' + preview + '<div class="container">' + logo() +
      '<nav class="nav" aria-label="주 메뉴"><ul class="nav__list">' + items + '</ul></nav>' +
      '<a class="btn btn--primary btn--sm header-cta" href="' + url('contact/?type=quote') + '">견적문의</a>' +
      '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobileNav" aria-label="메뉴 열기"><span></span></button>' +
      '</div></header>' +
      '<nav class="mobile-nav" id="mobileNav" aria-label="모바일 메뉴">' + mobile +
      '<a class="btn btn--accent" href="' + url('contact/?type=quote') + '">견적문의 ' + ARROW + '</a></nav>';
    var holder = document.getElementById('header');
    if (holder) holder.outerHTML = html;

    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('mobileNav');
    var header = document.getElementById('siteHeader');
    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      if (open) {
        var r = header.getBoundingClientRect();
        nav.style.setProperty('--mobile-top', r.bottom + 'px');
        header.classList.add('is-scrolled');
      } else onScroll();
    }
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1100) setOpen(false); });

    function onScroll() {
      if (document.body.classList.contains('menu-open')) return;
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    function setStickyTop() { document.documentElement.style.setProperty('--sticky-top', header.offsetHeight + 'px'); }
    setStickyTop();
    window.addEventListener('resize', setStickyTop);
  }

  function renderFooter(site) {
    var c = site ? site.company : {};
    var info = [];
    if (c.nameKo) info.push('<span>' + esc(c.nameKo) + '</span>');
    if (c.address) info.push('<span>' + esc(c.address) + '</span>');
    if (c.tel) info.push('<span>TEL ' + esc(c.tel) + '</span>');
    if (c.fax) info.push('<span>FAX ' + esc(c.fax) + '</span>');
    if (c.email) info.push('<span>' + esc(c.email) + '</span>');
    if (c.businessNumber) info.push('<span>사업자등록번호 ' + esc(c.businessNumber) + '</span>');
    var col = function (title, links) {
      return '<div><h3>' + title + '</h3><ul>' + links.map(function (l) {
        return '<li><a href="' + url(l[0]) + '">' + l[1] + '</a></li>';
      }).join('') + '</ul></div>';
    };
    var html = '<footer class="site-footer"><div class="container">' +
      '<div class="footer-top"><div>' + logo() +
      '<p class="footer-slogan">Powering Today. Engineering Tomorrow.</p>' +
      '<p class="mt-s">오늘의 전기를 연결하고, 내일의 에너지를 설계합니다.</p></div>' +
      '<div class="footer-nav">' +
      col('COMPANY', [['company/', '회사소개'], ['company/#vision', '비전'], ['company/#brand', '브랜드'], ['company/#location', '오시는 길']]) +
      col('BUSINESS', [['business/electrical/', '전기배선기구'], ['business/manufacturing/', '제조역량'], ['business/energy/', '신재생에너지'], ['technology/', '기술·품질']]) +
      col('PRODUCTS', [['products/', '전체 제품'], ['resources/', '자료실'], ['projects/', '사업실적']]) +
      col('CONTACT', [['contact/?type=quote', '제품 견적 문의'], ['contact/?type=trade', '신규 거래 문의'], ['contact/?type=energy', '에너지 사업 협력']]) +
      '</div></div>' +
      '<div class="footer-bottom"><div><div class="footer-info">' + info.join('') + '</div>' +
      '<p class="copyright">© ' + new Date().getFullYear() + ' SHINJU Co., Ltd. All rights reserved.</p></div>' +
      '<div class="footer-legal"><a href="' + url('privacy/') + '">개인정보처리방침</a></div></div>' +
      '</div></footer>';
    var holder = document.getElementById('footer');
    if (holder) holder.outerHTML = html;
  }

  /* ---------------- Reveal on scroll ---------------- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal:not(.is-visible)');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- Helpers ---------------- */
  function img(src, alt, opts) {
    opts = opts || {};
    if (!src) return '<div class="no-image" role="img" aria-label="' + esc(alt) + ' 이미지 준비 중"><span>이미지 준비 중</span></div>';
    return '<img src="' + url(src) + '" alt="' + esc(alt) + '"' + (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') +
      ' decoding="async" onerror="this.outerHTML=\'<div class=&quot;no-image&quot;>이미지를 불러올 수 없습니다</div>\'">';
  }
  function isVisible(item, preview) {
    if (item.publicStatus === 'public') return true;
    if (item.publicStatus === 'hold') return !!preview;
    return false;
  }
  function specsVisible(p, preview) { return p.verificationStatus === 'verified' || !!preview; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[\s\-_·./]/g, ''); }
  function catName(data, id) {
    var c = data.categories.filter(function (x) { return x.id === id; })[0];
    return c ? c.nameKo : '';
  }
  function holdBadge() { return '<span class="tag tag--hold">2023 카탈로그 · 검증 전</span>'; }

  /* ---------------- Page: Home ---------------- */
  function renderBusinessCards(site, el) {
    if (!el) return;
    el.innerHTML = site.businessAreas.map(function (b, i) {
      var cls = b.id === 'electrical' ? ' biz-card__media--contain' : (b.id === 'energy' ? ' biz-card__media--top' : '');
      var tagCls = b.id === 'energy' ? 'tag--green' : (b.id === 'electrical' ? 'tag--orange' : 'tag--steel');
      return '<a class="biz-card reveal" style="transition-delay:' + (i * 90) + 'ms" href="' + url(b.href) + '">' +
        '<div class="biz-card__media' + cls + '">' + img(b.image, b.ko + ' 대표 이미지') + '</div>' +
        '<div class="biz-card__body"><span class="tag ' + tagCls + '">' + esc(b.tag) + '</span>' +
        '<span class="biz-card__en">' + esc(b.en) + '</span>' +
        '<h3 class="biz-card__title">' + esc(b.ko) + '</h3>' +
        '<span class="biz-card__brand">' + esc(b.brand) + '</span>' +
        '<p class="muted">' + esc(b.summary) + '</p>' +
        '<span class="biz-card__more">자세히 보기 ' + ARROW + '</span></div></a>';
    }).join('');
  }

  function renderCategoryCards(data, el, limit) {
    if (!el) return;
    el.innerHTML = data.categories.slice(0, limit || 99).map(function (c, i) {
      return '<a class="cat-card reveal" style="transition-delay:' + (i % 3 * 80) + 'ms" href="' + url('products/?category=' + c.id) + '">' +
        '<div class="cat-card__media">' + img(c.image, c.nameKo + ' 제품 이미지') + '</div>' +
        '<div class="cat-card__body"><span class="cat-card__en">' + esc(c.nameEn) + '</span>' +
        '<span class="cat-card__title">' + esc(c.nameKo) + '</span>' +
        '<span class="cat-card__desc">' + esc(c.desc) + '</span></div></a>';
    }).join('');
  }

  function renderFacilities(site, el) {
    if (!el) return;
    el.innerHTML = site.facilities.map(function (f) {
      return '<figure class="reveal">' + img(f.image, f.caption) + '<figcaption>' + esc(f.title) + '</figcaption></figure>';
    }).join('');
  }

  function renderValues(site, el) {
    if (!el) return;
    el.innerHTML = site.values.map(function (v, i) {
      return '<div class="value reveal"><span class="value__no">0' + (i + 1) + '</span><p class="value__en">' + esc(v.en) + '</p><p>' + esc(v.ko) + '</p></div>';
    }).join('');
  }

  /* ---------------- Page: Products ---------------- */
  function initProducts(site, data) {
    var preview = site.settings.previewMode;
    var list = document.getElementById('productList');
    var filterEl = document.getElementById('categoryFilters');
    var input = document.getElementById('productSearch');
    var countEl = document.getElementById('resultCount');
    var resetBtn = document.getElementById('resetFilters');
    var visible = data.products.filter(function (p) { return isVisible(p, preview); });
    var params = new URLSearchParams(location.search);
    var state = { cat: params.get('category') || 'all', q: params.get('q') || '' };
    input.value = state.q;

    var counts = {};
    visible.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    var cats = [{ id: 'all', nameKo: '전체' }].concat(data.categories);
    filterEl.innerHTML = cats.map(function (c) {
      var n = c.id === 'all' ? visible.length : (counts[c.id] || 0);
      return '<button type="button" class="filter-btn" data-cat="' + c.id + '" aria-pressed="false">' + esc(c.nameKo) + '<span>' + n + '</span></button>';
    }).join('');

    function card(p) {
      var rating = specsVisible(p, preview) && p.ratings && p.ratings.length ? p.ratings.join(' · ') : '';
      return '<a class="p-card" href="' + url('products/view/?slug=' + encodeURIComponent(p.slug)) + '">' +
        '<div class="p-card__media">' + img(p.imagePaths[0] || p.drawingPaths[0], p.nameKo) + '</div>' +
        '<div class="p-card__body"><span class="p-card__cat">' + esc(catName(data, p.category)) + '</span>' +
        '<span class="p-card__name">' + esc(p.nameKo) + '</span>' +
        (p.model ? '<span class="p-card__model">' + esc(p.model) + '</span>' : '') +
        (rating ? '<span class="p-card__rating">' + esc(rating) + '</span>' : '') +
        (p.verificationStatus !== 'verified' && preview ? '<span class="mt-s">' + holdBadge() + '</span>' : '') +
        '</div></a>';
    }

    function apply(push) {
      var q = norm(state.q);
      var res = visible.filter(function (p) {
        if (state.cat !== 'all' && p.category !== state.cat) return false;
        if (!q) return true;
        var hay = norm([p.nameKo, p.model, catName(data, p.category), (p.ratings || []).join(' ')].join(' '));
        return hay.indexOf(q) !== -1;
      });
      filterEl.querySelectorAll('.filter-btn').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === state.cat); });
      countEl.innerHTML = '<b>' + res.length + '</b>개 제품' + (state.cat !== 'all' ? ' · ' + esc(catName(data, state.cat)) : '') + (state.q ? ' · “' + esc(state.q) + '” 검색' : '');
      if (!visible.length) {
        list.innerHTML = '<div class="empty-state"><h3>제품 정보를 정리하고 있습니다</h3><p class="muted">현재 생산·판매 모델을 확인한 뒤 공개합니다. 필요한 제품은 문의해 주세요.</p><p class="mt-m"><a class="btn btn--primary" href="' + url('contact/?type=quote') + '">제품 문의하기 ' + ARROW + '</a></p></div>';
      } else if (!res.length) {
        list.innerHTML = '<div class="empty-state"><h3>검색 결과가 없습니다</h3><p class="muted">다른 제품명·모델명으로 검색하거나 필터를 초기화해 보세요.</p><p class="mt-m"><button type="button" class="btn btn--line" data-reset>필터 초기화</button></p></div>';
      } else {
        list.innerHTML = '<div class="product-grid">' + res.map(card).join('') + '</div>';
      }
      if (push) {
        var u = new URL(location.href);
        state.cat === 'all' ? u.searchParams.delete('category') : u.searchParams.set('category', state.cat);
        state.q ? u.searchParams.set('q', state.q) : u.searchParams.delete('q');
        history.replaceState(null, '', u);
      }
    }
    filterEl.addEventListener('click', function (e) {
      var b = e.target.closest('.filter-btn'); if (!b) return;
      state.cat = b.dataset.cat; apply(true);
    });
    var t;
    input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { state.q = input.value.trim(); apply(true); }, 120); });
    document.getElementById('searchForm').addEventListener('submit', function (e) { e.preventDefault(); state.q = input.value.trim(); apply(true); });
    function reset() { state = { cat: 'all', q: '' }; input.value = ''; apply(true); input.focus(); }
    resetBtn.addEventListener('click', reset);
    list.addEventListener('click', function (e) { if (e.target.closest('[data-reset]')) reset(); });
    apply(false);
  }

  /* ---------------- Page: Product detail ---------------- */
  function initProductDetail(site, data) {
    var preview = site.settings.previewMode;
    var slug = new URLSearchParams(location.search).get('slug');
    var p = data.products.filter(function (x) { return x.slug === slug; })[0];
    var root = document.getElementById('productDetail');
    if (!p || !isVisible(p, preview)) {
      document.title = '제품을 찾을 수 없습니다 | SHINJU 신주기업';
      root.innerHTML = '<div class="empty-state"><h1 class="h3">요청하신 제품을 찾을 수 없습니다</h1><p class="muted mt-s">제품이 아직 공개되지 않았거나 주소가 올바르지 않습니다.</p><p class="mt-m btn-row" style="justify-content:center"><a class="btn btn--primary" href="' + url('products/') + '">제품 목록 ' + ARROW + '</a><a class="btn btn--line" href="' + url('contact/?type=quote') + '">제품 문의</a></p></div>';
      return;
    }
    var cat = catName(data, p.category);
    document.title = p.nameKo + (p.model ? ' ' + p.model : '') + ' | 제품소개 | SHINJU 신주기업';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', '신주기업 ' + cat + ' — ' + p.nameKo + (p.model ? ' (' + p.model + ')' : '') + '. ' + (p.summary || ''));
    var bc = document.getElementById('crumbCurrent'); if (bc) bc.textContent = p.nameKo;
    var bcCat = document.getElementById('crumbCat'); if (bcCat) { bcCat.textContent = cat; bcCat.href = url('products/?category=' + p.category); }

    var media = (p.imagePaths || []).concat(p.drawingPaths || []);
    var showSpecs = specsVisible(p, preview);
    var rows = [];
    rows.push(['제품명', p.nameKo]);
    if (p.model) rows.push(['모델명', p.model]);
    rows.push(['카테고리', cat]);
    if (showSpecs) {
      if (p.ratings && p.ratings.length) rows.push(['정격', p.ratings.join('<br>')]);
      if (p.ratedCurrentA && p.ratedVoltageV) rows.push(['정격 전류·전압', p.ratedCurrentA + 'A / ' + p.ratedVoltageV + 'V']);
      if (p.poles) rows.push(['극수', p.poles + 'P']);
      if (p.mounting) rows.push(['설치방식', p.mounting]);
      if (p.dimensions) rows.push(['외형치수', p.dimensions]);
      if (p.certification && p.certification.length) rows.push(['인증', [].concat(p.certification).join(', ')]);
    }
    var table = '<table class="spec-table"><caption>제품 정보</caption><tbody>' + rows.map(function (r) {
      return '<tr><th scope="row">' + r[0] + '</th><td>' + (r[0] === '정격' ? r[1] : esc(r[1])) + '</td></tr>';
    }).join('') + '</tbody></table>';
    var notice = p.verificationStatus !== 'verified'
      ? (preview
        ? '<div class="notice mt-m" role="note">이 제품 정보는 ' + esc(p.source) + '를 옮긴 것으로, 현재 생산·판매 여부와 사양·인증을 확인하기 전입니다. 정확한 사양은 문의해 주세요.</div>'
        : '<div class="notice notice--info mt-m" role="note">상세 사양은 확인 후 안내해 드립니다. 아래 문의하기를 이용해 주세요.</div>')
      : '';
    var downloads = (p.downloads || []).filter(function (d) { return d.file; });
    var dl = downloads.length
      ? downloads.map(function (d) { return '<a class="btn btn--line" href="' + url(d.file) + '" download>' + esc(d.title) + ' 다운로드</a>'; }).join('')
      : '<a class="btn btn--line" href="' + url('contact/?type=resource&model=' + encodeURIComponent(p.model || p.nameKo)) + '">자료 요청</a>';

    root.innerHTML =
      '<div class="pd"><div class="pd__gallery">' +
      '<div class="pd__main" id="pdMain">' + img(media[0], p.nameKo, { eager: true }) + '</div>' +
      (media.length > 1 ? '<div class="pd__thumbs" role="group" aria-label="이미지 선택">' + media.map(function (m, i) {
        return '<button type="button" data-src="' + esc(m) + '" aria-pressed="' + (i === 0) + '" aria-label="이미지 ' + (i + 1) + ' 보기">' + img(m, '') + '</button>';
      }).join('') + '</div>' : '') +
      (p.imageNote ? '<p class="pd__caption">※ ' + esc(p.imageNote) + '</p>' : '') +
      '</div><div class="pd__info">' +
      '<div class="btn-row" style="gap:8px">' + '<span class="tag tag--steel">' + esc(cat) + '</span>' + (p.verificationStatus !== 'verified' && preview ? holdBadge() : '') + '</div>' +
      '<h1>' + esc(p.nameKo) + '</h1>' + (p.model ? '<p class="pd__model">' + esc(p.model) + '</p>' : '') +
      '<p class="pd__summary">' + esc(p.summary || '') + '</p>' + table + notice +
      '<div class="pd__actions"><a class="btn btn--primary" href="' + url('contact/?type=quote&model=' + encodeURIComponent(p.model || p.nameKo)) + '">이 제품 견적 문의 ' + ARROW + '</a>' + dl + '</div>' +
      '</div></div>' +
      ((p.drawingPaths || []).length ? '<section class="mt-l" aria-labelledby="drawTitle"><h2 class="h3" id="drawTitle" style="color:var(--navy);margin-bottom:20px">기술도면</h2><div class="drawings">' +
        p.drawingPaths.map(function (d) { return '<figure>' + img(d, p.nameKo + ' 외형치수 도면') + '<figcaption>기존 카탈로그 도면' + (preview ? ' · 검증 전' : '') + '</figcaption></figure>'; }).join('') + '</div></section>' : '');

    var main = document.getElementById('pdMain');
    root.querySelectorAll('.pd__thumbs button').forEach(function (b) {
      b.addEventListener('click', function () {
        main.innerHTML = img(b.dataset.src, p.nameKo);
        root.querySelectorAll('.pd__thumbs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      });
    });

    // 같은 카테고리 제품
    var related = data.products.filter(function (x) { return x.category === p.category && x.slug !== p.slug && isVisible(x, preview); }).slice(0, 4);
    var relEl = document.getElementById('relatedProducts');
    if (relEl && related.length) {
      relEl.innerHTML = '<h2 class="h3" style="color:var(--navy);margin-bottom:24px">같은 카테고리 제품</h2><div class="product-grid">' + related.map(function (r) {
        return '<a class="p-card" href="' + url('products/view/?slug=' + r.slug) + '"><div class="p-card__media">' + img(r.imagePaths[0] || r.drawingPaths[0], r.nameKo) + '</div><div class="p-card__body"><span class="p-card__name">' + esc(r.nameKo) + '</span>' + (r.model ? '<span class="p-card__model">' + esc(r.model) + '</span>' : '') + '</div></a>';
      }).join('') + '</div>';
    }
  }

  /* ---------------- Page: Energy ---------------- */
  function initEnergy(site) {
    var z = site.zephyros, preview = site.settings.previewMode;
    var icon = '<span class="comp__icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></span>';
    var compEl = document.getElementById('zComponents');
    if (compEl) compEl.innerHTML = z.components.map(function (c) {
      return '<div class="comp reveal"><div class="comp__img">' + (c.image ? img(c.image, c.title) : icon) + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(c.desc) + '</p></div>';
    }).join('');
    var cfgEl = document.getElementById('zConfigs');
    if (cfgEl) cfgEl.innerHTML = z.configurations.map(function (c) {
      return '<div class="config-card reveal"><h3>' + esc(c.title) + '</h3><p>' + esc(c.desc) + '</p></div>';
    }).join('');
    var appEl = document.getElementById('zApps');
    if (appEl) appEl.innerHTML = z.applications.map(function (a) { return '<span class="chip">' + esc(a) + '</span>'; }).join('');
    var specEl = document.getElementById('zSpecs');
    if (specEl) {
      if (isVisible(z.catalogSpecs, preview)) {
        specEl.innerHTML = '<div class="notice" role="note">아래는 ' + z.catalogSpecs.sourceYear + '년 카탈로그에 기재된 값으로, 최신 사양 확인 전 내부 검토용으로 표시됩니다. 공개 버전에서는 표시되지 않습니다.</div>' +
          '<table class="spec-table mt-m"><caption>' + z.catalogSpecs.sourceYear + '년 카탈로그 기재 항목</caption><tbody>' +
          z.catalogSpecs.rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
      } else {
        specEl.innerHTML = '<div class="notice notice--green" role="note">제품 사양은 최신 사양 및 시험성적서 확인 후 공개할 예정입니다. 상세 내용은 에너지 사업 협력 문의로 요청해 주세요.</div>';
      }
    }
  }

  /* ---------------- Page: Resources ---------------- */
  function renderResources(site, el, compact) {
    if (!el) return;
    var items = compact ? site.resources.slice(0, 3) : site.resources;
    el.innerHTML = items.map(function (r) {
      var action = r.approved && r.file
        ? '<a class="btn btn--primary btn--sm" href="' + url(r.file) + '" download>다운로드</a>'
        : '<a class="btn btn--line btn--sm" href="' + url('contact/?type=resource&model=' + encodeURIComponent(r.title)) + '">자료 요청</a>';
      return '<div class="res-item"><div><span class="res-item__type">' + esc(r.type) + '</span><p class="res-item__title">' + esc(r.title) + '</p>' +
        (r.approved && r.file ? '' : '<p class="res-item__status">승인된 파일 준비 중 · 요청 시 담당자가 안내드립니다</p>') + '</div>' + action + '</div>';
    }).join('');
  }

  /* ---------------- Page: Contact ---------------- */
  function initContact(site) {
    var form = document.getElementById('contactForm');
    var typeWrap = document.getElementById('inquiryTypes');
    var status = document.getElementById('formStatus');
    var endpoint = (site.settings.contactEndpoint || '').trim();
    var params = new URLSearchParams(location.search);
    var preType = params.get('type') || 'quote';
    typeWrap.innerHTML = '<legend>문의 유형<span class="req" aria-hidden="true">*</span></legend>' + site.inquiryTypes.map(function (t) {
      return '<label><input type="radio" name="type" value="' + t.id + '"' + (t.id === preType ? ' checked' : '') + ' required><span>' + esc(t.label) + '</span></label>';
    }).join('');
    if (params.get('model')) form.elements.model.value = params.get('model');

    if (!endpoint) {
      status.hidden = false;
      status.className = 'form-status form-status--warn';
      status.innerHTML = '<b>문의 전송 미연동</b> — 현재 프리뷰 상태로, 이 양식은 실제로 전송되지 않습니다. 급한 문의는 대표전화' + (site.company.tel ? ' <a href="tel:' + site.company.tel.replace(/-/g, '') + '"><b>' + esc(site.company.tel) + '</b></a>' : '') + '로 연락해 주세요.';
    }

    var aside = document.getElementById('contactInfo');
    if (aside) {
      var c = site.company, rows = [];
      if (c.tel) rows.push(['TEL', '<a href="tel:' + c.tel.replace(/-/g, '') + '">' + esc(c.tel) + '</a>']);
      if (c.fax) rows.push(['FAX', esc(c.fax)]);
      if (c.email) rows.push(['E-MAIL', '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>']);
      if (c.address) rows.push(['ADDRESS', esc(c.address)]);
      aside.innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('');
    }

    function setErr(name, msg) {
      var f = form.elements[name]; var e = document.getElementById('err-' + name);
      if (f && f.setAttribute) f.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (e) e.textContent = msg || '';
    }
    function validate() {
      var ok = true, first = null;
      var checks = [
        ['company', function (v) { return v.trim() ? '' : '업체명을 입력해 주세요.'; }],
        ['name', function (v) { return v.trim() ? '' : '담당자명을 입력해 주세요.'; }],
        ['email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : '올바른 이메일 주소를 입력해 주세요.'; }],
        ['phone', function (v) { return !v.trim() || /^[0-9+\-\s()]{7,20}$/.test(v.trim()) ? '' : '연락처 형식을 확인해 주세요.'; }],
        ['message', function (v) { return v.trim().length >= 10 ? '' : '문의 내용을 10자 이상 입력해 주세요.'; }]
      ];
      checks.forEach(function (c) {
        var msg = c[1](form.elements[c[0]].value); setErr(c[0], msg);
        if (msg) { ok = false; first = first || form.elements[c[0]]; }
      });
      var consent = form.elements.consent;
      setErr('consent', consent.checked ? '' : '개인정보 수집·이용에 동의해 주세요.');
      if (!consent.checked) { ok = false; first = first || consent; }
      if (first) first.focus();
      return ok;
    }

    var sending = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      if (form.elements.website.value) return; // honeypot
      if (!validate()) return;
      if (!endpoint) {
        status.hidden = false;
        status.className = 'form-status form-status--warn';
        status.innerHTML = '<b>입력 내용 확인 완료 · 전송되지 않음</b> — 문의 수신 서버가 아직 연결되지 않아 내용이 발송되지 않았습니다. 대표전화' + (site.company.tel ? ' <b>' + esc(site.company.tel) + '</b>' : '') + '로 연락해 주세요.';
        status.focus();
        return;
      }
      sending = true;
      var btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = '전송 중…';
      var payload = {};
      new FormData(form).forEach(function (v, k) { if (k !== 'website') payload[k] = v; });
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          status.hidden = false; status.className = 'form-status form-status--ok';
          status.innerHTML = '<b>문의가 접수되었습니다.</b> 담당자가 확인 후 입력하신 이메일로 연락드리겠습니다.';
          form.reset();
        })
        .catch(function () {
          status.hidden = false; status.className = 'form-status form-status--err';
          status.innerHTML = '<b>전송에 실패했습니다.</b> 잠시 후 다시 시도하시거나 대표전화로 연락해 주세요.';
        })
        .finally(function () { sending = false; btn.disabled = false; btn.textContent = '문의 보내기'; status.focus(); });
    });
  }

  /* ---------------- Company info blocks ---------------- */
  function renderCompanyInfo(site) {
    var el = document.getElementById('companyInfo');
    if (!el) return;
    var c = site.company, rows = [['법인명', c.nameKo], ['대표 브랜드', c.brand + ' · ' + c.descriptor]];
    if (c.ceo) rows.push(['대표자', c.ceo]);
    if (c.founded) rows.push(['설립', c.founded]);
    if (c.address) rows.push(['주소', c.address]);
    if (c.tel) rows.push(['대표전화', c.tel]);
    if (c.fax) rows.push(['팩스', c.fax]);
    rows.push(['사업분야', '전기배선기구 제조, 신재생에너지 사업개발']);
    el.innerHTML = rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    document.querySelectorAll('[data-company-address]').forEach(function (n) { n.textContent = c.address || ''; });
    document.querySelectorAll('[data-company-tel]').forEach(function (n) { n.textContent = c.tel || ''; });
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    Promise.all([getJSON('data/site.json'), getJSON('data/products.json')])
      .then(function (res) {
        var site = res[0], data = res[1];
        renderHeader(site);
        renderFooter(site);
        document.documentElement.classList.toggle('is-preview', !!site.settings.previewMode);
        renderBusinessCards(site, document.getElementById('businessCards'));
        renderCategoryCards(data, document.getElementById('categoryCards'));
        renderFacilities(site, document.getElementById('facilityGallery'));
        renderValues(site, document.getElementById('values'));
        renderResources(site, document.getElementById('resourceList'), page === 'home');
        renderCompanyInfo(site);
        if (page === 'products') initProducts(site, data);
        if (page === 'product-detail') initProductDetail(site, data);
        if (page === 'energy') initEnergy(site);
        if (page === 'contact') initContact(site);
        initReveal();
      })
      .catch(function (err) {
        console.error('[SHINJU] 데이터를 불러오지 못했습니다:', err);
        renderHeader(null); renderFooter(null); initReveal();
        var main = document.getElementById('main');
        if (main && location.protocol === 'file:') {
          var n = document.createElement('div');
          n.className = 'container'; n.innerHTML = '<div class="notice mt-m">로컬 파일(file://)로 열면 제품 데이터를 불러올 수 없습니다. README의 “로컬에서 보기” 안내에 따라 로컬 서버로 실행해 주세요.</div>';
          main.prepend(n);
        }
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
