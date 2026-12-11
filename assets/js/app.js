(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const t = TS.t;
  const LANG = TS.lang;
  const fmt = n => Number(n).toLocaleString(TS.locale, { maximumFractionDigits: 2 });
  const money = n => fmt(Math.round(n)) + ' ₴';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const byId = id => TS.products.find(p => p.id === id);
  // Фото товару: шлях відносно app.js, тож працює і з кореня, і з ru/ та en/
  const IMGBASE = new URL('../img/p/', document.currentScript ? document.currentScript.src : location.href).href;
  const pimg = (p, alt, cls = 'pimg', lazy = true) => { const [w, h] = (TS.IMG || {})[p.id] || [640, 640];
    return `<img class="${cls}" src="${IMGBASE}${p.id}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async">`; };
  // Адреса сторінки товару: статичний файл зі slug (assets/js/urls.js; на бекенді — slug з адмінки)
  const purl = p => ((TS.URLS || {})[p.id] || [])[{ ua: 0, ru: 1, en: 2 }[TS.lang]] || 'catalog.html';
  const URLID = {}; Object.entries(TS.URLS || {}).forEach(([id, fs]) => fs.forEach(f => { URLID[f] = id; }));
  const pidOf = u => { try { return URLID[decodeURIComponent(new URL(u, location.href).pathname.split('/').pop())] || null; } catch (e) { return null; } };
  const unitP = p => p.price * (p.len || 1); // ціна одиниці продажу: метражні товари продаються відрізами (1 шт = len м)
  const saleUnit = p => (p.len ? t('pcs') : p.unit);
  const cutLine = p => (p.len ? t('cut_line', { l: fmt(p.len), m: fmt(p.price) }) : '');
  const lineSum = (p, q) => unitP(p) * q;
  const lenText = (p, q) => p.len ? t('len_total', { m: fmt(+(p.len * q).toFixed(2)) }) : '';
  const params = () => new URLSearchParams(location.search || location.hash.slice(1));
  const plural = (n, f) => {
    if (LANG === 'en') return n === 1 ? f[0] : f[1];
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2];
  };
  const items = n => `${fmt(n)} ${plural(n, TS.T.items)}`;
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const load = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ================= SEO: усе з даних, нічого не захардкожено =================
     На статиці canonical/hreflang/JSON-LD каталогу й товару ставляться тут (у сирому HTML їх немає).
     На бекенді те саме рендерить сервер (див. SEO-BACKEND.md). */
  const absUrl = (lang, path) => `${TS.SITE}/${TS.PRE[lang]}${path === 'index.html' ? '' : path}`;
  function setMeta(sel, attr, val) {
    let m = document.head.querySelector(sel);
    if (!m) { m = document.createElement('meta'); const [, k, v] = sel.match(/\[(\w+)="([^"]+)"\]/); m.setAttribute(k, v); document.head.append(m); }
    m.setAttribute(attr, val);
  }
  function seo({ title, desc, path, ld = [], image, type, noindex }) {
    document.title = title;
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:url"]', 'content', absUrl(LANG, path));
    if (type) setMeta('meta[property="og:type"]', 'content', type);
    if (image) { setMeta('meta[property="og:image"]', 'content', image); ['width', 'height'].forEach(k => setMeta(`meta[property="og:image:${k}"]`, 'content', '640')); }
    document.head.querySelectorAll('[data-seo]').forEach(n => n.remove());
    const add = (tag, attrs, text) => { const n = document.createElement(tag); n.dataset.seo = ''; Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); if (text) n.textContent = text; document.head.append(n); };
    if (noindex) add('meta', { name: 'robots', content: 'noindex, follow' });
    else {
      add('link', { rel: 'canonical', href: absUrl(LANG, path) });
      Object.keys(TS.PRE).forEach(l => add('link', { rel: 'alternate', hreflang: TS.HL[l], href: absUrl(l, path) }));
      add('link', { rel: 'alternate', hreflang: 'x-default', href: absUrl('ua', path) });
    }
    ld.forEach(o => add('script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', ...o })));
  }
  const crumbsLd = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(path ? { item: absUrl(LANG, path) } : {}) })) });
  const fit = (a, b) => (a.length <= 60 ? a : b); // title ≤ 60 символів, інакше коротший варіант

  /* ================= кошик ================= */
  const KEY = 'texstudio-cart-v1';
  let cart = load(KEY).filter(l => byId(l.id) && TS.colorByKey[l.color]).map(l => ({ ...l, qty: Math.max(1, Math.round(l.qty)) }));
  const save = () => { store(KEY, cart); renderCart(); };
  const sum = () => cart.reduce((s, l) => s + lineSum(byId(l.id), l.qty), 0);
  function addToCart(id, color, qty) {
    const p = byId(id); if (!p || !p.stock) return;
    color = p.colors.includes(color) ? color : p.colors[0];
    qty = qty || 1;
    const line = cart.find(l => l.id === id && l.color === color);
    if (line) line.qty = Math.min(999, line.qty + qty); else cart.push({ id, color, qty });
    save();
    toast(`«${p.name}», ${TS.colorByKey[color].name.toLowerCase()} — ${t('in_cart')}`);
  }
  function setQty(i, q) { cart[i].qty = Math.min(999, Math.max(1, Math.round(q))); save(); }

  function renderCart() {
    $$('[data-cart-count]').forEach(b => { b.textContent = cart.length; b.dataset.count = cart.length; });
    $$('[data-cart-sum]').forEach(b => { b.textContent = money(sum()); });
    const body = $('#cartBody'), foot = $('#cartFoot');
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<div class="success"><h3>${t('cart_empty_t')}</h3><p>${t('cart_empty_p')}</p><p style="margin-top:24px"><a class="btn" href="catalog.html">${t('to_catalog')}</a></p></div>`;
      foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = cart.map((l, i) => {
      const p = byId(l.id), c = TS.colorByKey[l.color];
      return `<div class="citem"><div class="citem__img">${pimg(p, `${p.name}, ${c.name}`)}</div>
        <div><a class="citem__name" href="${purl(p)}">${esc(p.name)}</a><div class="citem__meta">${t('sku')} ${p.sku} · ${esc(c.name)} · ${fmt(unitP(p))} ₴/${saleUnit(p)}</div>
        <div class="stepper" role="group" aria-label="${t('qty')}"><button type="button" data-dec="${i}" aria-label="${t('less')}" ${l.qty <= 1 ? 'disabled' : ''}>${ico('minus')}</button><output class="num">${fmt(l.qty)} ${t('pcs')}</output><button type="button" data-inc="${i}" aria-label="${t('more_q')}">${ico('plus')}</button></div></div>
        <div class="citem__r"><b class="price num">${money(lineSum(p, l.qty))}</b>${p.len ? `<span class="citem__meta num">${lenText(p, l.qty)}</span>` : ''}<button class="linkbtn" type="button" data-del="${i}">${t('remove')}</button></div></div>`;
    }).join('');
    $('#cartSum').textContent = money(sum());
  }

  /* ================= обране ================= */
  const WKEY = 'texstudio-wish-v1';
  let wish = load(WKEY).filter(id => byId(id));
  function toggleWish(id) {
    const i = wish.indexOf(id);
    if (i > -1) wish.splice(i, 1); else wish.unshift(id);
    store(WKEY, wish); renderWish();
  }
  function renderWish() {
    $$('[data-wish-count]').forEach(b => { b.textContent = wish.length; b.dataset.count = wish.length; });
    $$('[data-wish]').forEach(b => {
      const on = wish.includes(b.dataset.wish);
      b.setAttribute('aria-pressed', on);
      const name = byId(b.dataset.wish)?.name || '';
      b.setAttribute('aria-label', `${on ? t('wish_rm') : t('to_wish')}: ${name}`);
    });
    const body = $('#wishBody'); if (!body) return;
    body.innerHTML = wish.length ? wish.map(id => {
      const p = byId(id), c = TS.colorByKey[p.colors[0]];
      return `<div class="citem"><div class="citem__img">${pimg(p, `${p.name}, ${c.name}`)}</div>
        <div><a class="citem__name" href="${purl(p)}">${esc(p.name)}</a><div class="citem__meta">${t('sku')} ${p.sku} · ${fmt(unitP(p))} ₴/${saleUnit(p)}</div>
        ${p.stock ? `<button class="btn btn--sm" type="button" data-add="${p.id}">${ico('bag')}${t('add_cart')}</button>` : `<p class="citem__meta">${t('out_stock')}</p>`}</div>
        <div class="citem__r"><button class="linkbtn" type="button" data-wish-rm="${p.id}">${t('remove')}</button></div></div>`;
    }).join('') : `<div class="success"><h3>${t('wishlist')}</h3><p>${t('wish_empty')}</p><p style="margin-top:24px"><a class="btn" href="catalog.html">${t('to_catalog')}</a></p></div>`;
  }

  /* ================= делеговані кліки ================= */
  document.addEventListener('click', e => {
    const t0 = e.target.closest('[data-add],[data-inc],[data-dec],[data-del],[data-open],[data-close],[data-checkout],[data-pick],[data-wish],[data-wish-rm]');
    if (!t0) return;
    const d = t0.dataset;
    if (d.pick) { // вибір кольору на картці
      const card = t0.closest('[data-card]'); const p = byId(card.dataset.card); const c = TS.colorByKey[d.pick];
      card.dataset.color = c.key;
      $$('[data-pick]', card).forEach(b => b.setAttribute('aria-pressed', b === t0));
      /* фото не залежить від кольору */
      return;
    }
    if (d.wish) { toggleWish(d.wish); return; }
    if (d.wishRm) { toggleWish(d.wishRm); return; }
    if (d.add) { e.preventDefault(); const card = t0.closest('[data-card]'); addToCart(d.add, card && card.dataset.color); }
    if (d.inc) { const i = +d.inc; setQty(i, cart[i].qty + 1); }
    if (d.dec) { const i = +d.dec; setQty(i, cart[i].qty - 1); }
    if (d.del) { cart.splice(+d.del, 1); save(); }
    if (d.open) {
      const dlg = $('#' + d.open); if (!dlg) return;
      if (d.open === 'cart') showCartList();
      $$('dialog[open]').forEach(x => x !== dlg && x.close());
      dlg.showModal();
      if (d.open === 'search') $('#sq')?.focus();
    }
    if ('close' in d) t0.closest('dialog').close();
    if ('checkout' in d) showCheckout();
  });
  // closedby="any" закриває шторку кліком по фону; для Safari — запасний варіант
  if (!('closedBy' in HTMLDialogElement.prototype)) $$('dialog.sheet').forEach(dl => dl.addEventListener('click', e => { if (e.target === dl) dl.close(); }));

  function showCartList() { $('#cartList').hidden = false; $('#checkout').hidden = true; $('#cartTitle').textContent = t('cart'); renderCart(); }
  function showCheckout() {
    $('#cartList').hidden = true; $('#checkout').hidden = false; $('#cartTitle').textContent = t('co_title');
    $('#coSum').textContent = money(sum());
    $('#coName')?.focus();
  }
  const form = $('#coForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[data-req]', form).forEach(inp => {
      const v = inp.value.trim();
      let msg = '';
      if (!v) msg = inp.dataset.req;
      else if (inp.type === 'tel' && v.replace(/\D/g, '').length < 10) msg = t('err_phone2');
      inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) inp.setAttribute('aria-describedby', inp.id + '-err'); else inp.removeAttribute('aria-describedby');
      const err = $('#' + inp.id + '-err'); err.textContent = msg; err.hidden = !msg;
      if (msg && ok) { inp.focus(); ok = false; }
    });
    if (!ok) return;
    const btn = $('button[type=submit]', form); btn.disabled = true; btn.textContent = t('sending');
    setTimeout(() => {
      $('#checkout').innerHTML = `<div class="success"><h3>${t('thanks')}, ${esc($('#coName').value.trim())}!</h3><p>${t('thanks_p')} ${esc($('#coPhone').value.trim())}.</p><p style="margin-top:24px"><button class="btn" type="button" data-close>${t('close')}</button></p></div>`;
      cart = []; save();
    }, 700);
  });

  let tt;
  function toast(msg) {
    const el = $('#toast'); if (!el) return;
    $('#toastMsg').textContent = msg;
    el.classList.add('is-on');
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove('is-on'), 3200);
  }

  /* ================= мова: зберігаємо поточний стан сторінки ================= */
  document.addEventListener('click', e => {
    const a = e.target.closest('.lang a[data-lang]'); if (!a || a.hasAttribute('aria-current')) return;
    if (location.search) { e.preventDefault(); location.href = a.href.split(/[?#]/)[0] + location.search + location.hash; }
  });

  /* ================= панель категорій: випадні списки ================= */
  const bar = $('.cbar');
  if (bar) {
    const closeAll = except => $$('.cbar__i.is-open', bar).forEach(li => { if (li !== except) { li.classList.remove('is-open'); $('[aria-expanded]', li).setAttribute('aria-expanded', 'false'); } });
    bar.addEventListener('click', e => {
      const b = e.target.closest('.cbar__t, .cbar__more'); if (!b) return;
      const li = b.closest('.cbar__i'); const open = !li.classList.contains('is-open');
      closeAll(li); li.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open);
    });
    bar.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const li = e.target.closest('.cbar__i.is-open'); if (!li) return;
      closeAll(); $('.cbar__t, .cbar__more', li).focus();
    });
    bar.addEventListener('focusout', e => { const li = e.target.closest('.cbar__i'); if (li && !li.contains(e.relatedTarget)) closeAll(); });
    document.addEventListener('click', e => { if (!e.target.closest('.cbar')) closeAll(); });
  }

  /* ================= картки ================= */
  function picks(p, cur) {
    const max = 6;
    return `<div class="picks" role="group" aria-label="${t('color')}">` + p.colors.slice(0, max).map(k => `<button type="button" class="pick" data-pick="${k}" aria-pressed="${k === cur}" aria-label="${esc(TS.colorByKey[k].name)}" title="${esc(TS.colorByKey[k].name)}"><span style="background:${TS.colorByKey[k].hex}"></span></button>`).join('') +
      (p.colors.length > max ? `<a class="pick-more" href="${purl(p)}">+${p.colors.length - max}</a>` : '') + `</div>`;
  }
  TS.card = function (p) {
    const c = TS.colorByKey[p.colors[0]];
    const tag = p.old ? `<span class="tag tag--sale">−${Math.round((1 - p.price / p.old) * 100)}%</span>` : p.isNew ? `<span class="tag">${t('new_tag')}</span>` : '';
    const on = wish.includes(p.id);
    return `<article class="card" data-card="${p.id}" data-color="${c.key}">${tag}
      <button class="wishbtn" type="button" data-wish="${p.id}" aria-pressed="${on}" aria-label="${on ? t('wish_rm') : t('to_wish')}: ${esc(p.name)}">${ico('heart')}</button>
      <div class="card__media" data-media>${pimg(p, p.name)}</div>
      <div class="card__body"><h3 class="card__name"><a href="${purl(p)}">${esc(p.name)}</a></h3><span class="price">${fmt(unitP(p))} ₴<small>/${saleUnit(p)}</small>${p.old ? `<s>${fmt(p.old * (p.len || 1))} ₴</s>` : ''}</span>${p.len ? `<span class="card__sku num">${cutLine(p)}</span>` : ''}</div>
      ${p.colors.length > 1 ? picks(p, c.key) : ''}
      <div class="card__add">${p.stock ? `<button class="btn btn--line btn--sm" type="button" data-add="${p.id}">${t('add_cart')}</button>` : `<span class="out">${t('out_stock')}</span>`}</div></article>`;
  };
  const li = html => `<li>${html}</li>`;
  const board = (kind, hex) => `<span class="b">${TS.swatch(kind, hex, { alt: '' })}</span>`;
  const hex = k => TS.colorByKey[k].hex;

  /* ================= графік: сьогодні + статус (київський час) ================= */
  (function hours() {
    let now;
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const get = x => parts.find(y => y.type === x).value;
      now = { d: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday')), m: +get('hour') * 60 + +get('minute') };
    } catch (e) { const d = new Date(); now = { d: (d.getDay() + 6) % 7, m: d.getHours() * 60 + d.getMinutes() }; }
    const open = now.d < 5 && now.m >= 540 && now.m < 1080;
    const text = open ? t('st_open') : now.d < 5 && now.m < 540 ? t('st_today') : now.d < 4 ? t('st_tmrw') : t('st_mon');
    TS.status = { open, text };
    $$('.hours').forEach(tb => { const r = tb.rows[now.d]; if (r) { r.classList.add('today'); r.cells[0].insertAdjacentHTML('beforeend', ` <span class="today-badge">${t('today')}</span>`); } });
    $$('[data-status]').forEach(s => { s.textContent = text; s.classList.toggle('is-open', open); });
  })();

  /* ================= сторінки ================= */
  const page = document.body.dataset.page;

  if (page === 'home') {
    // слайдер: без автопрокрутки, кнопки + точки + свайп/скрол
    const arts = $$('[data-art]');
    arts[0].innerHTML = board('lace', hex('moloko')) + board('lace', hex('chornyi')) + board('lace', hex('pudra'));
    arts[1].innerHTML = board('elastic', hex('pudra')) + board('tunnel', hex('pudra')) + board('mesh', hex('pudra'));
    arts[2].innerHTML = `<div class="pinbig"><div class="pincard">${ico('pin')}<b>${t('f_addr')}</b><span>${t('metro')}</span><span>${t('hours_line')} · ${esc(TS.status.text)}</span></div></div>`;
    const track = $('#slides'), slides = $$('.slide', track), dots = $$('[data-go]');
    const cur = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = i => { i = (i + slides.length) % slides.length; track.scrollTo({ left: i * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' }); };
    const status = $('#slideStatus');
    let last = 0;
    const sync = () => { const i = cur(); dots.forEach((d, k) => d.setAttribute('aria-current', k === i)); return i; };
    const settle = () => { const i = sync(); if (i !== last) { last = i; status.textContent = slides[i].getAttribute('aria-label') + ': ' + $('h1, h2', slides[i]).textContent; } };
    let raf, st; track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); if (!('onscrollend' in window)) { clearTimeout(st); st = setTimeout(settle, 120); } }, { passive: true });
    track.addEventListener('scrollend', settle);
    $('[data-prev]').addEventListener('click', () => go(cur() - 1));
    $('[data-next]').addEventListener('click', () => go(cur() + 1));
    dots.forEach(d => d.addEventListener('click', () => go(+d.dataset.go)));
    sync();

    const cols = ['pudra', 'chornyi', 'moloko', 'bordo', 'shavlia', 'tilesnyi'];
    $('#ctiles').innerHTML = cols.map(k => {
      const c = TS.colorByKey[k], n = TS.products.filter(p => p.colors.includes(k)).length;
      return li(`<a class="ctile" href="kolory.html?color=${k}"><span class="ctile__art" style="--c:${c.hex}" aria-hidden="true">${TS.swatch('lace', c.hex, { bare: true, alt: '' })}${TS.swatch('elastic', c.hex, { bare: true, alt: '' })}${TS.swatch('mesh', c.hex, { bare: true, alt: '' })}</span><span class="ctile__cap"><b>${esc(c.name)}</b><span class="num">${items(n)}</span></span></a>`);
    }).join('');
    $$('[data-lace]').forEach(el => { el.innerHTML = TS.swatch('lace', el.dataset.lace, { alt: '' }); el.setAttribute('aria-hidden', 'true'); });
    const cats = ['merezhyvo', 'gumka', 'furnitura', 'sitka', 'mikrofibra', 'chashky', 'vykriiky', 'zalyshky'];
    $('#cattiles').innerHTML = cats.map(k => {
      const g = TS.catByKey[k], p = TS.products.find(x => x.cat === k), n = TS.products.filter(x => x.cat === k).length;
      return li(`<a class="cattile" href="catalog.html?cat=${k}"><span class="cattile__ico" aria-hidden="true">${TS.swatch(g.kind, hex(p.colors[0]), { alt: '' })}</span><span class="cattile__name">${esc(g.name)}<span class="cattile__n">${items(n)}</span></span></a>`);
    }).join('');
    $('#newList').innerHTML = TS.products.filter(p => p.isNew && p.stock).slice(0, 8).map(p => li(TS.card(p))).join('');
    const shown = new Set($$('#newList [data-card]').map(a => a.dataset.card));
    $('#topList').innerHTML = TS.products.filter(p => p.top && p.stock && !shown.has(p.id)).slice(0, 4).map(p => li(TS.card(p))).join('');
    const postArt = [[['lace', 'moloko'], ['lace', 'bordo'], ['lace', 'pudra']], [['elastic', 'chornyi'], ['tunnel', 'tilesnyi'], ['elastic', 'malyna']], [['hardware', 'grafit'], ['elastic', 'lavanda'], ['hardware', 'moloko']]];
    $$('[data-post]').forEach(el => { el.innerHTML = postArt[+el.dataset.post - 1].map(([k, c]) => TS.swatch(k, hex(c), { alt: '' })).join(''); });
    $('#igArt').innerHTML = ['pudra', 'malyna', 'moloko', 'shavlia', 'lavanda'].map(k => `<span class="spool__s" style="--c:${hex(k)}"></span>`).join('');
  }

  if (page === 'catalog') initCatalog();

  function initCatalog() {
    const PAGE = 12;
    const q = params();
    const st = {
      cat: TS.catByKey[q.get('cat')] ? q.get('cat') : '',
      sub: new Set(q.getAll('sub')), color: new Set(q.getAll('color').filter(k => TS.colorByKey[k])), attr: new Set(q.getAll('attr')),
      q: q.get('q') || '', stock: q.get('stock') === '1', min: (q.get('min') || '').replace(/\D/g, ''), max: (q.get('max') || '').replace(/\D/g, ''),
      sort: ['pop', 'new', 'asc', 'desc'].includes(q.get('sort')) ? q.get('sort') : 'pop', onlyNew: q.get('new') === '1', page: Math.max(1, parseInt(q.get('page'), 10) || 1)
    };
    const cat = () => TS.catByKey[st.cat];
    if (cat()) {
      st.sub = new Set([...st.sub].filter(k => cat().subs.some(s => s.key === k)));
      const vals = new Set(TS.products.filter(p => p.cat === st.cat).map(p => p.attr)); // після зміни мови значення можуть не збігтися
      st.attr = new Set([...st.attr].filter(v => vals.has(v)));
    } else { st.sub.clear(); st.attr.clear(); }

    const test = {
      cat: p => !st.cat || p.cat === st.cat,
      sub: p => !st.sub.size || st.sub.has(p.sub),
      color: p => !st.color.size || p.colors.some(k => st.color.has(k)),
      attr: p => !st.attr.size || st.attr.has(p.attr),
      stock: p => !st.stock || p.stock,
      isnew: p => !st.onlyNew || p.isNew,
      price: p => (!st.min || unitP(p) >= +st.min) && (!st.max || unitP(p) <= +st.max),
      q: p => !st.q || (p.name + ' ' + p.sku + ' ' + TS.catByKey[p.cat].name).toLowerCase().includes(st.q.toLowerCase())
    };
    const match = (p, except) => Object.entries(test).every(([k, f]) => k === except || f(p));
    const facet = (key, pred) => TS.products.filter(p => match(p, key) && pred(p)).length;

    const group = (title, body, open = true) => `<details class="fgroup" ${open ? 'open' : ''}><summary>${title}${ico('chev')}</summary><div class="fgroup__body">${body}</div></details>`;
    const checks = (name, list) => list.map(([val, label, n, on]) => `<label class="check${!n && !on ? ' is-zero' : ''}"><input type="checkbox" name="${name}" value="${esc(val)}" ${on ? 'checked' : ''}><span class="check__l">${esc(label)}</span><span class="c">${n}</span></label>`).join('');
    function renderFilters(root) {
      const c = cat();
      let h = group(t('f_stock'), `<label class="check"><input type="checkbox" name="stock" ${st.stock ? 'checked' : ''}><span class="check__l">${t('f_only_stock')}</span><span class="c">${facet('stock', p => p.stock)}</span></label>`);
      if (!c) h += group(t('f_groups'), `<ul class="flinks">${TS.categories.map(g => `<li><a href="catalog.html?cat=${g.key}">${esc(g.name)}<span class="c">${facet('cat', p => p.cat === g.key)}</span></a></li>`).join('')}</ul>`);
      else h += group(t('f_kind'), checks('sub', c.subs.map(s => [s.key, s.name, facet('sub', p => p.sub === s.key), st.sub.has(s.key)])));
      h += group(t('f_color'), `<div class="cswatches">${TS.colors.map(k => { const n = facet('color', p => p.colors.includes(k.key)); return `<button type="button" class="cswatch" style="--c:${k.hex}" data-color="${k.key}" aria-pressed="${st.color.has(k.key)}" aria-label="${esc(k.name)}, ${n}" title="${esc(k.name)} (${n})" ${!n && !st.color.has(k.key) ? 'data-zero' : ''}></button>`; }).join('')}</div>${st.color.size ? `<p class="fnote">${[...st.color].map(k => esc(TS.colorByKey[k].name)).join(', ')}</p>` : ''}`);
      if (c && c.attr) {
        const vals = [...new Set(TS.products.filter(p => p.cat === c.key).map(p => p.attr))].sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b, TS.locale));
        h += group(c.attr.label, checks('attr', vals.map(v => [v, v, facet('attr', p => p.attr === v), st.attr.has(v)])));
      }
      h += group(t('f_price'), `<div class="range"><label class="sr-only" for="${root.id}min">${t('from')}</label><input id="${root.id}min" name="min" type="number" inputmode="numeric" min="0" placeholder="${t('from')}" value="${esc(st.min)}"><span aria-hidden="true">—</span><label class="sr-only" for="${root.id}max">${t('to')}</label><input id="${root.id}max" name="max" type="number" inputmode="numeric" min="0" placeholder="${t('to')}" value="${esc(st.max)}"></div>`);
      h += `<button class="btn btn--line btn--sm" type="button" data-reset style="margin-top:16px">${t('reset')}</button>`;
      const openState = $$('details', root).map(d => d.open);
      root.innerHTML = h;
      if (openState.length) $$('details', root).forEach((d, i) => { if (openState[i] !== undefined) d.open = openState[i]; });
    }

    function heading() {
      const c = cat();
      const title = c ? c.name : st.onlyNew ? t('new') : st.q ? `${t('search_q')}: «${st.q}»` : t('catalog');
      $('#title').textContent = title;
      {
        // canonical: група + одна підкатегорія + сторінка. Фільтри кольору/ціни/сорт — варіації того самого списку.
        const subOne = c && st.sub.size === 1 ? c.subs.find(x => st.sub.has(x.key)) : null;
        const cp = new URLSearchParams();
        if (c) cp.set('cat', c.key); if (subOne) cp.set('sub', subOne.key);
        if (st.page > 1 && !st.color.size && !st.attr.size && !st.stock && !st.min && !st.max) cp.set('page', st.page);
        const path = 'catalog.html' + (cp.toString() ? '?' + cp.toString() : '');
        const name = subOne ? subOne.name : c ? c.name : '';
        const n = c ? TS.products.filter(p => p.cat === c.key && (!subOne || p.sub === subOne.key)).length : 0;
        const crumbs = [[t('home'), 'index.html'], [t('catalog'), c ? 'catalog.html' : null]];
        if (c) crumbs.push([c.name, subOne ? `catalog.html?cat=${c.key}` : null]);
        if (subOne) crumbs.push([subOne.name, null]);
        seo(c ? { title: fit(t('seo_catg_t', { c: name }), `${name} — TexStudio`), desc: t('seo_catg_d', { c: name, n: items(n) }), path, ld: [crumbsLd(crumbs)] }
          : st.q || st.onlyNew ? { title: `${title} — TexStudio`, desc: t('seo_cat_d'), path: st.onlyNew ? 'catalog.html?new=1' : 'catalog.html', noindex: !!st.q, ld: [crumbsLd([[t('home'), 'index.html'], [t('catalog'), 'catalog.html'], [title, null]])] }
          : { title: t('seo_cat_t'), desc: t('seo_cat_d'), path, ld: [crumbsLd(crumbs)] });
      }
      $('#crumbs').innerHTML = `<a href="index.html">${t('home')}</a><span aria-hidden="true">/</span>` + (c || st.onlyNew || st.q ? `<a href="catalog.html">${t('catalog')}</a><span aria-hidden="true">/</span>` : '') + `<span aria-current="page">${esc(title)}</span>`;
      const tile = (tagAttrs, icoHtml, name, n, on) => `<${tagAttrs} class="stile${on ? ' is-on' : ''}"><span class="stile__ico" aria-hidden="true">${icoHtml}</span><span class="stile__name">${esc(name)}</span><span class="stile__n num">${n}</span>`;
      if (c) {
        $('#tiles').innerHTML = tile(`button type="button" data-sub="" aria-pressed="${!st.sub.size}"`, ico('grid'), t('all_of'), TS.products.filter(p => p.cat === c.key).length, !st.sub.size) + '</button>' +
          c.subs.map(s => { const list = TS.products.filter(x => x.sub === s.key && x.cat === c.key); return tile(`button type="button" data-sub="${s.key}" aria-pressed="${st.sub.has(s.key)}"`, TS.swatch(c.kind, hex(list[0].colors[0]), { alt: '' }), s.name, list.length, st.sub.has(s.key)) + '</button>'; }).join('');
      } else if (!st.q && !st.onlyNew) {
        $('#tiles').innerHTML = TS.categories.map(g => { const list = TS.products.filter(x => x.cat === g.key); return tile(`a href="catalog.html?cat=${g.key}"`, TS.swatch(g.kind, hex(list[0].colors[0]), { alt: '' }), g.name, list.length, false) + '</a>'; }).join('');
      } else $('#tiles').innerHTML = '';
    }

    function pager(total) {
      const pages = Math.ceil(total / PAGE);
      if (pages <= 1) return total ? `<p class="pager__info num">${t('shown_of', { a: 1, b: total, n: total })}</p>` : '';
      const p = st.page, nums = [];
      for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - p) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');
      return `<button class="pg" type="button" data-page="${p - 1}" aria-label="${t('prev')}" ${p === 1 ? 'disabled' : ''}>${ico('left')}</button>` +
        nums.map(n => n === '…' ? '<span class="pg pg--gap" aria-hidden="true">…</span>' : `<button class="pg" type="button" data-page="${n}" aria-label="${t('page')} ${n}" ${n === p ? 'aria-current="page"' : ''}>${n}</button>`).join('') +
        `<button class="pg" type="button" data-page="${p + 1}" aria-label="${t('next')}" ${p === pages ? 'disabled' : ''}>${ico('right')}</button>` +
        `<p class="pager__info num">${t('shown_of', { a: (p - 1) * PAGE + 1, b: Math.min(p * PAGE, total), n: total })}</p>`;
    }

    function apply(resetPage = true) {
      if (resetPage) st.page = 1;
      const list = TS.products.filter(p => match(p));
      const sorts = { pop: (a, b) => b.top - a.top || a.added - b.added, new: (a, b) => b.isNew - a.isNew || b.added - a.added, asc: (a, b) => unitP(a) - unitP(b), desc: (a, b) => unitP(b) - unitP(a) };
      list.sort(sorts[st.sort]);
      const total = list.length, pages = Math.max(1, Math.ceil(total / PAGE));
      st.page = Math.min(st.page, pages);
      $('#count').textContent = items(total);
      $('#grid').innerHTML = list.slice((st.page - 1) * PAGE, st.page * PAGE).map(p => li(TS.card(p))).join('');
      $('#empty').hidden = !!total;
      $('#pager').innerHTML = pager(total);
      const c = cat(), af = [];
      st.sub.forEach(k => af.push(['sub', k, c.subs.find(s => s.key === k).name]));
      st.color.forEach(k => af.push(['color', k, TS.colorByKey[k].name]));
      st.attr.forEach(k => af.push(['attr', k, k]));
      if (st.stock) af.push(['stock', '', t('in_stock')]);
      if (st.min || st.max) af.push(['price', '', `${st.min || 0}–${st.max || '∞'} ₴`]);
      if (st.q) af.push(['q', '', `«${st.q}»`]);
      if (st.onlyNew) af.push(['new', '', t('new')]);
      $('#active').innerHTML = af.map(([k, v, n]) => `<button class="chip" type="button" data-rm="${k}" data-k="${esc(v)}" aria-label="${t('filter_rm')}: ${esc(n)}">${esc(n)} ${ico('x')}</button>`).join('');
      $$('[data-fcount]').forEach(b => { b.textContent = af.length || ''; b.hidden = !af.length; });
      $('#fCountBtn').textContent = `${t('show_n')} ${items(total)}`;
      $$('.filters-form').forEach(renderFilters);
      heading();
      const u = new URLSearchParams();
      if (st.cat) u.set('cat', st.cat);
      st.sub.forEach(v => u.append('sub', v)); st.color.forEach(v => u.append('color', v)); st.attr.forEach(v => u.append('attr', v));
      if (st.q) u.set('q', st.q); if (st.stock) u.set('stock', '1'); if (st.min) u.set('min', st.min); if (st.max) u.set('max', st.max);
      if (st.sort !== 'pop') u.set('sort', st.sort); if (st.onlyNew) u.set('new', '1'); if (st.page > 1) u.set('page', st.page);
      try { history.replaceState(null, '', u.toString() ? '?' + u.toString() : location.pathname); } catch (e) {}
    }

    $$('.filters-form').forEach(f => {
      f.addEventListener('change', e => {
        const x = e.target;
        if (x.name === 'sub' || x.name === 'attr') x.checked ? st[x.name].add(x.value) : st[x.name].delete(x.value);
        if (x.name === 'stock') st.stock = x.checked;
        if (x.name === 'min' || x.name === 'max') st[x.name] = x.value.replace(/\D/g, '');
        apply();
      });
      f.addEventListener('click', e => {
        const b = e.target.closest('[data-color]'); if (!b) return;
        const k = b.dataset.color; st.color.has(k) ? st.color.delete(k) : st.color.add(k); apply();
        $(`[data-color="${k}"]`, f)?.focus();
      });
      f.addEventListener('submit', e => e.preventDefault());
    });
    $('#tiles').addEventListener('click', e => {
      const b = e.target.closest('[data-sub]'); if (!b) return;
      const k = b.dataset.sub;
      if (!k || (st.sub.size === 1 && st.sub.has(k))) st.sub.clear(); else { st.sub.clear(); st.sub.add(k); }
      apply();
    });
    $('#active').addEventListener('click', e => {
      const b = e.target.closest('[data-rm]'); if (!b) return;
      const k = b.dataset.rm, v = b.dataset.k;
      if (k === 'q') st.q = ''; else if (k === 'new') st.onlyNew = false; else if (k === 'stock') st.stock = false; else if (k === 'price') st.min = st.max = ''; else st[k].delete(v);
      apply();
    });
    $('#pager').addEventListener('click', e => {
      const b = e.target.closest('[data-page]'); if (!b || b.disabled) return;
      st.page = +b.dataset.page; apply(false);
      $('.results').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      $('#grid a')?.focus({ preventScroll: true });
    });
    $('#sort').value = st.sort;
    $('#sort').addEventListener('change', e => { st.sort = e.target.value; apply(); });
    document.addEventListener('click', e => {
      if (!e.target.closest('[data-reset]')) return;
      st.sub.clear(); st.color.clear(); st.attr.clear(); st.q = ''; st.stock = false; st.min = st.max = ''; st.onlyNew = false; apply();
    });
    const sq = $('#sq'); if (sq) sq.value = st.q;
    apply(false);
  }

  /* котушки: радіогрупа зі стрілками */
  function spoolGroup(root, keys, cur, onPick, cls = 'spool', extra = () => '') {
    root.innerHTML = keys.map(k => { const c = TS.colorByKey[k]; return `<button type="button" role="radio" class="${cls}" data-k="${k}" aria-checked="${k === cur}" tabindex="${k === cur ? 0 : -1}" aria-label="${esc(c.name)}" title="${esc(c.name)}"><span class="spool__s" style="--c:${c.hex}"></span>${extra(k)}</button>`; }).join('');
    const set = (k, focus) => { $$('[role=radio]', root).forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); }); onPick(k); };
    root.addEventListener('click', e => { const b = e.target.closest('[role=radio]'); if (b) set(b.dataset.k); });
    root.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault();
      const i = keys.indexOf($('[aria-checked=true]', root).dataset.k);
      set(keys[(i + d + keys.length) % keys.length], true);
    });
  }

  if (page === 'product') {
    // Назва, ціна, опис, характеристики, крихти й JSON-LD відрендерені в HTML (build_v3.py). Тут лише інтерактив.
    const p = byId(document.body.dataset.pid) || TS.products[0];
    let color = p.colors[0], qty = 1;
    const wishBtns = [$('#pWish'), $('#pWishTop')];
    wishBtns.forEach(b => { b.dataset.wish = p.id; });
    function draw() {
      const c = TS.colorByKey[color];
      $('#pColorName').textContent = c.name;
      const inp = $('#qty'); if (+inp.value !== qty) inp.value = qty;
      $('#qtyDec').disabled = qty <= 1;
      $('#qtyInc').disabled = qty >= 999;
      $('#lineSum').textContent = money(lineSum(p, qty));
      $('#lenHint').textContent = p.len ? lenText(p, qty) : `${fmt(qty)} ${p.unit}`;
      $('#pAdd').disabled = !p.stock;
      $('#pWish span').textContent = wish.includes(p.id) ? t('in_wish') : t('to_wish');
    }
    spoolGroup($('#pColors'), p.colors, color, k => { color = k; draw(); });
    const clampQ = v => Math.min(999, Math.max(1, Math.round(+v) || 1));
    $('#qtyDec').addEventListener('click', () => { qty = clampQ(qty - 1); draw(); });
    $('#qtyInc').addEventListener('click', () => { qty = clampQ(qty + 1); draw(); });
    $('#qty').addEventListener('input', e => { if (e.target.value !== '') { qty = clampQ(e.target.value); $('#lineSum').textContent = money(lineSum(p, qty)); $('#lenHint').textContent = p.len ? lenText(p, qty) : `${fmt(qty)} ${p.unit}`; } });
    $('#qty').addEventListener('change', e => { qty = clampQ(e.target.value); draw(); });
    $('#pAdd').addEventListener('click', () => addToCart(p.id, color, qty));
    wishBtns.forEach(b => b.addEventListener('click', () => setTimeout(draw)));
    const rel = TS.products.filter(x => x.sub === p.sub && x.cat === p.cat && x.id !== p.id);
    $('#related').innerHTML = rel.concat(TS.products.filter(x => x.top && x.cat !== p.cat)).slice(0, 4).map(x => li(TS.card(x))).join('');
    draw();
  }

  if (page === 'kolory') {
    const keys = TS.colors.map(c => c.key);
    let cur = params().get('color'); if (!TS.colorByKey[cur]) cur = keys[0];
    const count = k => TS.products.filter(p => p.colors.includes(k)).length;
    function show(k) {
      const c = TS.colorByKey[k], list = TS.products.filter(p => p.colors.includes(k));
      $('#kTitle').textContent = t('k_count', { n: items(list.length), c: c.name });
      $('#kAll').href = `catalog.html?color=${k}`;
      // у сітці показуємо товари саме в обраному кольорі
      $('#kGrid').innerHTML = list.slice(0, 8).map(p => li(TS.card(p).replace(/data-color="[^"]+"/, `data-color="${k}"`))).join('');
      $$('#kGrid [data-card]').forEach(card => {
        const p = byId(card.dataset.card);
        /* фото не залежить від кольору */
        $$('[data-pick]', card).forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === k));
      });
      try { history.replaceState(null, '', '?color=' + k); } catch (e) {}
    }
    spoolGroup($('#kSpools'), keys, cur, show, 'kspool', k => `<span>${esc(TS.colorByKey[k].name)}</span><span class="kspool__n num">${count(k)}</span>`);
    show(cur);
  }

  /* ================= переходи між сторінками (View Transitions) ================= */
  // Картка, на яку клікнули, «перетікає» в галерею товару. Ім'я отримує лише один елемент.
  let lastMedia = null;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (a && !pidOf(a.href)) { lastMedia = null; return; }
    lastMedia = a ? a.closest('[data-card]')?.querySelector('[data-media]') : null;
  }, true);
  window.addEventListener('pageswap', e => {
    if (!e.viewTransition || !lastMedia) return;
    const to = e.activation?.entry?.url || '';
    if (!pidOf(to)) return;
    const g = document.getElementById('pGallery'); if (g) g.style.viewTransitionName = 'none';
    lastMedia.style.viewTransitionName = 'product-media';
    e.viewTransition.finished.finally(() => { if (lastMedia) lastMedia.style.viewTransitionName = ''; });
  });
  window.addEventListener('pagereveal', e => {
    if (!e.viewTransition) return;
    const act = window.navigation?.activation;
    if (act?.navigationType === 'traverse' && act.from && act.entry && act.entry.index < act.from.index) e.viewTransition.types.add('back');
    else e.viewTransition.types.add('forward');
    const from = act?.from?.url;
    if (from && pidOf(from) && document.body.dataset.page !== 'product') {
      const id = pidOf(from);
      const el = document.querySelector(`[data-card="${id}"] [data-media]`);
      if (el) { el.style.viewTransitionName = 'product-media'; e.viewTransition.finished.finally(() => { el.style.viewTransitionName = ''; }); }
    }
  });
  window.addEventListener('pageshow', e => { if (e.persisted) $$('[data-media]').forEach(m => { m.style.viewTransitionName = ''; }); });

  /* Стан кошика й обраного: сторінка могла бути попередньо відрендерена (Speculation Rules),
     відновлена з bfcache або змінена в іншій вкладці — перечитуємо localStorage */
  function refreshState() {
    cart = load(KEY).filter(l => byId(l.id) && TS.colorByKey[l.color]).map(l => ({ ...l, qty: Math.max(1, Math.round(l.qty)) }));
    wish = load(WKEY).filter(id => byId(id));
    renderCart(); renderWish();
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', refreshState, { once: true });
  window.addEventListener('pageshow', e => { if (e.persisted) refreshState(); });
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === WKEY) refreshState(); });

  renderCart();
  renderWish();
})();

/* компактний пошук: підказки відкриваються по тапу/фокусу, закриваються тапом поза формою, Esc або Tab назовні */
(() => {
  const forms = document.querySelectorAll('[data-qs]');
  if (!forms.length) return;
  const close = f => f.removeAttribute('data-open');
  forms.forEach(f => {
    const input = f.querySelector('input');
    let mute = false;
    const open = () => { if (mute) return; forms.forEach(o => o !== f && close(o)); f.setAttribute('data-open', ''); };
    input.addEventListener('focus', open);
    input.addEventListener('pointerdown', open);
    f.addEventListener('focusout', e => { if (e.relatedTarget && !f.contains(e.relatedTarget)) close(f); });
    f.addEventListener('keydown', e => { if (e.key === 'Escape' && f.hasAttribute('data-open')) { e.preventDefault(); close(f); mute = true; input.focus({ preventScroll: true }); mute = false; } });
    f.addEventListener('submit', e => { if (!input.value.trim()) { e.preventDefault(); input.focus(); } });
  });
  document.addEventListener('pointerdown', e => forms.forEach(f => { if (!f.contains(e.target)) close(f); }));
})();
