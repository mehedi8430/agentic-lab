/**
 * Client-side shopping cart with localStorage persistence
 * and server-side stock validation.
 *
 * Cart state is stored in localStorage and persists across sessions.
 * Stock validation is performed server-side via API to prevent overselling.
 *
 * Cart item shape: { productId: string, size?: Size | null, quantity: number }
 */

import type { ProductWithImages } from './catalog';

// Cart item stored in localStorage
export type CartItem = {
  productId: string;
  size?: Size | null;
  quantity: number;
};

// All available sizes (shared with catalog-shared)
export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'One Size';

// Storage key for cart
const CART_STORAGE_KEY = 'atelier-store-cart';

// ---------------------------------------------------------------------------
// Cart state helpers
// ---------------------------------------------------------------------------

/**
 * Load cart from localStorage. Returns empty cart if none found or invalid.
 */
export function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);

    // Validate structure: ensure each item has required fields
    return parsed.filter(
      (item: unknown): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        'productId' in item &&
        typeof (item as CartItem).productId === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0
    );
  } catch (e) {
    console.error('Failed to load cart from localStorage', e);
    return [];
  }
}

/**
 * Save cart to localStorage.
 */
export function saveCart(cart: CartItem[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: getItemCount() } }));
  } catch (e) {
    console.error('Failed to save cart to localStorage', e);
  }
}

// ---------------------------------------------------------------------------
// Cart operations
// ---------------------------------------------------------------------------

/**
 * Get the current cart state from localStorage.
 */
export function getCart(): CartItem[] {
  return loadCart();
}

/**
 * Add a product to the cart. If the product already exists, increment quantity.
 * Validates stock server-side before adding.
 *
 * @param productId Product UUID/slug
 * @param size Size selector (optional, required if product has sizes)
 * @param quantity Quantity to add (default 1)
 * @returns { added: boolean, newQuantity: number, error?: string }
 */
export async function addToCart(
  productId: string,
  size?: Size | null,
  quantity: number = 1
): Promise<{ added: boolean; newQuantity: number; error?: string }> {
  // Get current cart
  const cart = getCart();

  // Find existing item with same productId and size
  const existingIndex = cart.findIndex(
    (item) => item.productId === productId && item.size === size
  );

  if (existingIndex >= 0) {
    // Update existing item quantity
    const newQuantity = cart[existingIndex].quantity + quantity;
    cart[existingIndex].quantity = newQuantity;
  } else {
    // Add new item
    cart.push({ productId, size, quantity });
  }

  // Validate stock server-side
  const stockValid = await validateStock(productId, size, quantity);
  if (!stockValid.valid) {
    // Revert the addition
    if (existingIndex >= 0) {
      cart[existingIndex].quantity -= quantity;
      if (cart[existingIndex].quantity <= 0) {
        cart.splice(existingIndex, 1);
      }
    } else {
      cart.pop(); // removed the newly added item
    }

    return { added: false, newQuantity: getCart().length, error: stockValid.error };
  }

  // Persist to localStorage
  saveCart(cart);

  const newCartLength = cart.length;
  const item = cart.find(c => c.productId === productId && c.size === size);

  return {
    added: true,
    newQuantity: item ? item.quantity : newCartLength,
  };
}

/**
 * Remove an item from the cart.
 */
export function removeFromCart(productId: string, size?: Size | null): CartItem[] {
  let cart = getCart();

  cart = cart.filter(
    (item) => !(item.productId === productId && item.size === size)
  );

  saveCart(cart);
  return cart;
}

/**
 * Update quantity for a cart item.
 */
export function updateCartQuantity(
  productId: string,
  quantity: number,
  size?: Size | null
): { success: boolean; cart: CartItem[]; error?: string } {
  const cart = getCart();

  const itemIndex = cart.findIndex(
    (item) => item.productId === productId && item.size === size
  );

  if (itemIndex < 0) {
    return { success: false, cart, error: 'Item not in cart' };
  }

  // Don't allow negative quantities
  if (quantity < 0) {
    return { success: false, cart, error: 'Quantity cannot be negative' };
  }

  // If quantity is 0, remove the item
  if (quantity === 0) {
    cart.splice(itemIndex, 1);
  } else {
    cart[itemIndex].quantity = quantity;
  }

  saveCart(cart);
  return { success: true, cart };
}

/**
 * Get total number of items in cart (sum of all quantities).
 */
export function getItemCount(): number {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Get total subtotal in dollars (sum of price * quantity for all items).
 * Requires product data to look up prices.
 */
export function getSubtotal(productsById: Map<string, ProductWithImages>): number {
  const cart = getCart();
  return cart.reduce((sum, item) => {
    const product = productsById.get(item.productId);
    if (product) {
      return sum + product.price * item.quantity;
    }
    return sum;
  }, 0);
}

/**
 * Get cart items with product details for rendering.
 */
export function getCartItemsWithProducts(
  productsById: Map<string, ProductWithImages>
): CartLineItem[] {
  const cart = getCart();
  return cart.map((item) => {
    const product = productsById.get(item.productId);
    if (!product) return null;

    return {
      ...item,
      product,
      price: product.price,
      name: product.name,
      image: product.images?.[0]?.url || product.image || '',
      alt: product.images?.[0]?.alt || product.alt || product.name,
      stockQuantity: product.stockQuantity,
    };
  }).filter(Boolean) as CartLineItem[];
}

/** Line item for cart rendering (with product details) */
export type CartLineItem = {
  productId: string;
  size?: Size | null;
  quantity: number;
  product: ProductWithImages;
  price: number; // dollars
  name: string;
  image: string;
  alt: string;
  stockQuantity: number;
};

// ---------------------------------------------------------------------------
// Stock validation (server-side via API)
// ---------------------------------------------------------------------------

/**
 * Validate that requested quantity is available in stock.
 * Calls the server-side API to check stock levels.
 *
 * @param productId Product identifier
 * @param size Size (optional - only needed if product has size variants)
 * @param quantity Requested quantity
 * @returns { valid: boolean, availableQuantity: number, error?: string }
 */
export async function validateStock(
  productId: string,
  size?: Size | null,
  quantity: number = 1
): Promise<{ valid: boolean; availableQuantity: number; error?: string }> {
  try {
    const response = await fetch('/api/cart/validate-stock', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productId, size, quantity }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        valid: false,
        availableQuantity: 0,
        error: errorData.message || 'Stock validation failed',
      };
    }

    const data = await response.json();
    return {
      valid: data.valid || false,
      availableQuantity: data.availableQuantity || 0,
      error: data.error,
    };
  } catch (e) {
    console.error('Stock validation error', e);
    return {
      valid: false,
      availableQuantity: 0,
      error: 'Could not reach stock validation service',
    };
  }
}

// ---------------------------------------------------------------------------
// Initialize cart on import (for SSR safety)
// ---------------------------------------------------------------------------

// Ensure localStorage is only accessed on client
if (typeof window !== 'undefined') {
  // Verify localStorage is available and functional
  try {
    const testKey = '__test_localStorage__';
    localStorage.setItem(testKey, '');
    localStorage.removeItem(testKey);
  } catch (e) {
    console.warn('localStorage not available, cart will not persist');
  }
}