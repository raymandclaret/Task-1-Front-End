/**
 * ShopEase - E-commerce storefront interactivity
 * Handles: product catalog rendering, filtering/sorting/search,
 * cart management (with localStorage), drawer UI, newsletter form, and toasts.
 */
(() => {
  'use strict';

  // --------------------------------------------------
  // Data
  // --------------------------------------------------
  const PRODUCTS = [
    {
      id: 'p1',
      name: 'Minimal Wrist Watch',
      category: 'accessories',
      price: 129,
      originalPrice: 159,
      rating: 4.8,
      reviews: 124,
      badge: 'Bestseller',
      description: 'Clean dial with a genuine leather strap.',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      alt: 'Minimalist wrist watch with white face'
    },
    {
      id: 'p2',
      name: 'Wireless Headphones',
      category: 'tech',
      price: 89,
      originalPrice: null,
      rating: 4.7,
      reviews: 89,
      badge: 'New',
      description: 'Immersive sound with all-day comfort.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      alt: 'Yellow wireless headphones on yellow background'
    },
    {
      id: 'p3',
      name: 'Canvas Tote Bag',
      category: 'fashion',
      price: 34,
      originalPrice: null,
      rating: 4.6,
      reviews: 56,
      badge: null,
      description: 'Durable everyday carry with roomy pockets.',
      image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
      alt: 'Canvas tote bag on a table'
    },
    {
      id: 'p4',
      name: 'Ceramic Mug Set',
      category: 'home',
      price: 28,
      originalPrice: 36,
      rating: 4.9,
      reviews: 203,
      badge: 'Popular',
      description: 'Set of two handcrafted ceramic mugs.',
      image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
      alt: 'Two ceramic coffee mugs'
    },
    {
      id: 'p5',
      name: 'Sunglasses',
      category: 'accessories',
      price: 59,
      originalPrice: null,
      rating: 4.5,
      reviews: 41,
      badge: null,
      description: 'UV protection with a timeless frame.',
      image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
      alt: 'Black sunglasses on yellow background'
    },
    {
      id: 'p6',
      name: 'Smart Speaker',
      category: 'tech',
      price: 69,
      originalPrice: 89,
      rating: 4.4,
      reviews: 67,
      badge: 'Sale',
      description: 'Rich sound with voice assistant built in.',
      image: 'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=800&q=80',
      alt: 'Compact smart speaker on a shelf'
    },
    {
      id: 'p7',
      name: 'Linen Throw Pillow',
      category: 'home',
      price: 42,
      originalPrice: null,
      rating: 4.7,
      reviews: 38,
      badge: null,
      description: 'Soft linen cover for a cozy, relaxed look.',
      image: 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?auto=format&fit=crop&w=800&q=80',
      alt: 'Linen throw pillow on a sofa'
    },
    {
      id: 'p8',
      name: 'Leather Sneakers',
      category: 'fashion',
      price: 98,
      originalPrice: null,
      rating: 4.8,
      reviews: 152,
      badge: 'Bestseller',
      description: 'Classic low-top sneakers in genuine leather.',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      alt: 'Red leather sneaker on white background'
    }
  ];

  const STORAGE_KEY = 'shopease_cart';
  const SHIPPING_THRESHOLD = 50;

  // --------------------------------------------------
  // State
  // --------------------------------------------------
  const state = {
    category: 'all',
    search: '',
    sort: 'featured',
    cart: loadCart()
  };

  // --------------------------------------------------
  // Elements
  // --------------------------------------------------
  const productGrid = document.getElementById('productGrid');
  const resultsCount = document.getElementById('resultsCount');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-category]'));
  const sortSelect = document.getElementById('sortSelect');
  const searchToggle = document.getElementById('searchToggle');
  const searchBar = document.getElementById('searchBar');
  const searchInput = document.getElementById('searchInput');

  const cartToggle = document.getElementById('cartToggle');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  const cartItemsEl = document.getElementById('cartItems');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartBadge = document.getElementById('cartBadge');
  const cartShippingNote = document.getElementById('cartShippingNote');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const continueShopping = document.getElementById('continueShopping');

  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterMessage = document.getElementById('newsletterMessage');

  const toastEl = document.getElementById('toast');
  const footerYear = document.getElementById('footerYear');

  // --------------------------------------------------
  // Utilities
  // --------------------------------------------------
  function formatPrice(amount) {
    return '$' + Number(amount).toFixed(2);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getProductById(id) {
    return PRODUCTS.find(p => p.id === id) || null;
  }

  function getCartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartSubtotal() {
    return state.cart.reduce((sum, item) => {
      const product = getProductById(item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Validate entries against known products
      return parsed
        .filter(item => item && typeof item.id === 'string' && Number.isFinite(item.qty) && item.qty > 0)
        .map(item => ({ id: item.id, qty: Math.min(99, Math.floor(item.qty)) }))
        .filter(item => getProductById(item.id));
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch (e) {
      // localStorage may be unavailable; cart still works in memory
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  function starRating(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    let stars = '';
    for (let i = 0; i < 5; i++) {
      if (i < full) {
        stars += '<span class="star star-full" aria-hidden="true">★</span>';
      } else if (i === full && half) {
        stars += '<span class="star star-half" aria-hidden="true">★</span>';
      } else {
        stars += '<span class="star star-empty" aria-hidden="true">★</span>';
      }
    }
    return stars;
  }

  // --------------------------------------------------
  // Products
  // --------------------------------------------------
  function getVisibleProducts() {
    let list = PRODUCTS.slice();

    if (state.category !== 'all') {
      list = list.filter(p => p.category === state.category);
    }

    const q = state.search.trim().toLowerCase();
    if (q) {
      list = list.filter(p => {
        const haystack = (p.name + ' ' + p.category + ' ' + p.description).toLowerCase();
        return haystack.indexOf(q) !== -1;
      });
    }

    switch (state.sort) {
      case 'price-low':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      case 'featured':
      default:
        // keep original order
        break;
    }

    return list;
  }

  function renderProducts() {
    const list = getVisibleProducts();
    const count = list.length;
    const label = count === 1 ? 'product' : 'products';
    resultsCount.textContent = 'Showing ' + count + ' ' + label;

    if (count === 0) {
      productGrid.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon" aria-hidden="true">' +
            '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16.65" y2="16.65"></line></svg>' +
          '</div>' +
          '<h3 class="empty-title">No products found</h3>' +
          '<p class="empty-text">Try adjusting your search or filter to find what you\'re looking for.</p>' +
          '<button class="btn btn-ghost" id="clearFiltersBtn" type="button">Clear filters</button>' +
        '</div>';

      const clearBtn = document.getElementById('clearFiltersBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', resetFilters);
      }
      return;
    }

    productGrid.innerHTML = list.map(product => buildProductCard(product)).join('');
  }

  function buildProductCard(product) {
    const badgeHtml = product.badge
      ? '<span class="product-badge">' + escapeHtml(product.badge) + '</span>'
      : '';
    const originalHtml = product.originalPrice
      ? '<span class="price-original">' + formatPrice(product.originalPrice) + '</span>'
      : '';
    const categoryLabel = escapeHtml(product.category);

    return (
      '<article class="product-card" data-product-id="' + escapeHtml(product.id) + '">' +
        '<div class="product-media">' +
          '<img class="product-image" src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '" loading="lazy" width="800" height="800">' +
          badgeHtml +
          '<button class="quick-add" type="button" data-add-to-cart="' + escapeHtml(product.id) + '" aria-label="Add ' + escapeHtml(product.name) + ' to cart">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>' +
            '<span>Add to cart</span>' +
          '</button>' +
        '</div>' +
        '<div class="product-body">' +
          '<p class="product-category">' + categoryLabel + '</p>' +
          '<h3 class="product-name">' + escapeHtml(product.name) + '</h3>' +
          '<p class="product-description">' + escapeHtml(product.description) + '</p>' +
          '<div class="product-meta">' +
            '<div class="product-price">' +
              '<span class="price-current">' + formatPrice(product.price) + '</span>' +
              originalHtml +
            '</div>' +
            '<div class="product-rating" aria-label="Rated ' + product.rating + ' out of 5">' +
              '<span class="stars">' + starRating(product.rating) + '</span>' +
              '<span class="rating-value">' + product.rating.toFixed(1) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function resetFilters() {
    state.category = 'all';
    state.search = '';
    searchInput.value = '';
    syncFilterButtons();
    renderProducts();
  }

  function syncFilterButtons() {
    filterButtons.forEach(btn => {
      const isActive = btn.getAttribute('data-category') === state.category;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  // --------------------------------------------------
  // Cart
  // --------------------------------------------------
  function addToCart(productId, qty) {
    const product = getProductById(productId);
    if (!product) return;

    const quantity = Number.isFinite(qty) ? qty : 1;
    const existing = state.cart.find(item => item.id === productId);

    if (existing) {
      existing.qty = Math.min(99, existing.qty + quantity);
    } else {
      state.cart.push({ id: productId, qty: Math.min(99, quantity) });
    }

    saveCart();
    renderCart();
    showToast(product.name + ' added to cart.');
  }

  function updateCartQty(productId, nextQty) {
    const item = state.cart.find(i => i.id === productId);
    if (!item) return;

    const qty = Math.floor(Number(nextQty));
    if (!Number.isFinite(qty) || qty <= 0) {
      removeFromCart(productId);
      return;
    }

    item.qty = Math.min(99, qty);
    saveCart();
    renderCart();
  }

  function removeFromCart(productId) {
    const product = getProductById(productId);
    state.cart = state.cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
    if (product) {
      showToast(product.name + ' removed from cart.');
    }
  }

  function renderCart() {
    const count = getCartCount();
    const subtotal = getCartSubtotal();

    cartBadge.textContent = count > 0 ? String(count) : '';
    cartBadge.classList.toggle('has-items', count > 0);
    cartBadge.setAttribute('aria-label', count + (count === 1 ? ' item in cart' : ' items in cart'));

    cartSubtotalEl.textContent = formatPrice(subtotal);

    // Shipping note
    if (count === 0) {
      cartShippingNote.textContent = 'Shipping and taxes calculated at checkout.';
      cartShippingNote.className = 'cart-shipping-note';
    } else if (subtotal >= SHIPPING_THRESHOLD) {
      cartShippingNote.textContent = 'Your order qualifies for free shipping!';
      cartShippingNote.className = 'cart-shipping-note qualifies';
    } else {
      const remaining = SHIPPING_THRESHOLD - subtotal;
      cartShippingNote.textContent = 'Add ' + formatPrice(remaining) + ' more for free shipping.';
      cartShippingNote.className = 'cart-shipping-note';
    }

    if (state.cart.length === 0) {
      cartItemsEl.innerHTML =
        '<div class="cart-empty">' +
          '<div class="cart-empty-icon" aria-hidden="true">' +
            '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>' +
          '</div>' +
          '<p class="cart-empty-title">Your cart is empty</p>' +
          '<p class="cart-empty-text">Looks like you haven\'t added anything yet.</p>' +
          '<button class="btn btn-primary" id="emptyCartShop" type="button">Start Shopping</button>' +
        '</div>';
      const emptyShop = document.getElementById('emptyCartShop');
      if (emptyShop) {
        emptyShop.addEventListener('click', () => {
          closeCart();
          const target = document.getElementById('products');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      return;
    }

    cartItemsEl.innerHTML = state.cart.map(item => {
      const product = getProductById(item.id);
      if (!product) return '';
      const lineTotal = product.price * item.qty;
      return (
        '<div class="cart-item" data-cart-id="' + escapeHtml(product.id) + '">' +
          '<div class="cart-item-media">' +
            '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '" loading="lazy" width="160" height="160">' +
          '</div>' +
          '<div class="cart-item-info">' +
            '<div class="cart-item-top">' +
              '<div>' +
                '<h3 class="cart-item-name">' + escapeHtml(product.name) + '</h3>' +
                '<p class="cart-item-price">' + formatPrice(product.price) + '</p>' +
              '</div>' +
              '<button class="cart-remove" type="button" data-remove-id="' + escapeHtml(product.id) + '" aria-label="Remove ' + escapeHtml(product.name) + '">' +
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
              '</button>' +
            '</div>' +
            '<div class="cart-item-bottom">' +
              '<div class="qty-control" aria-label="Quantity for ' + escapeHtml(product.name) + '">' +
                '<button class="qty-btn" type="button" data-qty-action="decrease" data-qty-id="' + escapeHtml(product.id) + '" aria-label="Decrease quantity of ' + escapeHtml(product.name) + '">−</button>' +
                '<span class="qty-value" aria-live="polite">' + item.qty + '</span>' +
                '<button class="qty-btn" type="button" data-qty-action="increase" data-qty-id="' + escapeHtml(product.id) + '" aria-label="Increase quantity of ' + escapeHtml(product.name) + '">+</button>' +
              '</div>' +
              '<span class="cart-line-total">' + formatPrice(lineTotal) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function openCart() {
    cartOverlay.classList.add('open');
    cartOverlay.setAttribute('aria-hidden', 'false');
    cartToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('cart-open');
    // Move focus to close button for accessibility
    window.requestAnimationFrame(() => {
      cartClose.focus({ preventScroll: true });
    });
  }

  function closeCart() {
    cartOverlay.classList.remove('open');
    cartOverlay.setAttribute('aria-hidden', 'true');
    cartToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('cart-open');
  }

  function isCartOpen() {
    return cartOverlay.classList.contains('open');
  }

  // --------------------------------------------------
  // Mobile menu
  // --------------------------------------------------
  function openMobileNav() {
    mobileNav.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
  }

  function closeMobileNav() {
    mobileNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  }

  function toggleMobileNav() {
    if (mobileNav.classList.contains('open')) {
      closeMobileNav();
    } else {
      closeMobileNav(); // normalize
      openMobileNav();
    }
  }

  // --------------------------------------------------
  // Search
  // --------------------------------------------------
  function openSearch() {
    searchBar.classList.add('open');
    searchToggle.setAttribute('aria-expanded', 'true');
    window.requestAnimationFrame(() => searchInput.focus({ preventScroll: true }));
  }

  function closeSearch() {
    searchBar.classList.remove('open');
    searchToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleSearch() {
    if (searchBar.classList.contains('open')) {
      closeSearch();
    } else {
      closeMobileNav();
      openSearch();
    }
  }

  // --------------------------------------------------
  // Event wiring
  // --------------------------------------------------
  function bindEvents() {
    // Filter buttons
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-category') || 'all';
        syncFilterButtons();
        renderProducts();
      });
    });

    // Sort
    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      renderProducts();
    });

    // Search
    searchToggle.addEventListener('click', toggleSearch);
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderProducts();
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        searchInput.value = '';
        state.search = '';
        renderProducts();
        closeSearch();
        searchToggle.focus();
      }
    });

    // Product grid (delegation for add-to-cart)
    productGrid.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add-to-cart]');
      if (addBtn) {
        const id = addBtn.getAttribute('data-add-to-cart');
        addToCart(id, 1);
        return;
      }
    });

    // Cart toggle/close
    cartToggle.addEventListener('click', () => {
      if (isCartOpen()) closeCart();
      else openCart();
    });
    cartClose.addEventListener('click', closeCart);
    continueShopping.addEventListener('click', closeCart);

    // Overlay click (close when clicking backdrop)
    cartOverlay.addEventListener('click', (e) => {
      if (e.target === cartOverlay) closeCart();
    });

    // Escape closes cart
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isCartOpen()) {
        closeCart();
        cartToggle.focus();
      }
    });

    // Cart item actions (delegation)
    cartItemsEl.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove-id]');
      if (removeBtn) {
        removeFromCart(removeBtn.getAttribute('data-remove-id'));
        return;
      }

      const qtyBtn = e.target.closest('[data-qty-action]');
      if (qtyBtn) {
        const id = qtyBtn.getAttribute('data-qty-id');
        const action = qtyBtn.getAttribute('data-qty-action');
        const item = state.cart.find(i => i.id === id);
        if (!item) return;
        if (action === 'increase') updateCartQty(id, item.qty + 1);
        if (action === 'decrease') updateCartQty(id, item.qty - 1);
      }
    });

    // Checkout (demo)
    checkoutBtn.addEventListener('click', () => {
      if (state.cart.length === 0) {
        showToast('Your cart is empty.');
        return;
      }
      const total = formatPrice(getCartSubtotal());
      // Clear cart for the demo
      state.cart = [];
      saveCart();
      renderCart();
      closeCart();
      showToast('Thank you for your order! (' + total + ') This is a demo checkout.');
    });

    // Mobile nav toggle
    menuToggle.addEventListener('click', toggleMobileNav);

    // Close mobile nav when a link is clicked
    mobileNav.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (link) closeMobileNav();
    });

    // Footer category links
    document.querySelectorAll('[data-footer-filter]').forEach(link => {
      link.addEventListener('click', (e) => {
        const cat = link.getAttribute('data-footer-filter');
        if (cat) {
          e.preventDefault();
          state.category = cat;
          syncFilterButtons();
          renderProducts();
          const target = document.getElementById('products');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Placeholder footer links (demo)
    document.querySelectorAll('.js-placeholder-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const msg = link.getAttribute('data-message') || 'This page is coming soon.';
        showToast(msg);
      });
    });

    // Newsletter
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterEmail.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      newsletterMessage.className = 'form-message';
      newsletterMessage.textContent = '';

      if (!email) {
        newsletterMessage.textContent = 'Please enter your email address.';
        newsletterMessage.classList.add('error');
        newsletterEmail.focus();
        return;
      }
      if (!emailPattern.test(email)) {
        newsletterMessage.textContent = 'Please enter a valid email address.';
        newsletterMessage.classList.add('error');
        newsletterEmail.focus();
        return;
      }

      newsletterMessage.textContent = 'Thanks for subscribing! Check your inbox for 10% off.';
      newsletterMessage.classList.add('success');
      newsletterForm.reset();
      showToast('You\'re subscribed!');
    });

    // Close mobile nav when resizing to desktop
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 860) {
          closeMobileNav();
        }
      }, 100);
    });
  }

  // --------------------------------------------------
  // Init
  // --------------------------------------------------
  function init() {
    if (footerYear) footerYear.textContent = String(new Date().getFullYear());
    syncFilterButtons();
    renderProducts();
    renderCart();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
