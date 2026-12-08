/* HERORANGE — catalog, quick view, wholesale inquiry list. */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const CONTACT_URL = 'https://shop2438613b18887.1688.com/page/contactinfo.html';
  const STORE_URL = 'https://shop2438613b18887.1688.com/';
  const STORAGE_KEY = 'herorange_rfq_v1';
  const STEP = 500;

  const PRODUCTS = [
    {
      id: 'glaze',
      name: 'Mirror Shine Lip Glaze',
      cat: 'glaze',
      catLabel: 'Lip Glaze',
      price: 0.68,
      img: 'assets/products/lips-glaze.jpg',
      desc: 'Water-shine lip glaze with a non-sticky film that keeps colour clear and even. Stock shades ready to ship.',
      tags: 'gloss mirror glaze lip shine'
    },
    {
      id: 'crystal',
      name: 'Crystal Glaze Lip',
      cat: 'glaze',
      catLabel: 'Lip Glaze',
      price: 0.68,
      img: 'assets/products/lips-crystal.jpg',
      desc: 'Clear crystal gloss in a sculpted tube. Mirror finish with a cushiony, non-sticky feel.',
      tags: 'gloss crystal clear lip'
    },
    {
      id: 'velvet',
      name: 'Air Velvet Lipstick',
      cat: 'lips',
      catLabel: 'Lips',
      price: 0.55,
      img: 'assets/products/lip-velvet.jpg',
      desc: 'Air-light velvet bullet with a soft-matte finish and comfortable, no-transfer wear.',
      tags: 'matte velvet lipstick lip'
    },
    {
      id: 'cream-blush',
      name: 'Cream Pink Blush',
      cat: 'blush',
      catLabel: 'Blush',
      price: 0.68,
      img: 'assets/products/blush-soft.jpg',
      desc: 'Pressed cream-pink powder in a soft-focus matte. Builds from a sheer wash to full pigment.',
      tags: 'blush powder pink matte cheek'
    },
    {
      id: 'mousse',
      name: 'Mousse Cream Blush',
      cat: 'blush',
      catLabel: 'Blush',
      price: 0.82,
      img: 'assets/products/blush-cream.jpg',
      desc: 'Mousse-textured single blush that blends with fingers and sets to a smooth, natural matte.',
      tags: 'blush cream mousse cheek'
    },
    {
      id: 'sheer',
      name: 'Sheer Single Blush',
      cat: 'blush',
      catLabel: 'Blush',
      price: 0.68,
      img: 'assets/products/blush-blur.jpg',
      desc: 'Low-saturation sheer blush for a natural flush. Pressed pan, matte finish, buildable.',
      tags: 'blush sheer natural cheek'
    },
    {
      id: 'palette',
      name: 'Nine-Pan Shadow Palette',
      cat: 'eyes',
      catLabel: 'Eyes',
      price: 1.25,
      img: 'assets/products/eyes-palette.jpg',
      desc: 'Nine matte and shimmer pans per palette, pressed for low fallout and even pay-off.',
      tags: 'eyeshadow palette shimmer matte eye'
    },
    {
      id: 'brow',
      name: 'Brow Dye Cream',
      cat: 'brows',
      catLabel: 'Brows',
      price: 0.68,
      img: 'assets/products/brow.jpg',
      desc: 'Fine-tip brow dye cream with a water-resistant, smudge-proof set in natural shades.',
      tags: 'brow eyebrow dye cream'
    },
    {
      id: 'multistick',
      name: 'Dew Multi-Stick',
      cat: 'multi',
      catLabel: 'Multi-use',
      price: 0.68,
      img: 'assets/products/lips-balm.jpg',
      desc: 'Glossy multi-use stick for lips and cheeks. Sheer water colour in a slim twist-up bullet.',
      tags: 'multi stick lip cheek balm gloss'
    }
  ];

  const byId = new Map(PRODUCTS.map(p => [p.id, p]));

  const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pieces = n => n.toLocaleString('en-US');
  const normalizeQty = n => {
    const v = Math.round(Number(n) || 0);
    return v < STEP ? STEP : Math.round(v / STEP) * STEP;
  };

  /* ---------------- inquiry state ---------------- */

  let rfq = loadRFQ();

  function loadRFQ() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw
        .filter(item => item && byId.has(item.id))
        .map(item => ({ id: item.id, qty: normalizeQty(item.qty) }));
    } catch (err) {
      return [];
    }
  }

  function saveRFQ() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rfq));
    } catch (err) { /* storage unavailable — keep in memory */ }
  }

  const rfqQty = id => (rfq.find(i => i.id === id) || {}).qty || 0;

  function addToRFQ(id, qty) {
    const existing = rfq.find(i => i.id === id);
    if (existing) existing.qty = normalizeQty(existing.qty + qty);
    else rfq.push({ id, qty: normalizeQty(qty) });
    saveRFQ();
    renderRFQ();
    bumpCount();
  }

  function setRFQQty(id, qty) {
    const item = rfq.find(i => i.id === id);
    if (!item) return;
    item.qty = normalizeQty(qty);
    saveRFQ();
    renderRFQ();
  }

  function removeRFQ(id) {
    rfq = rfq.filter(i => i.id !== id);
    saveRFQ();
    renderRFQ();
  }

  function rfqTotals() {
    return rfq.reduce((acc, item) => {
      const p = byId.get(item.id);
      acc.pieces += item.qty;
      acc.value += item.qty * p.price;
      return acc;
    }, { pieces: 0, value: 0 });
  }

  function inquiryText() {
    const lines = ['Wholesale inquiry — HERORANGE', ''];
    rfq.forEach((item, i) => {
      const p = byId.get(item.id);
      lines.push(`${i + 1}. ${p.name} — ${pieces(item.qty)} pcs × ${money(p.price)} = ${money(item.qty * p.price)}`);
    });
    const t = rfqTotals();
    lines.push('', `Total: ${pieces(t.pieces)} pcs · est. ${money(t.value)} ex-works`, '', 'Please confirm availability, lead time and packing.');
    return lines.join('\n');
  }

  /* ---------------- render catalog ---------------- */

  const track = $('#productTrack');

  function cardHTML(p) {
    return `
      <article class="pcard" data-cat="${p.cat}" data-id="${p.id}">
        <button class="pcard__media" type="button" data-qv="${p.id}" aria-label="View ${p.name}">
          <img src="${p.img}" alt="${p.name} from HERORANGE" loading="lazy" width="640" height="640">
          <span class="pcard__badge">MOQ ${pieces(STEP)}</span>
        </button>
        <div class="pcard__body">
          <div class="pcard__row"><span>${p.catLabel}</span><span class="pcard__price">${money(p.price)}</span></div>
          <h3>${p.name}</h3>
          <p class="pcard__desc">${p.desc}</p>
          <div class="pcard__foot">
            <button class="btn btn--primary btn--sm" type="button" data-add="${p.id}">Add to inquiry</button>
            <span class="pcard__note">From ${money(p.price)} / pc · ${pieces(STEP)} pcs</span>
          </div>
        </div>
      </article>`;
  }

  track.innerHTML = PRODUCTS.map(cardHTML).join('');

  /* ---------------- filters ---------------- */

  let activeFilter = 'all';

  function applyFilter(cat, scroll = true) {
    activeFilter = cat;
    $$('.chip').forEach(c => {
      const on = c.dataset.filter === cat;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    $$('.pcard', track).forEach(card => {
      card.classList.toggle('is-hidden', cat !== 'all' && card.dataset.cat !== cat);
    });
    track.scrollLeft = 0;
    updateArrows();
    if (scroll) {
      $('#catalog').scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  $$('.chip').forEach(chip => {
    chip.addEventListener('click', () => applyFilter(chip.dataset.filter));
  });

  $$('[data-cat]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      applyFilter(el.dataset.cat);
    });
  });

  $$('[data-jump]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      closeDrop();
      applyFilter(el.dataset.jump);
    });
  });

  /* ---------------- carousel ---------------- */

  const prevBtn = $('#prevBtn');
  const nextBtn = $('#nextBtn');

  function stepSize() {
    const card = $('.pcard:not(.is-hidden)', track);
    return card ? card.getBoundingClientRect().width + 12 : track.clientWidth * 0.8;
  }

  function updateArrows() {
    const max = track.scrollWidth - track.clientWidth - 2;
    prevBtn.disabled = track.scrollLeft <= 2;
    nextBtn.disabled = track.scrollLeft >= max;
  }

  prevBtn.addEventListener('click', () => track.scrollBy({ left: -stepSize() * 1.5, behavior: 'smooth' }));
  nextBtn.addEventListener('click', () => track.scrollBy({ left: stepSize() * 1.5, behavior: 'smooth' }));
  track.addEventListener('scroll', () => requestAnimationFrame(updateArrows), { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();

  /* ---------------- layer helpers ---------------- */

  const scrim = $('#scrim');
  let openLayer = null;
  let lastFocus = null;

  function prefersReduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function showScrim() {
    scrim.hidden = false;
    requestAnimationFrame(() => scrim.classList.add('is-open'));
  }

  function hideScrim() {
    scrim.classList.remove('is-open');
    setTimeout(() => {
      if (!openLayer) scrim.hidden = true;
    }, 300);
  }

  function lock(lock) {
    document.body.classList.toggle('is-locked', lock);
  }

  function openPanel(el, focusEl) {
    lastFocus = document.activeElement;
    el.hidden = false;
    el.inert = false;
    requestAnimationFrame(() => {
      el.classList.add('is-open');
      if (focusEl) focusEl.focus({ preventScroll: true });
    });
    lock(true);
    openLayer = el;
  }

  function closePanel(el) {
    el.classList.remove('is-open');
    el.inert = true;
    if (openLayer === el) openLayer = null;
    lock(false);
    hideScrim();
    setTimeout(() => {
      if (!el.classList.contains('is-open')) el.hidden = true;
    }, 380);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  function trapFocus(e, el, onClose) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;
    const nodes = $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', el)
      .filter(n => n.getClientRects().length > 0 && !n.inert);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  scrim.addEventListener('click', () => {
    if (openLayer === drawer) closeDrawer();
    else if (openLayer === modal) closeModal();
    else if (openLayer && openLayer.id === 'mobileSheet') closeMobileMenu();
  });

  /* ---------------- toast ---------------- */

  const toastEl = $('#toast');
  let toastTimer;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 3200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy') ? resolve() : reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      } finally {
        ta.remove();
      }
    });
  }

  /* ---------------- inquiry drawer ---------------- */

  const drawer = $('#rfqDrawer');
  const rfqBody = $('#rfqBody');
  const rfqCount = $('#rfqCount');
  const rfqPiecesEl = $('#rfqPieces');
  const rfqValueEl = $('#rfqValue');

  function renderRFQ() {
    const count = rfq.length;
    rfqCount.textContent = count;
    rfqCount.setAttribute('aria-label', `${count} products in inquiry`);

    if (!count) {
      rfqBody.innerHTML = `
        <div class="rfq-empty">
          <div class="rfq-empty__ring"><svg class="ico"><use href="#i-bag"/></svg></div>
          <h3>Nothing here yet</h3>
          <p>Add the SKUs you want priced. We reply with ex-works cost, lead time and packing options.</p>
          <button class="btn btn--ghost btn--sm" type="button" data-browse>Browse the catalog</button>
        </div>`;
      rfqPiecesEl.textContent = '0';
      rfqValueEl.textContent = '$0.00';
      $('#rfqSend').disabled = true;
      $('#rfqClear').disabled = true;
      return;
    }

    rfqBody.innerHTML = rfq.map(item => {
      const p = byId.get(item.id);
      return `
        <div class="rfq-item" data-id="${p.id}">
          <img src="${p.img}" alt="" loading="lazy">
          <div>
            <p class="rfq-item__name">${p.name}</p>
            <p class="rfq-item__meta">${p.catLabel} · ${money(p.price)} / pc</p>
            <div class="rfq-item__qty">
              <button type="button" data-act="minus" aria-label="Decrease ${p.name} quantity"><svg class="ico ico--14"><use href="#i-minus"/></svg></button>
              <span>${pieces(item.qty)} pcs</span>
              <button type="button" data-act="plus" aria-label="Increase ${p.name} quantity"><svg class="ico ico--14"><use href="#i-plus"/></svg></button>
            </div>
          </div>
          <div class="rfq-item__side">
            <button class="rfq-item__del" type="button" data-act="del" aria-label="Remove ${p.name}"><svg class="ico ico--14"><use href="#i-trash"/></svg></button>
            <span class="rfq-item__value">${money(item.qty * p.price)}</span>
          </div>
        </div>`;
    }).join('');

    const t = rfqTotals();
    rfqPiecesEl.textContent = pieces(t.pieces);
    rfqValueEl.textContent = money(t.value);
    $('#rfqSend').disabled = false;
    $('#rfqClear').disabled = false;
  }

  function bumpCount() {
    rfqCount.classList.remove('is-bump');
    void rfqCount.offsetWidth;
    rfqCount.classList.add('is-bump');
  }

  function openDrawer() {
    renderRFQ();
    openPanel(drawer, $('#rfqClose'));
  }

  function closeDrawer() {
    closePanel(drawer);
  }

  $('#rfqOpen').addEventListener('click', openDrawer);
  $('#rfqClose').addEventListener('click', closeDrawer);
  $$('[data-open-rfq]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      openDrawer();
    });
  });

  rfqBody.addEventListener('click', e => {
    const browse = e.target.closest('[data-browse]');
    if (browse) {
      closeDrawer();
      applyFilter('all');
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const row = btn.closest('.rfq-item');
    const id = row.dataset.id;
    const item = rfq.find(i => i.id === id);
    if (!item) return;
    const act = btn.dataset.act;
    if (act === 'plus') setRFQQty(id, item.qty + STEP);
    if (act === 'minus') {
      if (item.qty <= STEP) removeRFQ(id);
      else setRFQQty(id, item.qty - STEP);
    }
    if (act === 'del') removeRFQ(id);
  });

  $('#rfqClear').addEventListener('click', () => {
    rfq = [];
    saveRFQ();
    renderRFQ();
    toast('Inquiry list cleared');
  });

  $('#rfqSend').addEventListener('click', () => {
    if (!rfq.length) return;
    const win = window.open(CONTACT_URL, '_blank', 'noopener');
    copyText(inquiryText())
      .then(() => toast(win ? 'List copied — paste it into our 1688 chat' : 'List copied — open the 1688 chat to paste'))
      .catch(() => toast(win ? '1688 chat opened — copy the list from the inquiry panel' : 'Open our 1688 chat to send the list'));
  });

  drawer.addEventListener('keydown', e => trapFocus(e, drawer, closeDrawer));

  /* ---------------- quick view ---------------- */

  const modal = $('#quickView');
  const qvQtyInput = $('#qvQty');
  let qvProduct = null;

  function renderEstimate() {
    if (!qvProduct) return;
    const qty = normalizeQty(qvQtyInput.value);
    $('#qvEst').textContent = money(qty * qvProduct.price);
    $('#qvAdd').innerHTML = `Add ${pieces(qty)} pcs to inquiry <svg class="ico ico--15"><use href="#i-bag"/></svg>`;
  }

  function openModal(id) {
    const p = byId.get(id);
    if (!p) return;
    qvProduct = p;
    $('#qvImg').src = p.img;
    $('#qvImg').alt = `${p.name} from HERORANGE`;
    $('#qvCat').textContent = p.catLabel;
    $('#qvTitle').textContent = p.name;
    $('#qvPrice').textContent = money(p.price);
    $('#qvDesc').textContent = p.desc;
    qvQtyInput.value = STEP;
    renderEstimate();
    openPanel(modal, $('#qvClose'));
  }

  function closeModal() {
    closePanel(modal);
  }

  $('#qvClose').addEventListener('click', closeModal);

  $('#qvMinus').addEventListener('click', () => {
    qvQtyInput.value = Math.max(STEP, normalizeQty(qvQtyInput.value) - STEP);
    renderEstimate();
  });
  $('#qvPlus').addEventListener('click', () => {
    qvQtyInput.value = normalizeQty(qvQtyInput.value) + STEP;
    renderEstimate();
  });
  qvQtyInput.addEventListener('input', renderEstimate);
  qvQtyInput.addEventListener('change', () => {
    qvQtyInput.value = normalizeQty(qvQtyInput.value);
    renderEstimate();
  });

  $('#qvAdd').addEventListener('click', () => {
    if (!qvProduct) return;
    const qty = normalizeQty(qvQtyInput.value);
    addToRFQ(qvProduct.id, qty);
    closeModal();
    setTimeout(openDrawer, 120);
  });

  modal.addEventListener('keydown', e => trapFocus(e, modal, closeModal));

  track.addEventListener('click', e => {
    const qv = e.target.closest('[data-qv]');
    if (qv) {
      openModal(qv.dataset.qv);
      return;
    }
    const add = e.target.closest('[data-add]');
    if (add) {
      addToRFQ(add.dataset.add, STEP);
      openDrawer();
      toast(`Added ${pieces(STEP)} pcs to your inquiry`);
    }
  });

  /* ---------------- search ---------------- */

  const searchPanel = $('#searchPanel');
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');

  function renderSearch(q = '') {
    const term = q.trim().toLowerCase();
    const hits = PRODUCTS.filter(p =>
      !term || `${p.name} ${p.catLabel} ${p.desc} ${p.tags}`.toLowerCase().includes(term)
    );
    if (!hits.length) {
      searchResults.innerHTML = `
        <div class="search-empty">
          <p>No featured SKU matches “${escapeHTML(q.trim())}”.</p>
          <p>The full line runs to 200+ SKUs — ask us for the sheet.</p>
          <button class="btn btn--primary btn--sm" type="button" data-search-rfq>Ask for the full catalog</button>
        </div>`;
      return;
    }
    searchResults.innerHTML = hits.map(p => `
      <button class="search-row" type="button" data-open="${p.id}">
        <img src="${p.img}" alt="" loading="lazy">
        <span>
          <span class="search-row__name">${p.name}</span>
          <span class="search-row__meta" style="display:block">${p.catLabel} · MOQ ${pieces(STEP)} pcs</span>
        </span>
        <span class="search-row__price">${money(p.price)}</span>
      </button>`).join('');
  }

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function openSearch() {
    searchInput.value = '';
    renderSearch();
    openPanel(searchPanel, searchInput);
    setTimeout(() => searchInput.focus({ preventScroll: true }), 60);
  }

  function closeSearch() {
    closePanel(searchPanel);
  }

  $('#searchOpen').addEventListener('click', openSearch);
  $('#searchClose').addEventListener('click', closeSearch);
  searchInput.addEventListener('input', () => renderSearch(searchInput.value));
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = $('.search-row', searchResults);
      if (first) first.click();
    }
  });
  searchResults.addEventListener('click', e => {
    const open = e.target.closest('[data-open]');
    if (open) {
      closeSearch();
      setTimeout(() => openModal(open.dataset.open), 160);
      return;
    }
    if (e.target.closest('[data-search-rfq]')) {
      closeSearch();
      setTimeout(openDrawer, 160);
    }
  });
  searchPanel.addEventListener('keydown', e => trapFocus(e, searchPanel, closeSearch));

  $('#priceListLink').addEventListener('click', e => {
    e.preventDefault();
    openDrawer();
  });

  /* ---------------- nav dropdown ---------------- */

  const dropWrap = $('.nav-drop');
  const dropBtn = $('button', dropWrap);

  function openDrop() {
    dropWrap.classList.add('is-open');
    dropBtn.setAttribute('aria-expanded', 'true');
  }
  function closeDrop() {
    dropWrap.classList.remove('is-open');
    dropBtn.setAttribute('aria-expanded', 'false');
  }
  dropBtn.addEventListener('click', () => {
    dropWrap.classList.contains('is-open') ? closeDrop() : openDrop();
  });
  document.addEventListener('click', e => {
    if (!dropWrap.contains(e.target)) closeDrop();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrop();
  });

  /* ---------------- announcement ---------------- */

  const messages = window.matchMedia('(max-width: 680px)').matches
    ? [
        'MOQ 500 pcs · Samples in 7 days',
        '200+ SKUs · 24–48h dispatch · 150+ markets',
        'OEM / ODM from 500 pcs · NMPA-filed'
      ]
    : [
        'Factory direct from Shantou · MOQ 500 pcs · Samples in 7 days',
        '200+ SKUs in stock · Dispatch in 24–48h · Ships to 150+ markets',
        'OEM / ODM from 500 pcs · NMPA-filed formulas · 7-day samples'
      ];
  const announceEl = $('#announceMsg');
  announceEl.textContent = messages[0];
  let announceIndex = 0;
  if (!prefersReduced()) {
    setInterval(() => {
      announceEl.classList.add('is-out');
      setTimeout(() => {
        announceIndex = (announceIndex + 1) % messages.length;
        announceEl.textContent = messages[announceIndex];
        announceEl.classList.remove('is-out');
      }, 320);
    }, 5200);
  }

  /* ---------------- header shadow ---------------- */

  const header = $('#siteHeader');
  const onScrollHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 6);
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------------- reveal + counters + strike ---------------- */

  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced()) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach(el => io.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('in'));
  }

  const counters = $$('.count');
  if (counters.length) {
    const runCount = el => {
      const target = Number(el.dataset.count) || 0;
      if (prefersReduced()) {
        el.textContent = target;
        return;
      }
      const start = performance.now();
      const dur = 1300;
      const tick = now => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) {
      const cio = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            runCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(el => cio.observe(el));
    } else {
      counters.forEach(runCount);
    }
  }

  const strikeEl = $('.strike');
  if (strikeEl) {
    let ticking = false;
    const updateStrike = () => {
      ticking = false;
      const rect = strikeEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh * 0.92 - rect.top) / (vh * 0.42)));
      strikeEl.style.setProperty('--strike', progress.toFixed(3));
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateStrike);
    }, { passive: true });
    window.addEventListener('resize', updateStrike);
    updateStrike();
  }

  /* ---------------- mobile menu ---------------- */

  const burger = $('#drawerOpen');

  function openMobileMenu() {
    // Mobile menu reuses the inquiry drawer's slot? No — build a lightweight sheet.
    let sheet = $('#mobileSheet');
    if (!sheet) {
      sheet = document.createElement('aside');
      sheet.id = 'mobileSheet';
      sheet.className = 'drawer';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-label', 'Menu');
      sheet.innerHTML = `
        <header class="drawer__head">
          <div><p class="eyebrow">Menu</p><h2 style="margin-top:9px">HERORANGE</h2></div>
          <button class="ico-btn" type="button" data-close-sheet aria-label="Close menu"><svg class="ico"><use href="#i-close"/></svg></button>
        </header>
        <nav class="drawer__body" style="font-family:var(--font-mono);font-size:17px;display:flex;flex-direction:column;gap:2px">
          <a class="mobile-link" href="#catalog">Catalog</a>
          <a class="mobile-link" href="#categories">Categories</a>
          <a class="mobile-link" href="#factory">Factory</a>
          <a class="mobile-link" href="#oem">OEM &amp; private label</a>
          <a class="mobile-link" href="#quality">Quality</a>
          <a class="mobile-link" href="#contact">Contact</a>
          <a class="mobile-link" href="${STORE_URL}" target="_blank" rel="noopener">1688 store ↗</a>
        </nav>
        <footer class="drawer__foot">
          <button class="btn btn--primary btn--block" type="button" data-open-rfq-sheet>Open inquiry list</button>
        </footer>`;
      document.body.appendChild(sheet);
      sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMobileMenu()));
      sheet.querySelector('[data-close-sheet]').addEventListener('click', closeMobileMenu);
      sheet.querySelector('[data-open-rfq-sheet]').addEventListener('click', () => {
        closeMobileMenu();
        setTimeout(openDrawer, 120);
      });
      sheet.addEventListener('keydown', e => trapFocus(e, sheet, closeMobileMenu));
    }
    sheet.hidden = false;
    sheet.inert = false;
    showScrim();
    requestAnimationFrame(() => sheet.classList.add('is-open', 'is-mobile'));
    lock(true);
    burger.setAttribute('aria-expanded', 'true');
    openLayer = sheet;
    setTimeout(() => sheet.querySelector('a').focus({ preventScroll: true }), 80);
  }

  function closeMobileMenu() {
    const sheet = $('#mobileSheet');
    if (!sheet) return;
    sheet.classList.remove('is-open');
    sheet.inert = true;
    burger.setAttribute('aria-expanded', 'false');
    if (openLayer === sheet) openLayer = null;
    lock(false);
    hideScrim();
    setTimeout(() => { sheet.hidden = true; }, 380);
    burger.focus({ preventScroll: true });
  }

  burger.addEventListener('click', () => {
    const sheet = $('#mobileSheet');
    if (sheet && sheet.classList.contains('is-open')) closeMobileMenu();
    else openMobileMenu();
  });

  /* ---------------- init ---------------- */

  renderRFQ();
  renderSearch();
  applyFilter('all', false);
})();
