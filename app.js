(function () {
  const cfg = window.JTZ_CONFIG;
  if (!cfg) return;

  const isBn = document.documentElement.lang === 'bn';
  const assetPrefix = isBn ? '../' : '';
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBn = (v) => (isBn ? String(v).replace(/\d/g, (d) => bnDigits[Number(d)]) : String(v));
  const formatBDT = (n) => `৳${toBn(Number(n).toLocaleString('en-IN'))}`;

  function getCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : undefined;
  }

  function makeEventId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function pushDataLayer(eventName, customData = {}, eventId) {
    const map = {
      AddToCart: 'add_to_cart',
      InitiateCheckout: 'begin_checkout',
      Purchase: 'purchase'
    };
    const gaEvent = map[eventName];
    if (!gaEvent) return;
    window.dataLayer = window.dataLayer || [];
    const items = (customData.content_ids || []).map((id) => {
      const p = cfg.products.find((item) => item.id === id);
      return {
        item_id: id,
        item_name: p ? p.shortName : id,
        price: p ? p.price : undefined,
        quantity: quantities[id] || 1
      };
    });
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: gaEvent,
      event_id: eventId,
      ecommerce: {
        currency: customData.currency || 'BDT',
        value: customData.value || 0,
        items
      }
    });
  }

  function trackMetaEvent(eventName, customData = {}, sendServerCapi = true, explicitEventId = null) {
    const eventId = explicitEventId || makeEventId(eventName.toLowerCase());
    pushDataLayer(eventName, customData, eventId);
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, customData, { eventID: eventId });
    }
    if (sendServerCapi && cfg.capiEndpoint) {
      fetch(cfg.capiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          eventName,
          eventId,
          eventSourceUrl: window.location.href,
          value: customData.value,
          currency: customData.currency || 'BDT',
          contentIds: customData.content_ids,
          numItems: customData.num_items,
          fbp: getCookie('_fbp'),
          fbc: getCookie('_fbc')
        })
      }).catch(() => {});
    }
    return eventId;
  }

  if (cfg.metaPixelId && typeof window.fbq === 'function' && cfg.capiEndpoint && window.__jtzPageViewId) {
    fetch(cfg.capiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        eventName: 'PageView',
        eventId: window.__jtzPageViewId,
        eventSourceUrl: window.location.href,
        fbp: getCookie('_fbp'),
        fbc: getCookie('_fbc')
      })
    }).catch(() => {});
  }

  const quantities = {};
  cfg.products.forEach((p, idx) => {
    quantities[p.id] = idx === 0 ? 1 : 0;
  });

  // Scroll Reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  let heroSlide = 0;
  function renderHeroSlider() {
    const host = document.getElementById('hero-slide-content');
    const dotsEl = document.getElementById('hero-dots');
    if (!host || !dotsEl) return;
    const p = cfg.products[heroSlide];
    const title = isBn ? p.heroTitleBn : p.heroTitleEn;
    const sub = isBn ? p.heroSubBn : p.heroSubEn;
    const ctaText = isBn ? `${p.shortName} অর্ডার করুন` : `Order ${p.shortName}`;
    const comboText = isBn ? 'সবগুলো কম্বো (ফ্রি ডেলিভারি)' : 'Combine All 4 (Free Delivery)';

    host.innerHTML = `
      <div>
        <h1 class="hero-title">${title}</h1>
        <p class="hero-sub">
          ${sub}
          <strong style="color:#111;">${formatBDT(p.price)}</strong>
          <span style="text-decoration:line-through;font-size:0.9rem;margin-left:4px;">${formatBDT(p.oldPrice)}</span>
        </p>
        <div class="hero-ctas">
          <button type="button" class="btn-pill btn-cobalt quick-buy-btn" data-id="${p.id}">
            ${ctaText} <i class="fa-solid fa-arrow-right"></i>
          </button>
          <button type="button" id="combo-all-btn" class="btn-pill btn-ghost btn-sm">
            ${comboText}
          </button>
        </div>
        <div class="hero-trust-line">
          <span><i class="fa-solid fa-circle-check"></i> ${isBn ? '১০০% অরিজিনাল' : '100% Original'}</span>
          <span><i class="fa-solid fa-circle-check"></i> ${isBn ? 'আগে পণ্য দেখে পেমেন্ট' : 'Inspect Before Paying'}</span>
          <span><i class="fa-solid fa-circle-check"></i> ${isBn ? '২+ পণ্যে ফ্রি ডেলিভারি' : 'Free Delivery on 2+'}</span>
        </div>
      </div>
      <div class="hero-visual">
        <img src="${assetPrefix}${p.image}" alt="${isBn ? p.nameBn : p.name}" width="720" height="540" fetchpriority="high">
      </div>
    `;

    dotsEl.innerHTML = `
      <div class="hero-quick-tabs">
        ${cfg.products
          .map(
            (item, i) =>
              `<button type="button" class="hero-quick-tab ${i === heroSlide ? 'active' : ''}" data-slide="${i}">${item.shortName} &middot; ${formatBDT(
                item.price
              )}</button>`
          )
          .join('')}
      </div>
    `;
  }
  renderHeroSlider();

  const heroPrevBtn = document.getElementById('hero-prev');
  const heroNextBtn = document.getElementById('hero-next');
  function goHeroSlide(idx) {
    heroSlide = (idx + cfg.products.length) % cfg.products.length;
    renderHeroSlider();
  }
  if (heroPrevBtn) heroPrevBtn.addEventListener('click', () => goHeroSlide(heroSlide - 1));
  if (heroNextBtn) heroNextBtn.addEventListener('click', () => goHeroSlide(heroSlide + 1));

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => goHeroSlide(heroSlide + 1), 5000);
  }

  function renderProductsStrip() {
    const strip = document.getElementById('products-strip');
    if (!strip) return;
    strip.innerHTML = cfg.products
      .map((p) => {
        const inCart = quantities[p.id] > 0;
        const badge = isBn ? p.badgeBn : p.badgeEn;
        const addLabel = isBn ? (inCart ? `যুক্ত (${toBn(quantities[p.id])})` : '+ কম্বো') : inCart ? `Added (${quantities[p.id]})` : '+ Add';
        const orderLabel = isBn ? 'অর্ডার' : 'Order';
        return `
        <article class="product-tile ${inCart ? 'in-cart' : ''}">
          <div class="tile-img-box">
            <span class="tile-badge">${badge}</span>
            <img src="${assetPrefix}${p.image}" alt="${isBn ? p.nameBn : p.name}" width="400" height="400" loading="lazy">
          </div>
          <div class="tile-name">${p.shortName}</div>
          <ul class="tile-specs">
            ${p.specs.slice(0, 4).map((s) => `<li><i class="fa-solid fa-check"></i>${s}</li>`).join('')}
          </ul>
          <div class="tile-price-row">
            <span class="tile-price">${formatBDT(p.price)}</span>
            <span class="tile-old-price">${formatBDT(p.oldPrice)}</span>
          </div>
          <div class="tile-actions">
            <button type="button" class="btn-pill ${inCart ? 'btn-ink' : 'btn-ghost'} btn-sm toggle-cart-btn" data-id="${p.id}">
              ${addLabel}
            </button>
            <button type="button" class="btn-pill btn-volt btn-sm quick-buy-btn" data-id="${p.id}">
              ${orderLabel}
            </button>
          </div>
        </article>
      `;
      })
      .join('');
  }

  function renderVideos() {
    const vGrid = document.getElementById('videos-grid');
    if (!vGrid || !Array.isArray(cfg.videos)) return;
    vGrid.innerHTML = cfg.videos
      .map((v) => {
        const title = isBn ? v.titleBn : v.titleEn;
        return `
      <article class="video-card" data-video-id="${v.id}" tabindex="0" role="button" aria-label="${title}">
        <img src="${assetPrefix}${v.poster}" alt="${title}" class="video-poster" width="500" height="375" loading="lazy">
        <button type="button" class="video-play-btn" aria-label="${isBn ? 'চালান' : 'Play'}">
          <i class="fa-solid fa-play"></i>
        </button>
        <div class="video-meta">
          <span>${v.duration}</span>
          <h3>${title}</h3>
        </div>
      </article>
    `;
      })
      .join('');
  }
  renderVideos();

  const vTrack = document.getElementById('videos-grid');
  const vPrev = document.getElementById('vid-carousel-prev');
  const vNext = document.getElementById('vid-carousel-next');
  function scrollVideoTrack(dir) {
    if (!vTrack) return;
    const card = vTrack.querySelector('.video-card');
    const step = card ? card.getBoundingClientRect().width + 18 : 320;
    vTrack.scrollBy({ left: dir * step, behavior: 'smooth' });
  }
  if (vPrev) vPrev.addEventListener('click', () => scrollVideoTrack(-1));
  if (vNext) vNext.addEventListener('click', () => scrollVideoTrack(1));

  // Video Modal
  const dialog = document.getElementById('pg-dialog');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogBody = document.getElementById('dialog-body');
  let activeVideoIndex = -1;

  function stopVideo() {
    const vid = dialogBody.querySelector('video');
    if (vid) vid.pause();
  }

  function openVideoModal(videoId) {
    const idx = cfg.videos.findIndex((item) => item.id === videoId);
    if (idx === -1) return;
    activeVideoIndex = idx;
    const v = cfg.videos[idx];
    const title = isBn ? v.titleBn : v.titleEn;
    const note = isBn ? v.noteBn : v.noteEn;
    dialogTitle.textContent = title;
    dialogBody.innerHTML = `
      ${
        v.videoUrl
          ? `<video src="${v.videoUrl}" poster="${assetPrefix}${v.poster}" controls autoplay playsinline style="width:100%;max-height:66vh;border-radius:14px;background:#000;"></video>`
          : `<img src="${assetPrefix}${v.poster}" alt="${title}" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;margin-bottom:12px;">
             <div style="background:#f6f5f1;border:1px dashed #111;border-radius:12px;padding:12px;font-size:0.88rem;">
               <strong>${v.duration}:</strong> ${note}. ${isBn ? 'আসল MP4 / R2 URL <code>config.js</code>-এ দিলে এখানে সরাসরি প্লে হবে।' : 'Add your MP4 or Cloudflare R2 URL in <code>config.js</code> to play directly here.'}
             </div>`
      }
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:14px;">
        <button type="button" class="btn-pill btn-ghost btn-sm video-nav-btn" data-dir="prev">
          <i class="fa-solid fa-chevron-left"></i> ${isBn ? 'পূর্ববর্তী' : 'Previous'}
        </button>
        <span style="font-size:0.84rem;font-weight:700;color:#7a7872;">${toBn(idx + 1)} / ${toBn(cfg.videos.length)}</span>
        <button type="button" class="btn-pill btn-volt btn-sm video-nav-btn" data-dir="next">
          ${isBn ? 'পরবর্তী' : 'Next'} <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    `;
    if (!dialog.open) dialog.showModal();
  }

  function stepVideo(dir) {
    if (activeVideoIndex < 0 || !cfg.videos.length) return;
    stopVideo();
    const len = cfg.videos.length;
    const nextIdx = dir === 'prev' ? (activeVideoIndex - 1 + len) % len : (activeVideoIndex + 1) % len;
    openVideoModal(cfg.videos[nextIdx].id);
  }

  document.getElementById('dialog-close').addEventListener('click', () => {
    stopVideo();
    activeVideoIndex = -1;
    dialog.close();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      stopVideo();
      activeVideoIndex = -1;
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    stopVideo();
    activeVideoIndex = -1;
  });
  document.addEventListener('keydown', (e) => {
    if (!dialog.open || activeVideoIndex < 0) return;
    if (e.key === 'ArrowLeft') stepVideo('prev');
    if (e.key === 'ArrowRight') stepVideo('next');
  });

  let touchStartX = 0;
  let touchStartY = 0;
  dialog.addEventListener('touchstart', (e) => {
    if (e.touches.length) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });
  dialog.addEventListener('touchend', (e) => {
    if (!dialog.open || activeVideoIndex < 0 || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
      stepVideo(dx < 0 ? 'next' : 'prev');
    }
  }, { passive: true });

  function renderCheckoutSKUs() {
    const list = document.getElementById('checkout-sku-list');
    if (!list) return;
    list.innerHTML = cfg.products
      .map((p) => {
        const qty = quantities[p.id] || 0;
        return `
        <div class="sku-row ${qty > 0 ? 'is-selected' : ''}">
          <div class="sku-info">
            <img src="${assetPrefix}${p.image}" alt="${isBn ? p.nameBn : p.name}" class="sku-thumb" width="52" height="52" loading="lazy">
            <div>
              <div style="font-weight:700;font-size:0.94rem;">${isBn ? p.nameBn : p.name}</div>
              <div style="font-size:0.84rem;color:#7a7872;">${formatBDT(p.price)}</div>
            </div>
          </div>
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-action="dec" data-id="${p.id}" aria-label="${isBn ? 'কমান' : 'Decrease'}">−</button>
            <span class="qty-val">${toBn(qty)}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${p.id}" aria-label="${isBn ? 'বাড়ান' : 'Increase'}">+</button>
          </div>
        </div>
      `;
      })
      .join('');
  }

  function getSelectedZone() {
    const c = document.querySelector('input[name="zone"]:checked');
    return c ? c.value : 'dhaka';
  }

  function updateAll() {
    renderProductsStrip();
    renderCheckoutSKUs();

    const selected = cfg.products.filter((p) => quantities[p.id] > 0);
    const totalCount = selected.reduce((s, p) => s + quantities[p.id], 0);
    const subtotal = selected.reduce((s, p) => s + p.price * quantities[p.id], 0);
    const isFree = totalCount >= 2;
    const zone = getSelectedZone();
    const baseShip = zone === 'dhaka' ? cfg.shippingInsideDhaka : cfg.shippingOutsideDhaka;
    const shipping = selected.length === 0 ? 0 : isFree ? 0 : baseShip;
    const total = subtotal + shipping;

    document.getElementById('header-count').textContent = toBn(totalCount);
    document.getElementById('combo-pill').innerHTML = isFree
      ? isBn
        ? `<strong>কম্বো আনলকড:</strong> সারা দেশে ফ্রি ডেলিভারি প্রযোজ্য হয়েছে।`
        : `<strong>Combo Unlocked:</strong> Free nationwide delivery applied.`
      : isBn
      ? `আরও ১টি পণ্য যোগ করলে <strong>ফ্রি ডেলিভারি</strong> পাবেন।`
      : `Add 1 more gadget to unlock <strong>Free Delivery</strong>.`;

    document.getElementById('summary-items').innerHTML = selected.length
      ? selected
          .map(
            (p) => `
        <div class="summary-row">
          <span>${p.shortName} &times; ${toBn(quantities[p.id])}</span>
          <strong class="nowrap">${formatBDT(p.price * quantities[p.id])}</strong>
        </div>
      `
          )
          .join('')
      : `<div class="summary-row"><span style="color:#dc2626;">${isBn ? 'কোনো পণ্য নির্বাচন করা হয়নি' : 'No items selected'}</span><span>${formatBDT(0)}</span></div>`;

    document.getElementById('sum-subtotal').textContent = formatBDT(subtotal);
    document.getElementById('sum-shipping').textContent =
      shipping === 0 && subtotal > 0 ? (isBn ? 'ফ্রি ডেলিভারি' : 'Free Delivery') : formatBDT(shipping);
    document.getElementById('sum-total').textContent = formatBDT(total);
    document.getElementById('btn-total').textContent = formatBDT(total);
    document.getElementById('mobile-total').textContent = formatBDT(total);

    document.getElementById('zone-dhaka-fee').textContent = isFree ? (isBn ? 'ফ্রি' : 'Free') : formatBDT(cfg.shippingInsideDhaka);
    document.getElementById('zone-outside-fee').textContent = isFree ? (isBn ? 'ফ্রি' : 'Free') : formatBDT(cfg.shippingOutsideDhaka);

    const waItems = selected.map((p) => `${p.shortName} (x${quantities[p.id]})`).join(', ');
    const waText = isBn
      ? `হ্যালো Jams Tech Zone! আমি অর্ডার করতে চাই:\nপণ্য: ${waItems || 'নির্বাচন করা হয়নি'}\nমোট প্রদেয়: ${formatBDT(total)}`
      : `Hello Jams Tech Zone! I would like to order:\nItems: ${waItems || 'None selected'}\nTotal Payable: ${formatBDT(total)}`;
    document.getElementById('wa-order-btn').href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(waText)}`;

    return { selected, subtotal, shipping, total, zone };
  }

  updateAll();

  document.addEventListener('click', (e) => {
    const dot = e.target.closest('.hero-quick-tab, .hero-dot');
    if (dot) {
      goHeroSlide(Number(dot.dataset.slide));
      return;
    }

    const comboBtn = e.target.closest('#combo-all-btn');
    if (comboBtn) {
      cfg.products.forEach((p) => {
        quantities[p.id] = 1;
      });
      updateAll();
      document.getElementById('checkout-section').scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const vidCard = e.target.closest('.video-card');
    if (vidCard) {
      openVideoModal(vidCard.dataset.videoId);
      return;
    }

    const vidNavBtn = e.target.closest('.video-nav-btn');
    if (vidNavBtn) {
      stepVideo(vidNavBtn.dataset.dir);
      return;
    }

    const toggleBtn = e.target.closest('.toggle-cart-btn');
    if (toggleBtn) {
      const id = toggleBtn.dataset.id;
      quantities[id] = quantities[id] > 0 ? 0 : 1;
      if (quantities[id] > 0) {
        const p = cfg.products.find((item) => item.id === id);
        if (p) trackMetaEvent('AddToCart', { content_ids: [p.id], value: p.price, currency: 'BDT', num_items: 1 });
      }
      updateAll();
      return;
    }

    const quickBtn = e.target.closest('.quick-buy-btn');
    if (quickBtn) {
      const id = quickBtn.dataset.id;
      if (quantities[id] === 0) quantities[id] = 1;
      const state = updateAll();
      trackMetaEvent('InitiateCheckout', {
        content_ids: state.selected.map((i) => i.id),
        value: state.total,
        currency: 'BDT',
        num_items: state.selected.reduce((s, i) => s + quantities[i.id], 0)
      });
      document.getElementById('checkout-section').scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const qtyBtn = e.target.closest('.qty-btn');
    if (qtyBtn) {
      const id = qtyBtn.dataset.id;
      const act = qtyBtn.dataset.action;
      if (act === 'inc') quantities[id] = (quantities[id] || 0) + 1;
      if (act === 'dec' && quantities[id] > 0) quantities[id] -= 1;
      updateAll();
    }
  });

  document.querySelectorAll('input[name="zone"]').forEach((r) => r.addEventListener('change', updateAll));

  const form = document.getElementById('order-form');
  const nameInput = document.getElementById('cust-name');
  const phoneInput = document.getElementById('cust-phone');
  const addressInput = document.getElementById('cust-address');
  const alertBox = document.getElementById('form-alert');

  function validateField(input, errId, checkFn, msg) {
    const errEl = document.getElementById(errId);
    const ok = checkFn(input.value.trim());
    if (!ok) {
      input.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = msg;
      return false;
    }
    input.removeAttribute('aria-invalid');
    if (errEl) errEl.textContent = '';
    return true;
  }

  const isNameOk = (v) => v.length >= 2;
  const isPhoneOk = (v) => /^(?:\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ''));
  const isAddrOk = (v) => v.length >= 8;

  const msgName = isBn ? 'অনুগ্রহ করে আপনার নাম লিখুন।' : 'Please enter your full name.';
  const msgPhone = isBn ? 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (017XXXXXXXX)।' : 'Please enter a valid 11-digit BD mobile number (017XXXXXXXX).';
  const msgAddr = isBn ? 'অনুগ্রহ করে পূর্ণ ঠিকানা লিখুন।' : 'Please enter your full delivery address.';

  let orderSubmitted = false;
  let lastCapturedPhone = '';
  let incompleteTimer = null;

  function sendIncompleteLead(useBeacon = false) {
    if (orderSubmitted || !cfg.incompleteOrderEndpoint) return;
    const phone = phoneInput.value.trim();
    if (!isPhoneOk(phone)) return;
    const normPhone = phone.replace(/[\s-]/g, '');
    if (normPhone === lastCapturedPhone) return;
    if (document.getElementById('bot_check').value) return;

    const { selected, subtotal, shipping, total, zone } = updateAll();
    if (selected.length === 0) return;

    lastCapturedPhone = normPhone;
    const payload = {
      name: nameInput.value.trim(),
      phone,
      address: addressInput.value.trim(),
      zone: zone === 'dhaka' ? (isBn ? 'ঢাকার ভিতরে' : 'Inside Dhaka') : isBn ? 'ঢাকার বাইরে' : 'Outside Dhaka',
      items: selected.map((p) => ({ id: p.id, name: p.shortName, qty: quantities[p.id], price: p.price })),
      subtotal,
      discount: 0,
      shipping,
      total
    };

    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon(cfg.incompleteOrderEndpoint, JSON.stringify(payload));
    } else {
      fetch(cfg.incompleteOrderEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify(payload)
      }).catch(() => {});
    }
  }

  function scheduleIncompleteCapture() {
    if (orderSubmitted) return;
    clearTimeout(incompleteTimer);
    incompleteTimer = setTimeout(() => sendIncompleteLead(false), 8000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendIncompleteLead(true);
  });
  window.addEventListener('pagehide', () => sendIncompleteLead(true));

  nameInput.addEventListener('blur', () => validateField(nameInput, 'err-name', isNameOk, msgName));
  nameInput.addEventListener('input', () => validateField(nameInput, 'err-name', isNameOk, ''));
  phoneInput.addEventListener('blur', () => {
    if (validateField(phoneInput, 'err-phone', isPhoneOk, msgPhone)) scheduleIncompleteCapture();
  });
  phoneInput.addEventListener('input', () => {
    if (isPhoneOk(phoneInput.value.trim())) {
      validateField(phoneInput, 'err-phone', isPhoneOk, '');
      scheduleIncompleteCapture();
    }
  });
  addressInput.addEventListener('blur', () => validateField(addressInput, 'err-address', isAddrOk, msgAddr));
  addressInput.addEventListener('input', () => validateField(addressInput, 'err-address', isAddrOk, ''));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (document.getElementById('bot_check').value) return;

    alertBox.style.display = 'none';
    const { selected, subtotal, shipping, total, zone } = updateAll();

    if (selected.length === 0) {
      alertBox.textContent = isBn ? 'কমপক্ষে একটি পণ্য নির্বাচন করুন।' : 'Please select at least one product.';
      alertBox.style.display = 'block';
      return;
    }

    if (!validateField(nameInput, 'err-name', isNameOk, msgName)) { nameInput.focus(); return; }
    if (!validateField(phoneInput, 'err-phone', isPhoneOk, msgPhone)) { phoneInput.focus(); return; }
    if (!validateField(addressInput, 'err-address', isAddrOk, msgAddr)) { addressInput.focus(); return; }

    orderSubmitted = true;
    clearTimeout(incompleteTimer);
    document.getElementById('submit-order-btn').disabled = true;

    const orderId = 'JTZ-' + Math.floor(100000 + Math.random() * 900000);
    const purchaseEventId = makeEventId('purchase');

    trackMetaEvent(
      'Purchase',
      {
        content_ids: selected.map((p) => p.id),
        value: total,
        currency: 'BDT',
        num_items: selected.reduce((s, p) => s + quantities[p.id], 0)
      },
      false,
      purchaseEventId
    );

    const payload = {
      orderId,
      eventId: purchaseEventId,
      eventSourceUrl: window.location.href,
      fbp: getCookie('_fbp'),
      fbc: getCookie('_fbc'),
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      address: addressInput.value.trim(),
      zone: zone === 'dhaka' ? (isBn ? 'ঢাকার ভিতরে' : 'Inside Dhaka') : isBn ? 'ঢাকার বাইরে' : 'Outside Dhaka',
      items: selected.map((p) => ({ id: p.id, name: p.shortName, qty: quantities[p.id], price: p.price })),
      subtotal,
      discount: 0,
      shipping,
      total
    };

    if (cfg.orderEndpoint) {
      try {
        await fetch(cfg.orderEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Order API error:', err);
      }
    }

    sessionStorage.setItem('jtzOrder', JSON.stringify(payload));
    window.location.href = 'thankyou.html';
  });

  const floatingBtn = document.getElementById('floating-order-btn');
  const checkoutEl = document.getElementById('checkout-section');
  if (floatingBtn && checkoutEl && 'IntersectionObserver' in window) {
    const checkoutObs = new IntersectionObserver(
      (entries) => {
        floatingBtn.classList.toggle('is-hidden', entries[0].isIntersecting);
      },
      { threshold: 0.15 }
    );
    checkoutObs.observe(checkoutEl);
  }
})();
