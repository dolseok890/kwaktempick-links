/* 곽템픽 링크 모음 — products.json을 읽어 번호별 카드로 그립니다. 외부 라이브러리 없음. */
(function () {
  'use strict';

  /* 썸네일·빈 상태용 얇은 선 일러스트 (48 viewBox, 외부 이미지 없이 깨지지 않는 그림) */
  var ICON_OPEN = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var ICONS = {
    travel: ICON_OPEN +
      '<path d="M42 6 6 21l14.5 4.5L42 6Z"/>' +
      '<path d="M42 6 25 41l-4.5-15.5L42 6Z"/>' +
      '<circle class="accent-fill" cx="9.5" cy="32.5" r="1.05"/>' +
      '<circle class="accent-fill" cx="14" cy="37" r="1.05"/>' +
      '<circle class="accent-fill" cx="8.5" cy="39" r="1.05"/>' +
      '</svg>',
    adapter: ICON_OPEN +
      '<rect x="16" y="13" width="16" height="12.5" rx="3.2"/>' +
      '<path d="M20.5 13V7"/><path d="M27.5 13V7"/>' +
      '<path d="M24 25.5v5.2c0 3.1 2.4 4.3 5 4.3h6"/>' +
      '<circle class="accent-fill" cx="36.2" cy="35" r="1.05"/>' +
      '</svg>',
    shoes: ICON_OPEN +
      '<path d="M15 8h12.5v13.5l6.8 3.4c3.2 1.6 5.2 3.9 5.2 6.6V36H11V11.5c0-2 1.8-3.5 4-3.5Z"/>' +
      '<path d="M11 32.5h28.5"/>' +
      '<path d="M15 11.5h12.5"/>' +
      '</svg>',
    bottle: ICON_OPEN +
      '<path d="M19 8.5h10"/><path d="M24 8.5V13"/>' +
      '<path d="M16.5 16.5a3.5 3.5 0 0 1 3.5-3.5h8a3.5 3.5 0 0 1 3.5 3.5V36a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4V16.5Z"/>' +
      '<path d="M16.5 22h15"/>' +
      '<path d="M20.5 27h7"/><path d="M20.5 31h4"/>' +
      '<path class="accent" d="M37.5 22.5c1.5 1.9 2.2 3.1 2.2 4.1a2.2 2.2 0 0 1-4.4 0c0-1 .7-2.2 2.2-4.1Z"/>' +
      '</svg>',
    "default": ICON_OPEN +
      '<path d="M14 17h20l1.6 18.2a3 3 0 0 1-3 3.3H15.4a3 3 0 0 1-3-3.3L14 17Z"/>' +
      '<path d="M18.5 17v-1.5a5.5 5.5 0 0 1 11 0V17"/>' +
      '</svg>'
  };

  /* 빈 상태 일러스트 */
  var EMPTY_ICONS = {
    category: ICON_OPEN +
      '<path d="M12.5 18.5h23l1.7 18.3a3 3 0 0 1-3 3.2H13.8a3 3 0 0 1-3-3.2l1.7-18.3Z"/>' +
      '<path d="M18.5 18.5v-1.8a5.5 5.5 0 0 1 11 0v1.8"/>' +
      '<path class="accent" d="M24 34.5V28"/>' +
      '<path class="accent" d="M24 28c-3.3 0-5.3-1.9-5.3-5.2 3.3 0 5.3 1.9 5.3 5.2Z"/>' +
      '<path class="accent" d="M24 28c3.3 0 5.3-1.9 5.3-5.2-3.3 0-5.3 1.9-5.3 5.2Z"/>' +
      '</svg>',
    search: ICON_OPEN +
      '<circle cx="21.5" cy="21.5" r="11"/>' +
      '<path d="m30 30 9.5 9.5"/>' +
      '<path class="accent" d="M16.8 21.5h9.4"/>' +
      '</svg>'
  };

  var cardsEl = document.getElementById('cards');
  var countEl = document.getElementById('count');
  var statusEl = document.getElementById('status');
  var inputEl = document.getElementById('q');
  var clearEl = document.getElementById('clear');
  var panelEl = document.getElementById('list-panel');
  var tabEls = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));

  var products = [];
  var loaded = false;
  var activeTab = 'all'; /* all | travel | living — 탭 버튼의 data-tab 값과 짝 */

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPrice(p) {
    if (p.priceText) return String(p.priceText);
    if (typeof p.price === 'number' && isFinite(p.price)) {
      return p.price.toLocaleString('ko-KR') + '원';
    }
    return '';
  }

  function checkedText(p) {
    var d = String(p.checkedAt || '').trim();
    return d ? d + ' 확인' : '';
  }

  function numText(id) {
    var s = String(id == null ? '' : id).trim();
    if (/^\d+$/.test(s) && s.length < 3) s = ('0' + s).slice(-2);
    return 'No.' + s;
  }

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[\s\u00a0,]+/g, '');
  }

  function searchText(p) {
    var parts = [p.title, p.tag, p.brand].concat(Array.isArray(p.keywords) ? p.keywords : []);
    return norm(parts.join(' '));
  }

  /* "1", "#1", "1번", "no.1", "01" → 번호 정확 일치. 그 밖에는 상품명·태그·키워드 부분 일치 */
  function matcher(rawQuery) {
    var q = String(rawQuery || '').trim();
    if (!q) return function () { return true; };
    var m = q.match(/^(?:no\.?\s*|#)?\s*(\d+)\s*번?\.?$/i);
    if (m) {
      var id = String(parseInt(m[1], 10));
      return function (p) { return String(parseInt(p.id, 10)) === id; };
    }
    var key = norm(q);
    return function (p) { return searchText(p).indexOf(key) !== -1; };
  }

  /* ── 카테고리 탭 ─────────────────────────────── */
  function tabExists(tab) {
    for (var i = 0; i < tabEls.length; i++) {
      if (tabEls[i].getAttribute('data-tab') === tab) return true;
    }
    return false;
  }

  /* 탭 이름은 HTML의 탭 버튼 글자를 그대로 씁니다(전체·여행·생활용품). */
  function tabLabel(tab) {
    for (var i = 0; i < tabEls.length; i++) {
      if (tabEls[i].getAttribute('data-tab') === tab) {
        return String(tabEls[i].textContent || '').replace(/\s+/g, ' ').trim();
      }
    }
    return '';
  }

  /* 상품의 category 값(travel·living)이 지금 탭과 맞는지. 전체 탭은 모두 보여 줍니다. */
  function inTab(p) {
    return activeTab === 'all' || p.category === activeTab;
  }

  function updateTabs() {
    for (var i = 0; i < tabEls.length; i++) {
      var on = tabEls[i].getAttribute('data-tab') === activeTab;
      tabEls[i].setAttribute('aria-selected', on ? 'true' : 'false');
      tabEls[i].tabIndex = on ? 0 : -1;
    }
    if (panelEl) panelEl.setAttribute('aria-labelledby', 'tab-' + activeTab);
  }

  /* ?tab=travel / ?tab=living 을 주소에 반영(전체 탭이면 tab 파라미터를 지움) */
  function syncUrlTab() {
    try {
      var url = new URL(window.location.href);
      if (activeTab === 'all') url.searchParams.delete('tab');
      else url.searchParams.set('tab', activeTab);
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) { /* 구형 브라우저는 그냥 무시 */ }
  }

  function tabFromUrl() {
    try {
      var t = new URLSearchParams(window.location.search).get('tab');
      return t && tabExists(t) ? t : 'all';
    } catch (e) { return 'all'; }
  }

  function setTab(tab) {
    if (!tabExists(tab)) tab = 'all';
    activeTab = tab;
    updateTabs();
    syncUrlTab();
    render();
  }

  /* ── 카드 ───────────────────────────────────── */
  /* 썸네일 일러스트: icon(그림) → category(여행만 travel 그림이 있음) → default 쇼핑백 */
  function iconKey(p) {
    if (p.icon && ICONS[p.icon]) return p.icon;
    if (p.category && ICONS[p.category]) return p.category;
    return 'default';
  }

  function thumbHtml(p) {
    if (p.image) {
      return '<img class="thumb-img" src="' + esc(p.image) + '" alt="" loading="lazy" decoding="async">';
    }
    return ICONS[iconKey(p)];
  }

  function cardHtml(p) {
    var price = formatPrice(p);
    var checked = checkedText(p);
    var meta = '';
    if (price) meta += '<span class="price">' + esc(price) + '</span>';
    if (checked) meta += '<span class="checked">' + esc(checked) + '</span>';
    var tag = p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '';
    return (
      '<article class="card" data-id="' + esc(p.id) + '">' +
        '<div class="thumb" data-icon="' + esc(iconKey(p)) + '" aria-hidden="true">' + thumbHtml(p) + '</div>' +
        '<div class="info">' +
          '<div class="eyebrow">' +
            '<span class="num" aria-label="' + esc(p.id) + '번">' + esc(numText(p.id)) + '</span>' +
            tag +
          '</div>' +
          '<h3 class="title">' + esc(p.title) + '</h3>' +
          (meta ? '<div class="meta">' + meta + '</div>' : '') +
          '<a class="cta" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer sponsored">네이버에서 보기 <span class="arrow" aria-hidden="true">→</span></a>' +
        '</div>' +
      '</article>'
    );
  }

  function bindImageFallback() {
    Array.prototype.forEach.call(cardsEl.querySelectorAll('img.thumb-img'), function (img) {
      img.addEventListener('error', function () {
        var box = img.parentElement;
        var key = box && box.getAttribute('data-icon');
        box.innerHTML = ICONS[key] || ICONS["default"];
      });
    });
  }

  /* ── 상태 문구·빈 화면 ─────────────────────── */
  function showStatus(html, kind) {
    statusEl.innerHTML = html;
    statusEl.className = 'status' + (kind ? ' status-' + kind : '');
    statusEl.hidden = false;
  }

  function hideStatus() {
    statusEl.hidden = true;
    statusEl.innerHTML = '';
    statusEl.className = 'status';
  }

  /* opts.title·opts.sub 는 호출한 쪽에서 이미 esc()를 거친 HTML 문자열이어야 합니다. */
  function zeroState(opts) {
    return (
      '<div class="empty">' +
        '<div class="empty-icon" aria-hidden="true">' + (EMPTY_ICONS[opts.icon] || EMPTY_ICONS.category) + '</div>' +
        '<p class="empty-title">' + opts.title + '</p>' +
        (opts.sub ? '<p class="empty-sub">' + opts.sub + '</p>' : '') +
        (opts.button ? '<button type="button" class="retry" id="' + opts.button.id + '">' + esc(opts.button.label) + '</button>' : '') +
      '</div>'
    );
  }

  function bindShowAll() {
    var btn = document.getElementById('show-all');
    if (!btn) return;
    btn.addEventListener('click', function () {
      inputEl.value = '';
      if (activeTab === 'all') {
        render();
      } else {
        setTab('all'); /* 전체 탭으로 옮기며 render()까지 실행 */
      }
      inputEl.focus();
    });
  }

  function render() {
    if (!loaded) return;
    var query = inputEl.value;
    var q = query.trim();
    var active = q.length > 0;
    clearEl.hidden = !active;

    var inCategory = products.filter(inTab);
    var list = inCategory.filter(matcher(query));

    cardsEl.innerHTML = list.map(cardHtml).join('');
    bindImageFallback();

    var label = tabLabel(activeTab) || '전체';
    if (active) {
      countEl.textContent = '총 ' + list.length + '개 · ' + label + ' ' + inCategory.length + '개';
    } else {
      countEl.textContent = '총 ' + inCategory.length + '개';
    }

    if (list.length > 0) {
      hideStatus();
      return;
    }

    /* 빈 화면 1 — 이 카테고리에 아직 상품이 없음 */
    if (inCategory.length === 0) {
      if (activeTab === 'all') {
        showStatus(zeroState({
          icon: 'category',
          title: '아직 등록된 상품이 없어요.',
          sub: '곧 새 상품을 올릴게요.'
        }), 'empty');
      } else {
        showStatus(zeroState({
          icon: 'category',
          title: '곧 ' + esc(label) + ' 추천이 올라와요.',
          sub: '좋은 상품을 고르는 대로 이곳에 모아 보여 드릴게요.',
          button: { label: '전체 보기', id: 'show-all' }
        }), 'empty');
        bindShowAll();
      }
      return;
    }

    /* 빈 화면 2 — 검색어에 맞는 상품이 없음 */
    var sub = activeTab === 'all'
      ? '번호(예: 1)나 상품명 일부로 다시 찾아보세요.'
      : '‘' + esc(label) + '’ 안에서 찾지 못했어요.<br>번호(예: 1)나 상품명 일부로 다시 찾아보세요.';
    showStatus(zeroState({
      icon: 'search',
      title: '‘' + esc(q) + '’에 맞는 상품이 없어요.',
      sub: sub,
      button: { label: '전체 상품 보기', id: 'show-all' }
    }), 'empty');
    bindShowAll();
  }

  function load() {
    clearEl.hidden = true;
    countEl.textContent = '불러오는 중…';
    showStatus('상품을 불러오는 중이에요…');
    fetch('products.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        products = Array.isArray(data) ? data : (data && Array.isArray(data.products) ? data.products : []);
        loaded = true;
        render();
      })
      .catch(function (err) {
        loaded = false;
        countEl.textContent = '';
        cardsEl.innerHTML = '';
        showStatus(
          '상품 목록을 불러오지 못했어요.<br>잠시 후 다시 시도해 주세요.' +
          '<br><button type="button" class="retry" id="retry">다시 불러오기</button>'
        );
        var btn = document.getElementById('retry');
        if (btn) btn.addEventListener('click', load);
        if (window.console && console.warn) console.warn('[곽템픽] products.json 로드 실패:', err);
      });
  }

  /* ── 이벤트 ─────────────────────────────────── */
  inputEl.addEventListener('input', render);
  inputEl.addEventListener('search', render);
  clearEl.addEventListener('click', function () {
    inputEl.value = '';
    render();
    inputEl.focus();
  });

  tabEls.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTab(btn.getAttribute('data-tab'));
    });
  });

  /* 탭 바에서 ←/→/Home/End 로 탭을 옮겨 다닐 수 있게 */
  if (tabEls.length && tabEls[0].parentElement) {
    tabEls[0].parentElement.addEventListener('keydown', function (e) {
      var i = tabEls.indexOf(document.activeElement);
      if (i === -1) return;
      var next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % tabEls.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + tabEls.length) % tabEls.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabEls.length - 1;
      if (next === -1) return;
      e.preventDefault();
      tabEls[next].focus();
      setTab(tabEls[next].getAttribute('data-tab'));
    });
  }

  window.addEventListener('popstate', function () {
    var t = tabFromUrl();
    if (t !== activeTab) {
      activeTab = t;
      updateTabs();
      render();
    }
  });

  /* ?tab=travel · ?tab=living 으로 들어오면 그 탭을 열고, ?q=1 또는 #1 이면 번호를 미리 채워 보여 줍니다. */
  activeTab = tabFromUrl();
  updateTabs();
  try {
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    if (!initial && /^#\d+$/.test(window.location.hash)) initial = window.location.hash.slice(1);
    if (initial) inputEl.value = initial;
  } catch (e) { /* 구형 브라우저는 그냥 무시 */ }

  load();
})();
