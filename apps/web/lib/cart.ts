export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantLabel?: string;
  price: number;
  quantity: number;
  image: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
}

const STORAGE_KEY = 'online_cart_items';
const COUNT_KEY = 'online_cart_count';
const COUPON_KEY = 'online_cart_coupon';

export const INITIAL_CART_ITEMS: CartItem[] = [];

export function getCartItems(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

export function getCartCoupon(): string {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(COUPON_KEY) || '';
  } catch {
    return '';
  }
}

export function setCartCoupon(code: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (code.trim()) {
      localStorage.setItem(COUPON_KEY, code.trim().toUpperCase());
    } else {
      localStorage.removeItem(COUPON_KEY);
    }
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new CustomEvent('cart_updated'));
  } catch {}
}

export function saveCartItems(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    localStorage.setItem(COUNT_KEY, totalCount.toString());
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new CustomEvent('cart_updated', { detail: { items, totalCount } }));
  } catch (e) {}
}

export function addToCart(item: Omit<CartItem, 'id'>): void {
  const current = getCartItems();
  const existingIndex = current.findIndex(
    (i) => i.productId === item.productId && (i.variantLabel || '') === (item.variantLabel || '')
  );

  let updated: CartItem[];
  if (existingIndex > -1) {
    updated = current.map((i, idx) => {
      if (idx === existingIndex) {
        return { ...i, quantity: i.quantity + (item.quantity || 1) };
      }
      return i;
    });
  } else {
    const newItem: CartItem = {
      ...item,
      id: `ci_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      quantity: item.quantity || 1,
    };
    updated = [newItem, ...current];
  }

  saveCartItems(updated);
}

export function updateCartQuantity(id: string, delta: number): CartItem[] {
  const current = getCartItems();
  const updated = current
    .map((item) => {
      if (item.id === id) {
        const next = item.quantity + delta;
        return next > 0 ? { ...item, quantity: next } : null;
      }
      return item;
    })
    .filter(Boolean) as CartItem[];

  saveCartItems(updated);
  return updated;
}

export function removeFromCart(id: string): CartItem[] {
  const current = getCartItems();
  const updated = current.filter((item) => item.id !== id);
  saveCartItems(updated);
  return updated;
}

export function clearCart(): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(COUPON_KEY);
    } catch {}
  }
  saveCartItems([]);
}
