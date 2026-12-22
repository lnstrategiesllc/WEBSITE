// Quote cart: kept in localStorage so it survives page loads and return visits.
// No prices are stored or shown. The cart is submitted as a Request for Quote.
import { track } from './analytics';

export interface QuoteItem {
  pn: string;        // part number or SKU
  name: string;      // human-readable description
  url: string;       // product page
  qty: number;
  brand?: string;    // preferred brand, optional
  note?: string;
}

const KEY = 'lncs.quote.v1';
const MAX_QTY = 99999;

export const clampQty = (n: unknown) => {
  const v = Math.floor(Number(n));
  return Number.isFinite(v) ? Math.min(Math.max(v, 1), MAX_QTY) : 1;
};

export function getCart(): QuoteItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((i) => i && typeof i.pn === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCart(items: QuoteItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  document.dispatchEvent(new CustomEvent('quote:change', { detail: items }));
}

export function addItem(item: Omit<QuoteItem, 'qty'>, qty: number) {
  const items = getCart();
  const existing = items.find((i) => i.pn === item.pn);
  if (existing) {
    existing.qty = clampQty(existing.qty + qty);
    if (item.brand) existing.brand = item.brand;
  }
  else items.push({ ...item, qty: clampQty(qty) });
  saveCart(items);
}

export function updateItem(pn: string, patch: Partial<QuoteItem>) {
  const items = getCart().map((i) => (i.pn === pn ? { ...i, ...patch, qty: clampQty(patch.qty ?? i.qty) } : i));
  saveCart(items);
}

export function removeItem(pn: string) {
  track('remove_from_quote', { item_id: pn });
  saveCart(getCart().filter((i) => i.pn !== pn));
}

export const clearCart = () => saveCart([]);

function renderCount() {
  const lines = getCart().length;
  document.querySelectorAll<HTMLElement>('[data-quote-count]').forEach((el) => {
    if (el.textContent !== String(lines)) {
      el.textContent = String(lines);
      el.classList.add('bump');
      window.setTimeout(() => el.classList.remove('bump'), 250);
    }
  });
}

/** Add one line from anywhere (search results, tables) with tracking and the toast. */
export function quickAdd(item: Omit<QuoteItem, 'qty'>, qty = 1, where = 'search') {
  addItem(item, qty);
  track('add_to_quote', { item_id: item.pn, quantity: qty, location: where, page: location.pathname });
  toast(`${qty} × ${item.pn} added to your quote.`);
}

function toast(message: string) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.replaceChildren();
  const text = document.createElement('span');
  text.textContent = message;
  const link = document.createElement('a');
  link.href = '/quote/';
  link.textContent = 'View quote';
  el.append(text, link);
  el.hidden = false;
  window.clearTimeout(Number(el.dataset.timer));
  el.dataset.timer = String(window.setTimeout(() => (el.hidden = true), 4000));
}

// Wire every Add to Quote widget on the page.
function initAddToQuote() {
  document.querySelectorAll<HTMLElement>('[data-atq]').forEach((root) => {
    const input = root.querySelector<HTMLInputElement>('input[type=number]');
    const button = root.querySelector<HTMLButtonElement>('[data-atq-add]');
    root.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) =>
      b.addEventListener('click', () => {
        if (input) input.value = String(clampQty(Number(input.value) + Number(b.dataset.step)));
      }),
    );
    button?.addEventListener('click', () => {
      const qty = clampQty(input?.value ?? 1);
      const brand = root.dataset.brand || undefined;
      addItem({ pn: root.dataset.pn!, name: root.dataset.name!, url: root.dataset.url!, ...(brand ? { brand } : {}) }, qty);
      const label = button.textContent;
      button.classList.add('added');
      button.textContent = 'Added ✓';
      window.setTimeout(() => {
        button.classList.remove('added');
        button.textContent = label;
      }, 1600);
      track('add_to_quote', { item_id: root.dataset.pn, item_brand: root.dataset.brand || 'Any', quantity: qty, location: root.closest('aside') ? 'product_box' : root.closest('table') ? 'table' : 'card', page: location.pathname });
      toast(`${qty} × ${root.dataset.pn}${root.dataset.brand ? ` (${root.dataset.brand})` : ''} added to your quote.`);
    });
  });
}

document.addEventListener('quote:change', renderCount);
window.addEventListener('storage', (e) => e.key === KEY && renderCount());
renderCount();
initAddToQuote();
