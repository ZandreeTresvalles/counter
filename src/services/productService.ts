import api from "./api";

export interface Product {
  id: number;
  title: string;
  brand: string;
  category: string;
  price: number;
  rating: number;
  stock: number;
  thumbnail: string;
  shippingInformation?: string;
}

export interface ProductResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export async function fetchProducts(
  search: string,
  page: number,
  limit: number
): Promise<ProductResponse> {
  const skip = (page - 1) * limit;
  const res = await api.get<ProductResponse>("/products", {
    params: { search, limit, skip },
  });
  res.data.products = res.data.products.map((p) => ({
    ...p,
    shippingInformation:
      p.shippingInformation ??
      (Math.random() > 0.5 ? "Free Shipping" : "Standard Shipping"),
  }));
  return res.data;
}
