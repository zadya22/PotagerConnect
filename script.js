document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Smooth scroll for in-page anchors ---------- */
  document.querySelectorAll('[data-scroll]').forEach(link => {
    link.addEventListener('click', e => {
      const url = new URL(link.href, window.location.href);
      if (url.pathname !== window.location.pathname) return; // let real navigation happen
      const target = document.querySelector(url.hash);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
  });

  /* ---------- Cart (shared via localStorage) ---------- */
  const CART_KEY = 'potager_cart';
  const getCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
  const setCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  function updateCartBadge(){
    const n = getCart().length;
    document.querySelectorAll('.cart .badge').forEach(el => {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }
  updateCartBadge();

  // "Commander →" buttons on offres.html: add the offer to cart then go to panier.html
  document.querySelectorAll('[data-add-offer]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const cart = getCart();
      cart.push({
        name: btn.dataset.addOffer,
        price: btn.dataset.price || '',
        id: Date.now()
      });
      setCart(cart);
      updateCartBadge();
      window.location.href = 'panier.html';
    });
  });

  /* ---------- Panier page rendering ---------- */
  const cartList = document.getElementById('cartList');
  if (cartList) {
    function renderCart(){
      const cart = getCart();
      const emptyEl = document.getElementById('cartEmpty');
      const summaryEl = document.getElementById('cartSummary');
      cartList.innerHTML = '';
      if (cart.length === 0) {
        if (emptyEl) emptyEl.style.display = 'block';
        if (summaryEl) summaryEl.style.display = 'none';
        return;
      }
      if (emptyEl) emptyEl.style.display = 'none';
      if (summaryEl) summaryEl.style.display = 'flex';
      cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'card cart-item';
        row.innerHTML = `
          <div>
            <div class="ci-name">${item.name}</div>
            <div class="ci-meta">Offre Potager Connect</div>
          </div>
          <div class="ci-price">${item.price}</div>
          <button class="remove-btn" data-id="${item.id}" type="button">Retirer</button>
        `;
        cartList.appendChild(row);
      });
      cartList.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = Number(btn.dataset.id);
          setCart(getCart().filter(it => it.id !== id));
          updateCartBadge();
          renderCart();
        });
      });
    }
    renderCart();

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        if (getCart().length === 0) return;
        setCart([]);
        updateCartBadge();
        document.getElementById('cartMain').style.display = 'none';
        const confirmCard = document.getElementById('confirmCard');
        if (confirmCard) confirmCard.classList.add('show');
      });
    }
  }

  /* ---------- Login (demo, no real backend) ---------- */
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = 'dashboard.html';
    });
  }

  /* ---------- Paramètres (demo save) ---------- */
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const saved = document.getElementById('settings-saved');
      if (saved) saved.style.display = 'block';
    });
  }

  /* ---------- Generic clickable cards ---------- */
  document.querySelectorAll('[data-link]').forEach(el => {
    el.setAttribute('role', 'link');
    el.setAttribute('tabindex', '0');
    const go = () => {
      const href = el.getAttribute('data-link');
      if (href) window.location.href = href;
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  /* ---------- Active nav highlighting ---------- */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .side-menu a').forEach(a => {
    const href = (a.getAttribute('href') || '').split('#')[0];
    if (href === path) a.classList.add(a.classList.contains('side-link') ? 'active' : 'active');
  });
});
