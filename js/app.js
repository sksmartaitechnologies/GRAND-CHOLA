(function () {
  'use strict';
  const DATA = window.GC_DATA;
  const KEYS = {
    cart: 'gc-cart', menu: 'gc-menu-overrides', reviews: 'gc-reviews', orders: 'gc-orders',
    pending: 'gc-pending-order', promo: 'gc-promo', tables: 'gc-table-statuses',
    bookings: 'gc-bookings', auth: 'gc-auth-session', passwords: 'gc-login-passwords'
  };
  const DEFAULT_TABLES = [
    { id: 'T-01', seats: 2, type: 'ac', image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-02', seats: 4, type: 'ac', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-03', seats: 6, type: 'ac', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-04', seats: 8, type: 'ac', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-05', seats: 4, type: 'ac', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-06', seats: 2, type: 'ac', image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-07', seats: 2, type: 'non-ac', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-08', seats: 4, type: 'non-ac', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-09', seats: 6, type: 'non-ac', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-10', seats: 8, type: 'non-ac', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-11', seats: 4, type: 'non-ac', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=700&q=80' },
    { id: 'T-12', seats: 2, type: 'non-ac', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=700&q=80' }
  ];
  const currency = value => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  const read = (key, fallback) => {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch (error) { console.error(`Unable to read ${key} from localStorage.`, error); return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (error) { console.error(`Unable to save ${key} to localStorage.`, error); return false; }
  };
  const getCart = () => read(KEYS.cart, {});
  const getReviews = () => {
    const reviews = read(KEYS.reviews, DATA.initialReviews);
    return [...DATA.initialReviews.filter(seed => !reviews.some(review => review.id === seed.id)), ...reviews];
  };
  const getOrders = () => read(KEYS.orders, []);
  const getBookings = () => read(KEYS.bookings, []);
  const getTables = () => {
    const statuses = read(KEYS.tables, {});
    return DEFAULT_TABLES.map(table => ({ ...table, status: statuses[table.id] || 'Available' }));
  };
  const getCredentials = () => ({ admin: 'chola@2026', staff: 'staff@2026', ...read(KEYS.passwords, {}) });
  const getMenu = () => {
    const overrides = read(KEYS.menu, {});
    return DATA.items.map(item => ({ ...item, ...(overrides[item.id] || {}) }));
  };
  const getItem = id => getMenu().find(item => item.id === id);
  const cartCount = () => Object.values(getCart()).reduce((sum, qty) => sum + Number(qty || 0), 0);
  const cartTotal = () => Object.entries(getCart()).reduce((sum, [id, qty]) => {
    const item = getItem(id);
    return sum + (item ? item.price * Number(qty || 0) : 0);
  }, 0);
  const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const imageFallback = `onerror="this.onerror=null;this.src='${DATA.fallbackImage}'"`;

  function renderChrome() {
    const page = document.body.dataset.page;
    const activePage = page === 'checkout' ? 'order' : page;
    const header = document.getElementById('site-header');
    const footer = document.getElementById('site-footer');
    if (header) {
      const links = [
        ['home', 'index.html', 'Home'], ['menu', 'menu.html', 'Menu'],
        ['booking', 'booking.html', 'Book a Table'],
        ['order', 'order.html', 'Order &amp; Bill'],
        ['feedback', 'feedback.html', 'Feedback'], ['admin', 'admin.html', 'Admin']
      ];
      header.className = 'site-header';
      header.innerHTML = `<div class="announcement-strip">Open Daily: 11:00 AM – 11:00 PM <span>·</span> Free Delivery above ${currency(499)} <span>·</span> Use Code CHOLA10 for 10% OFF</div><div class="nav-inner"><a class="brand" href="index.html" aria-label="The Grand Chola home"><span class="brand-mark">ச</span><span class="brand-copy"><span class="brand-name">THE GRAND CHOLA</span><span class="brand-tagline">Authentic Tamil Nadu Veg &amp; Non-Veg</span></span></a><nav class="main-nav" id="main-navigation" aria-label="Main navigation">${links.map(([id, href, label]) => `<a class="${activePage === id ? 'current' : ''}" href="${href}"${activePage === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav><div class="header-actions"><a class="header-cart-link" href="order.html" aria-label="View cart, ${cartCount()} items, total ${currency(cartTotal())}">Cart <span class="cart-pill-count" id="cart-count">${cartCount()}</span><span class="cart-pill-total" id="cart-total">${currency(cartTotal())}</span></a><button type="button" class="mobile-menu-button" aria-label="Open navigation menu" aria-controls="main-navigation" aria-expanded="false">☰</button></div></div>`;
      const menuButton = header.querySelector('.mobile-menu-button');
      const nav = header.querySelector('.main-nav');
      const closeMenu = () => {
        nav.classList.remove('is-open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation menu');
        menuButton.textContent = '☰';
      };
      menuButton.addEventListener('click', () => {
        const open = !nav.classList.contains('is-open');
        nav.classList.toggle('is-open', open);
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        menuButton.textContent = open ? 'Close ✕' : '☰';
      });
      nav.addEventListener('click', event => {
        if (event.target.closest('a')) closeMenu();
      });
      document.addEventListener('click', event => {
        if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
      });
      window.addEventListener('resize', () => {
        if (window.innerWidth > 900) closeMenu();
      });
    }
    if (footer) {
      footer.className = 'site-footer';
      footer.innerHTML = `<div class="footer-inner"><div class="footer-main"><div><div class="footer-brand">THE GRAND CHOLA<span>Rooted in Tamil Nadu. Served with warmth.</span></div><p class="footer-bio">Authentic Tamil Nadu veg and non-veg dining, takeaway, family celebrations and banana leaf catering.</p></div><div><h3>Visit us</h3><p>No. 42, Anna Salai / Chola Avenue</p><p>Chennai, Tamil Nadu 600002</p><p>Open daily · 11:00 AM – 11:00 PM</p><p><a href="tel:+914412345678">+91 44 1234 5678</a></p><p><a href="https://wa.me/914412345678">WhatsApp us</a></p></div><div><h3>Explore</h3><div class="footer-links"><a href="index.html">Home</a><a href="menu.html">Menu</a><a href="booking.html">Book a Table</a><a href="order.html">Order &amp; Bill</a><a href="feedback.html">Feedback</a><a href="admin.html">Admin</a></div></div></div><div class="footer-legal"><span>FSSAI Lic. No: 12426000849201</span><span>Tamil Nadu GSTIN: 33AABCT1234F1Z5</span><span>© ${new Date().getFullYear()} The Grand Chola.</span></div></div>`;
    }
  }
  function updateCartBadge() {
    const badge = document.getElementById('cart-count');
    const total = document.getElementById('cart-total');
    if (badge) badge.textContent = cartCount();
    if (total) total.textContent = currency(cartTotal());
    const cartLink = document.querySelector('.header-cart-link');
    if (cartLink) cartLink.setAttribute('aria-label', `View cart, ${cartCount()} items, total ${currency(cartTotal())}`);
    updateMiniCart();
  }
  function updateMiniCart() {
    const bar = document.getElementById('mini-cart');
    if (!bar) return;
    const count = cartCount();
    bar.classList.toggle('hidden', count === 0);
    document.getElementById('mini-cart-count').textContent = count;
    document.getElementById('mini-cart-total').textContent = currency(cartTotal());
  }
  function quantityFor(id) { return Number(getCart()[id] || 0); }
  function setQuantity(id, amount) {
    const cart = getCart();
    const item = getItem(id);
    if (!item || !item.inStock) return;
    if (amount > 0) cart[id] = Math.floor(amount); else delete cart[id];
    if (!write(KEYS.cart, cart)) return;
    updateCartBadge();
    document.dispatchEvent(new CustomEvent('gc-cart-updated'));
  }
  function changeQuantity(id, delta) { setQuantity(id, quantityFor(id) + delta); }

  function dishCard(item) {
    const qty = quantityFor(item.id);
    const action = !item.inStock
      ? `<button class="add-button" type="button" disabled>Sold out</button>`
      : qty
        ? `<div class="mini-stepper"><button class="stepper-button" type="button" data-cart-change="${escapeHtml(item.id)}" data-delta="-1" aria-label="Remove one ${escapeHtml(item.name)}">−</button><span class="stepper-value">${qty}</span><button class="stepper-button" type="button" data-cart-change="${escapeHtml(item.id)}" data-delta="1" aria-label="Add one ${escapeHtml(item.name)}">+</button></div>`
        : `<button class="add-button" type="button" data-cart-change="${escapeHtml(item.id)}" data-delta="1">+ Add to cart</button>`;
    const spice = Number(item.spiceLevel || 0);
    const spiceText = spice ? `${'🌶'.repeat(spice)}${'○'.repeat(3 - spice)}` : 'No chilli';
    return `<article class="dish-card"><div class="dish-image-wrap"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" ${imageFallback}><span class="food-mark ${item.type}" aria-label="${item.type === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}"></span>${!item.inStock ? '<span class="sold-out-badge">Sold out</span>' : ''}</div><div class="dish-content"><span class="dish-category">${escapeHtml(item.category)}</span><div class="dish-title-row"><h3>${escapeHtml(item.name)}</h3><span class="dish-price">${currency(item.price)}</span></div><p class="tamil-name">${escapeHtml(item.tamilName)}</p><p class="dish-description">${escapeHtml(item.description)}</p><div class="dish-meta"><span class="spice-badge" aria-label="${spice ? `Spice level ${spice} of 3` : 'No chilli'}">${spiceText}</span><span class="dish-type-label ${item.type === 'veg' ? 'type-label' : 'type-label non-veg-text'}">${item.type === 'veg' ? 'VEG' : 'NON-VEG'}</span></div><div class="dish-actions">${action}</div></div></article>`;
  }
  function wireCartButtons(container) {
    container.addEventListener('click', event => {
      const button = event.target.closest('[data-cart-change]');
      if (!button) return;
      changeQuantity(button.dataset.cartChange, Number(button.dataset.delta));
    });
  }
  function initHome() {
    const specials = document.getElementById('home-specials');
    if (specials) {
      const order = ['madurai-mutton-biryani', 'royal-veg-thali', 'chettinad-pepper-chicken', 'vanjaram-fish-fry', 'mutton-chukka', 'ghee-roast-dosa'];
      specials.innerHTML = order.map(id => getMenu().find(item => item.id === id)).filter(Boolean).map(dishCard).join('');
      wireCartButtons(specials);
      document.addEventListener('gc-cart-updated', () => {
        specials.innerHTML = order.map(id => getMenu().find(item => item.id === id)).filter(Boolean).map(dishCard).join('');
      });
    }
    renderHomeReviews();
  }
  function renderHomeReviews() {
    const reviews = getReviews().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const average = key => reviews.length ? (reviews.reduce((sum, item) => sum + Number(item[key] || 0), 0) / reviews.length).toFixed(1) : '—';
    [['food', 'home-food-rating'], ['server', 'home-server-rating'], ['hygiene', 'home-hygiene-rating']].forEach(([key, id]) => {
      const score = document.getElementById(id);
      if (score) score.textContent = average(key);
    });
    const feed = document.getElementById('home-reviews');
    if (feed) feed.innerHTML = reviews.slice(0, 3).map(review => `<article class="review-snippet"><p>“${escapeHtml(review.review)}”</p><span>${escapeHtml(review.name)}${review.dish ? ` · ${escapeHtml(review.dish)}` : ''}</span></article>`).join('');
  }
  function initMenu() {
    const grid = document.getElementById('menu-grid');
    if (!grid) return;
    const categoryRoot = document.getElementById('category-filters');
    let activeType = new URLSearchParams(location.search).get('filter') || new URLSearchParams(location.search).get('type');
    if (activeType !== 'veg' && activeType !== 'non-veg') activeType = 'all';
    let activeCategory = 'All categories';
    let activeSpice = 'all';
    categoryRoot.innerHTML = ['All categories', ...DATA.categories].map(category => `<button type="button" class="category-pill ${category === activeCategory ? 'active' : ''}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('');
    const search = document.getElementById('menu-search');
    function render() {
      const term = search.value.trim().toLowerCase();
      const items = getMenu().filter(item => (activeType === 'all' || item.type === activeType) && (activeCategory === 'All categories' || item.category === activeCategory) && (activeSpice === 'all' || Number(item.spiceLevel || 0) === Number(activeSpice)) && (!term || `${item.name} ${item.tamilName} ${item.description}`.toLowerCase().includes(term)));
      document.getElementById('menu-result-count').textContent = `${items.length} ${items.length === 1 ? 'dish' : 'dishes'} to savour`;
      grid.innerHTML = items.length ? items.map(dishCard).join('') : '<div class="empty-state"><span>✦</span><h3>No dishes found</h3><p>Try a different search or filter.</p></div>';
    }
    document.querySelectorAll('[data-type-filter]').forEach(button => button.addEventListener('click', () => {
      activeType = button.dataset.typeFilter;
      document.querySelectorAll('[data-type-filter]').forEach(candidate => candidate.classList.toggle('active', candidate === button));
      render();
    }));
    categoryRoot.addEventListener('click', event => {
      const button = event.target.closest('[data-category]');
      if (!button) return;
      activeCategory = button.dataset.category;
      categoryRoot.querySelectorAll('.category-pill').forEach(pill => pill.classList.toggle('active', pill === button));
      render();
    });
    search.addEventListener('input', render);
    document.getElementById('spice-filter').addEventListener('change', event => { activeSpice = event.target.value; render(); });
    document.querySelector('.combo-grid').addEventListener('click', event => {
      const button = event.target.closest('[data-combo-items]');
      if (!button) return;
      const ids = button.dataset.comboItems.split(',');
      const unavailable = ids.map(getItem).find(item => !item || !item.inStock);
      const message = document.getElementById('combo-message');
      if (unavailable) {
        message.classList.add('error');
        message.textContent = `${unavailable ? unavailable.name : 'A combo dish'} is currently unavailable.`;
        return;
      }
      ids.forEach(id => changeQuantity(id, 1));
      message.classList.remove('error');
      message.textContent = 'Combo items added to your basket.';
    });
    wireCartButtons(grid);
    document.addEventListener('gc-cart-updated', render);
    document.addEventListener('gc-cart-updated', updateMiniCart);
    window.addEventListener('storage', render);
    updateMiniCart();
    render();
  }
  function calculateBill(mode, cart, promoApplied) {
    const items = Object.entries(cart).map(([id, qty]) => ({ item: getItem(id), qty: Number(qty) })).filter(line => line.item && line.qty > 0);
    const subtotal = items.reduce((sum, line) => sum + line.item.price * line.qty, 0);
    const packaging = mode === 'dine-in' ? 0 : (items.length ? 25 : 0);
    const delivery = mode === 'delivery' && items.length && subtotal < 500 ? 40 : 0;
    const discount = promoApplied ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
    const taxable = Math.max(0, subtotal - discount + packaging + delivery);
    const cgst = Math.round(taxable * .025 * 100) / 100;
    const sgst = Math.round(taxable * .025 * 100) / 100;
    return { items, subtotal, packaging, delivery, discount, cgst, sgst, total: taxable + cgst + sgst };
  }
  function billRows(bill) {
    return `<div class="bill-row"><span>Item subtotal</span><strong>${currency(bill.subtotal)}</strong></div>${bill.discount ? `<div class="bill-row discount"><span>CHOLA10 · 10% off</span><strong>−${currency(bill.discount)}</strong></div>` : ''}<div class="bill-row"><span>Packaging charge</span><strong>${currency(bill.packaging)}</strong></div><div class="bill-row"><span>${bill.delivery === 0 && bill.items.length ? 'Delivery fee · free over ₹499' : 'Delivery fee'}</span><strong>${currency(bill.delivery)}</strong></div><div class="bill-row"><span>CGST (2.5%)</span><strong>${currency(bill.cgst)}</strong></div><div class="bill-row"><span>SGST (2.5%)</span><strong>${currency(bill.sgst)}</strong></div><div class="bill-row total"><span>Grand total</span><strong>${currency(bill.total)}</strong></div>`;
  }
  function initOrder() {
    const itemsRoot = document.getElementById('order-items');
    if (!itemsRoot) return;
    const upsellRoot = document.getElementById('meal-upsell-items');
    if (upsellRoot) {
      upsellRoot.innerHTML = ['filter-coffee', 'elaneer-payasam', 'kothu-parotta'].map(id => getItem(id)).filter(Boolean).map(item =>
        `<article class="upsell-card"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" ${imageFallback}><div><strong>${item.id === 'kothu-parotta' ? 'Madurai Chicken Kothu Parotta' : escapeHtml(item.name)}</strong><span>${currency(item.price)}</span></div><button class="add-button" type="button" data-cart-change="${escapeHtml(item.id)}" data-delta="1" ${item.inStock ? '' : 'disabled'}>${item.inStock ? '+ Add' : 'Sold out'}</button></article>`
      ).join('');
      wireCartButtons(upsellRoot);
    }
    let promoApplied = read(KEYS.promo, false);
    let promoNotice = '';
    const radios = Array.from(document.querySelectorAll('[name="order-mode"]'));
    const mode = () => radios.find(radio => radio.checked).value;
    function render() {
      const cart = getCart();
      const bill = calculateBill(mode(), cart, promoApplied);
      itemsRoot.innerHTML = bill.items.map(({ item, qty }) => `<div class="order-line"><span class="order-line-title">${escapeHtml(item.name)}</span><span class="order-line-price">${currency(item.price * qty)}</span><div class="order-line-meta"><span>${currency(item.price)} each</span><div class="line-stepper"><button class="stepper-button" type="button" data-cart-change="${escapeHtml(item.id)}" data-delta="-1" aria-label="Remove one ${escapeHtml(item.name)}">−</button><span class="stepper-value">${qty}</span><button class="stepper-button" type="button" data-cart-change="${escapeHtml(item.id)}" data-delta="1" aria-label="Add one ${escapeHtml(item.name)}">+</button><button class="remove-item" type="button" data-remove="${escapeHtml(item.id)}">Remove</button></div></div></div>`).join('');
      document.getElementById('empty-cart-message').classList.toggle('hidden', bill.items.length > 0);
      document.getElementById('bill-content').classList.toggle('hidden', bill.items.length === 0);
      document.getElementById('bill-breakdown').innerHTML = billRows(bill);
      document.getElementById('location-label').textContent = mode() === 'dine-in' ? 'Table number' : mode() === 'takeaway' ? 'Pickup location / preferred time' : 'Delivery address';
      const locationInput = document.querySelector('[name="location"]');
      locationInput.placeholder = mode() === 'dine-in' ? 'e.g. Table 12' : mode() === 'takeaway' ? 'e.g. Pick up at 7:30 PM' : 'House / street / area';
      const promoMessage = document.getElementById('promo-message');
      promoMessage.classList.toggle('error', !promoApplied && Boolean(promoNotice));
      promoMessage.textContent = promoApplied ? 'CHOLA10 applied — 10% off your food subtotal.' : promoNotice;
      updateCartBadge();
    }
    itemsRoot.addEventListener('click', event => {
      const change = event.target.closest('[data-cart-change]');
      if (change) changeQuantity(change.dataset.cartChange, Number(change.dataset.delta));
      const remove = event.target.closest('[data-remove]');
      if (remove) setQuantity(remove.dataset.remove, 0);
    });
    radios.forEach(radio => radio.addEventListener('change', render));
    document.getElementById('apply-promo').addEventListener('click', () => {
      const input = document.getElementById('promo-code');
      const message = document.getElementById('promo-message');
      if (input.value.trim().toUpperCase() === 'CHOLA10') {
        promoApplied = true; promoNotice = ''; write(KEYS.promo, true); message.classList.remove('error'); message.textContent = 'CHOLA10 applied — 10% off your food subtotal.';
      } else {
        promoApplied = false; promoNotice = 'That code isn’t valid. Try CHOLA10.'; write(KEYS.promo, false); message.classList.add('error'); message.textContent = promoNotice;
      }
      render();
    });
    document.getElementById('proceed-payment').addEventListener('click', () => {
      const form = document.getElementById('customer-form');
      const bill = calculateBill(mode(), getCart(), promoApplied);
      if (!bill.items.length) { document.getElementById('empty-cart-message').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (!form.reportValidity()) return;
      const customer = Object.fromEntries(new FormData(form).entries());
      const pending = { customer, mode: mode(), promoApplied, bill, createdAt: new Date().toISOString() };
      if (!write(KEYS.pending, pending)) {
        document.getElementById('promo-message').classList.add('error');
        document.getElementById('promo-message').textContent = 'Could not save your order. Please check browser storage and try again.';
        return;
      }
      location.href = 'checkout.html';
    });
    document.addEventListener('gc-cart-updated', render);
    render();
  }
  function qrSvg() {
    const cells = [];
    let seed = 2026;
    const size = 25;
    const finder = (x, y, ox, oy) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7 && (x === ox || x === ox + 6 || y === oy || y === oy + 6 || (x >= ox + 2 && x <= ox + 4 && y >= oy + 2 && y <= oy + 4));
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const isFinder = finder(x, y, 0, 0) || finder(x, y, size - 7, 0) || finder(x, y, 0, size - 7);
      seed = (seed * 9301 + 49297) % 233280;
      if (isFinder || seed / 233280 > .51) cells.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#1f2937"/>`);
    }
    return `<svg viewBox="-1 -1 27 27" role="img" aria-label="Simulated UPI QR code"><rect x="-1" y="-1" width="27" height="27" fill="white"/>${cells.join('')}</svg>`;
  }
  function initCheckout() {
    const content = document.getElementById('checkout-content');
    if (!content) return;
    const pending = read(KEYS.pending, null);
    if (!pending) {
      document.querySelector('.checkout-progress').classList.add('hidden');
      content.innerHTML = `<section class="page-intro"><p class="eyebrow">Secure checkout</p><h1>No order <em>to pay.</em></h1><p>Start by choosing your dishes and entering your order details.</p></section><a class="button button-primary" href="menu.html">Browse the menu</a>`;
      return;
    }
    document.querySelectorAll('[data-order-step]').forEach(step => {
      const current = step.dataset.orderStep === '2';
      step.classList.toggle('active', current);
      step.classList.toggle('complete', step.dataset.orderStep === '1');
      if (current) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    document.getElementById('checkout-total').textContent = currency(pending.bill.total);
    document.getElementById('checkout-order-summary').innerHTML = pending.bill.items.map(({ item, qty }) => `<div class="summary-item"><span>${escapeHtml(item.name)} × ${qty}</span><strong>${currency(item.price * qty)}</strong></div>`).join('') + `<div class="summary-item"><span>Packaging &amp; delivery</span><strong>${currency(pending.bill.packaging + pending.bill.delivery)}</strong></div>${pending.bill.discount ? `<div class="summary-item"><span>Promo discount</span><strong>−${currency(pending.bill.discount)}</strong></div>` : ''}<div class="summary-item"><span>GST (CGST + SGST)</span><strong>${currency(pending.bill.cgst + pending.bill.sgst)}</strong></div><div class="summary-total"><span>Total</span><strong>${currency(pending.bill.total)}</strong></div>`;
    document.getElementById('upi-qr').innerHTML = qrSvg();
    let method = 'upi';
    document.querySelectorAll('[data-payment]').forEach(tab => tab.addEventListener('click', () => {
      method = tab.dataset.payment;
      document.querySelectorAll('[data-payment]').forEach(other => {
        const active = other === tab;
        other.classList.toggle('active', active);
        other.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.payment-method').forEach(panel => panel.classList.toggle('hidden', panel.id !== `payment-${method}`));
      document.getElementById('payment-status').textContent = '';
    }));
    document.getElementById('pay-now').addEventListener('click', async event => {
      const status = document.getElementById('payment-status');
      if (method === 'card') {
        const number = document.getElementById('card-number').value.replace(/\s/g, '');
        const expiry = document.getElementById('card-expiry').value.trim();
        const cvv = document.getElementById('card-cvv').value.trim();
        const name = document.getElementById('card-name').value.trim();
        if (!name || !/^\d{12,19}$/.test(number) || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry) || !/^\d{3,4}$/.test(cvv)) {
          status.className = 'payment-status error'; status.textContent = 'Please enter valid demo card details to continue.'; return;
        }
      }
      const button = event.currentTarget;
      button.disabled = true;
      button.innerHTML = '<span class="spinner"></span> Verifying payment...';
      status.className = 'payment-status';
      status.textContent = method === 'cod' ? 'Confirming your cash-on-delivery order...' : 'Verifying your simulated payment securely...';
      await new Promise(resolve => setTimeout(resolve, 2000));
      const now = new Date();
      const random = Math.floor(1000 + Math.random() * 9000);
      const orderId = `#GC-${now.getFullYear()}-${random}`;
      const transactionId = `TXN${now.getTime()}${Math.floor(Math.random() * 90 + 10)}`;
      const order = { ...pending, orderId, transactionId, paymentMethod: method, paymentStatus: method === 'cod' ? 'Cash on delivery' : 'Paid', kitchenStatus: 'Preparing', completedAt: now.toISOString() };
      const orders = getOrders();
      orders.unshift(order);
      if (!write(KEYS.orders, orders)) {
        button.disabled = false; button.textContent = `Pay now ${currency(pending.bill.total)}`;
        status.className = 'payment-status error'; status.textContent = 'Could not save the order. Please check browser storage and try again.'; return;
      }
      write(KEYS.cart, {});
      localStorage.removeItem(KEYS.pending);
      localStorage.removeItem(KEYS.promo);
      updateCartBadge();
      content.classList.add('hidden');
      const receipt = document.getElementById('receipt-section');
      receipt.classList.remove('hidden');
      receipt.innerHTML = renderReceipt(order);
      document.querySelectorAll('[data-order-step]').forEach(step => {
        const complete = Number(step.dataset.orderStep) < 3;
        const current = step.dataset.orderStep === '3';
        step.classList.toggle('complete', complete);
        step.classList.toggle('active', current);
        if (current) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      receipt.querySelector('#print-receipt').addEventListener('click', () => window.print());
    });
  }
  function renderReceipt(order) {
    const date = new Date(order.completedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const b = order.bill;
    return `<div class="receipt-card"><div class="receipt-brand"><span class="receipt-emblem">ச</span><h2>THE GRAND CHOLA</h2><p>Authentic Tamil Nadu Veg &amp; Non-Veg Dining</p><p>No. 42, Anna Salai / Chola Avenue, Chennai, Tamil Nadu 600002</p><p>FSSAI Lic. No: 12426000849201 · GSTIN: 33AABCT1234F1Z5</p></div><h3 class="receipt-title">TAX INVOICE / RECEIPT</h3><div class="receipt-meta"><span>Order ID</span><strong>${escapeHtml(order.orderId)}</strong><span>Date &amp; time</span><strong>${escapeHtml(date)}</strong><span>Guest</span><strong>${escapeHtml(order.customer.name)}</strong><span>Phone</span><strong>${escapeHtml(order.customer.phone)}</strong><span>Order type</span><strong>${escapeHtml(order.mode.replace('-', ' '))}</strong><span>Payment</span><strong>${escapeHtml(order.paymentStatus)} · ${escapeHtml(order.paymentMethod.toUpperCase())}</strong><span>Transaction ID</span><strong>${escapeHtml(order.transactionId)}</strong></div><table class="receipt-table"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>${b.items.map(({ item, qty }) => `<tr><td>${escapeHtml(item.name)}</td><td>${qty}</td><td>${currency(item.price)}</td><td>${currency(item.price * qty)}</td></tr>`).join('')}</tbody></table><div class="receipt-totals">${billRows(b)}</div><p class="receipt-thanks">Thank you for dining with us. வணக்கம்!</p><div class="receipt-actions"><button id="print-receipt" class="button button-primary" type="button">Download / Print Bill</button></div></div>`;
  }
  function initFeedback() {
    const form = document.getElementById('feedback-form');
    if (!form) return;
    const dishSelect = form.elements.dish;
    dishSelect.innerHTML += getMenu().map(item => `<option value="${escapeHtml(item.name)}">${escapeHtml(item.name)}</option>`).join('');
    const dimensions = [['food', 'Food Quality & Taste'], ['server', 'Server & Staff Behaviour'], ['hygiene', 'Cleanliness & Packaging'], ['overall', 'Overall Restaurant Experience']];
    const ratings = {};
    document.getElementById('rating-widgets').innerHTML = dimensions.map(([key, title]) => `<div class="rating-widget"><span>${title}</span><div class="stars" role="group" aria-label="${title} rating">${[1, 2, 3, 4, 5].map(value => `<button type="button" class="star-button" data-rating="${key}" data-value="${value}" aria-label="${value} out of 5 stars">★</button>`).join('')}</div></div>`).join('');
    document.getElementById('rating-widgets').addEventListener('click', event => {
      const star = event.target.closest('[data-rating]');
      if (!star) return;
      const { rating, value } = star.dataset;
      ratings[rating] = Number(value);
      document.querySelectorAll(`[data-rating="${rating}"]`).forEach(button => {
        button.classList.toggle('selected', Number(button.dataset.value) <= ratings[rating]);
        button.setAttribute('aria-pressed', String(Number(button.dataset.value) <= ratings[rating]));
      });
    });
    function render() {
      const reviews = getReviews().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const dims = [['food', 'Food Taste'], ['server', 'Server Behaviour'], ['hygiene', 'Cleanliness'], ['overall', 'Overall experience']];
      document.getElementById('feedback-scoreboard').innerHTML = dims.map(([key, label]) => {
        const average = reviews.length ? (reviews.reduce((sum, item) => sum + Number(item[key] || 0), 0) / reviews.length).toFixed(1) : '—';
        const percentage = reviews.length ? Math.round((Number(average) / 5) * 100) : 0;
        return `<div class="feedback-average"><div class="feedback-average-head"><span>${label}</span><strong>${average}<small>/5</small></strong></div><div class="rating-meter"><span style="width:${percentage}%"></span></div></div>`;
      }).join('');
      const breakdown = document.getElementById('rating-breakdown');
      if (breakdown) {
        breakdown.innerHTML = `<h3>Overall rating breakdown</h3>${[5, 4, 3, 2, 1].map(stars => {
          const count = reviews.filter(review => Number(review.overall) === stars).length;
          const percentage = reviews.length ? Math.round(count / reviews.length * 100) : 0;
          return `<div class="rating-breakdown-row"><span>${stars} ★</span><span class="rating-breakdown-track"><i style="width:${percentage}%"></i></span><small>${count}</small></div>`;
        }).join('')}`;
      }
      const feed = document.getElementById('feedback-feed');
      feed.innerHTML = reviews.length ? reviews.map(review => {
        const dish = getMenu().find(item => item.name === review.dish);
        const thumbnail = dish ? `<img src="${escapeHtml(dish.image)}" alt="${escapeHtml(dish.name)}" loading="lazy" ${imageFallback}>` : '<span class="review-dish-placeholder">✦</span>';
        return `<article class="review-card"><div class="review-card-top"><div class="score-stars">${'★'.repeat(Math.max(0, Math.min(5, Number(review.overall) || 0)))}${'☆'.repeat(5 - Math.max(0, Math.min(5, Number(review.overall) || 0)))}</div><span class="verified-badge ${review.verified ? '' : 'unverified'}">${review.verified ? '✓ Verified guest' : 'Guest review'}</span></div><blockquote>“${escapeHtml(review.review)}”</blockquote><footer class="review-card-footer">${thumbnail}<span><strong>${escapeHtml(review.name)}</strong><small>${escapeHtml(review.dish || 'Guest review')}</small></span></footer></article>`;
      }).join('') : '<p class="no-reviews">No reviews yet. Be the first to share your experience.</p>';
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      const message = document.getElementById('feedback-message');
      const missing = dimensions.find(([key]) => !ratings[key]);
      if (missing) { message.classList.add('error'); message.textContent = `Please rate ${missing[1].toLowerCase()} before submitting.`; return; }
      const values = Object.fromEntries(new FormData(form).entries());
      const name = values.name.trim();
      const verified = getOrders().some(order => order.customer.name.trim().toLowerCase() === name.toLowerCase() && (!values.dish || order.bill.items.some(line => line.item.name === values.dish)));
      const review = { id: `review-${Date.now()}`, name, dish: values.dish, review: values.review.trim(), ...ratings, verified, createdAt: new Date().toISOString() };
      const reviews = getReviews();
      reviews.unshift(review);
      if (!write(KEYS.reviews, reviews)) { message.classList.add('error'); message.textContent = 'Could not save your feedback. Please check browser storage and try again.'; return; }
      message.classList.remove('error'); message.textContent = 'Thank you — your feedback has been added.';
      form.reset();
      Object.keys(ratings).forEach(key => delete ratings[key]);
      document.querySelectorAll('.star-button').forEach(button => { button.classList.remove('selected'); button.setAttribute('aria-pressed', 'false'); });
      render();
    });
    render();
  }
  function initBooking() {
    const form = document.getElementById('reservation-form');
    if (!form) return;
    const grid = document.getElementById('tables-grid');
    const today = new Date();
    const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    form.elements.date.min = localToday;
    let activeFilter = 'all';
    const capacityText = table => table.seats === 8 ? '8 Seats Family Table' : `${table.seats} Seats`;
    const environmentText = table => table.type === 'ac' ? 'AC Hall' : 'Non-AC Hall';
    function renderTables() {
      const tables = getTables().filter(table => activeFilter === 'all' || table.type === activeFilter);
      grid.innerHTML = tables.map(table => {
        const booked = table.status === 'Booked';
        return `<article class="table-card ${table.type} ${booked ? 'is-booked' : ''}"><div class="table-photo"><img src="${escapeHtml(table.image)}" alt="${escapeHtml(`${environmentText(table)} ${capacityText(table)}`)}" loading="lazy" ${imageFallback}><span class="environment-badge ${table.type}">${table.type === 'ac' ? 'AC Hall' : 'Non-AC Hall'}</span><span class="table-capacity">👥 ${escapeHtml(capacityText(table))}</span></div><div class="table-card-content"><div class="table-card-top"><span class="table-number">Table ${escapeHtml(table.id)}</span><span class="table-status ${booked ? 'booked' : ''}"><i></i>${booked ? 'Booked' : 'Available'}</span></div><div class="table-card-bottom"><button class="button ${booked ? 'button-disabled' : 'button-gold'}" type="button" data-book-table="${escapeHtml(table.id)}" ${booked ? 'disabled' : ''}>${booked ? 'Currently booked' : 'Click to Book Table'}</button></div></div></article>`;
      }).join('');
    }
    document.getElementById('table-filters').addEventListener('click', event => {
      const button = event.target.closest('[data-table-filter]');
      if (!button) return;
      activeFilter = button.dataset.tableFilter;
      document.querySelectorAll('[data-table-filter]').forEach(filter => filter.classList.toggle('active', filter === button));
      renderTables();
    });
    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-book-table]');
      if (!button) return;
      const table = getTables().find(item => item.id === button.dataset.bookTable);
      if (!table || table.status !== 'Available') { renderTables(); return; }
      form.elements.tableId.value = table.id;
      form.elements.tableNumber.value = `Table ${table.id}`;
      form.elements.seats.value = capacityText(table);
      form.elements.environment.value = environmentText(table);
      document.getElementById('booking-form-message').textContent = '';
      document.getElementById('reservation-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
      form.elements.name.focus({ preventScroll: true });
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const message = document.getElementById('booking-form-message');
      const tableId = form.elements.tableId.value;
      const currentTables = getTables();
      const table = currentTables.find(item => item.id === tableId);
      if (!tableId || !table) { message.classList.add('error'); message.textContent = 'Please choose an available table above.'; return; }
      if (table.status !== 'Available') { message.classList.add('error'); message.textContent = 'That table has just been booked. Please choose another available table.'; renderTables(); return; }
      const values = Object.fromEntries(new FormData(form).entries());
      const booking = {
        id: `GC-RES-${Date.now()}`, tableId, tableNumber: values.tableNumber, seats: values.seats,
        environment: values.environment, name: values.name.trim(), phone: values.phone.trim(),
        date: values.date, time: values.time, notes: values.notes.trim(), status: 'Confirmed',
        createdAt: new Date().toISOString()
      };
      const statuses = read(KEYS.tables, {});
      statuses[tableId] = 'Booked';
      if (!write(KEYS.tables, statuses)) {
        message.classList.add('error'); message.textContent = 'Could not reserve the table. Please check browser storage and try again.'; return;
      }
      const bookings = getBookings();
      bookings.unshift(booking);
      if (!write(KEYS.bookings, bookings)) {
        delete statuses[tableId];
        if (!write(KEYS.tables, statuses)) console.error('Unable to roll back table status after a reservation save failure.');
        message.classList.add('error'); message.textContent = 'Could not save your reservation. Please check browser storage and try again.'; return;
      }
      message.classList.remove('error');
      message.textContent = '';
      renderTables();
      document.dispatchEvent(new CustomEvent('gc-bookings-updated'));
      document.getElementById('booking-confirmation-summary').innerHTML = `<span><b>Guest</b>${escapeHtml(booking.name)}</span><span><b>Table</b>${escapeHtml(booking.tableNumber)} · ${escapeHtml(booking.seats)}</span><span><b>Dining area</b>${escapeHtml(booking.environment)}</span><span><b>Date &amp; time</b>${escapeHtml(booking.date)} · ${escapeHtml(booking.time)}</span>`;
      const modal = document.getElementById('booking-modal');
      modal.classList.remove('hidden');
      document.getElementById('booking-done').focus();
      form.reset();
      form.elements.date.min = localToday;
    });
    const closeModal = () => {
      document.getElementById('booking-modal').classList.add('hidden');
      document.getElementById('table-selector').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.getElementById('booking-done').addEventListener('click', closeModal);
    document.getElementById('booking-modal').addEventListener('click', event => {
      if (event.target.id === 'booking-modal') closeModal();
    });
    window.addEventListener('storage', event => {
      if (event.key === KEYS.tables) renderTables();
    });
    document.addEventListener('gc-bookings-updated', renderTables);
    renderTables();
  }

  function renderAdminLogin(role, recovery, statusText, isError) {
    const root = document.getElementById('admin-auth-root');
    if (!root) return;
    const selectedRole = role || 'admin';
    root.innerHTML = `<section class="admin-login-wrap"><div class="admin-login-card">${recovery ? `<p class="eyebrow">THE GRAND CHOLA · MANAGEMENT</p><h1>Reset your password</h1><p class="login-subtitle">Verify your account and choose a new password.</p><form id="recovery-form" class="login-form"><label class="field"><span>Username</span><input name="username" autocomplete="username" required placeholder="admin or staff"></label><label class="field"><span>Verification code</span><input name="otp" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required placeholder="4-digit verification code"></label><label class="field"><span>New password</span><input name="newPassword" type="password" minlength="6" required placeholder="At least 6 characters"></label><button class="button button-gold button-wide" type="submit">Save new password</button><button class="text-button" type="button" data-auth-back>← Back to sign in</button></form>` : `<div class="role-tabs" role="tablist" aria-label="Login role"><button type="button" class="${selectedRole === 'admin' ? 'active' : ''}" data-role="admin" role="tab" aria-selected="${selectedRole === 'admin'}">Admin Login</button><button type="button" class="${selectedRole === 'staff' ? 'active' : ''}" data-role="staff" role="tab" aria-selected="${selectedRole === 'staff'}">Staff Login</button></div><form id="login-form" class="login-form" data-login-role="${selectedRole}"><label class="field"><span>Username</span><input name="username" autocomplete="username" required placeholder="${selectedRole}"></label><label class="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required placeholder="Enter your password"></label><button class="button button-gold button-wide" type="submit">Sign In <span>→</span></button><div class="login-options"><button class="text-button" type="button" data-forgot>Forgot Password?</button></div></form>`}<p class="auth-message ${isError ? 'error' : ''}" aria-live="polite">${escapeHtml(statusText || '')}</p></div></section>`;
    root.querySelectorAll('[data-role]').forEach(button => button.addEventListener('click', () => renderAdminLogin(button.dataset.role, false, '', false)));
    const forgot = root.querySelector('[data-forgot]');
    if (forgot) forgot.addEventListener('click', () => renderAdminLogin(selectedRole, true, '', false));
    const back = root.querySelector('[data-auth-back]');
    if (back) back.addEventListener('click', () => renderAdminLogin(selectedRole, false, '', false));
    const login = root.querySelector('#login-form');
    if (login) login.addEventListener('submit', event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(login).entries());
      const credentials = getCredentials();
      if (String(values.username).trim().toLowerCase() !== selectedRole || values.password !== credentials[selectedRole]) {
        renderAdminLogin(selectedRole, false, 'Username or password is incorrect.', true); return;
      }
      if (!write(KEYS.auth, { role: selectedRole, signedInAt: new Date().toISOString() })) {
        renderAdminLogin(selectedRole, false, 'Could not save your session in browser storage.', true); return;
      }
      showAdminDashboard(selectedRole);
    });
    const recoveryForm = root.querySelector('#recovery-form');
    if (recoveryForm) recoveryForm.addEventListener('submit', event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(recoveryForm).entries());
      const username = String(values.username).trim().toLowerCase();
      if (!['admin', 'staff'].includes(username) || values.otp !== '1234' || String(values.newPassword).length < 6) {
        renderAdminLogin(selectedRole, true, 'We could not verify those details. Please try again.', true); return;
      }
      const saved = read(KEYS.passwords, {});
      if (!write(KEYS.passwords, { ...saved, [username]: values.newPassword })) {
        renderAdminLogin(selectedRole, true, 'Could not save the password in browser storage.', true); return;
      }
      renderAdminLogin(username, false, 'Password updated. Sign in with your new password.', false);
    });
  }

  function adminMenuRows() {
    return getMenu().map(item => `<tr><td>${escapeHtml(item.name)}</td><td><span class="type-label ${item.type === 'non-veg' ? 'non-veg-text' : ''}">${item.type === 'veg' ? 'Veg' : 'Non-veg'}</span></td><td><label class="stock-toggle"><input type="checkbox" data-stock="${escapeHtml(item.id)}" ${item.inStock ? 'checked' : ''} aria-label="Toggle stock for ${escapeHtml(item.name)}"><span class="stock-slider"></span></label><span class="stock-label">${item.inStock ? 'In stock' : 'Sold out'}</span></td><td><input class="price-editor" type="number" min="1" step="1" value="${Number(item.price)}" data-price="${escapeHtml(item.id)}" aria-label="Price for ${escapeHtml(item.name)}"></td><td><button class="save-price" type="button" data-save-price="${escapeHtml(item.id)}">Save</button></td></tr>`).join('');
  }

  function adminDashboardMarkup(role) {
    const orders = getOrders();
    const reviews = getReviews();
    const bookings = getBookings();
    const revenue = orders.reduce((sum, order) => sum + Number(order.bill.total || 0), 0);
    const avg = key => reviews.length ? (reviews.reduce((sum, review) => sum + Number(review[key] || 0), 0) / reviews.length).toFixed(1) : '—';
    const currentTables = getTables();
    if (role === 'admin') {
      return `<div class="admin-dashboard-head"><div><p class="eyebrow">THE GRAND CHOLA · MANAGEMENT</p><h1>Admin <em>Dashboard.</em></h1><p>Welcome to your restaurant operations overview.</p></div><button class="button button-outline" type="button" data-logout>Logout</button></div><section class="kpi-grid"><article class="kpi-card"><span>Total revenue</span><strong>${currency(revenue)}</strong></article><article class="kpi-card"><span>Online orders</span><strong>${orders.length}</strong></article><article class="kpi-card"><span>Reserved tables</span><strong>${currentTables.filter(table => table.status === 'Booked').length}</strong></article><article class="kpi-card"><span>Avg food &amp; server rating</span><strong>${avg('food')} / ${avg('server')}<small>/5</small></strong></article></section><section class="panel admin-section"><div class="section-heading admin-heading"><div><p class="eyebrow">Live controls</p><h2>Menu stock &amp; <em>pricing.</em></h2></div></div><div class="table-wrap"><table class="admin-table"><thead><tr><th>Dish</th><th>Type</th><th>Stock</th><th>Price (₹)</th><th>Update</th></tr></thead><tbody>${adminMenuRows()}</tbody></table></div></section><div class="admin-lower-grid"><section class="panel admin-section"><div class="section-heading admin-heading"><div><p class="eyebrow">Order activity</p><h2>Online <em>orders.</em></h2></div></div><div class="table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Guest</th><th>Mode</th><th>Status</th><th>Total</th></tr></thead><tbody>${orders.slice(0, 12).map(order => `<tr><td>${escapeHtml(order.orderId)}</td><td>${escapeHtml(order.customer.name)}</td><td>${escapeHtml(order.mode.replace('-', ' '))}</td><td>${escapeHtml(order.kitchenStatus || 'Preparing')}</td><td>${currency(order.bill.total)}</td></tr>`).join('')}</tbody></table></div><p class="muted">${orders.length ? '' : 'No online orders yet.'}</p></section><section class="panel admin-section"><div class="section-heading admin-heading"><div><p class="eyebrow">Table bookings</p><h2>Reservations <em>log.</em></h2></div></div><div class="table-wrap"><table class="admin-table"><thead><tr><th>Guest</th><th>Table</th><th>Area</th><th>Date / time</th></tr></thead><tbody>${bookings.slice(0, 12).map(booking => `<tr><td>${escapeHtml(booking.name)}</td><td>${escapeHtml(booking.tableNumber)}</td><td>${escapeHtml(booking.environment)}</td><td>${escapeHtml(booking.date)} · ${escapeHtml(booking.time)}</td></tr>`).join('')}</tbody></table></div><p class="muted">${bookings.length ? '' : 'No table reservations yet.'}</p></section></div><section class="panel admin-section"><div class="section-heading admin-heading"><div><p class="eyebrow">Guest voices</p><h2>Customer feedback <em>log.</em></h2></div></div><div class="admin-feedback-log">${reviews.slice(0, 16).map(review => `<article class="admin-feedback-item"><strong>${escapeHtml(review.name)} · ${escapeHtml(review.overall)}/5 overall</strong><p>${escapeHtml(review.review)}</p><small>${review.verified ? 'Verified guest · ' : 'Guest review · '}Food ${escapeHtml(review.food)}/5 · Server ${escapeHtml(review.server)}/5 · Cleanliness ${escapeHtml(review.hygiene)}/5${review.dish ? ` · ${escapeHtml(review.dish)}` : ''}</small></article>`).join('') || '<p class="muted">No guest feedback yet.</p>'}</div></section>`;
    }
    return `<div class="admin-dashboard-head"><div><p class="eyebrow">THE GRAND CHOLA · SERVICE DESK</p><h1>Staff <em>Dashboard.</em></h1><p>Kitchen queue, dining room and menu availability.</p></div><button class="button button-outline" type="button" data-logout>Logout</button></div><section class="panel admin-section"><div class="section-heading admin-heading"><div><p class="eyebrow">Live kitchen queue</p><h2>Active kitchen <em>orders.</em></h2></div></div><div class="staff-order-queue">${orders.filter(order => (order.kitchenStatus || 'Preparing') !== 'Delivered').map(order => `<article class="staff-order-card"><div><strong>${escapeHtml(order.orderId)} · ${escapeHtml(order.customer.name)}</strong><p>${order.bill.items.map(line => `${escapeHtml(line.item.name)} × ${line.qty}`).join(' · ')}</p><span>${escapeHtml(order.mode.replace('-', ' '))} · <b>${escapeHtml(order.kitchenStatus || 'Preparing')}</b></span></div><button class="button button-gold" type="button" data-order-advance="${escapeHtml(order.orderId)}">${(order.kitchenStatus || 'Preparing') === 'Preparing' ? 'Mark Ready' : 'Mark Delivered'}</button></article>`).join('') || '<p class="muted">No active kitchen orders right now.</p>'}</div></section><div class="admin-lower-grid"><section class="panel admin-section"><div class="section-heading admin-heading"><div><p class="eyebrow">Dining room</p><h2>AC / Non-AC table <em>status.</em></h2></div></div><div class="staff-table-manager">${currentTables.map(table => `<article class="staff-table-row"><span><strong>Table ${escapeHtml(table.id)}</strong><small>${table.type === 'ac' ? 'AC Hall' : 'Non-AC Hall'} · ${table.seats} seats</small></span><span class="table-status ${table.status === 'Booked' ? 'booked' : ''}"><i></i>${escapeHtml(table.status)}</span><button type="button" class="button button-small button-outline" data-staff-table-toggle="${escapeHtml(table.id)}">${table.status === 'Booked' ? 'Set Available' : 'Set Booked'}</button></article>`).join('')}</div></section><section class="panel admin-section"><div class="section-heading admin-heading"><div><p class="eyebrow">Kitchen inventory</p><h2>Quick out-of-stock <em>toggle.</em></h2></div></div><div class="staff-stock-list">${getMenu().map(item => `<label class="staff-stock-row"><span>${escapeHtml(item.name)}</span><span><input type="checkbox" data-stock="${escapeHtml(item.id)}" ${item.inStock ? 'checked' : ''}> <small>${item.inStock ? 'In stock' : 'Sold out'}</small></span></label>`).join('')}</div></section></div>`;
  }

  function renderAdminAnalytics(content) {
    const orders = getOrders();
    const today = new Date().toDateString();
    const dailyRevenue = orders.filter(order => new Date(order.completedAt).toDateString() === today)
      .reduce((sum, order) => sum + Number(order.bill.total || 0), 0);
    const averageOrder = orders.length
      ? orders.reduce((sum, order) => sum + Number(order.bill.total || 0), 0) / orders.length
      : 0;
    const sales = orders.reduce((totals, order) => {
      order.bill.items.forEach(line => {
        const name = line.item.name;
        totals[name] = (totals[name] || 0) + Number(line.qty || 0);
      });
      return totals;
    }, {});
    const sellers = Object.entries(sales).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const highest = sellers.length ? sellers[0][1] : 0;
    const kpis = content.querySelector('.kpi-grid');
    if (kpis) {
      kpis.insertAdjacentHTML('beforeend', `<article class="kpi-card"><span>Revenue today</span><strong>${currency(dailyRevenue)}</strong></article><article class="kpi-card"><span>Average order value</span><strong>${currency(averageOrder)}</strong></article>`);
    }
    const stockSection = content.querySelector('.admin-section');
    if (stockSection) {
      const rows = sellers.length
        ? sellers.map(([name, quantity]) => `<li><span>${escapeHtml(name)}</span><div class="top-seller-meter"><i style="width:${Math.round(quantity / highest * 100)}%"></i></div><strong>${quantity} sold</strong></li>`).join('')
        : '<li class="top-seller-empty">Top-selling dishes will appear as orders are placed.</li>';
      stockSection.insertAdjacentHTML('beforebegin', `<section class="panel admin-section top-sellers"><div class="section-heading admin-heading"><div><p class="eyebrow">Menu analytics</p><h2>Top-selling <em>dishes.</em></h2></div></div><ol>${rows}</ol></section>`);
    }
  }

  function showAdminDashboard(role) {
    document.getElementById('admin-auth-root').classList.add('hidden');
    const dashboard = document.getElementById('admin-dashboard-root');
    dashboard.classList.remove('hidden');
    const content = document.getElementById('admin-dashboard-content');
    content.innerHTML = adminDashboardMarkup(role);
    if (role === 'admin') renderAdminAnalytics(content);
    if (dashboard.dataset.bound === 'true') return;
    dashboard.dataset.bound = 'true';
    dashboard.addEventListener('click', event => {
      if (event.target.closest('[data-logout]')) {
        localStorage.removeItem(KEYS.auth);
        document.getElementById('admin-dashboard-root').classList.add('hidden');
        renderAdminLogin('admin', false, 'You have been signed out.', false);
        return;
      }
      const save = event.target.closest('[data-save-price]');
      if (save) {
        const id = save.dataset.savePrice;
        const input = content.querySelector(`[data-price="${id}"]`);
        const price = Number(input.value);
        if (!Number.isFinite(price) || price < 1) {
          input.setCustomValidity('Enter a price of at least ₹1.');
          input.reportValidity();
          input.addEventListener('input', () => input.setCustomValidity(''), { once: true });
          return;
        }
        const overrides = read(KEYS.menu, {});
        overrides[id] = { ...(overrides[id] || {}), price: Math.round(price) };
        if (!write(KEYS.menu, overrides)) return;
        renderDashboardContent(role);
        return;
      }
      const advance = event.target.closest('[data-order-advance]');
      if (advance) {
        const orders = getOrders();
        const order = orders.find(item => item.orderId === advance.dataset.orderAdvance);
        if (!order) return;
        order.kitchenStatus = (order.kitchenStatus || 'Preparing') === 'Preparing' ? 'Ready' : 'Delivered';
        if (write(KEYS.orders, orders)) renderDashboardContent(role);
        return;
      }
      const tableToggle = event.target.closest('[data-staff-table-toggle]');
      if (tableToggle) {
        const statuses = read(KEYS.tables, {});
        statuses[tableToggle.dataset.staffTableToggle] = statuses[tableToggle.dataset.staffTableToggle] === 'Booked' ? 'Available' : 'Booked';
        if (write(KEYS.tables, statuses)) renderDashboardContent(role);
      }
    });
    dashboard.addEventListener('change', event => {
      const toggle = event.target.closest('[data-stock]');
      if (!toggle) return;
      const overrides = read(KEYS.menu, {});
      overrides[toggle.dataset.stock] = { ...(overrides[toggle.dataset.stock] || {}), inStock: toggle.checked };
      if (write(KEYS.menu, overrides)) renderDashboardContent(role);
      else toggle.checked = !toggle.checked;
    });
  }

  function renderDashboardContent(role) {
    const content = document.getElementById('admin-dashboard-content');
    if (content) {
      content.innerHTML = adminDashboardMarkup(role);
      if (role === 'admin') renderAdminAnalytics(content);
    }
  }

  function initAdmin() {
    const authRoot = document.getElementById('admin-auth-root');
    if (!authRoot) return;
    const session = read(KEYS.auth, null);
    if (session && ['admin', 'staff'].includes(session.role)) showAdminDashboard(session.role);
    else renderAdminLogin('admin', false, '', false);
  }
  renderChrome();
  const page = document.body.dataset.page;
  if (page === 'home') initHome();
  if (page === 'menu') initMenu();
  if (page === 'order') initOrder();
  if (page === 'booking') initBooking();
  if (page === 'checkout') initCheckout();
  if (page === 'feedback') initFeedback();
  if (page === 'admin') initAdmin();
}());
