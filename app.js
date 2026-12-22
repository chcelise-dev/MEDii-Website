/* MEDii demo app.js — vanilla, offline (file://) + HTTP, no network.
   CSS contract: .header.open nav.nav{display:block} · .slide{display:none} .slide.is-active{display:block}
   · .controls i{display:block;width set inline by JS} · [hidden]{display:none!important}
   · [data-save].is-saved = filled heart · html.reduce-motion *{transition:none!important;animation:none!important}
   · place [data-status] (aria-live="polite") outside #draft so messages show while the draft is hidden. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  var L = +root.dataset.lang || 0, page = root.dataset.page || 'index', P = ['', 'en-', 'cn-'];
  var FILE = location.protocol === 'file:', KEY = 'medii-saved';
  var IDS = 'astro way tri hipro bella deep procare tune p96 p38 p74 p56 37_1 39_1 26_19 27_1 26_6 32_1 33_1 35_1'.split(' ');
  var T = {
    save: ['加入收藏', 'Save to wishlist', '加入收藏'],
    remove: ['移除收藏', 'Remove from wishlist', '移除收藏'],
    count: ['已收藏 # 項', '# saved items', '已收藏 # 项'],
    title: ['MEDii 詢價草稿', 'MEDii quote request draft', 'MEDii 询价草稿'],
    org: ['機構', 'Organisation', '机构'],
    email: ['電子郵件', 'Email', '电子邮箱'],
    items: ['選擇的產品', 'Selected products', '所选产品'],
    notes: ['需求說明', 'Needs', '需求说明'],
    unsent: ['此為草稿，尚未送出。', 'Draft only — nothing has been sent.', '此为草稿，尚未发送。'],
    none: ['請先收藏至少一項產品。', 'Please save at least one product first.', '请先收藏至少一项产品。'],
    ready: ['草稿已產生。', 'Draft created.', '草稿已生成。'],
    stale: ['內容已變更，請重新產生草稿。', 'Details changed — please create the draft again.', '内容已更改，请重新生成草稿。'],
    copied: ['已複製。', 'Copied.', '已复制。'],
    copyFail: ['無法複製，請手動選取文字。', 'Copy failed — please select the text manually.', '无法复制，请手动选择文字。'],
    downloaded: ['已下載文字檔。', 'Text file downloaded.', '已下载文本文件。']
  };
  function t(k) { return T[k][L] || T[k][1]; }

  /* ---- saved state: guarded storage + file:// query propagation ---- */
  function clean(a) { return Array.isArray(a) ? IDS.filter(function (id) { return a.indexOf(id) > -1; }) : []; }
  function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return []; } }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch (e) {} }
  function has(id) { return ids.indexOf(id) > -1; }
  function dir(p) { return p.slice(0, p.lastIndexOf('/') + 1); }
  var url = new URL(location.href), qp = url.searchParams, ids = load(), add = qp.get('add');
  if (FILE && qp.has('ids')) ids = clean(qp.get('ids').split(','));
  if(FILE && url.hash.startsWith('#selection=')) { ids=clean(url.hash.slice(11).split(','));url.hash='';store(); }
  function syncUrl(force) {
    if (FILE) qp.set('ids', ids.join(','));
    try { history.replaceState(null, '', url.href); } catch (e) { if (force) location.replace(url.href); else if(FILE){ var h = new URL(location.href); h.hash='selection='+ids.join(','); history.replaceState(null,'',h.href); } }
  }
  if (add !== null) { // saved.html?add=id — apply once, then drop the param
    if (IDS.indexOf(add) > -1) ids = clean(ids.concat(add));
    qp.delete('add'); store(); syncUrl(true);
  }
  function links() {
    if (!FILE) return;
    $$('a[href]').forEach(function (a) {
      try {
        if (a.getAttribute('href').charAt(0) === '#') return;
        var u = new URL(a.href);
        if (u.protocol !== 'file:' || dir(u.pathname) !== dir(location.pathname) || !/\.html?$/i.test(u.pathname)) return;
        u.searchParams.set('ids', ids.join(',')); a.href = u.href;
      } catch (e) {}
    });
  }
  function render() {
    $$('[data-count]').forEach(function (c) {
      var s = t('count').replace('#', ids.length);
      c.textContent = ids.length; c.title = s; c.setAttribute('aria-label', s);
    });
    $$('[data-save]').forEach(function (b) {
      var on = has(b.dataset.save), txt = t(on ? 'remove' : 'save'), s = $('[data-save-label]', b);
      b.classList.toggle('is-saved', on); b.setAttribute('aria-pressed', on);
      var model=b.closest('.card,.product,.saved-row'); var modelName=model && model.querySelector('h3,h1,strong'); b.setAttribute('aria-label',txt+(modelName?' '+modelName.textContent:'')); b.title = txt; if (s) s.textContent = txt;
    });
    $$('.saved-list [data-item]').forEach(function (r) { r.hidden = !has(r.dataset.item); });
    var e = $('[data-empty]'); if (e) e.hidden = ids.length > 0;
    links();
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-save]'); if (!b) return;
    e.preventDefault();
    var id = b.dataset.save; if (IDS.indexOf(id) < 0) return;
    ids = has(id) ? ids.filter(function (x) { return x !== id; }) : clean(ids.concat(id));
    store(); syncUrl(); render(); stale();
  });
  window.addEventListener('storage', function (e) { if (!FILE && e.key === KEY) { ids = load(); render(); stale(); } });

  /* ---- language switch: same page, keep hash ---- */
  $$('select[data-language]').forEach(function (s) {
    s.value = L;
    s.addEventListener('change', function () {
      var v = +s.value; if (!(v in P)) return;
      location.href = P[v] + page + '.html' + (FILE ? '?ids=' + ids.join(',') : '') + (location.hash.startsWith('#selection=') ? '' : location.hash);
    });
  });

  /* ---- mobile menu ---- */
  var header = $('.header'), mb = $('[data-menu]');
  function menu(open) { if (!header) return; header.classList.toggle('open', open); if (mb) mb.setAttribute('aria-expanded', open); }
  if (mb) { mb.setAttribute('aria-expanded', false); mb.addEventListener('click', function () { menu(!header.classList.contains('open')); }); }
  $$('nav.nav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });

  /* ---- manual carousel ---- */
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('reduce-motion');
  var hero = $('.hero'), slides = hero ? $$('.slide', hero) : [], cur = 0, x0 = null, y0 = 0;
  function show(i) {
    var n = slides.length; if (!n) return;
    cur = (i + n) % n;
    slides.forEach(function (s, k) {
      var on = k === cur; s.classList.toggle('is-active', on); s.inert = !on;
      on ? s.removeAttribute('inert') : s.setAttribute('inert', ''); s.setAttribute('aria-hidden', !on);
    });
    var num = $('[data-num]'), bar = $('.controls i');
    if (num) num.textContent = String(cur + 1).padStart(2,'0');
    if (bar) bar.style.width = ((cur + 1) / n * 100) + '%';
  }
  if (slides.length) {
    slides.forEach(function (s, k) { if (s.classList.contains('is-active')) cur = k; });
    show(cur);
    var pv = $('[data-prev]'), nx = $('[data-next]');
    if (pv) pv.addEventListener('click', function () { show(cur - 1); });
    if (nx) nx.addEventListener('click', function () { show(cur + 1); });
    hero.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header && header.classList.contains('open')) { menu(false); if (mb) mb.focus(); return; }
    if (!slides.length || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1);
  });

  /* ---- live search: partial words, hyphens/spaces normalised ---- */
  var search = $('#search');
  function norm(s) { s = String(s || '').toLowerCase(); if (s.normalize) s = s.normalize('NFKC'); return s.replace(/[\u2010-\u2015\-_]+/g, ''); }
  function filter() {
    var words = norm(search.value).split(/\s+/).filter(Boolean), shown = 0;
    $$('.grid .card').forEach(function (c) {
      var hay = norm(c.getAttribute('data-key') || c.textContent).replace(/\s+/g, '');
      var ok = words.every(function (w) { return hay.indexOf(w) > -1; });
      c.hidden = !ok; if (ok) shown++;
    });
    var none = $('[data-none]'); if (none) none.hidden = shown > 0;
  }
  if (search) { search.addEventListener('input', filter); filter(); }

  /* ---- quote draft (never sent) ---- */
  var form = $('#quote'), draft = $('#draft'), ta = draft && $('textarea', draft), status = $('[data-status]');
  function say(k) { if (status) status.textContent = k ? t(k) : ''; }
  function stale() { if (draft && !draft.hidden) { draft.hidden = true; if (ta) ta.value = ''; say('stale'); } }
  if (form && draft && ta) {
    ta.readOnly = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      
      var f = form.elements, out = [t('title'), new Date().toLocaleDateString('en-CA'), '',
        t('org') + ': ' + f.org.value.trim(), t('email') + ': ' + f.email.value.trim(), '',
        ids.length ? t('items') + ' (' + ids.length + ')' : ['一般查詢','General enquiry','一般查询'][L]];
      ids.forEach(function (id) {
        var a = $('.saved-list [data-item="' + id + '"] a');
        out.push('- ' + (a ? a.innerText.trim().replace(/\s+/g,' ') : id));
      });
      out.push('', t('notes') + ':', (f.notes && f.notes.value.trim()) || '-', '', t('unsent'));
      ta.value = out.join('\n'); draft.hidden = false; say('ready'); draft.scrollIntoView({block:'nearest'});
    });
    ['input'].forEach(function (ev) {
      form.addEventListener(ev, function (e) { if (!draft.contains(e.target)) stale(); });
    });
    var cp = $('[data-copy]'), dl = $('[data-download]');
    if (cp) cp.addEventListener('click', function () {
      function fb() { var r = false; ta.focus(); ta.select(); try { r = d.execCommand('copy'); } catch (e) {} say(r ? 'copied' : 'copyFail'); }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(ta.value).then(function () { say('copied'); }, fb);
      else fb();
    });
    if (dl) dl.addEventListener('click', function () {
      var u = URL.createObjectURL(new Blob(['\ufeff', ta.value.replace(/\r?\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }));
      var a = d.createElement('a'); a.href = u; a.download = 'medii-quote.txt';
      d.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 1000); say('downloaded');
    });
  }

  render();
})();
