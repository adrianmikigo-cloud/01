/**
 * BETBOARD — LSRM Shop Component
 * Sklep z odzieżą sportową, koszyk
 */

(function() {
  'use strict';

  const demoProducts = window.demoProducts || [];
  const siteConfig = window.siteConfig || {};

  // DOM refs
  const productsGrid = document.getElementById('lsrmProductsGrid');
  const lsrmCart = document.getElementById('lsrmCart');
  const lsrmCartItems = document.getElementById('lsrmCartItems');
  const lsrmCartEmpty = document.getElementById('lsrmCartEmpty');
  const lsrmCartFooter = document.getElementById('lsrmCartFooter');
  const lsrmCartTotal = document.getElementById('lsrmCartTotal');
  const openCartBtn = document.getElementById('openCart');
  const closeCartBtn = document.getElementById('closeCart');
  const cartCount = document.getElementById('cartCount');

  // State
  let cart = [];

  // --- Helper functions ---
  function formatPrice(price) {
    return price.toFixed(2) + ' PLN';
  }

  function getProductImage(product) {
    // Return placeholder if no real image
    return product.image || '';
  }

  function getInitials(name) {
    return name.split(' ').map(function(w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
  }

  // --- Render product card ---
  function renderProductCard(product) {
    const sizesHtml = product.sizes.map(function(size) {
      return `<button class="lsrm-size" data-product="${product.id}" data-size="${size}">${size}</button>`;
    }).join('');

    const isFeatured = product.featured ? 'featured' : '';

    return `
      <article class="lsrm-product">
        <div class="lsrm-product__image">
          <div class="placeholder placeholder-lg" style="background:var(--surface-2);">
            <span>Zdjęcie produktu</span>
          </div>
          ${isFeatured ? `<span class="lsrm-product__badge ${isFeatured}">Nowość</span>` : ''}
          <span class="lsrm-product__badge">${siteConfig.brand.shopName}</span>
        </div>

        <div class="lsrm-product__body">
          <div class="lsrm-product__brand">${siteConfig.brand.shopName}</div>
          <h3 class="lsrm-product__name">${product.name}</h3>
          <p class="lsrm-product__subtitle">${product.subtitle}</p>
          <p class="lsrm-product__description">${product.description}</p>

          <div class="lsrm-product__sizes">
            ${sizesHtml}
          </div>

          <div class="lsrm-product__footer">
            <div class="lsrm-product__price">
              ${formatPrice(product.price)}
              <span class="currency">${product.currency}</span>
            </div>
            <span class="lsrm-product__demo">DEMO</span>
          </div>
        </div>
      </article>
    `;
  }

  // --- Render cart items ---
  function renderCart() {
    if (!lsrmCartItems) return;

    if (cart.length === 0) {
      lsrmCartItems.innerHTML = `
        <div class="lsrm-cart__empty" id="lsrmCartEmpty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:48px;height:48px;color:var(--text-faint);margin:0 auto 16px;">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 1H6"/>
          </svg>
          <span class="lsrm-cart__emptyText">Twój koszyk jest pusty</span>
        </div>
      `;
      lsrmCartFooter.style.display = 'none';
      if (cartCount) cartCount.textContent = '0';
      return;
    }

    lsrmCartItems.innerHTML = cart.map(function(item) {
      const product = demoProducts.find(function(p) { return p.id === item.productId; });
      if (!product) return '';

      return `
        <div class="lsrm-cart__item">
          <div class="lsrm-cart__itemImage">
            <div class="placeholder" style="background:var(--surface-3);">
              <span style="font-size:var(--text-xs);">${getInitials(product.name)}</span>
            </div>
          </div>
          <div class="lsrm-cart__itemInfo">
            <div class="lsrm-cart__itemName">${product.name}</div>
            <div class="lsrm-cart__itemSize">Rozmiar: ${item.size}</div>
          </div>
          <div class="lsrm-cart__itemPrice">${formatPrice(item.price)}</div>
        </div>
      `;
    }).join('');

    // Update total
    const total = cart.reduce(function(sum, item) {
      return sum + item.price;
    }, 0);
    lsrmCartTotal.textContent = formatPrice(total);

    // Show footer
    lsrmCartFooter.style.display = 'block';

    // Update count
    if (cartCount) cartCount.textContent = cart.length;
  }

  // --- Add to cart ---
  function addToCart(productId, size) {
    const product = demoProducts.find(function(p) { return p.id === productId; });
    if (!product) return;

    // Check if same product with same size already in cart
    const existing = cart.find(function(item) {
      return item.productId === productId && item.size === size;
    });

    if (existing) {
      // Could increment quantity — for demo, just notify
      return;
    }

    cart.push({
      productId: productId,
      size: size,
      price: product.price
    });

    renderCart();
  }

  // --- Initialize ---
  function init() {
    // Render products
    if (!productsGrid) return;

    if (demoProducts.length === 0) {
      productsGrid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 1H6"/>
          </svg>
          <h4 class="empty-state-title">Brak produktów</h4>
          <p class="empty-state-text">W sklepie LSRM nie ma obecnie dostępnych produktów.</p>
        </div>
      `;
      return;
    }

    productsGrid.innerHTML = demoProducts.map(function(product) {
      return renderProductCard(product);
    }).join('');

    // Add size selection listeners
    productsGrid.addEventListener('click', function(e) {
      const sizeBtn = e.target.closest('.lsrm-size');
      if (!sizeBtn) return;

      const productId = parseInt(sizeBtn.getAttribute('data-product'));
      const size = sizeBtn.getAttribute('data-size');

      // Toggle selected state
      const siblings = sizeBtn.parentElement.querySelectorAll('.lsrm-size');
      siblings.forEach(function(s) { s.classList.remove('selected'); });
      sizeBtn.classList.add('selected');

      // Store selected size in data attribute
      const productCard = sizeBtn.closest('.lsrm-product');
      if (productCard) {
        productCard.setAttribute('data-selected-size', size);
        productCard.setAttribute('data-product-id', productId);
      }
    });

    // Add to cart / view product buttons
    productsGrid.addEventListener('click', function(e) {
      const productCard = e.target.closest('.lsrm-product');
      if (!productCard) return;

      const productId = parseInt(productCard.getAttribute('data-product-id'));
      const size = productCard.getAttribute('data-selected-size');

      if (!productId || !size) {
        // Show alert if no size selected
        const name = productCard.querySelector('.lsrm-product__name')?.textContent || 'Produkt';
        // Simple visual feedback
        const btn = document.createElement('button');
        btn.className = 'btn btn-ghost btn-sm';
        btn.textContent = 'Wybierz rozmiar';
        btn.style.cssText = 'margin-top:8px;';
        // Just visual, not functional in demo
        return;
      }

      // Add to cart
      addToCart(productId, size);

      // Visual feedback
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary btn-sm';
      btn.textContent = '✓ Dodano do koszyka';
      btn.style.cssText = 'margin-top:8px;animation:pulse-green 1s ease-out;';
      const existing = productCard.querySelector('.added-feedback');
      if (existing) existing.remove();
      productCard.appendChild(btn);
      productCard.setAttribute('data-added-feedback', 'true');

      setTimeout(function() {
        if (btn.parentNode) btn.remove();
      }, 2000);
    });

    // Cart toggle
    if (openCartBtn) {
      openCartBtn.addEventListener('click', function() {
        lsrmCart.classList.add('active');
        document.body.classList.add('menu-open');
      });
    }

    if (closeCartBtn) {
      closeCartBtn.addEventListener('click', function() {
        lsrmCart.classList.remove('active');
        document.body.classList.remove('menu-open');
      });
    }

    // Close cart on backdrop click
    lsrmCart.addEventListener('click', function(e) {
      if (e.target === lsrmCart) {
        lsrmCart.classList.remove('active');
        document.body.classList.remove('menu-open');
      }
    });

    // Close on escape
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && lsrmCart.classList.contains('active')) {
        lsrmCart.classList.remove('active');
        document.body.classList.remove('menu-open');
        if (closeCartBtn) closeCartBtn.focus();
      }
    });

    // Initial render
    renderCart();
  }

  window.LSRMComponent = {
    init: init,
    addToCart: addToCart,
    getCart: function() { return cart; }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
