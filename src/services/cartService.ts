import api from "./api";
import type { Product } from "./productService";

export interface CartItem extends Product {
  quantity: number;
}

export interface CheckoutInfo {
  name: string;
  address: string;
  contactNumber: string;
  deliveryDateRange: string;
}

export async function fetchCart(): Promise<CartItem[]> {
  const res = await api.get<CartItem[]>("/cart");
  return res.data;
}

export async function postCartItem(item: CartItem): Promise<CartItem> {
  const res = await api.post<CartItem>("/cart", item);
  return res.data;
}

export async function putCartItem(id: number, quantity: number): Promise<void> {
  await api.put(`/cart/${id}`, { quantity });
}

export async function deleteCartItem(id: number): Promise<void> {
  await api.delete(`/cart/${id}`);
}

export async function checkoutCart(info: CheckoutInfo): Promise<void> {
  await api.post("/cart/checkout", info);
}
