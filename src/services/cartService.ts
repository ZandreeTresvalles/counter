import type { Product } from "./productService";
import { STOCK_KEY } from "./productService";
import { readJSON, writeJSON } from "./localStore";

export interface CartItem extends Product {
  quantity: number;
}

export interface CheckoutInfo {
  name: string;
  address: string;
  contactNumber: string;
  deliveryDateRange: string;
}

// Client-side replacement for the Spring Boot /cart endpoints.
// Same function names and signatures as before; state persists in localStorage.
const CART_KEY = "shopfrontend.cart";

function load(): CartItem[] {
  const items = readJSON<CartItem[]>(CART_KEY, []);
  return Array.isArray(items) ? items : [];
}

function save(items: CartItem[]): void {
  writeJSON(CART_KEY, items);
}

// GET /cart
export async function fetchCart(): Promise<CartItem[]> {
  return load();
}

// POST /cart: add item, or increase quantity if the id is already in the cart
export async function postCartItem(item: CartItem): Promise<CartItem> {
  const items = load();
  const qty = typeof item.quantity === "number" ? item.quantity : 1;
  const existing = items.find((i) => i.id === item.id);
  let result: CartItem;
  if (existing) {
    existing.quantity = (existing.quantity ?? 0) + qty;
    result = existing;
  } else {
    result = { ...item, quantity: qty };
    items.push(result);
  }
  save(items);
  return result;
}

// PUT /cart/{id}: set quantity
export async function putCartItem(id: number, quantity: number): Promise<void> {
  const items = load();
  const existing = items.find((i) => i.id === id);
  if (existing) {
    existing.quantity = quantity;
    save(items);
  }
}

// DELETE /cart/{id}
export async function deleteCartItem(id: number): Promise<void> {
  save(load().filter((i) => i.id !== id));
}

// POST /cart/checkout: reduce local stock for each line, then empty the cart.
// `info` is accepted for signature compatibility; nothing is sent anywhere.
export async function checkoutCart(info: CheckoutInfo): Promise<void> {
  void info;
  const items = load();
  const adj = readJSON<Record<string, number>>(STOCK_KEY, {});
  for (const i of items) {
    adj[i.id] = (adj[i.id] ?? 0) - i.quantity;
  }
  writeJSON(STOCK_KEY, adj);
  save([]);
}
