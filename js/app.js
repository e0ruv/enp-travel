(function () {
  'use strict';

  /* ================= constants ================= */
  const LS_STATE = 'enp-travel.state.v1';
  const LS_SYNC = 'enp-travel.sync.v1';
  const LS_THEME = 'enp-travel.theme.v1';
  const REPO = { owner: 'e0ruv', name: 'enp-travel', path: 'data/travel.enc.json', branch: 'main' };
  const KDF_ITER = 150000;
  const MAX_THUMB = 600;
  const REGIONS = {
    korea:  { label: '국내',      color: 'var(--korea)',  order: 0 },
    asia:   { label: '아시아',    color: 'var(--asia)',   order: 1 },
    europe: { label: '유럽',      color: 'var(--europe)', order: 2 },
    other:  { label: '미주/기타', color: 'var(--other)',  order: 3 }
  };
  const REGION_ORDER = ['korea', 'asia', 'europe', 'other'];
  /* 예전 저장본·시드의 region('japan')은 아시아로 통합 */
  function normRegion(r) {
    if (r === 'japan') return 'asia';
    return REGIONS[r] ? r : '';
  }

  /* name (English), iso2, region, search aliases (English · 한국어) */
  const COUNTRY_RAW = [
    ['South Korea', 'kr', 'korea', 'Korea 대한민국 한국'],
    ['Japan', 'jp', 'asia', '일본'],
    ['China', 'cn', 'asia', '중국'],
    ['Taiwan', 'tw', 'asia', '대만 타이완'],
    ['Hong Kong', 'hk', 'asia', '홍콩'],
    ['Macau', 'mo', 'asia', '마카오 Macao'],
    ['Vietnam', 'vn', 'asia', '베트남 Viet Nam'],
    ['Thailand', 'th', 'asia', '태국'],
    ['Philippines', 'ph', 'asia', '필리핀'],
    ['Singapore', 'sg', 'asia', '싱가포르'],
    ['Malaysia', 'my', 'asia', '말레이시아'],
    ['Indonesia', 'id', 'asia', '인도네시아 Bali'],
    ['India', 'in', 'asia', '인도'],
    ['Cambodia', 'kh', 'asia', '캄보디아'],
    ['Laos', 'la', 'asia', '라오스'],
    ['Mongolia', 'mn', 'asia', '몽골'],
    ['Sri Lanka', 'lk', 'asia', '스리랑카'],
    ['Nepal', 'np', 'asia', '네팔'],
    ['Maldives', 'mv', 'asia', '몰디브'],
    ['Uzbekistan', 'uz', 'asia', '우즈베키스탄'],
    ['Kazakhstan', 'kz', 'asia', '카자흐스탄'],
    ['Turkey', 'tr', 'asia', '튀르키예 터키 Türkiye'],
    ['United Arab Emirates', 'ae', 'asia', 'UAE 아랍에미리트 두바이 Dubai'],
    ['Qatar', 'qa', 'asia', '카타르'],
    ['Saudi Arabia', 'sa', 'asia', '사우디아라비아'],
    ['Jordan', 'jo', 'asia', '요르단'],
    ['Israel', 'il', 'asia', '이스라엘'],
    ['Georgia', 'ge', 'asia', '조지아'],
    ['Armenia', 'am', 'asia', '아르메니아'],
    ['Myanmar', 'mm', 'asia', '미얀마 Burma'],
    ['Brunei', 'bn', 'asia', '브루나이'],
    ['Pakistan', 'pk', 'asia', '파키스탄'],
    ['Bangladesh', 'bd', 'asia', '방글라데시'],
    ['France', 'fr', 'europe', '프랑스'],
    ['Switzerland', 'ch', 'europe', '스위스'],
    ['Italy', 'it', 'europe', '이탈리아'],
    ['Spain', 'es', 'europe', '스페인'],
    ['Portugal', 'pt', 'europe', '포르투갈'],
    ['United Kingdom', 'gb', 'europe', 'UK England Britain 영국'],
    ['Germany', 'de', 'europe', '독일'],
    ['Austria', 'at', 'europe', '오스트리아'],
    ['Netherlands', 'nl', 'europe', '네덜란드 Holland'],
    ['Belgium', 'be', 'europe', '벨기에'],
    ['Czechia', 'cz', 'europe', '체코 Czech'],
    ['Poland', 'pl', 'europe', '폴란드'],
    ['Hungary', 'hu', 'europe', '헝가리'],
    ['Greece', 'gr', 'europe', '그리스'],
    ['Croatia', 'hr', 'europe', '크로아티아'],
    ['Sweden', 'se', 'europe', '스웨덴'],
    ['Norway', 'no', 'europe', '노르웨이'],
    ['Denmark', 'dk', 'europe', '덴마크'],
    ['Finland', 'fi', 'europe', '핀란드'],
    ['Iceland', 'is', 'europe', '아이슬란드'],
    ['Ireland', 'ie', 'europe', '아일랜드'],
    ['Russia', 'ru', 'europe', '러시아'],
    ['Luxembourg', 'lu', 'europe', '룩셈부르크'],
    ['Slovakia', 'sk', 'europe', '슬로바키아'],
    ['Slovenia', 'si', 'europe', '슬로베니아'],
    ['Romania', 'ro', 'europe', '루마니아'],
    ['Bulgaria', 'bg', 'europe', '불가리아'],
    ['Serbia', 'rs', 'europe', '세르비아'],
    ['Estonia', 'ee', 'europe', '에스토니아'],
    ['Latvia', 'lv', 'europe', '라트비아'],
    ['Lithuania', 'lt', 'europe', '리투아니아'],
    ['Ukraine', 'ua', 'europe', '우크라이나'],
    ['Malta', 'mt', 'europe', '몰타'],
    ['Monaco', 'mc', 'europe', '모나코'],
    ['United States', 'us', 'other', 'USA America 미국 뉴욕 하와이'],
    ['Canada', 'ca', 'other', '캐나다'],
    ['Mexico', 'mx', 'other', '멕시코'],
    ['Brazil', 'br', 'other', '브라질'],
    ['Argentina', 'ar', 'other', '아르헨티나'],
    ['Chile', 'cl', 'other', '칠레'],
    ['Peru', 'pe', 'other', '페루'],
    ['Cuba', 'cu', 'other', '쿠바'],
    ['Colombia', 'co', 'other', '콜롬비아'],
    ['Australia', 'au', 'other', '호주'],
    ['New Zealand', 'nz', 'other', '뉴질랜드'],
    ['Fiji', 'fj', 'other', '피지'],
    ['Egypt', 'eg', 'other', '이집트'],
    ['Morocco', 'ma', 'other', '모로코'],
    ['South Africa', 'za', 'other', '남아프리카공화국'],
    ['Kenya', 'ke', 'other', '케냐'],
    ['Tanzania', 'tz', 'other', '탄자니아'],
    ['Ethiopia', 'et', 'other', '에티오피아'],
    ['Tunisia', 'tn', 'other', '튀니지'],
    ['Seychelles', 'sc', 'other', '세이셸']
  ];
  const COUNTRIES = COUNTRY_RAW.map((r, i) => ({ name: r[0], iso: r[1], region: r[2], alias: r[3], idx: i }));
  const COUNTRY_BY_ISO = {};
  COUNTRIES.forEach(c => { COUNTRY_BY_ISO[c.iso] = c; });

  const PRESETS = [
    { name: 'Tokyo', countryName: 'Japan', iso2: 'jp', region: 'asia', targetYear: 2027 },
    { name: 'Osaka', countryName: 'Japan', iso2: 'jp', region: 'asia', targetYear: 2027 },
    { name: 'Paris', countryName: 'France', iso2: 'fr', region: 'europe', targetYear: 2027 },
    { name: 'Interlaken', countryName: 'Switzerland', iso2: 'ch', region: 'europe', targetYear: 2027 },
    { name: 'Jeju', countryName: 'South Korea', iso2: 'kr', region: 'korea', targetYear: 2026 },
    { name: 'Da Nang', countryName: 'Vietnam', iso2: 'vn', region: 'asia', targetYear: 2026 },
    { name: 'Bangkok', countryName: 'Thailand', iso2: 'th', region: 'asia', targetYear: 2027 },
    { name: 'Seoul', countryName: 'South Korea', iso2: 'kr', region: 'korea', targetYear: null }
  ];

  /* ================= helpers ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad = n => (n < 10 ? '0' + n : '' + n);
  const todayDate = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const TODAY_D = todayDate();
  const TY = TODAY_D.getFullYear();
  const TM = TODAY_D.getMonth() + 1;
  const TD = TODAY_D.getDate();
  const TODAY = TY + '-' + pad(TM) + '-' + pad(TD);
  const isoOf = (y, m, d) => y + '-' + pad(m) + '-' + pad(d);
  const parseISO = s => { const p = String(s || '').split('-'); if (p.length !== 3) return null; const d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d.getTime()) ? null : d; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function fmtDateLong(iso) {
    const d = parseISO(iso); if (!d) return '';
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function fmtDateDot(iso) {
    const d = parseISO(iso); if (!d) return '';
    return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
  }
  function shortDate(iso) {
    const d = parseISO(iso); if (!d) return '';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function timeAgo(ts) {
    if (!ts) return '아직 없음';
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 45) return '방금';
    if (s < 3600) return Math.round(s / 60) + '분 전';
    if (s < 86400) return Math.round(s / 3600) + '시간 전';
    return Math.round(s / 86400) + '일 전';
  }

  /* ================= flags ================= */
  const isIso = s => /^[a-z]{2}$/.test(String(s || ''));
  const flagEmoji = iso => isIso(iso)
    ? iso.toUpperCase().split('').map(c => String.fromCodePoint(127397 + c.charCodeAt(0))).join('')
    : '🌍';
  const flagSrc = iso => 'https://flagcdn.com/w160/' + iso + '.png';
  function flagHtml(iso, cls, id) {
    const ok = isIso(iso);
    const em = ok ? flagEmoji(iso) : '🌍';
    return '<span class="flag ' + (cls || '') + (ok ? '' : ' fb') + '"' + (id ? ' id="' + id + '"' : '') + '>'
      + (ok ? '<img class="flag-img" src="' + flagSrc(iso) + '" alt="' + em + ' 국기" loading="lazy" decoding="async">' : '')
      + '<span class="flag-fb' + (ok ? '' : ' show') + '" aria-hidden="true">' + em + '</span>'
      + '</span>';
  }
  /* 국기 이미지를 못 불러오면 이모지로, 그리드 썸네일(원본 폴백 포함)이 깨지면 기본 아이콘으로 대체 */
  document.addEventListener('error', e => {
    const t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    if (t.classList && t.classList.contains('flag-img')) {
      const w = t.closest('.flag'); if (w) w.classList.add('fb');
      return;
    }
    const ph = t.closest && t.closest('#photoGrid .ph');
    if (ph && !ph.querySelector('.ph-vfall')) {
      const span = document.createElement('span');
      span.className = 'ph-vfall';
      span.setAttribute('aria-hidden', 'true');
      span.innerHTML = '<svg><use href="#' + (ph.classList.contains('is-video') ? 'i-video' : 'i-camera') + '"/></svg>';
      t.replaceWith(span);
    }
  }, true);

  /* ================= IndexedDB ================= */
  const idb = (() => {
    let dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise(res => {
        let req;
        try { req = window.indexedDB.open('enp-travel', 1); } catch (e) { res(null); return; }
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
          if (!db.objectStoreNames.contains('photos')) {
            const st = db.createObjectStore('photos', { keyPath: 'id' });
            st.createIndex('itemId', 'itemId', { unique: false });
          }
        };
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
        req.onblocked = () => res(null);
      });
      return dbp;
    }
    function get(k) {
      return open().then(db => {
        if (!db) return null;
        return new Promise(res => {
          try {
            const r = db.transaction('kv', 'readonly').objectStore('kv').get(k);
            r.onsuccess = () => res(r.result === undefined ? null : r.result);
            r.onerror = () => res(null);
          } catch (e) { res(null); }
        });
      }).catch(() => null);
    }
    function set(k, v) {
      return open().then(db => {
        if (!db) return false;
        return new Promise(res => {
          try {
            const tx = db.transaction('kv', 'readwrite');
            tx.objectStore('kv').put(v, k);
            tx.oncomplete = () => res(true);
            tx.onerror = () => res(false);
            tx.onabort = () => res(false);
          } catch (e) { res(false); }
        });
      }).catch(() => false);
    }
    function photosGetAll() {
      return open().then(db => {
        if (!db) return [];
        return new Promise(res => {
          try {
            const r = db.transaction('photos', 'readonly').objectStore('photos').getAll();
            r.onsuccess = () => res(r.result || []);
            r.onerror = () => res([]);
          } catch (e) { res([]); }
        });
      }).catch(() => []);
    }
    /* 실패 원인 이름 정리: QuotaExceededError · DataCloneError · InvalidStateError … */
    function errReason(err) {
      const name = String((err && err.name) || '');
      const msg = String((err && err.message) || '');
      if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || /quota/i.test(name + ' ' + msg)) return 'QuotaExceededError';
      if (name === 'DataCloneError' || /clon(e|ing)/i.test(name + ' ' + msg)) return 'DataCloneError';
      return name || 'UnknownError';
    }
    /* { ok: true } 또는 { ok: false, reason, message } — 저장 성공(ok === true)일 때만 사진으로 인정한다 */
    function photoPut(p) {
      return open().then(db => {
        if (!db) return { ok: false, reason: 'NoDB', message: 'IndexedDB를 열 수 없어요' };
        return new Promise(res => {
          let settled = false;
          const done = r => { if (settled) return; settled = true; res(r); };
          const fail = err => done({ ok: false, reason: errReason(err), message: String((err && err.message) || '') });
          let tx;
          try {
            tx = db.transaction('photos', 'readwrite');
            tx.oncomplete = () => done({ ok: true });
            tx.onerror = () => fail(tx.error);
            tx.onabort = () => fail(tx.error);
            const req = tx.objectStore('photos').put(p);
            req.onerror = () => fail(req.error || tx.error);
          } catch (e) { fail(e); }
        });
      }).catch(e => ({ ok: false, reason: errReason(e), message: String((e && e.message) || '') }));
    }
    function photoDelete(id) {
      return open().then(db => {
        if (!db) return false;
        return new Promise(res => {
          try {
            const tx = db.transaction('photos', 'readwrite');
            tx.objectStore('photos').delete(id);
            tx.oncomplete = () => res(true);
            tx.onerror = () => res(false);
            tx.onabort = () => res(false);
          } catch (e) { res(false); }
        });
      }).catch(() => false);
    }
    function photosClear() {
      return open().then(db => {
        if (!db) return false;
        return new Promise(res => {
          try {
            const tx = db.transaction('photos', 'readwrite');
            tx.objectStore('photos').clear();
            tx.oncomplete = () => res(true);
            tx.onerror = () => res(false);
            tx.onabort = () => res(false);
          } catch (e) { res(false); }
        });
      }).catch(() => false);
    }
    return { get, set, photosGetAll, photoPut, photoDelete, photosClear };
  })();

  /* ================= crypto ================= */
  const encU = new TextEncoder();
  const decU = new TextDecoder();
  const subtle = () => (window.crypto && window.crypto.subtle) ? window.crypto.subtle : null;
  function b64e(buf) {
    const b = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }
  function b64d(str) {
    const bin = atob(String(str || ''));
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  function rndBytes(n) { const b = new Uint8Array(n); (window.crypto || {}).getRandomValues(b); return b; }

  async function deriveKey(pin, saltB64) {
    const st = subtle();
    if (!st) throw new Error('이 브라우저에서는 암호화를 쓸 수 없어요');
    const base = await st.importKey('raw', encU.encode('enp-travel:' + String(pin)), 'PBKDF2', false, ['deriveKey']);
    const salt = saltB64 ? b64d(saltB64) : rndBytes(16);
    const key = await st.deriveKey(
      { name: 'PBKDF2', salt, iterations: KDF_ITER, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
    return { key, salt: b64e(salt) };
  }
  async function encryptWith(key, saltB64, obj) {
    const st = subtle();
    const iv = rndBytes(12);
    const ct = await st.encrypt({ name: 'AES-GCM', iv }, key, encU.encode(JSON.stringify(obj)));
    return { v: 1, app: 'enp-travel', kdf: 'PBKDF2-SHA256', iter: KDF_ITER, salt: saltB64, iv: b64e(iv), ct: b64e(ct), updatedAt: new Date().toISOString() };
  }
  async function decryptWith(key, file) {
    const st = subtle();
    const pt = await st.decrypt({ name: 'AES-GCM', iv: b64d(file.iv) }, key, b64d(file.ct));
    return JSON.parse(decU.decode(pt));
  }

  /* ================= state ================= */
  function toYear(v) {
    const n = parseInt(v, 10);
    if (!isFinite(n) || n < 1900 || n > 2200) return null;
    return n;
  }

  /* 기본 데이터: 실제 다녀온 여행 5곳 + 가고 싶은 곳 20곳 (날짜 미정) — 모두 영어 표기
     slot = '추가순' 정렬용 타임스탬프(초) · 기존 시드의 값을 유지해 새 시드만 사이에 끼운다
     rev  = 이 시드가 추가된 시드 개정 번호 · 새 시드를 넣을 때마다 올린다
     budgetManwon = 예상 경비(만 원) · stayLabel = 일정(예: 4박5일) · bestMonth = 추천 시기(중순)
     예상 경비 탭은 이 세 필드를 도시 항목(state.items)에 붙여 두고 wishlist(가고 싶음) 항목만 합산한다. */
  const SEED_REV = 6;
  const SEED_T = Date.parse('2026-12-16T08:50:00Z');
  const SEEDS = [
    { id: 'seed-sapporo',   name: 'Sapporo',     countryName: 'Japan',          iso2: 'jp', region: 'asia',  status: 'visited',  year: 2016, priority: 3, slot: 23,   rev: 1 },
    { id: 'seed-osaka',     name: 'Osaka',       countryName: 'Japan',          iso2: 'jp', region: 'asia',  status: 'visited',  year: 2018, priority: 3, slot: 22.5, rev: 2 },
    { id: 'seed-taipei',    name: 'Taipei',      countryName: 'Taiwan',         iso2: 'tw', region: 'asia',   status: 'visited',  year: 2018, priority: 3, slot: 22,   rev: 1 },
    { id: 'seed-tokyo',     name: 'Tokyo',       countryName: 'Japan',          iso2: 'jp', region: 'asia',  status: 'visited',  year: 2024, priority: 3, slot: 21,   rev: 1 },
    { id: 'seed-istanbul',  name: 'Istanbul',    countryName: 'Turkey',         iso2: 'tr', region: 'asia',   status: 'visited',  year: 2025, priority: 3, slot: 20,   rev: 1 },
    { id: 'seed-osaka-wish', name: 'Osaka',       countryName: 'Japan',          iso2: 'jp', region: 'asia',   status: 'wishlist', year: '', priority: 3, slot: 19.75, rev: 6, code: 'KIX', budgetManwon: 65, stayLabel: '4박5일', bestMonth: '8월 중순' },
    { id: 'seed-kyoto',      name: 'Kyoto',       countryName: 'Japan',          iso2: 'jp', region: 'asia',   status: 'wishlist', year: '', priority: 3, slot: 19.25, rev: 6, code: 'KIX', budgetManwon: 65, stayLabel: '4박5일', bestMonth: '8월 중순' },
    { id: 'seed-okinawa',   name: 'Okinawa',     countryName: 'Japan',          iso2: 'jp', region: 'asia',   status: 'wishlist', priority: 3, slot: 19,   rev: 1, budgetManwon: 130, stayLabel: '4박5일', bestMonth: '5월 중순' },
    { id: 'seed-fukuoka',   name: 'Fukuoka',     countryName: 'Japan',          iso2: 'jp', region: 'asia',   status: 'wishlist', priority: 3, slot: 18,   rev: 1, budgetManwon: 130, stayLabel: '4박5일', bestMonth: '1월 중순' },
    { id: 'seed-shanghai',  name: 'Shanghai',    countryName: 'China',          iso2: 'cn', region: 'asia',   status: 'wishlist', priority: 3, slot: 17,   rev: 1, budgetManwon: 150, stayLabel: '4박5일', bestMonth: '3월 중순' },
    { id: 'seed-chongqing', name: 'Chongqing',   countryName: 'China',          iso2: 'cn', region: 'asia',   status: 'wishlist', priority: 3, slot: 16,   rev: 1, budgetManwon: 120, stayLabel: '4박5일', bestMonth: '3월 중순' },
    { id: 'seed-hongkong',  name: 'Hong Kong',   countryName: 'Hong Kong',      iso2: 'hk', region: 'asia',   status: 'wishlist', priority: 3, slot: 15,   rev: 1, budgetManwon: 140, stayLabel: '4박5일', bestMonth: '5월 중순' },
    { id: 'seed-newyork',   name: 'New York',    countryName: 'United States',  iso2: 'us', region: 'other',  status: 'wishlist', priority: 3, slot: 14,   rev: 1, budgetManwon: 310, stayLabel: '4박6일', bestMonth: '1월 중순' },
    { id: 'seed-la',        name: 'Los Angeles', countryName: 'United States',  iso2: 'us', region: 'other',  status: 'wishlist', priority: 3, slot: 13,   rev: 1, budgetManwon: 250, stayLabel: '4박6일', bestMonth: '3월 중순' },
    { id: 'seed-lasvegas',  name: 'Las Vegas',   countryName: 'United States',  iso2: 'us', region: 'other',  status: 'wishlist', priority: 3, slot: 12,   rev: 1, budgetManwon: 320, stayLabel: '4박6일', bestMonth: '5월 중순' },
    { id: 'seed-barcelona', name: 'Barcelona',   countryName: 'Spain',          iso2: 'es', region: 'europe', status: 'wishlist', priority: 3, slot: 11,   rev: 1, budgetManwon: 260, stayLabel: '4박6일', bestMonth: '1월 중순' },
    { id: 'seed-london',    name: 'London',      countryName: 'United Kingdom', iso2: 'gb', region: 'europe', status: 'wishlist', priority: 3, slot: 9,    rev: 1, budgetManwon: 300, stayLabel: '4박6일', bestMonth: '1월 중순' },
    { id: 'seed-moscow',    name: 'Moscow',      countryName: 'Russia',         iso2: 'ru', region: 'europe', status: 'wishlist', priority: 3, slot: 8,    rev: 1, budgetManwon: 160, stayLabel: '4박5일', bestMonth: '1월 중순' },
    { id: 'seed-paris',     name: 'Paris',       countryName: 'France',         iso2: 'fr', region: 'europe', status: 'wishlist', priority: 3, slot: 7,    rev: 1, budgetManwon: 300, stayLabel: '3박5일', bestMonth: '1월 중순' },
    { id: 'seed-rome',      name: 'Rome',        countryName: 'Italy',          iso2: 'it', region: 'europe', status: 'wishlist', priority: 3, slot: 6,    rev: 1, budgetManwon: 260, stayLabel: '4박6일', bestMonth: '1월 중순' },
    { id: 'seed-milan',     name: 'Milan',       countryName: 'Italy',          iso2: 'it', region: 'europe', status: 'wishlist', priority: 3, slot: 5,    rev: 1, budgetManwon: 250, stayLabel: '4박6일', bestMonth: '10월 중순' },
    { id: 'seed-toronto',   name: 'Toronto',     countryName: 'Canada',         iso2: 'ca', region: 'other',  status: 'wishlist', priority: 3, slot: 4,    rev: 1, budgetManwon: 330, stayLabel: '4박6일', bestMonth: '5월 중순' },
    { id: 'seed-vancouver', name: 'Vancouver',   countryName: 'Canada',         iso2: 'ca', region: 'other',  status: 'wishlist', priority: 3, slot: 3,    rev: 1, budgetManwon: 270, stayLabel: '4박6일', bestMonth: '3월 중순' },
    { id: 'seed-bali',      name: 'Bali',        countryName: 'Indonesia',      iso2: 'id', region: 'asia',   status: 'wishlist', priority: 3, slot: 2,    rev: 1, budgetManwon: 150, stayLabel: '3박4일', bestMonth: '2월 중순' },
    { id: 'seed-singapore', name: 'Singapore',   countryName: 'Singapore',      iso2: 'sg', region: 'asia',   status: 'wishlist', priority: 3, slot: 1,    rev: 1, budgetManwon: 180, stayLabel: '4박5일', bestMonth: '5월 중순' }
  ];

  /* 예상 경비 데이터가 붙은 시드(도시 id → 금액·일정·추천 시기). 기존 저장본에 이 필드가 비어 있을 때만 채운다. */
  const SEED_COSTS = {};
  SEEDS.forEach(s => {
    if (s.budgetManwon > 0) SEED_COSTS[s.id] = { budgetManwon: s.budgetManwon, stayLabel: s.stayLabel || '', bestMonth: s.bestMonth || '' };
  });

  /* 기본 목록에서 뺀 시드: 기존 저장본·동기화에 남아 있으면 삭제 표시(del)로 정리해 다시 살아나지 않게 한다. */
  const REMOVED_SEEDS = { 'seed-madrid': Date.parse('2026-12-18T12:00:00Z'), 'seed-osaka-kyoto': Date.parse('2026-12-19T00:00:00Z') };

  function seedItem(s) {
    return normalizeItem(Object.assign({}, s, { created: SEED_T + s.slot * 1000, updated: SEED_T + s.slot * 1000 }));
  }

  function seedState() {
    return {
      v: 1,
      seedRev: SEED_REV,
      items: SEEDS.map(seedItem).filter(Boolean),
      del: Object.assign({}, REMOVED_SEEDS),
      savedAt: 0
    };
  }

  function normalizeIso(v) {
    const s = String(v || '').trim().toLowerCase();
    return /^[a-z]{2}$/.test(s) ? s : '';
  }

  function normalizeItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const name = String(raw.name || '').replace(/\s+/g, ' ').trim().slice(0, 48);
    if (!name) return null;
    let iso2 = normalizeIso(raw.iso2);
    const known = iso2 ? COUNTRY_BY_ISO[iso2] : null;
    let countryName = String(raw.countryName || raw.country || (known ? known.name : '')).replace(/\s+/g, ' ').trim().slice(0, 30);
    if (!countryName && known) countryName = known.name;
    if (countryName && !iso2) {
      const hit = findCountryExact(countryName);
      if (hit) { iso2 = hit.iso; if (!countryName) countryName = hit.name; }
    }
    const region = normRegion(raw.region) || (known ? known.region : 'other');
    const status = raw.status === 'visited' ? 'visited' : 'wishlist';
    let visitedDate = /^\d{4}-\d{2}-\d{2}$/.test(raw.visitedDate || '') ? raw.visitedDate : '';
    let year = toYear(raw.year);
    let targetYear = null;
    let targetWhen = '';
    let budget = '';
    /* 예상 경비 탭 데이터(만 원·일정·추천 시기) — 상태와 무관하게 보존하고, 시드 항목에서 비어 있을 때만 기본값을 채운다 */
    let budgetManwon = Math.max(0, Math.round(Number(raw.budgetManwon) || 0));
    const codeRaw = String(raw.code || '').trim().toUpperCase();
    const code = /^[A-Z]{3}$/.test(codeRaw) ? codeRaw : '';
    let stayLabel = String(raw.stayLabel || '').trim().slice(0, 12);
    let bestMonth = String(raw.bestMonth || '').trim().slice(0, 12);
    const seedCost = SEED_COSTS[raw.id];
    if (seedCost) {
      if (!budgetManwon) budgetManwon = seedCost.budgetManwon;
      if (!stayLabel) stayLabel = seedCost.stayLabel;
      if (!bestMonth) bestMonth = seedCost.bestMonth;
    }
    if (status === 'visited') {
      if (visitedDate) year = parseInt(visitedDate.slice(0, 4), 10);
      targetYear = null; targetWhen = '';
    } else {
      visitedDate = ''; year = null;
      targetYear = toYear(raw.targetYear);
      targetWhen = String(raw.targetWhen || '').slice(0, 30);
      budget = String(raw.budget || '').slice(0, 24);
    }
    return {
      id: String(raw.id || uid()),
      name,
      countryName,
      iso2,
      region,
      status,
      visitedDate,
      year,
      targetYear,
      targetWhen,
      budget,
      budgetManwon,
      code,
      stayLabel,
      bestMonth,
      priority: clamp(parseInt(raw.priority, 10) || 3, 1, 5),
      memo: String(raw.memo || '').slice(0, 80),
      created: Number(raw.created) || Date.now(),
      updated: Number(raw.updated) || Date.now()
    };
  }

  function normalizeState(raw) {
    const s = seedState();
    if (!raw || typeof raw !== 'object') return s;
    s.items = Array.isArray(raw.items) ? raw.items.map(normalizeItem).filter(Boolean) : [];
    s.del = {};
    if (raw.del && typeof raw.del === 'object') {
      Object.keys(raw.del).slice(0, 4000).forEach(k => { const v = Number(raw.del[k]); if (isFinite(v)) s.del[k] = v; });
    }
    /* 기본 목록에서 뺀 시드(Madrid 등)는 저장본·동기화에 남아 있으면 지우고 삭제 표시를 남긴다 */
    s.items = s.items.filter(it => {
      if (REMOVED_SEEDS[it.id]) {
        s.del[it.id] = Math.max(s.del[it.id] || 0, Number(it.updated) || 0, REMOVED_SEEDS[it.id]);
        return false;
      }
      return true;
    });
    Object.keys(REMOVED_SEEDS).forEach(id => { s.del[id] = Math.max(s.del[id] || 0, REMOVED_SEEDS[id]); });
    s.items = s.items.filter(it => !(s.del[it.id] && s.del[it.id] >= it.updated));
    /* 기존 사용자: 저장된 기록·사진은 그대로 두고, 그 뒤에 추가된 기본 시드만 합쳐 넣는다.
       한 번 합친 뒤에는 seedRev가 올라가므로 지운 시드가 다시 살아나지 않는다. */
    const rev = Number(raw.seedRev) || 1;
    if (rev < SEED_REV) {
      const have = {};
      s.items.forEach(it => { have[it.id] = true; });
      SEEDS.forEach(seed => {
        const sr = Number(seed.rev) || 1;
        if (sr <= rev || sr > SEED_REV || have[seed.id]) return;
        const it = seedItem(seed);
        if (!it) return;
        if (s.del[it.id] && s.del[it.id] >= it.updated) return;
        s.items.push(it);
      });
    }
    s.seedRev = Math.max(rev, SEED_REV);
    s.savedAt = Number(raw.savedAt) || 0;
    return s;
  }

  function readLS() {
    try {
      const raw = localStorage.getItem(LS_STATE);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  let state = normalizeState(readLS());

  let saveTimer = null;
  function save() {
    state.savedAt = Date.now();
    try { localStorage.setItem(LS_STATE, JSON.stringify(state)); } catch (e) { /* ignore */ }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { idb.set('state', JSON.parse(JSON.stringify(state))); }, 120);
    queueSync();
  }

  /* ================= photos & videos (IndexedDB) ================= */
  let photos = [];
  const photoUrlCache = new Map();
  /* 같은 저장소(photos)에 사진과 동영상을 함께 둔다 · 동영상은 kind:'video' · thumb = 첫 프레임 포스터 */
  function isVideo(p) { return !!(p && (p.kind === 'video' || (p.mime && String(p.mime).indexOf('video/') === 0))); }
  function bytesLabel(n) {
    n = Number(n) || 0;
    if (n >= 1048576) return (n / 1048576).toFixed(n >= 10485760 ? 0 : 1) + 'MB';
    if (n >= 1024) return Math.round(n / 1024) + 'KB';
    return n + 'B';
  }
  function durLabel(sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    return Math.floor(sec / 60) + ':' + pad(sec % 60);
  }
  function photoUrl(p, kind) {
    const k = p.id + ':' + kind;
    if (photoUrlCache.has(k)) return photoUrlCache.get(k);
    const blob = p[kind] || p.full;
    let u = '';
    try { u = URL.createObjectURL(blob); } catch (e) { u = ''; }
    photoUrlCache.set(k, u);
    return u;
  }
  function revokePhoto(p) {
    ['thumb', 'full'].forEach(k => {
      const key = p.id + ':' + k;
      if (photoUrlCache.has(key)) {
        try { URL.revokeObjectURL(photoUrlCache.get(key)); } catch (e) { /* ignore */ }
        photoUrlCache.delete(key);
      }
    });
  }
  function photoCount(itemId) {
    let n = 0;
    for (let i = 0; i < photos.length; i++) if (photos[i].itemId === itemId) n++;
    return n;
  }
  function mediaCounts(itemId) {
    let img = 0, vid = 0;
    for (let i = 0; i < photos.length; i++) {
      if (photos[i].itemId !== itemId) continue;
      if (isVideo(photos[i])) vid++; else img++;
    }
    return { img, vid };
  }
  function photosOf(itemId) {
    return photos.filter(p => p.itemId === itemId).sort((a, b) => (a.created || 0) - (b.created || 0));
  }
  function loadImageEl(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { res(img); setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 100); };
      img.onerror = () => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } rej(new Error('이미지를 열 수 없어요')); };
      img.src = url;
    });
  }
  function loadImageSource(file) {
    if (typeof createImageBitmap === 'function') {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => loadImageEl(file));
    }
    return loadImageEl(file);
  }
  function srcSize(src) { return { w: src.videoWidth || src.width || src.naturalWidth || 0, h: src.videoHeight || src.height || src.naturalHeight || 0 }; }
  function drawToBlob(src, maxDim, quality, type) {
    const sz = srcSize(src);
    if (!sz.w || !sz.h) return Promise.resolve(null);
    const scale = Math.min(1, maxDim / Math.max(sz.w, sz.h));
    const cw = Math.max(1, Math.round(sz.w * scale));
    const ch = Math.max(1, Math.round(sz.h * scale));
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const ctx = c.getContext('2d');
    if (!ctx) { c.width = 0; c.height = 0; return Promise.resolve(null); }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    try { ctx.drawImage(src, 0, 0, cw, ch); } catch (e) { c.width = 0; c.height = 0; return Promise.resolve(null); }
    return new Promise(resolve => {
      let settled = false;
      /* 47개를 연달아 처리해도 캔버스 메모리가 쌓이지 않게 결과를 받는 즉시 해제한다 */
      const finish = blob => {
        if (settled) return; settled = true;
        const out = blob ? { blob, w: cw, h: ch } : null;
        try { c.width = 0; c.height = 0; } catch (e) { /* ignore */ }
        resolve(out);
      };
      try {
        c.toBlob(blob => {
          if (!blob) return finish(null);
          if (type === 'image/webp' && blob.type !== 'image/webp') {
            /* WebP 인코딩을 지원하지 않는 브라우저는 JPEG로 */
            try { c.toBlob(b2 => finish(b2 || blob), 'image/jpeg', quality); } catch (e) { finish(blob); }
            return;
          }
          finish(blob);
        }, type, quality);
      } catch (e) { finish(null); }
    });
  }
  /* 사진: 원본 파일은 리사이즈·재인코딩 없이 그대로 보관하고, 목록용 썸네일(MAX_THUMB)만 가볍게 뽑는다.
     HEIC 처럼 캔버스가 열지 못하는 이미지는 null을 돌려주고 원본만 저장하게 한다 */
  async function photoThumb(file) {
    let src;
    try { src = await loadImageSource(file); } catch (e) { return null; }
    try {
      const sz = srcSize(src);
      let thumb = await drawToBlob(src, MAX_THUMB, 0.78, 'image/webp');
      if (!thumb) thumb = await drawToBlob(src, MAX_THUMB, 0.78, 'image/jpeg');
      if (!thumb) return null;
      return { thumb: thumb.blob, w: sz.w || 0, h: sz.h || 0 };
    } catch (e) {
      return null;
    } finally {
      if (typeof src.close === 'function') { try { src.close(); } catch (e) { /* ignore */ } }
    }
  }
  const VID_EXT = /\.(mp4|m4v|mov|webm|ogv|ogg|3gp|mkv)$/i;
  function isVideoFile(f) { return !!(f && ((f.type && f.type.indexOf('video/') === 0) || VID_EXT.test(f.name || ''))); }
  /* 동영상: 원본 Blob은 그대로 두고, 0.1초 부근 첫 프레임을 WebP 포스터로 뽑는다 (실패하면 null)
     대량 업로드에서 메모리가 쌓이지 않게 preload='metadata' · 타임아웃 4초 · URL 해제는 끝난 직후(100ms) */
  function videoPoster(file, maxDim) {
    return new Promise(resolve => {
      let url = '';
      try { url = URL.createObjectURL(file); } catch (e) { resolve(null); return; }
      const v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      v.preload = 'metadata';
      let done = false, grabbing = false;
      const finish = out => {
        if (done) return; done = true;
        clearTimeout(timer);
        try { v.pause(); } catch (e) { /* ignore */ }
        v.removeAttribute('src');
        try { v.load(); } catch (e) { /* ignore */ }
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 100);
        resolve(out);
      };
      const grab = () => {
        if (done || grabbing) return; grabbing = true;
        const dur = isFinite(v.duration) ? v.duration : 0;
        drawToBlob(v, maxDim, 0.78, 'image/webp').then(res => {
          if (res) finish({ blob: res.blob, w: res.w, h: res.h, duration: dur });
          else finish(dur ? { blob: null, w: 0, h: 0, duration: dur } : null);
        });
      };
      const seekFirst = () => {
        const dur = isFinite(v.duration) ? v.duration : 0;
        const t = dur ? Math.min(0.1, dur / 2) : 0.1;
        try { v.currentTime = t; } catch (e) { grab(); }
      };
      const timer = setTimeout(() => finish(null), 4000);
      v.addEventListener('loadedmetadata', seekFirst, { once: true });
      v.addEventListener('loadeddata', () => { if (v.readyState >= 2) grab(); }, { once: true });
      v.addEventListener('seeked', grab, { once: true });
      v.addEventListener('error', () => finish(null), { once: true });
      v.src = url;
      try { v.load(); } catch (e) { /* ignore */ }
    });
  }
  const QUOTA_MSG = '기기 저장 공간이 부족해요 · 영상을 줄이거나 나눠 올려 주세요';
  let photoAdding = false;
  /* #photoAddBtn은 label[for=photoInput]이다 — 처리 중에는 label을 비활성(클래스·aria)하고 input을 잠근다 */
  function setPhotoAddBusy(on) {
    const btn = $('#photoAddBtn');
    const input = $('#photoInput');
    if (btn) {
      btn.classList.toggle('is-disabled', !!on);
      btn.setAttribute('aria-disabled', on ? 'true' : 'false');
      btn.setAttribute('tabindex', on ? '-1' : '0');
    }
    if (input) input.disabled = !!on;
  }
  /* iOS WebKit에서 raw File/Blob 참조가 IndexedDB 저장 중 풀리지 않도록 Blob 복사본(slice)을 만든다 */
  function blobCopy(b, fallbackType) {
    if (!b || typeof b.slice !== 'function') return b;
    try { return b.slice(0, b.size, b.type || fallbackType || 'application/octet-stream'); } catch (e) { return b; }
  }
  function clonePhotoForPut(p) {
    const q = Object.assign({}, p);
    if (p.full && typeof p.full.slice === 'function') q.full = blobCopy(p.full, 'application/octet-stream');
    if (p.thumb && typeof p.thumb.slice === 'function') q.thumb = blobCopy(p.thumb, 'image/webp');
    return q;
  }
  /* 저장 성공 시 { ok: true, photo } · 실패 시 { ok: false, reason }
     QuotaExceededError는 그대로 알리고, DataCloneError 등은 복사본으로 한 번 더 시도한다 */
  async function putPhotoWithFallback(p) {
    const r = await idb.photoPut(p);
    if (r && r.ok === true) return { ok: true, photo: p };
    const reason = (r && r.reason) || 'UnknownError';
    if (reason === 'QuotaExceededError' || reason === 'NoDB') return { ok: false, reason };
    const q = clonePhotoForPut(p);
    const r2 = await idb.photoPut(q);
    if (r2 && r2.ok === true) return { ok: true, photo: q, retried: true };
    return { ok: false, reason: (r2 && r2.reason) || 'UnknownError' };
  }
  async function addPhotoFiles(fileArr) {
    const files = (Array.isArray(fileArr) ? fileArr : Array.from(fileArr || [])).filter(f =>
      f && (isVideoFile(f) || (f.type && f.type.indexOf('image/') === 0) || /\.(jpe?g|png|webp|gif|heic|heif|bmp)$/i.test(f.name || ''))
    );
    if (!files.length) { toast('사진·동영상 파일만 올릴 수 있어요'); return; }
    if (!detailId) return;
    if (photoAdding) { toast('사진·영상을 저장하고 있어요 · 끝난 뒤 다시 골라 주세요'); return; }
    photoAdding = true;
    const itemId = detailId;
    const busy = $('#photoBusy');
    setPhotoAddBusy(true);
    busy.hidden = false;
    const many = files.length >= 15;
    let addedImg = 0, addedVid = 0, failed = 0, saveFailed = 0, vidBytes = 0, lostPoster = 0, lostThumb = 0, quotaHit = false, savedCount = 0, lastPaint = 0;
    const repaint = () => {
      if (detailId === itemId && openId === 'detailModal') { renderPhotos(); renderDetailBadges(); }
    };
    const yieldUI = () => new Promise(r => setTimeout(r, 0));
    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const vid = isVideoFile(f);
        busy.textContent = (vid ? '동영상 저장 중… ' : '사진 저장 중… ') + '(' + (i + 1) + '/' + files.length + ')' + (vid ? ' · ' + bytesLabel(f.size) : '');
        /* 각 파일 처리 전에 UI(#photoBusy 진행률)가 그려질 틈을 준다 */
        await yieldUI();
        try {
          let p;
          if (vid) {
            const meta = await videoPoster(f, MAX_THUMB);
            p = {
              id: uid() + 'p' + i,
              itemId,
              kind: 'video',
              full: f,
              thumb: meta && meta.blob ? meta.blob : null,
              w: meta ? meta.w : 0,
              h: meta ? meta.h : 0,
              dur: meta ? meta.duration : 0,
              mime: String(f.type || ''),
              size: Number(f.size) || 0,
              name: String(f.name || '').slice(0, 60),
              created: Date.now() + i
            };
            vidBytes += p.size;
          } else {
            /* 사진: 원본 파일을 압축·변환 없이 형태·크기 그대로 저장. 썸네일만 가볍게 뽑는다.
               HEIC 등 캔버스가 못 여는 이미지는 thumb:null · w/h:0 으로 두고 원본은 그대로 저장한다 */
            let th = null;
            try { th = await photoThumb(f); } catch (e) { th = null; }
            p = {
              id: uid() + 'p' + i,
              itemId,
              kind: 'image',
              full: f,
              thumb: th && th.thumb ? th.thumb : null,
              w: th ? th.w : 0,
              h: th ? th.h : 0,
              mime: String(f.type || ''),
              size: Number(f.size) || 0,
              name: String(f.name || '').slice(0, 60),
              created: Date.now() + i
            };
          }
          const put = await putPhotoWithFallback(p);
          if (put.ok) {
            /* IndexedDB에 실제로 저장(ok === true)된 경우에만 목록·카운트에 반영한다 */
            photos.push(put.photo);
            if (vid) { addedVid++; if (!put.photo.thumb) lostPoster++; }
            else { addedImg++; if (!put.photo.thumb) lostThumb++; }
            savedCount++;
          } else if (put.reason === 'QuotaExceededError') {
            quotaHit = true;
          } else {
            saveFailed++;
          }
        } catch (e) { failed++; }
        /* 많은 파일(15개 이상): 8개 저장할 때마다 중간 갱신 — 이미 저장된 항목은 IndexedDB에 남는다 */
        if (many && savedCount > 0 && savedCount % 8 === 0 && savedCount !== lastPaint) {
          lastPaint = savedCount;
          repaint();
          await yieldUI();
        }
        if (quotaHit) break;
        /* 각 파일 처리 사이에 한 번 더 양보 */
        await yieldUI();
      }
    } finally {
      photoAdding = false;
      busy.hidden = true;
      setPhotoAddBusy(false);
    }
    renderList();
    repaint();
    if (quotaHit) {
      toast(savedCount ? QUOTA_MSG + ' · ' + savedCount + '개는 저장했어요' : QUOTA_MSG, 4800);
      return;
    }
    const parts = [];
    if (addedImg) parts.push('사진 ' + addedImg + '장');
    if (addedVid) parts.push('동영상 ' + addedVid + '개(' + bytesLabel(vidBytes) + ')');
    if (parts.length) {
      const label = parts.join(' · ');
      /* '사진 2장을' · '동영상 1개를' — 마지막 말에 맞는 조사 */
      let msg = label + (/장$/.test(label) ? '을' : '를') + ' 추가했어요';
      if (failed) msg += ' · ' + failed + '개는 열지 못했어요';
      if (saveFailed) msg += ' · ' + saveFailed + '개는 저장하지 못했어요';
      if (!failed && !saveFailed) {
        if (lostPoster) msg += ' · 미리보기를 못 뽑아 기본 아이콘으로 표시돼요';
        else if (lostThumb) msg += ' · 썸네일 없는 사진은 원본으로 표시돼요';
      }
      toast(msg);
    } else if (saveFailed) {
      toast('저장하지 못했어요 · 다시 한 번 시도해 주세요');
    } else {
      toast('추가하지 못했어요 · 다른 사진이나 동영상으로 해 주세요');
    }
  }
  async function deletePhoto(photoId) {
    const idx = photos.findIndex(p => p.id === photoId);
    if (idx < 0) return;
    const p = photos[idx];
    revokePhoto(p);
    photos.splice(idx, 1);
    await idb.photoDelete(photoId);
    if (lbList.some(x => x.id === photoId)) {
      lbList = lbList.filter(x => x.id !== photoId);
      if (lbList.length) { lbIndex = Math.min(lbIndex, lbList.length - 1); renderLightbox(); } else closeLightbox();
    }
    if (openId === 'detailModal') { renderPhotos(); renderDetailBadges(); }
    renderList();
    toast('삭제했어요');
  }
  async function removePhotosForItem(itemId) {
    const gone = photos.filter(p => p.itemId === itemId);
    if (!gone.length) return;
    gone.forEach(revokePhoto);
    photos = photos.filter(p => p.itemId !== itemId);
    for (let i = 0; i < gone.length; i++) await idb.photoDelete(gone[i].id);
  }

  /* ================= view state ================= */
  const view = { status: 'all', region: 'all', q: '', sort: 'added' };
  let openId = null;
  let detailId = null;
  let editId = null;
  let form = null;
  let nextId = null;
  let theme = 'dark';

  /* ================= derived ================= */
  function splitCities(name) {
    return String(name || '').split(/\s*[,，/]\s*/).map(s => s.trim()).filter(Boolean);
  }
  function citiesDisplay(name) {
    const arr = splitCities(name);
    return arr.length ? arr.join(' / ') : String(name || '');
  }
  function yearInfo(it) {
    if (it.status === 'visited') {
      if (it.visitedDate) return { label: it.visitedDate.slice(0, 4) + '.' + it.visitedDate.slice(5, 7), cls: 'past' };
      if (it.year) return { label: String(it.year), cls: 'past' };
      return { label: '연도 미정', cls: 'none' };
    }
    const ty = it.targetYear;
    if (!ty) return { label: '미정', cls: 'none' };
    if (ty > TY) return { label: ty + ' 예정', cls: 'future' };
    if (ty === TY) return { label: ty + ' 목표', cls: 'now' };
    return { label: String(ty), cls: 'past' };
  }
  function metaLine(it) {
    const parts = [];
    if (it.status === 'visited') {
      if (it.visitedDate) parts.push(fmtDateLong(it.visitedDate) + ' 방문');
      if (it.memo) parts.push(it.memo);
    } else {
      if (it.targetWhen) parts.push('목표 시기 ' + it.targetWhen);
      if (it.budget) parts.push('예산 ' + it.budget);
      if (it.memo) parts.push(it.memo);
    }
    return parts.join(' · ');
  }
  function mediaBadgeText(mc) {
    if (!mc.img && !mc.vid) return '';
    if (!mc.vid) return '📷 ' + mc.img;
    return (mc.img ? '📷 ' + mc.img + ' ' : '') + '🎬 ' + mc.vid;
  }
  function badgesHtml(it, withPhoto) {
    const yr = yearInfo(it);
    const mc = withPhoto ? mediaCounts(it.id) : { img: 0, vid: 0 };
    const ph = mediaBadgeText(mc);
    return '<span class="badge status ' + it.status + '">' + (it.status === 'visited' ? '다녀옴 ✓' : '가고 싶음') + '</span>'
      + '<span class="badge year ' + yr.cls + '">' + esc(yr.label) + '</span>'
      + '<span class="badge rg" style="--rg:var(--' + it.region + ')">' + esc(REGIONS[it.region].label) + '</span>'
      + (ph ? '<span class="badge photo" data-photo-badge>' + ph + '</span>' : '');
  }
  function searchHay(it) {
    const yr = yearInfo(it);
    const known = it.iso2 ? COUNTRY_BY_ISO[it.iso2] : null;
    return [
      it.name, citiesDisplay(it.name), it.countryName, it.iso2, known ? known.alias : '',
      REGIONS[it.region].label, it.memo, it.targetWhen, it.budget,
      it.stayLabel, it.bestMonth, it.budgetManwon ? String(it.budgetManwon) : '',
      it.visitedDate, it.year || '', it.targetYear || '', yr.label,
      it.status === 'visited' ? '다녀옴 다녀온 visited' : '가고 싶음 위시 wishlist'
    ].join(' ').toLowerCase();
  }

  /* ================= render: hero ================= */
  function uniqueVisitedCountries(list) {
    const seen = new Map();
    list.forEach(it => {
      const key = it.iso2 || it.countryName || '?';
      if (!seen.has(key)) seen.set(key, it.countryName || (it.iso2 ? COUNTRY_BY_ISO[it.iso2] && COUNTRY_BY_ISO[it.iso2].name : '') || '기타');
    });
    return Array.from(seen.values());
  }
  function uniqueVisitedCities(list) {
    const seen = new Set();
    list.forEach(it => splitCities(it.name).forEach(c => seen.add(c.toLowerCase() + '|' + c)));
    return Array.from(seen.values()).map(s => s.split('|')[1]);
  }

  function renderHero() {
    const total = state.items.length;
    const wish = state.items.filter(i => i.status === 'wishlist');
    const v = total - wish.length;
    const pct = total ? Math.round(v / total * 100) : 0;

    /* 숫자 없이 비행선 위치로만 진행 정도를 보여 준다 */
    const fill = $('#heroBarFill');
    if (fill) fill.style.width = Math.max(pct, 1.5) + '%';
    const plane = $('#heroPlane');
    if (plane) plane.style.left = clamp(pct, 2, 99) + '%';

    /* 다음 목표: 우선순위 → 목표 연도 빠른 순 */
    const ranked = wish.slice().sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      const ay = a.targetYear || 9999, by = b.targetYear || 9999;
      if (ay !== by) return ay - by;
      return b.created - a.created;
    });
    const row = $('#nextRow');
    if (!ranked.length) {
      row.hidden = true; nextId = null;
    } else {
      const best = ranked[0];
      nextId = best.id;
      row.hidden = false;
      $('#nextMain').innerHTML = flagHtml(best.iso2, 'sm') + '<span>' + esc((best.countryName ? best.countryName + ' · ' : '') + citiesDisplay(best.name)) + '</span><em>' + esc(yearInfo(best).label) + '</em>';
    }
  }

  /* ================= render: filters & list ================= */
  function renderStatusUI() {
    $$('#statusSeg .seg-btn').forEach(b => {
      const on = b.dataset.status === view.status;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderRegionChips() {
    let html = '<button class="f-chip' + (view.region === 'all' ? ' is-on' : '') + '" data-region="all" type="button" aria-pressed="' + (view.region === 'all') + '">전체</button>';
    REGION_ORDER.forEach(r => {
      const on = view.region === r;
      html += '<button class="f-chip' + (on ? ' is-on' : '') + '" data-region="' + r + '" type="button" style="--rg:' + REGIONS[r].color + '" aria-pressed="' + on + '"><span class="rg-dot"></span>' + REGIONS[r].label + '</button>';
    });
    $('#regionChips').innerHTML = html;
  }

  function renderPresets() {
    const box = $('#presets');
    box.innerHTML = PRESETS.map((p, i) =>
      '<button class="p-chip" data-preset="' + i + '" type="button">' + flagHtml(p.iso2, 'sm') + '<span>' + esc(p.name) + '</span></button>'
    ).join('');
  }

  /* ================= render: 예상 경비 탭 ================= */
  let budgetOpen = false;
  function itemManwon(it) { return Math.max(0, Math.round(Number(it && it.budgetManwon) || 0)); }
  function fmtManwon(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '만 원'; }
  /* 예상 경비가 입력된 도시 항목 — 기본 목록과 같은 '추가순'(created 내림차순)으로 보여 준다 */
  function budgetRows() {
    return state.items.filter(it => itemManwon(it) > 0).sort((a, b) => (b.created - a.created));
  }
  /* 남은 총액 = status === 'wishlist'(가고 싶음) 항목의 금액만 합산 · 다녀옴은 차감 */
  function budgetStats(rows) {
    const list = rows || budgetRows();
    let total = 0, remaining = 0, spent = 0;
    list.forEach(it => {
      const amt = itemManwon(it);
      total += amt;
      if (it.status === 'wishlist') remaining += amt; else spent += amt;
    });
    return { total, remaining, spent, count: list.length };
  }
  function budgetRowHtml(it) {
    const visited = it.status === 'visited';
    const sub = [it.stayLabel, it.bestMonth].filter(Boolean).join(' · ');
    return '<li class="bg-row' + (visited ? ' is-done' : '') + '" data-budget-id="' + esc(it.id) + '" data-status="' + it.status + '">'
      + flagHtml(it.iso2, 'sm')
      + '<span class="bg-city-wrap">'
      +   '<b class="bg-city">' + esc(citiesDisplay(it.name)) + '</b>'
      +   '<em class="bg-sub">' + esc(sub) + (visited ? '<span class="bg-done">다녀옴 ✓</span>' : '') + '</em>'
      + '</span>'
      + '<span class="bg-amt">' + esc(fmtManwon(itemManwon(it))) + '</span>'
      + '</li>';
  }
  function renderBudget() {
    const card = $('#budgetCard');
    if (!card) return;
    const rows = budgetRows();
    const st = budgetStats(rows);
    $('#budgetRemain').textContent = fmtManwon(st.remaining);
    $('#budgetTotal').textContent = fmtManwon(st.total);
    $('#budgetSpent').textContent = st.spent > 0 ? '−' + fmtManwon(st.spent) : '0만 원';
    $('#budgetSpent').parentNode.classList.toggle('is-zero', !(st.spent > 0));
    $('#budgetRemainBig').textContent = fmtManwon(st.remaining);
    $('#budgetCount').textContent = st.count ? st.count + '곳' : '';
    $('#budgetList').innerHTML = rows.map(budgetRowHtml).join('');
    $('#budgetEmpty').hidden = rows.length > 0;
    card.classList.toggle('open', budgetOpen);
    $('#budgetToggle').setAttribute('aria-expanded', budgetOpen ? 'true' : 'false');
    $('#budgetPanel').setAttribute('aria-hidden', budgetOpen ? 'false' : 'true');
  }
  function toggleBudget() {
    budgetOpen = !budgetOpen;
    renderBudget();
  }

  function sortedFiltered() {
    const q = view.q.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    let arr = state.items.filter(it => {
      if (view.status !== 'all' && it.status !== view.status) return false;
      if (view.region !== 'all' && it.region !== view.region) return false;
      if (tokens.length) {
        const hay = searchHay(it);
        for (let i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    });
    const byVisitedDate = (it) => {
      if (it.status !== 'visited') return '';
      if (it.visitedDate) return it.visitedDate;
      if (it.year) return it.year + '-01-01';
      return '0000-00-00';
    };
    if (view.sort === 'priority') {
      arr.sort((a, b) => (b.priority - a.priority) || (a.status === b.status ? 0 : (a.status === 'visited' ? -1 : 1)) || (b.created - a.created));
    } else if (view.sort === 'visited') {
      arr.sort((a, b) => {
        const av = byVisitedDate(a), bv = byVisitedDate(b);
        if (av !== bv) return av < bv ? 1 : -1;
        return (b.priority - a.priority) || (b.created - a.created);
      });
    } else {
      arr.sort((a, b) => (b.created - a.created));
    }
    return arr;
  }

  /* 도시 → 공항 코드 (탑승권 노선 표기용 · 모르는 도시는 이름에서 3글자) */
  const CITY_CODE = {
    'sapporo': 'CTS', 'taipei': 'TPE', 'tokyo': 'NRT', 'istanbul': 'IST', 'okinawa': 'OKA',
    'fukuoka': 'FUK', 'shanghai': 'PVG', 'chongqing': 'CKG', 'hong kong': 'HKG', 'new york': 'JFK',
    'los angeles': 'LAX', 'las vegas': 'LAS', 'barcelona': 'BCN', 'madrid': 'MAD', 'london': 'LHR',
    'moscow': 'SVO', 'paris': 'CDG', 'rome': 'FCO', 'milan': 'MXP', 'toronto': 'YYZ',
    'vancouver': 'YVR', 'bali': 'DPS', 'singapore': 'SIN', 'lisbon': 'LIS', 'porto': 'OPO',
    'kyoto': 'KIX', 'nara': 'KIX', 'osaka': 'KIX', 'osaka + kyoto': 'KIX', 'osaka+kyoto': 'KIX', 'seoul': 'ICN', 'busan': 'PUS', 'jeju': 'CJU',
    'bangkok': 'BKK', 'hanoi': 'HAN', 'ho chi minh': 'SGN', 'danang': 'DAD', 'manila': 'MNL',
    'kuala lumpur': 'KUL', 'jakarta': 'CGK', 'sydney': 'SYD', 'melbourne': 'MEL', 'auckland': 'AKL',
    'dubai': 'DXB', 'doha': 'DOH', 'new delhi': 'DEL', 'mumbai': 'BOM', 'cairo': 'CAI',
    'athens': 'ATH', 'santorini': 'JTR', 'berlin': 'BER', 'munich': 'MUC', 'frankfurt': 'FRA',
    'amsterdam': 'AMS', 'brussels': 'BRU', 'zurich': 'ZRH', 'geneva': 'GVA', 'vienna': 'VIE',
    'prague': 'PRG', 'budapest': 'BUD', 'warsaw': 'WAW', 'stockholm': 'ARN', 'oslo': 'OSL',
    'copenhagen': 'CPH', 'helsinki': 'HEL', 'reykjavik': 'KEF', 'dublin': 'DUB', 'edinburgh': 'EDI',
    'chicago': 'ORD', 'san francisco': 'SFO', 'seattle': 'SEA', 'boston': 'BOS', 'washington': 'IAD',
    'miami': 'MIA', 'honolulu': 'HNL', 'mexico city': 'MEX', 'cancun': 'CUN', 'rio de janeiro': 'GIG',
    'sao paulo': 'GRU', 'buenos aires': 'EZE', 'lima': 'LIM', 'santiago': 'SCL', 'marrakech': 'RAK',
    'cape town': 'CPT', 'nairobi': 'NBO', 'tel aviv': 'TLV', 'macau': 'MFM', 'taipei city': 'TPE'
  };
  function cityCode(name) {
    const key = String(name || '').trim().toLowerCase();
    if (CITY_CODE[key]) return CITY_CODE[key];
    const first = splitCities(name)[0] || '';
    const k2 = first.trim().toLowerCase();
    if (CITY_CODE[k2]) return CITY_CODE[k2];
    const letters = first.replace(/[^A-Za-z]/g, '').toUpperCase();
    return letters ? letters.slice(0, 3).padEnd(3, 'X') : 'DEST';
  }

  function dataYear(it) {
    if (it.status !== 'visited') return '';
    if (it.visitedDate) return it.visitedDate.slice(0, 4);
    return it.year ? String(it.year) : '';
  }
  function firstPhoto(it) {
    for (let i = 0; i < photos.length; i++) if (photos[i].itemId === it.id) return photos[i];
    return null;
  }

  function tripHtml(it) {
    const meta = metaLine(it);
    const mc = mediaCounts(it.id);
    const phBadge = mediaBadgeText(mc);
    const first = (mc.img || mc.vid) ? firstPhoto(it) : null;
    const firstVid = !!(first && isVideo(first));
    const thumbUrl = first && (!firstVid || first.thumb) ? photoUrl(first, 'thumb') : '';
    const visited = it.status === 'visited';
    const yr = yearInfo(it);
    const dest = it.code || cityCode(it.name);
    const aria = (it.countryName ? it.countryName + ' · ' : '') + citiesDisplay(it.name) + ' · ' + (visited ? '다녀옴' : '가고 싶음') + ' 상세 보기';
    return '<article class="trip ' + it.status + '" data-id="' + esc(it.id) + '" data-status="' + it.status + '" data-year="' + esc(dataYear(it)) + '" tabindex="0" role="button" aria-label="' + esc(aria) + '">'
      + '<div class="tp-band" aria-hidden="true">'
      +   '<span class="tp-band-air"><svg class="tp-band-ico"><use href="#i-plane"/></svg>ENP AIRLINES</span>'
      +   '<span class="tp-band-name">BOARDING PASS</span>'
      +   '<span class="tp-band-stub">BOARDING PASS</span>'
      + '</div>'
      + '<div class="trip-row">'
      + '<div class="trip-main">'
      +   '<div class="trip-body">'
      +     '<div class="bp-route">'
      +       '<span class="bp-port from">'
      +         '<em class="bp-lab">FROM</em>'
      +         '<b class="bp-code">ICN</b>'
      +         '<em class="bp-city">SEOUL</em>'
      +       '</span>'
      +       '<span class="bp-arc" aria-hidden="true">'
      +         '<svg class="bp-arc-line" viewBox="0 0 64 18" preserveAspectRatio="none"><path d="M1 17C17 4 47 4 63 17"/></svg>'
      +         '<svg class="bp-arc-plane"><use href="#i-plane"/></svg>'
      +       '</span>'
      +       '<span class="bp-port to">'
      +         '<em class="bp-lab">TO</em>'
      +         '<b class="bp-code">' + esc(dest) + '</b>'
      +         '<em class="bp-city">' + flagHtml(it.iso2, 'sm') + '<span class="trip-cities">' + esc(citiesDisplay(it.name)) + '</span></em>'
      +       '</span>'
      +     '</div>'
      +     '<div class="bp-fields">'
      +       '<span class="bp-f"><em>PASSENGER</em><b>ENP</b></span>'
      +       (it.countryName ? '<span class="bp-f grow"><em>COUNTRY</em><b class="trip-country">' + esc(it.countryName) + '</b></span>' : '')
      +       '<span class="bp-f"><em>YEAR</em><b class="badge year ' + yr.cls + '">' + esc(yr.label) + '</b></span>'
      +       '<span class="bp-f"><em>REGION</em><b class="badge rg" style="--rg:var(--' + it.region + ')">' + esc(REGIONS[it.region].label) + '</b></span>'
      +       (phBadge ? '<span class="bp-f"><em>MEDIA</em><b class="badge photo" data-photo-badge>' + phBadge + '</b></span>' : '')
      +       (it.priority >= 4 ? '<span class="bp-f trip-stars" title="우선순위 ' + it.priority + '">' + '★'.repeat(it.priority) + '</span>' : '')
      +     '</div>'
      +     (meta ? '<div class="trip-meta">' + esc(meta) + '</div>' : '')
      +   '</div>'
      +   '<span class="bp-vbar" aria-hidden="true"></span>'
      + '</div>'
      + '<div class="trip-stub' + (thumbUrl ? ' has-photo' : '') + (firstVid ? ' has-video' : '') + '"' + (thumbUrl ? ' style="--thumb:url(' + thumbUrl + ')"' : '') + '>'
      +   (firstVid ? '<span class="stub-play" aria-hidden="true">▶</span>' : '')
      +   '<span class="stub-route" aria-hidden="true"><b>ICN</b><i></i><b>' + esc(dest) + '</b></span>'
      +   '<span class="stub-state">'
      +     '<span class="badge status ' + it.status + '">' + (visited ? 'BOARDED' : 'WISHLIST') + '</span>'
      +     '<b class="stub-year">' + esc(visited ? (dataYear(it) || '—') : (it.targetYear || 'TBD')) + '</b>'
      +   '</span>'
      +   '<span class="stub-pax"><em>PAX</em>ENP</span>'
      +   '<span class="stub-bars" aria-hidden="true"></span>'
      +   '<div class="trip-actions">'
      +     '<button class="act-toggle" data-act="toggle" type="button" title="' + (visited ? '가고 싶은 곳으로' : '다녀옴으로') + '" aria-label="' + (visited ? '가고 싶은 곳으로 되돌리기' : '다녀온 곳으로 바꾸기') + '"><svg><use href="#i-check"/></svg></button>'
      +     '<div class="trip-mini">'
      +       '<button class="act" data-act="edit" type="button" title="수정" aria-label="수정"><svg><use href="#i-pencil"/></svg></button>'
      +       '<button class="act del" data-act="del" type="button" title="삭제" aria-label="삭제"><svg><use href="#i-trash"/></svg></button>'
      +     '</div>'
      +   '</div>'
      + '</div>'
      + '</div>'
      + '</article>';
  }

  function renderList() {
    renderStatusUI();
    const arr = sortedFiltered();
    const list = $('#tripList');
    list.innerHTML = arr.map(tripHtml).join('');
    const empty = $('#listEmpty');
    if (!arr.length) {
      empty.hidden = false;
      if (!state.items.length) {
        $('#emptyTitle').textContent = '아직 여행지가 없어요';
        $('#emptySub').textContent = '아래 예시 칩이나 + 버튼으로 첫 여행지를 추가해 보세요';
      } else {
        $('#emptyTitle').textContent = '조건에 맞는 여행지가 없어요';
        $('#emptySub').textContent = '검색어나 필터를 바꿔 보세요';
      }
    } else {
      empty.hidden = true;
    }
  }

  function renderRegionChipsForm() {
    if (!form) return;
    $('#regionChipsForm').innerHTML = REGION_ORDER.map(r => {
      const on = form.region === r;
      return '<button class="cat-btn' + (on ? ' is-on' : '') + '" data-fregion="' + r + '" type="button" style="--cat:' + REGIONS[r].color + '" aria-pressed="' + on + '"><i></i>' + REGIONS[r].label + '</button>';
    }).join('');
  }

  function renderAll() {
    renderHero();
    renderRegionChips();
    renderBudget();
    renderList();
    renderPresets();
  }

  /* ================= toast / sheets ================= */
  let toastTimer = null;
  function toast(msg, ms) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2400);
  }
  function openSheet(id) {
    if (openId && openId !== id) closeSheet(openId);
    const el = $('#' + id);
    if (!el) return;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    openId = id;
    document.body.classList.add('locked');
  }
  function closeSheet(id) {
    const el = $('#' + id);
    if (!el) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (openId === id) { openId = null; document.body.classList.remove('locked'); }
  }

  /* ================= item add / edit sheet ================= */
  function findCountryExact(q) {
    const s = String(q || '').trim().toLowerCase();
    if (!s) return null;
    if (/^[a-z]{2}$/.test(s) && COUNTRY_BY_ISO[s]) return COUNTRY_BY_ISO[s];
    for (let i = 0; i < COUNTRIES.length; i++) {
      const c = COUNTRIES[i];
      if (c.name.toLowerCase() === s) return c;
      if (c.alias.toLowerCase().split(/\s+/).indexOf(s) >= 0) return c;
    }
    return null;
  }
  function countryMatches(c, q) {
    if (!q) return true;
    const s = q.toLowerCase();
    return c.name.toLowerCase().indexOf(s) >= 0 || c.alias.toLowerCase().indexOf(s) >= 0 || c.iso.indexOf(s) >= 0;
  }
  function renderCountryPick() {
    const ok = form && isIso(form.iso2);
    const pick = $('#countryPick');
    $('#countryPickFlag').outerHTML = flagHtml(form.iso2, 'sm', 'countryPickFlag');
    const nm = $('#countryPickName');
    if (form.countryName) { nm.textContent = form.countryName; nm.classList.remove('placeholder'); }
    else { nm.textContent = '국가를 선택해 주세요'; nm.classList.add('placeholder'); }
    $('#countryPickRegion').textContent = form.region && REGIONS[form.region] ? REGIONS[form.region].label : '';
    pick.setAttribute('aria-expanded', $('#countryPanel').hidden ? 'false' : 'true');
  }
  function renderCountryList(q) {
    const query = String(q || '').trim();
    const matches = COUNTRIES.filter(c => countryMatches(c, query));
    const exact = findCountryExact(query);
    let html = '';
    if (query && !exact) {
      html += '<button class="country-row' + (form && form.iso2 === '' && form.countryName === query.slice(0, 30) ? ' is-on' : '') + '" data-custom="1" type="button">'
        + flagHtml('', 'sm') + '<b>“' + esc(query.slice(0, 30)) + '” 직접 입력</b><em>목록에 없는 국가</em></button>';
    }
    html += matches.map(c =>
      '<button class="country-row' + (form && form.iso2 === c.iso && form.countryName === c.name ? ' is-on' : '') + '" data-iso="' + c.iso + '" type="button" role="option">'
      + flagHtml(c.iso, 'sm') + '<b>' + esc(c.name) + '</b><em>' + esc(c.iso.toUpperCase() + (c.alias ? ' · ' + c.alias.split(/\s+/)[0] : '')) + '</em><i>' + REGIONS[c.region].label + '</i></button>'
    ).join('');
    if (!html) html = '<p class="no-country-match">찾는 나라가 없어요. 검색어를 그대로 입력해 직접 추가할 수 있어요.</p>';
    $('#countryList').innerHTML = html;
  }
  function selectCountryByIso(iso) {
    const c = COUNTRY_BY_ISO[iso]; if (!c) return;
    form.countryName = c.name; form.iso2 = c.iso; form.region = c.region;
    closeCountryPanel();
    renderCountryPick(); renderRegionChipsForm();
  }
  function selectCustomCountry(name) {
    const nm = String(name || '').trim().slice(0, 30);
    if (!nm) return;
    const hit = findCountryExact(nm);
    if (hit) { selectCountryByIso(hit.iso); return; }
    form.countryName = nm; form.iso2 = '';
    if (!REGIONS[form.region]) form.region = 'other';
    closeCountryPanel();
    renderCountryPick(); renderRegionChipsForm();
  }
  function closeCountryPanel() {
    $('#countryPanel').hidden = true;
    $('#countryPick').setAttribute('aria-expanded', 'false');
  }

  function syncStatusForm() {
    const visited = form.status === 'visited';
    $('#visitedFields').hidden = !visited;
    $('#wishlistFields').hidden = visited;
    $$('#statusSegForm .seg-btn').forEach(b => {
      const on = b.dataset.status === form.status;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function syncYearChips() {
    const cur = $('#fTargetYear').value.trim();
    $$('#targetYearChips .year-chip').forEach(b => b.classList.toggle('is-on', b.dataset.year === cur));
  }
  function renderStars() {
    $('#starRow').innerHTML = [1, 2, 3, 4, 5].map(n =>
      '<button class="star-btn' + (n <= form.priority ? ' is-on' : '') + '" data-star="' + n + '" type="button" aria-label="우선순위 ' + n + '" aria-pressed="' + (n <= form.priority) + '">★</button>'
    ).join('');
  }

  function openItemSheet(item, preset, opts) {
    opts = opts || {};
    editId = item ? item.id : null;
    const base = { id: item ? item.id : uid(), name: '', countryName: '', iso2: '', region: 'asia', status: 'wishlist', priority: 3, visitedDate: '', year: null, targetYear: null, targetWhen: '', budget: '', budgetManwon: 0, code: '', stayLabel: '', bestMonth: '', memo: '', created: Date.now(), updated: Date.now() };
    form = item ? Object.assign({}, base, item) : base;
    if (preset) {
      form.name = preset.name;
      form.countryName = preset.countryName;
      form.iso2 = preset.iso2;
      form.region = preset.region;
      form.status = 'wishlist';
      form.targetYear = preset.targetYear || null;
    }
    $('#itemSheetTitle').textContent = editId ? '여행지 수정' : '여행지 추가';
    $('#fName').value = form.name || '';
    $('#fName').placeholder = '예: Tokyo, Osaka';
    $('#fMemo').placeholder = '예: 꼭 해볼 것 · 누구랑';
    $('#fDate').value = form.visitedDate || '';
    $('#fYear').value = form.status === 'visited' ? (form.year || '') : '';
    $('#fTargetYear').value = form.targetYear || '';
    $('#fWhen').value = form.targetWhen || '';
    $('#fBudget').value = form.budget || '';
    $('#fMemo').value = form.memo || '';
    $('#formErr').hidden = true;
    $('#itemDelete').hidden = !editId;
    $('#deleteConfirmBox').hidden = !(opts.confirmDelete && editId);
    $('#countrySearch').value = '';
    $('#countryPanel').hidden = true;
    $('#countryPick').setAttribute('aria-expanded', 'false');
    renderCountryPick();
    renderRegionChipsForm();
    syncStatusForm();
    renderStars();
    renderYearChipButtons();
    syncYearChips();
    openSheet('itemSheet');
    const sc = $('#itemSheet .sheet');
    if (sc) sc.scrollTop = 0;
  }
  function renderYearChipButtons() {
    const years = [TY, TY + 1, TY + 2, TY + 3];
    $('#targetYearChips').innerHTML = years.map(y => '<button class="year-chip" data-year="' + y + '" type="button">' + y + '</button>').join('')
      + '<button class="year-chip" data-year="" type="button">미정</button>';
  }
  function formError(msg) {
    const el = $('#formErr');
    el.textContent = msg;
    el.hidden = false;
    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* ignore */ }
  }

  function saveItem() {
    const errEl = $('#formErr'); errEl.hidden = true;
    const name = $('#fName').value.replace(/\s+/g, ' ').trim().slice(0, 48);
    if (!name) return formError('도시나 장소명을 넣어 주세요');
    if (!form.countryName) return formError('국가를 선택해 주세요');
    const status = form.status === 'visited' ? 'visited' : 'wishlist';
    let visitedDate = '', year = null, targetYear = null, targetWhen = '', budget = '';
    if (status === 'visited') {
      const dv = $('#fDate').value;
      if (/^\d{4}-\d{2}-\d{2}$/.test(dv)) visitedDate = dv;
      const yv = $('#fYear').value.trim();
      let y = null;
      if (yv) {
        if (!/^\d{4}$/.test(yv)) return formError('연도는 4자리 숫자로 넣어 주세요 (예: 2024)');
        y = parseInt(yv, 10);
        if (y < 1900 || y > 2100) return formError('연도는 1900~2100 사이로 넣어 주세요');
      }
      if (visitedDate) y = parseInt(visitedDate.slice(0, 4), 10);
      year = y;
    } else {
      const ty = $('#fTargetYear').value.trim();
      if (ty) {
        if (!/^\d{4}$/.test(ty)) return formError('목표 연도는 4자리 숫자로 넣어 주세요 (예: 2027)');
        targetYear = parseInt(ty, 10);
        if (targetYear < 1900 || targetYear > 2200) return formError('목표 연도는 1900~2200 사이로 넣어 주세요');
      }
      targetWhen = $('#fWhen').value.trim().slice(0, 30);
      budget = $('#fBudget').value.trim().slice(0, 24);
    }
    const now = Date.now();
    const it = normalizeItem({
      id: editId || uid(),
      name,
      countryName: form.countryName,
      iso2: form.iso2,
      region: form.region,
      status,
      priority: form.priority,
      visitedDate,
      year,
      targetYear,
      targetWhen,
      budget,
      budgetManwon: (form && form.budgetManwon) || 0,
      code: editId ? ((state.items.find(x => x.id === editId) || {}).code || '') : '',
      stayLabel: (form && form.stayLabel) || '',
      bestMonth: (form && form.bestMonth) || '',
      memo: $('#fMemo').value.trim().slice(0, 80),
      created: editId ? form.created : now,
      updated: now
    });
    if (!it) return formError('여행지 정보를 다시 확인해 주세요');
    if (editId) {
      const idx = state.items.findIndex(x => x.id === editId);
      if (idx >= 0) state.items[idx] = it; else state.items.push(it);
      toast('여행지를 수정했어요');
    } else {
      state.items.push(it);
      toast((it.countryName ? it.countryName + ' · ' : '') + citiesDisplay(it.name) + ' 추가했어요');
    }
    save();
    renderAll();
    closeSheet('itemSheet');
  }

  async function deleteItem(id) {
    const idx = state.items.findIndex(x => x.id === id);
    if (idx < 0) return;
    state.items.splice(idx, 1);
    state.del[id] = Date.now();
    await removePhotosForItem(id);
    if (detailId === id) detailId = null;
    save();
    renderAll();
    if (openId === 'itemSheet') closeSheet('itemSheet');
    if (openId === 'detailModal') closeSheet('detailModal');
    if ($('#lightbox').classList.contains('open')) closeLightbox();
    toast('여행지를 삭제했어요');
  }

  function toggleStatus(id) {
    const it = state.items.find(x => x.id === id);
    if (!it) return;
    if (it.status === 'visited') {
      it.status = 'wishlist';
      it.visitedDate = '';
      it.year = null;
      it.targetYear = null;
      it.targetWhen = '';
      it.budget = '';
      toast('가고 싶은 곳으로 바꿨어요');
    } else {
      it.status = 'visited';
      it.visitedDate = TODAY;
      it.year = TY;
      it.targetYear = null;
      it.targetWhen = '';
      it.budget = '';
      toast('다녀옴으로 바꿨어요 · 다녀온 날짜 오늘(' + shortDate(TODAY) + ')');
    }
    it.updated = Date.now();
    save();
    renderAll();
    if (openId === 'detailModal' && detailId === id) renderDetail();
  }

  /* ================= detail + gallery ================= */
  function renderDetailBadges() {
    const it = state.items.find(x => x.id === detailId);
    if (it) $('#detailBadges').innerHTML = badgesHtml(it, true);
  }
  function renderPhotos() {
    const it = state.items.find(x => x.id === detailId);
    if (!it) return;
    const list = photosOf(it.id);
    const mc = mediaCounts(it.id);
    const hasVid = mc.vid > 0;
    $('#photoTitle').textContent = (it.status === 'visited' ? '여행 사진' : '참고 사진') + (hasVid ? ' · 영상' : '');
    $('#photoCount').textContent = hasVid ? (list.length + '개') : (list.length + '장');
    $('#photoEmptySub').textContent = it.status === 'visited'
      ? '다녀온 사진과 영상을 여러 개 올려 보세요 · 누르면 크게 볼 수 있어요'
      : '가고 싶은 풍경이나 참고 사진·영상을 올려 보세요 · 누르면 크게 볼 수 있어요';
    const grid = $('#photoGrid');
    grid.innerHTML = list.map((p, i) => {
      const vid = isVideo(p);
      const poster = vid ? (p.thumb ? photoUrl(p, 'thumb') : '') : photoUrl(p, 'thumb');
      const body = poster
        ? '<img src="' + poster + '" alt="' + (vid ? '여행 영상 ' : '여행 사진 ') + (i + 1) + '" loading="lazy" decoding="async"' + (i >= 9 ? ' fetchpriority="low"' : '') + '>'
        : '<span class="ph-vfall" aria-hidden="true"><svg><use href="#i-video"/></svg></span>';
      return '<div class="ph' + (vid ? ' is-video' : '') + '" data-photo="' + esc(p.id) + '" role="button" tabindex="0" aria-label="' + (vid ? '영상 ' + (i + 1) + ' 재생하기' : '사진 ' + (i + 1) + ' 크게 보기') + '">'
        + body
        + (vid ? '<span class="ph-play" aria-hidden="true">▶</span>' + (p.dur ? '<span class="ph-dur">' + durLabel(p.dur) + '</span>' : '') : '')
        + '<button class="ph-del" data-photo-del="' + esc(p.id) + '" type="button" aria-label="' + (vid ? '영상' : '사진') + ' 삭제" title="삭제"><svg><use href="#i-x"/></svg></button>'
        + '</div>';
    }).join('');
    grid.hidden = !list.length;
    $('#photoEmpty').hidden = !!list.length;
  }
  function renderDetail() {
    const it = state.items.find(x => x.id === detailId);
    if (!it) return;
    $('#detailFlag').outerHTML = flagHtml(it.iso2, 'xl', 'detailFlag');
    $('#detailKicker').textContent = (it.countryName || 'DESTINATION') + ' · ' + REGIONS[it.region].label;
    $('#detailTitle').textContent = citiesDisplay(it.name);
    const yr = yearInfo(it);
    const stamp = $('#detailStamp');
    if (it.status === 'visited') {
      const y = it.visitedDate ? it.visitedDate.slice(0, 4) : (it.year ? String(it.year) : '—');
      stamp.hidden = false;
      $('#detailStampYear').textContent = y;
      $('#detailStampHint').textContent = 'PASSPORT STAMP · ' + (it.visitedDate ? fmtDateDot(it.visitedDate) : (it.year || ''));
    } else {
      stamp.hidden = true;
      $('#detailStampHint').textContent = 'WISHLIST · ' + (yr.label === '미정' ? 'TBD' : yr.label);
    }
    renderDetailBadges();
    const info = [];
    info.push('<div class="di"><span>우선순위</span><b class="gold">' + '★'.repeat(it.priority) + '☆'.repeat(5 - it.priority) + '</b></div>');
    if (it.status === 'visited') {
      const dateTxt = it.visitedDate ? fmtDateLong(it.visitedDate) : (it.year ? it.year + '년' : '연도 미정');
      info.push('<div class="di"><span>다녀온 날짜</span><b>' + esc(dateTxt) + '</b></div>');
    } else {
      info.push('<div class="di"><span>목표 연도</span><b>' + esc(yr.label) + '</b></div>');
      info.push('<div class="di"><span>목표 시기</span><b>' + esc(it.targetWhen || '미정') + '</b></div>');
      info.push('<div class="di"><span>예산</span><b>' + esc(it.budget || '미정') + '</b></div>');
    }
    if (itemManwon(it) > 0) {
      const extra = [it.stayLabel, it.bestMonth].filter(Boolean).join(' · ');
      info.push('<div class="di"><span>예상 경비</span><b>' + esc(fmtManwon(itemManwon(it))) + (extra ? ' · ' + esc(extra) : '') + '</b></div>');
    }
    info.push('<div class="di"><span>방문 지역</span><b>' + esc(REGIONS[it.region].label) + (it.iso2 ? ' · ' + it.iso2.toUpperCase() : '') + '</b></div>');
    if (it.memo) info.push('<div class="di wide"><span>메모</span><b>' + esc(it.memo) + '</b></div>');
    info.push('<div class="di wide"><span>기록한 날</span><b>' + esc(fmtDateLong(isoOf(new Date(it.created).getFullYear(), new Date(it.created).getMonth() + 1, new Date(it.created).getDate()))) + '</b></div>');
    $('#detailInfo').innerHTML = info.join('');
    $('#dToggle').textContent = it.status === 'visited' ? '가고 싶은 곳으로 되돌리기' : '다녀왔어요 ✓';
    $('#dConfirmBox').hidden = true;
    renderPhotos();
  }
  function openDetail(id) {
    const it = state.items.find(x => x.id === id);
    if (!it) return;
    detailId = id;
    renderDetail();
    openSheet('detailModal');
    const sc = $('#detailModal .sheet');
    if (sc) sc.scrollTop = 0;
  }

  /* ================= lightbox ================= */
  let lbList = [];
  let lbIndex = 0;
  function stopLbVideo() {
    const v = $('#lbVideo');
    if (!v) return;
    try { v.pause(); } catch (e) { /* ignore */ }
    v.classList.remove('is-on');
    v.removeAttribute('src');
    v.removeAttribute('poster');
    try { v.load(); } catch (e) { /* ignore */ }
  }
  function renderLightbox() {
    const p = lbList[lbIndex];
    if (!p) { closeLightbox(); return; }
    stopLbVideo();
    const img = $('#lbImg');
    const vid = $('#lbVideo');
    if (isVideo(p)) {
      img.hidden = true;
      img.removeAttribute('src');
      if (p.thumb) vid.poster = photoUrl(p, 'thumb'); else vid.removeAttribute('poster');
      vid.classList.add('is-on');
      vid.src = photoUrl(p, 'full');
      try { vid.load(); } catch (e) { /* ignore */ }
      try {
        const pr = vid.play();
        if (pr && pr.catch) pr.catch(() => {});
      } catch (e) { /* ignore */ }
    } else {
      img.hidden = false;
      img.src = photoUrl(p, 'full');
      img.alt = '여행 사진 ' + (lbIndex + 1);
      img.style.animation = 'none';
      void img.offsetWidth;
      img.style.animation = '';
    }
    $('#lbCounter').textContent = (lbIndex + 1) + ' / ' + lbList.length;
    const it = state.items.find(x => x.id === detailId);
    $('#lbCaption').textContent = it ? ((it.countryName ? it.countryName + ' · ' : '') + citiesDisplay(it.name) + ((it.visitedDate || it.year) ? ' · ' + yearInfo(it).label : '') + (isVideo(p) ? ' · 영상' : '')) : '';
    $('#lbPrev').disabled = lbList.length < 2;
    $('#lbNext').disabled = lbList.length < 2;
  }
  function openLightbox(photoId) {
    const list = photosOf(detailId);
    const idx = list.findIndex(p => p.id === photoId);
    if (idx < 0) return;
    lbList = list;
    lbIndex = idx;
    const lb = $('#lightbox');
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    renderLightbox();
  }
  function closeLightbox() {
    const lb = $('#lightbox');
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    stopLbVideo();
    const img = $('#lbImg');
    img.hidden = false;
    img.removeAttribute('src');
    lbList = [];
  }
  function lbStep(d) {
    if (lbList.length < 2) return;
    lbIndex = (lbIndex + d + lbList.length) % lbList.length;
    renderLightbox();
  }

  /* ================= theme ================= */
  function applyTheme(t) {
    theme = t === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(LS_THEME, theme); } catch (e) { /* ignore */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f2f4fa' : '#07090c');
    const tb = $('#themeBtn');
    if (tb) tb.setAttribute('aria-label', theme === 'light' ? '다크 모드로 바꾸기' : '라이트 모드로 바꾸기');
    $$('#themeSeg .seg-btn').forEach(b => {
      const on = b.dataset.themeOpt === theme;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function loadTheme() {
    try {
      const t = localStorage.getItem(LS_THEME);
      return t === 'light' ? 'light' : 'dark';
    } catch (e) { return 'dark'; }
  }
  function toggleTheme() { applyTheme(theme === 'light' ? 'dark' : 'light'); }

  /* ================= sync settings ================= */
  function loadSync() {
    const s = { token: '', pin: '6160', sha: null, lastAt: 0, lastErr: '', remoteAt: 0, connected: false };
    try {
      const raw = localStorage.getItem(LS_SYNC);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          s.token = String(p.token || '');
          s.pin = String(p.pin || '6160');
          s.sha = p.sha || null;
          s.lastAt = Number(p.lastAt) || 0;
          s.lastErr = String(p.lastErr || '');
          s.remoteAt = Number(p.remoteAt) || 0;
        }
      }
    } catch (e) { /* ignore */ }
    s.connected = !!(s.token && s.pin);
    return s;
  }
  const sync = loadSync();
  function saveSync() {
    try { localStorage.setItem(LS_SYNC, JSON.stringify(sync)); } catch (e) { /* ignore */ }
  }

  /* ================= GitHub sync ================= */
  let syncTimer = null;
  let syncing = false;
  let bootDone = false;

  function queueSync() {
    if (!bootDone) return;
    if (!sync.connected || !sync.token || !sync.pin) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { pushNow(true).catch(() => {}); }, 1800);
  }
  function ghHeaders() {
    const h = { 'Accept': 'application/vnd.github+json' };
    if (sync.token) h.Authorization = 'Bearer ' + sync.token;
    return h;
  }
  const ghUrl = () => 'https://api.github.com/repos/' + REPO.owner + '/' + REPO.name + '/contents/' + REPO.path;

  async function ghRepoOk() {
    try {
      const r = await fetch('https://api.github.com/repos/' + REPO.owner + '/' + REPO.name, { headers: ghHeaders(), cache: 'no-store' });
      return r.ok;
    } catch (e) { return false; }
  }
  async function ghGet() {
    const r = await fetch(ghUrl() + '?ref=' + REPO.branch + '&t=' + Date.now(), { headers: ghHeaders(), cache: 'no-store' });
    if (r.status === 404) return { file: null, sha: null, updatedAt: 0 };
    if (!r.ok) {
      let msg = 'GitHub ' + r.status;
      if (r.status === 401 || r.status === 403) msg += ' · 토큰 권한을 확인해 주세요';
      throw new Error(msg);
    }
    const j = await r.json();
    let file = null;
    try { file = JSON.parse(decU.decode(b64d(j.content))); } catch (e) { file = null; }
    return { file, sha: j.sha, updatedAt: Date.parse(j.commit && j.commit.committer && j.commit.committer.date) || 0 };
  }
  async function ghPut(file, sha) {
    const body = {
      message: 'travel sync · ' + new Date().toISOString(),
      content: b64e(encU.encode(JSON.stringify(file, null, 2))),
      branch: REPO.branch
    };
    if (sha) body.sha = sha;
    const r = await fetch(ghUrl(), {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders()),
      body: JSON.stringify(body)
    });
    if (r.status === 409 || r.status === 422) return { conflict: true, status: r.status };
    if (!r.ok) {
      let m = '';
      try { m = (await r.json()).message || ''; } catch (e) { /* ignore */ }
      throw new Error('GitHub ' + r.status + (m ? ' · ' + m : ''));
    }
    const j = await r.json();
    return { ok: true, sha: (j.content && j.content.sha) || null };
  }

  function snapshot() {
    return {
      v: 1,
      seedRev: state.seedRev || SEED_REV,
      app: 'enp-travel',
      items: state.items,
      del: state.del,
      updatedAt: new Date().toISOString()
    };
  }
  function mergeRemote(remote) {
    if (!remote || !Array.isArray(remote.items)) return { added: 0 };
    const map = {};
    state.items.forEach(it => { map[it.id] = it; });
    let added = 0;
    remote.items.map(normalizeItem).filter(Boolean).forEach(rit => {
      const cur = map[rit.id];
      if (!cur) { map[rit.id] = rit; added++; return; }
      if ((rit.updated || 0) > (cur.updated || 0)) map[rit.id] = rit;
    });
    const del = {};
    [state.del || {}, remote.del || {}].forEach(m => {
      Object.keys(m).forEach(id => { del[id] = Math.max(del[id] || 0, Number(m[id]) || 0); });
    });
    state.del = del;
    state.items = Object.keys(map).map(k => map[k]).filter(it => !(del[it.id] && del[it.id] >= it.updated));
    return { added };
  }
  function setSyncState() {
    sync.connected = !!(sync.token && sync.pin);
    saveSync();
    renderSync();
  }
  function renderSync() {
    const on = !!(sync.token && sync.pin);
    $('#syncOffBox').hidden = on;
    $('#syncOnBox').hidden = !on;
    $('#syncDot').className = 'sync-dot ' + (on ? 'on' : 'off');
    $('#syncBadge').className = 'sync-badge ' + (on ? 'on' : '');
    $('#syncBadge').textContent = on ? '연결됨' : '로컬만 저장 중';
    $('#syncLast').textContent = sync.lastAt ? timeAgo(sync.lastAt) : '아직 없음';
    $('#syncRemote').textContent = sync.remoteAt ? timeAgo(sync.remoteAt) : '없음';
    const errRow = $('#syncErrRow');
    errRow.hidden = !sync.lastErr;
    if (sync.lastErr) $('#syncErrVal').textContent = sync.lastErr;
    if (!on) {
      $('#ghToken').value = '';
      $('#ghPin').value = sync.pin || '6160';
    }
  }
  async function pushNow(silent) {
    if (!sync.token || !sync.pin) throw new Error('GitHub 토큰과 PIN을 먼저 넣어 주세요');
    if (syncing) return null;
    syncing = true;
    try {
      let remote = null;
      try { remote = await ghGet(); } catch (e) { remote = { file: null, sha: null }; }
      const salt = (remote && remote.file && remote.file.salt) ? remote.file.salt : null;
      const { key, salt: usedSalt } = await deriveKey(sync.pin, salt);
      const enc = await encryptWith(key, usedSalt, snapshot());
      let res = await ghPut(enc, remote ? remote.sha : null);
      if (res && res.conflict) {
        const again = await ghGet();
        const salt2 = (again.file && again.file.salt) ? again.file.salt : usedSalt;
        if (again.file) {
          const dk = await deriveKey(sync.pin, salt2);
          try {
            const dec = await decryptWith(dk.key, again.file);
            mergeRemote(dec);
            save();
            renderAll();
          } catch (e) { /* PIN mismatch 이면 그냥 덮어쓴다 */ }
        }
        const enc2 = await encryptWith((await deriveKey(sync.pin, salt2)).key, salt2, snapshot());
        res = await ghPut(enc2, again.sha);
        if (res && res.conflict) throw new Error('원격이 계속 바뀌고 있어요. 잠시 뒤 다시 시도해 주세요');
      }
      sync.sha = res.sha || sync.sha;
      sync.lastAt = Date.now();
      sync.lastErr = '';
      sync.remoteAt = Date.now();
      saveSync();
      renderSync();
      if (!silent) toast('GitHub에 올렸어요');
      return res;
    } catch (e) {
      sync.lastErr = e.message || String(e);
      saveSync();
      renderSync();
      if (!silent) throw e;
      return null;
    } finally {
      syncing = false;
    }
  }
  async function connectGithub() {
    const token = $('#ghToken').value.trim();
    const pin = $('#ghPin').value.trim();
    const err = $('#ghErr');
    err.hidden = true;
    if (!token) { err.hidden = false; err.textContent = '토큰을 넣어 주세요'; return; }
    if (!/^[0-9A-Za-z]{4,12}$/.test(pin)) { err.hidden = false; err.textContent = 'PIN은 4~12자리로 넣어 주세요'; return; }
    const prevToken = sync.token, prevPin = sync.pin;
    sync.token = token;
    sync.pin = pin;
    const okRepo = await ghRepoOk();
    if (!okRepo) {
      sync.token = prevToken; sync.pin = prevPin;
      err.hidden = false;
      err.textContent = '저장소 ' + REPO.owner + '/' + REPO.name + ' 에 접근하지 못했어요. 저장소가 있는지, 토큰에 Contents Read/Write 권한이 있는지 확인해 주세요.';
      return;
    }
    let merged = false;
    try {
      const remote = await ghGet();
      if (remote.file) {
        const { key } = await deriveKey(sync.pin, remote.file.salt);
        const dec = await decryptWith(key, remote.file);
        mergeRemote(dec);
        merged = true;
        sync.remoteAt = remote.updatedAt || Date.now();
      }
    } catch (e) {
      sync.token = prevToken; sync.pin = prevPin;
      err.hidden = false;
      err.textContent = '저장소 파일을 열지 못했어요. PIN이 저장소 암호와 같은지 확인해 주세요. (' + (e.message || e) + ')';
      return;
    }
    saveSync();
    setSyncState();
    renderAll();
    save();
    try {
      await pushNow(true);
      toast(merged ? 'GitHub에 연결하고 여행지를 맞췄어요' : 'GitHub에 연결했어요');
    } catch (e) {
      err.hidden = false;
      err.textContent = e.message || String(e);
    }
    if (openId) closeSheet('settingsSheet');
  }
  async function pullRemote(silent) {
    if (!sync.token || !sync.pin) return;
    try {
      const remote = await ghGet();
      if (!remote.file) return;
      const { key } = await deriveKey(sync.pin, remote.file.salt);
      const dec = await decryptWith(key, remote.file);
      mergeRemote(dec);
      sync.remoteAt = remote.updatedAt || Date.now();
      sync.lastErr = '';
      saveSync();
      save();
      renderAll();
      renderSync();
      if (!silent) toast('GitHub에서 최신 여행지를 받았어요');
    } catch (e) {
      sync.lastErr = e.message || String(e);
      saveSync();
      renderSync();
    }
  }

  /* ================= export / import ================= */
  function exportJson() {
    const data = { app: 'enp-travel', v: 1, exportedAt: new Date().toISOString(), state, photoCount: photos.length };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    a.href = url;
    a.download = 'enp-travel-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('JSON으로 내보냈어요 (사진 제외)');
  }
  function importJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const raw = parsed && parsed.state ? parsed.state : parsed;
        if (!raw || !Array.isArray(raw.items)) throw new Error('형식이 달라요');
        const next = normalizeState(raw);
        state = next;
        save();
        renderAll();
        toast('여행지 목록을 불러왔어요');
      } catch (e) {
        toast('불러오지 못했어요 · enp travel JSON인지 확인해 주세요');
      }
    };
    reader.readAsText(file);
  }

  /* ================= events ================= */
  function bind() {
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#themeSeg').addEventListener('click', e => {
      const b = e.target.closest('[data-theme-opt]');
      if (b) applyTheme(b.dataset.themeOpt);
    });
    $('#settingsBtn').addEventListener('click', () => {
      renderSync();
      openSheet('settingsSheet');
    });
    $('#addBtn').addEventListener('click', () => openItemSheet(null));
    $('#presets').addEventListener('click', e => {
      const b = e.target.closest('[data-preset]');
      if (!b) return;
      openItemSheet(null, PRESETS[+b.dataset.preset]);
    });

    $('#nextRow').addEventListener('click', () => { if (nextId) openDetail(nextId); });
    $('#budgetToggle').addEventListener('click', toggleBudget);

    $('#statusSeg').addEventListener('click', e => {
      const b = e.target.closest('[data-status]');
      if (!b) return;
      view.status = b.dataset.status;
      renderRegionChips();
      renderList();
    });
    $('#regionChips').addEventListener('click', e => {
      const b = e.target.closest('[data-region]');
      if (!b) return;
      view.region = b.dataset.region;
      renderRegionChips();
      renderList();
    });
    $('#searchInput').addEventListener('input', e => {
      view.q = e.target.value || '';
      renderList();
    });
    $('#sortSel').addEventListener('change', e => {
      view.sort = e.target.value;
      renderList();
    });

    $('#tripList').addEventListener('click', e => {
      const actBtn = e.target.closest('[data-act]');
      const card = e.target.closest('.trip[data-id]');
      if (!card) return;
      const id = card.dataset.id;
      if (actBtn) {
        e.stopPropagation();
        const act = actBtn.dataset.act;
        if (act === 'toggle') { toggleStatus(id); return; }
        if (act === 'edit') { const it = state.items.find(x => x.id === id); if (it) openItemSheet(it); return; }
        if (act === 'del') { const it = state.items.find(x => x.id === id); if (it) openItemSheet(it, null, { confirmDelete: true }); return; }
        return;
      }
      openDetail(id);
    });
    $('#tripList').addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.closest('[data-act]')) return;
      const card = e.target.closest('.trip[data-id]');
      if (!card) return;
      e.preventDefault();
      openDetail(card.dataset.id);
    });

    /* item sheet */
    $('#fName').addEventListener('input', () => { $('#formErr').hidden = true; });
    $('#countryPick').addEventListener('click', () => {
      const panel = $('#countryPanel');
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      $('#countryPick').setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) {
        renderCountryList($('#countrySearch').value);
        setTimeout(() => { try { $('#countrySearch').focus(); } catch (e) { /* ignore */ } }, 60);
      }
    });
    $('#countrySearch').addEventListener('input', e => renderCountryList(e.target.value));
    $('#countrySearch').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = $('#countrySearch').value.trim();
        if (!q) return;
        const exact = findCountryExact(q);
        if (exact) selectCountryByIso(exact.iso);
        else {
          const k = Object.keys(COUNTRY_BY_ISO).find(iso => COUNTRY_BY_ISO[iso].name.toLowerCase() === q.toLowerCase());
          if (k) selectCountryByIso(k);
          else {
            const first = $('#countryList .country-row[data-iso]');
            if (first) selectCountryByIso(first.dataset.iso);
            else selectCustomCountry(q);
          }
        }
      }
    });
    $('#countryList').addEventListener('click', e => {
      const row = e.target.closest('.country-row');
      if (!row) return;
      if (row.dataset.custom) selectCustomCountry($('#countrySearch').value);
      else if (row.dataset.iso) selectCountryByIso(row.dataset.iso);
    });
    $('#regionChipsForm').addEventListener('click', e => {
      const b = e.target.closest('[data-fregion]');
      if (!b || !form) return;
      form.region = b.dataset.fregion;
      renderRegionChipsForm();
    });
    $('#statusSegForm').addEventListener('click', e => {
      const b = e.target.closest('[data-status]');
      if (!b || !form) return;
      form.status = b.dataset.status;
      syncStatusForm();
    });
    $('#fDate').addEventListener('change', e => {
      const v = e.target.value;
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) $('#fYear').value = v.slice(0, 4);
    });
    $('#fYear').addEventListener('input', e => {
      const clean = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
      if (clean !== e.target.value) e.target.value = clean;
      const dv = $('#fDate').value;
      if (clean.length === 4 && /^\d{4}-\d{2}-\d{2}$/.test(dv) && dv.slice(0, 4) !== clean) $('#fDate').value = '';
    });
    $('#fTargetYear').addEventListener('input', e => {
      const clean = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
      if (clean !== e.target.value) e.target.value = clean;
      syncYearChips();
    });
    $('#targetYearChips').addEventListener('click', e => {
      const b = e.target.closest('.year-chip');
      if (!b) return;
      $('#fTargetYear').value = b.dataset.year || '';
      syncYearChips();
    });
    $('#starRow').addEventListener('click', e => {
      const b = e.target.closest('[data-star]');
      if (!b || !form) return;
      form.priority = clamp(parseInt(b.dataset.star, 10) || 3, 1, 5);
      renderStars();
    });
    $('#itemSave').addEventListener('click', saveItem);
    $('#itemDelete').addEventListener('click', () => { $('#deleteConfirmBox').hidden = false; });
    $('#deleteNo').addEventListener('click', () => { $('#deleteConfirmBox').hidden = true; });
    $('#deleteYes').addEventListener('click', () => { if (editId) deleteItem(editId); });

    /* detail */
    $('#dToggle').addEventListener('click', () => { if (detailId) toggleStatus(detailId); });
    $('#dEdit').addEventListener('click', () => {
      const it = state.items.find(x => x.id === detailId);
      if (!it) return;
      closeSheet('detailModal');
      openItemSheet(it);
    });
    $('#dDelete').addEventListener('click', () => { $('#dConfirmBox').hidden = false; });
    $('#dDeleteNo').addEventListener('click', () => { $('#dConfirmBox').hidden = true; });
    $('#dDeleteYes').addEventListener('click', () => { if (detailId) deleteItem(detailId); });

    /* photos: #photoAddBtn은 label[for=photoInput]이라 탭하면 브라우저가 파일 선택기를 직접 연다
       (JS .click() 중계 없음 — iOS Safari·홈 화면 PWA에서 체크/완료가 확실히 동작) */
    const photoAddBtn = $('#photoAddBtn');
    if (photoAddBtn) {
      photoAddBtn.addEventListener('click', e => {
        const input = $('#photoInput');
        if (photoAdding || !input || input.disabled) e.preventDefault();
      });
      /* label은 키보드 Enter/Space로는 기본 동작이 없어 직접 연결한다 */
      photoAddBtn.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        const input = $('#photoInput');
        if (photoAdding || !input || input.disabled) return;
        input.click();
      });
    }
    $('#photoInput').addEventListener('change', async e => {
      const input = e.target;
      const arr = Array.from(input.files || []);
      if (!arr.length) { input.value = ''; return; }
      try {
        /* iOS Safari: 고르자마자 value를 비우면 선택된 File 참조가 무효화될 수 있어
           저장이 끝난 뒤(finally)에 비운다 */
        await addPhotoFiles(arr);
      } finally {
        try { input.value = ''; } catch (err) { /* ignore */ }
      }
    });
    $('#photoGrid').addEventListener('click', e => {
      const del = e.target.closest('[data-photo-del]');
      if (del) { e.stopPropagation(); deletePhoto(del.dataset.photoDel); return; }
      const ph = e.target.closest('.ph[data-photo]');
      if (ph) openLightbox(ph.dataset.photo);
    });
    $('#photoGrid').addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.closest('[data-photo-del]')) return;
      const ph = e.target.closest('.ph[data-photo]');
      if (!ph) return;
      e.preventDefault();
      openLightbox(ph.dataset.photo);
    });

    /* lightbox */
    $('#lbClose').addEventListener('click', closeLightbox);
    $('#lbPrev').addEventListener('click', e => { e.stopPropagation(); lbStep(-1); });
    $('#lbNext').addEventListener('click', e => { e.stopPropagation(); lbStep(1); });
    $('#lbStage').addEventListener('click', e => { if (e.target === $('#lbStage')) closeLightbox(); });
    let touchX = null, touchY = null;
    $('#lbStage').addEventListener('touchstart', e => {
      const t = e.changedTouches && e.changedTouches[0];
      if (t) { touchX = t.clientX; touchY = t.clientY; }
    }, { passive: true });
    $('#lbStage').addEventListener('touchend', e => {
      if (touchX == null) return;
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) { touchX = null; return; }
      const dx = t.clientX - touchX;
      const dy = t.clientY - touchY;
      touchX = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) lbStep(dx < 0 ? 1 : -1);
    }, { passive: true });

    document.addEventListener('click', e => {
      const c = e.target.closest('[data-close]');
      if (c) closeSheet(c.dataset.close);
    });
    $$('.sheet-backdrop').forEach(bd => {
      bd.addEventListener('click', e => { if (e.target === bd) closeSheet(bd.id); });
    });
    document.addEventListener('keydown', e => {
      if ($('#lightbox').classList.contains('open')) {
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') lbStep(-1);
        else if (e.key === 'ArrowRight') lbStep(1);
        return;
      }
      if (e.key === 'Escape' && openId) closeSheet(openId);
    });

    /* settings / sync */
    $('#ghConnect').addEventListener('click', connectGithub);
    $('#ghNow').addEventListener('click', async () => {
      try { await pushNow(false); } catch (e) { toast(e.message || '동기화 실패'); }
    });
    $('#ghOff').addEventListener('click', () => {
      sync.token = ''; sync.sha = null; sync.lastErr = '';
      sync.connected = false;
      saveSync();
      renderSync();
      toast('GitHub 연결을 해제했어요');
    });
    $('#exportBtn').addEventListener('click', exportJson);
    $('#importBtn').addEventListener('click', () => $('#importFile').click());
    $('#importFile').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (f) importJson(f);
      e.target.value = '';
    });
    let resetArmed = 0;
    $('#resetBtn').addEventListener('click', async () => {
      const now = Date.now();
      if (now - resetArmed > 3000) {
        resetArmed = now;
        $('#resetBtn').textContent = '정말 초기화할까요? 한 번 더 탭';
        setTimeout(() => { if (Date.now() - resetArmed >= 2900) $('#resetBtn').textContent = '모두 초기화'; }, 3100);
        return;
      }
      photos.forEach(revokePhoto);
      photos = [];
      await idb.photosClear();
      state = seedState();
      state.savedAt = Date.now();
      try { localStorage.removeItem(LS_STATE); } catch (e) { /* ignore */ }
      idb.set('state', JSON.parse(JSON.stringify(state)));
      save();
      $('#resetBtn').textContent = '모두 초기화';
      view.status = 'all'; view.region = 'all'; view.q = ''; view.sort = 'added';
      $('#searchInput').value = '';
      $('#sortSel').value = 'added';
      closeSheet('settingsSheet');
      renderAll();
      toast('처음 상태로 되돌렸어요');
    });
  }

  /* ================= boot ================= */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  /* 예상 경비 필드·Madrid 제거 마이그레이션이 필요한 저장본인지 */
  function needsSeedMigration(raw) {
    if (!raw || !Array.isArray(raw.items)) return false;
    return raw.items.some(it => it && (REMOVED_SEEDS[it.id] || (SEED_COSTS[it.id] && !(Number(it.budgetManwon) > 0))));
  }

  async function boot() {
    applyTheme(loadTheme());
    $('#heroToday').textContent = TY + '.' + pad(TM) + '.' + pad(TD);
    renderPresets();
    renderAll();
    bind();
    renderSync();

    /* localStorage가 비어 있으면 IndexedDB 사본을 쓴다 */
    const lsRaw = readLS();
    const hasLS = !!lsRaw;
    let migrated = hasLS && ((Number(lsRaw.seedRev) || 1) < SEED_REV || needsSeedMigration(lsRaw));
    if (!hasLS) {
      const saved = await idb.get('state');
      if (saved && saved.items) {
        if ((Number(saved.seedRev) || 1) < SEED_REV || needsSeedMigration(saved)) migrated = true;
        state = normalizeState(saved);
        renderAll();
      } else {
        idb.set('state', JSON.parse(JSON.stringify(state)));
      }
    }
    /* 새 시드가 합쳐졌으면 저장(로컬 + 동기화) */
    if (migrated) save();

    /* 사진 불러오기 (+ 없는 여행지의 고아 사진 정리) */
    try {
      const all = await idb.photosGetAll();
      photos = (Array.isArray(all) ? all : []).filter(p => p && p.id && p.full);
      const ids = new Set(state.items.map(i => i.id));
      const orphans = photos.filter(p => !ids.has(p.itemId));
      if (orphans.length) {
        photos = photos.filter(p => ids.has(p.itemId));
        orphans.forEach(p => { idb.photoDelete(p.id); });
      }
    } catch (e) { photos = []; }
    if (photos.length) renderList();

    if (sync.token && sync.pin) pullRemote(true);
    registerSW();
    setTimeout(() => { bootDone = true; }, 400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
