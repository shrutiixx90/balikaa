/* ============================================================
   BALIKAA — script.js
   Handles: Navbar, Mobile Menu, Cart, Product Filters,
            Scroll Reveal, Smooth Scroll, Newsletter Form
============================================================ */

/* ============================================================
   1. DOM ELEMENT REFERENCES
============================================================ */
const navbar        = document.getElementById('navbar');
const hamburger     = document.getElementById('hamburger');
const mobileMenu    = document.getElementById('mobileMenu');
const navLinks      = document.querySelectorAll('.nav-link');
const mobLinks      = document.querySelectorAll('.mob-link');

const cartBtn       = document.getElementById('cartBtn');
const cartClose     = document.getElementById('cartClose');
const cartSidebar   = document.getElementById('cartSidebar');
const cartBackdrop  = document.getElementById('cartBackdrop');
const cartCount     = document.getElementById('cartCount');
const cartItemsEl   = document.getElementById('cartItems');
const cartTotalEl   = document.getElementById('cartTotal');
const cartFooter    = document.getElementById('cartFooter');

const quickAddBtns  = document.querySelectorAll('.quick-add');
const tabBtns       = document.querySelectorAll('.tab-btn');
const productCards  = document.querySelectorAll('.product-card');

const newsletterForm = document.getElementById('newsletterForm');
const emailInput    = document.getElementById('emailInput');
const formMsg       = document.getElementById('formMsg');

const toast         = document.getElementById('toast');

/* ============================================================
   2. CART STATE
============================================================ */
let cart = [];   // Array of { id, name, price, qty }
let cartOpen = false;

/* ============================================================
   3. NAVBAR — scroll effect & active link
============================================================ */
window.addEventListener('scroll', () => {
  // Add scrolled class for navbar shadow
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Highlight active nav section
  updateActiveNav();
});

/**
 * Finds which section is in view and marks the nav link active.
 */
function updateActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  let currentId = 'home';

  sections.forEach(section => {
    const top = section.getBoundingClientRect().top;
    if (top <= 120) {
      currentId = section.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentId}`) {
      link.classList.add('active');
    }
  });
}

/* ============================================================
   4. HAMBURGER / MOBILE MENU
============================================================ */
hamburger.addEventListener('click', toggleMobileMenu);

function toggleMobileMenu() {
  const isOpen = hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open', isOpen);
  // Prevent body scroll when menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

// Close mobile menu when a link is clicked
mobLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Close mobile menu on outside click
document.addEventListener('click', e => {
  if (
    mobileMenu.classList.contains('open') &&
    !mobileMenu.contains(e.target) &&
    !hamburger.contains(e.target)
  ) {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }
});

/* ============================================================
   5. SMOOTH SCROLL for anchor links
============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();

    const navH = parseInt(getComputedStyle(document.documentElement)
      .getPropertyValue('--nav-h'), 10) || 72;

    const targetY = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  });
});

/* ============================================================
   6. PRODUCT CATEGORY FILTER (TABS)
============================================================ */
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active tab
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    productCards.forEach(card => {
      const category = card.dataset.category;

      if (filter === 'all' || category === filter) {
        card.classList.remove('hidden');
        // Trigger reveal re-check
        card.classList.add('visible');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ============================================================
   7. CART LOGIC
============================================================ */

/** Open / close cart sidebar */
function openCart() {
  cartOpen = true;
  cartSidebar.classList.add('open');
  cartBackdrop.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartOpen = false;
  cartSidebar.classList.remove('open');
  cartBackdrop.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', () => {
  cartOpen ? closeCart() : openCart();
});
cartClose.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

/** Add item to cart */
function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price: parseInt(price), qty: 1 });
  }

  updateCartUI();
  showToast(`${name} added to bag ✓`);
  openCart();
}

/** Remove item from cart */
function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  updateCartUI();
}

/** Re-render cart UI */
function updateCartUI() {
  // Total item count
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  if (totalQty > 0) {
    cartCount.textContent = totalQty;
    cartCount.classList.add('visible');
  } else {
    cartCount.textContent = '0';
    cartCount.classList.remove('visible');
  }

  // Cart items list
  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your bag is empty.</p>';
    cartFooter.style.display = 'none';
    return;
  }

  cartFooter.style.display = 'block';

  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-icon">👕</div>
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">₹${item.price.toLocaleString('en-IN')} × ${item.qty}</p>
      </div>
      <button
        class="cart-item-remove"
        onclick="removeFromCart('${item.name.replace(/'/g, "\\'")}')"
        aria-label="Remove ${item.name}"
      >
        <i class="ri-delete-bin-line"></i>
      </button>
    </div>
  `).join('');

  // Total price
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotalEl.textContent = `₹${total.toLocaleString('en-IN')}`;
}

// Attach Add to Cart buttons
quickAddBtns.forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const name  = btn.dataset.name;
    const price = btn.dataset.price;
    addToCart(name, price);

    // Button feedback animation
    btn.textContent = 'Added ✓';
    btn.style.background = 'var(--pink)';
    setTimeout(() => {
      btn.textContent = 'Add to Cart';
      btn.style.background = '';
    }, 1500);
  });
});

// Initialise cart footer visibility
cartFooter.style.display = 'none';

/* ============================================================
   8. TOAST NOTIFICATION
============================================================ */
let toastTimer;

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ============================================================
   9. SCROLL REVEAL (Intersection Observer)
============================================================ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Unobserve after revealing (fire once)
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  }
);

document.querySelectorAll('.reveal').forEach(el => {
  revealObserver.observe(el);
});

/* ============================================================
   10. NEWSLETTER FORM
============================================================ */
if (newsletterForm) {
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = emailInput.value.trim();

    if (!isValidEmail(email)) {
      formMsg.textContent = 'Please enter a valid email address.';
      formMsg.style.color = 'var(--pink-dark)';
      return;
    }

    // Simulate API call (replace with real API endpoint)
    formMsg.textContent = 'Subscribing…';
    formMsg.style.color = 'var(--grey)';

    setTimeout(() => {
      formMsg.textContent = `You're in! Watch your inbox, ${email.split('@')[0]} ✨`;
      formMsg.style.color = 'var(--pink-dark)';
      emailInput.value = '';
    }, 1000);
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ============================================================
   11. NAVBAR LINK CLICK — smooth close on mobile + active state
============================================================ */
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

/* ============================================================
   12. INIT — run on page load
============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Ensure cart footer hidden on load
  updateCartUI();

  // Set initial active nav
  updateActiveNav();

  console.log('%c BALIKAA ', 'background:#0a0a0a;color:#f0c4c4;font-size:16px;font-weight:bold;padding:6px 14px;border-radius:4px;');
  console.log('%c Made to stand out. ', 'color:#8a8a8a;font-size:12px;');
});
