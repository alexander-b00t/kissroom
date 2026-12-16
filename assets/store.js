// Only persist variant IDs and quantities. Prices and labels come from PRODUCTS.
const krCartKey = 'kissroom.cart.v1';
function readCart(products) {
  try {
    const rows = JSON.parse(localStorage.getItem(krCartKey));
    if (!Array.isArray(rows)) return [];
    return rows.flatMap(row => {
      if (!row) return [];
      const {id, size, color, qty} = row;
      const p = products.find(product => product.id === id);
      if (!p || !Number.isSafeInteger(qty) || qty < 1 ||
          !(p.sizes.length ? p.sizes.includes(size) : size === null) ||
          (p.stock && !p.stock[size]) || !p.colors.includes(color)) return [];
      return [{id, size, color, qty: Math.min(qty, p.stock ? p.stock[size] : qty), key: [id, size, color].join('|')}];
    });
  } catch { return []; }
}
function saveCart(rows) {
  try {
    localStorage.setItem(krCartKey, JSON.stringify(rows));
  } catch { /* Storage blocked: keep the current page usable. */ }
}

try {
  if (!sessionStorage.getItem('kissroom.intro')) {
    sessionStorage.setItem('kissroom.intro', '1');
    document.documentElement.classList.add('kr-intro');
  }
} catch { /* Skip the intro if its dismissal cannot be remembered. */ }

function cartChanged(persist = true) {
  if (persist) saveCart(cart);
  updateCartBadge();
  renderCart();
  if (curView !== 'checkout') return;
  const summary = document.querySelector('.osum');
  if (!cart.length || !summary) {
    render();
    return;
  }
  // Update only totals and lines, preserving any filled checkout fields.
  const template = document.createElement('template');
  template.innerHTML = viewCheckout();
  summary.replaceWith(template.content.querySelector('.osum'));
}

function refreshCart() {
  const next = readCart(PRODUCTS);
  if (JSON.stringify(next) === JSON.stringify(cart)) return;
  cart = next;
  cartChanged(false);
}
window.addEventListener('storage', event => {
  if (event.key === krCartKey || event.key === null) refreshCart();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) refreshCart();
});

// Keep the selected link visible after navigation and language changes.
document.addEventListener('DOMContentLoaded', () => {
  const menu = document.getElementById('navMain');
  if (!menu) return;
  function revealCurrent() {
    const link = menu.querySelector('.pill.on');
    if (!link || menu.scrollWidth <= menu.clientWidth) return;
    menu.scrollLeft += link.getBoundingClientRect().left - menu.getBoundingClientRect().left;
  }
  new MutationObserver(revealCurrent).observe(menu, {childList: true});
  new ResizeObserver(revealCurrent).observe(menu);
  revealCurrent();
});
