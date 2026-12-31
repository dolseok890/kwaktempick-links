/* 곽템픽 링크 모음 — products.json을 읽어 번호별 카드로 그립니다. 외부 라이브러리 없음. */
(function () {
  'use strict';

  /* 카테고리별 얇은 선 일러스트 (48 viewBox, 외부 이미지 없이 깨지지 않는 썸네일) */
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

  var cardsEl = document.getElementById('cards');
  var countEl = document.getElementById('count');
  var statusEl = document.getElementById('status');
  var inputEl = document.getElementById('q');
  var clearEl = document.getElementById('clear');

  var products = [];
  var loaded = false;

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

  function thumbHtml(p) {
    var icon = ICONS[p.category] || ICONS["default"];
    if (p.image) {
      return '<img class="thumb-img" src="' + esc(p.image) + '" alt="" loading="lazy" decoding="async">';
    }
    return icon;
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
        '<div class="thumb" data-cat="' + esc(p.category || 'default') + '" aria-hidden="true">' + thumbHtml(p) + '</div>' +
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

  function showStatus(html) {
    statusEl.innerHTML = html;
    statusEl.hidden = false;
  }

  function hideStatus() {
    statusEl.hidden = true;
    statusEl.innerHTML = '';
  }

  function bindImageFallback() {
    Array.prototype.forEach.call(cardsEl.querySelectorAll('img.thumb-img'), function (img) {
      img.addEventListener('error', function () {
        var box = img.parentElement;
        var cat = box && box.getAttribute('data-cat');
        box.innerHTML = ICONS[cat] || ICONS["default"];
      });
    });
  }

  function render() {
    if (!loaded) return;
    var query = inputEl.value;
    var active = query.trim().length > 0;
    clearEl.hidden = !active;

    var list = products.filter(matcher(query));
    cardsEl.innerHTML = list.map(cardHtml).join('');
    bindImageFallback();

    if (active) {
      countEl.textContent = '총 ' + list.length + '개 · 전체 ' + products.length + '개';
    } else {
      countEl.textContent = '총 ' + products.length + '개';
    }

    if (list.length > 0) {
      hideStatus();
      return;
    }

    if (products.length === 0) {
      showStatus('아직 등록된 상품이 없어요.<br>곧 새 상품을 올릴게요.');
    } else {
      showStatus(
        '‘' + esc(query.trim()) + '’에 맞는 상품이 없어요.<br>번호(예: 1)나 상품명 일부로 다시 찾아보세요.' +
        '<br><button type="button" class="retry" id="show-all">전체 상품 보기</button>'
      );
      var btn = document.getElementById('show-all');
      if (btn) {
        btn.addEventListener('click', function () {
          inputEl.value = '';
          render();
          inputEl.focus();
        });
      }
    }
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

  inputEl.addEventListener('input', render);
  inputEl.addEventListener('search', render);
  clearEl.addEventListener('click', function () {
    inputEl.value = '';
    render();
    inputEl.focus();
  });

  /* ?q=1 또는 #1 로 들어오면 번호를 미리 채워 보여 줍니다. */
  try {
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    if (!initial && /^#\d+$/.test(window.location.hash)) initial = window.location.hash.slice(1);
    if (initial) inputEl.value = initial;
  } catch (e) { /* 구형 브라우저는 그냥 무시 */ }

  load();
})();
