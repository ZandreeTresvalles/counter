import api from "./api";
import { readJSON } from "./localStore";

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

// Only the fields the UI renders; keeps DummyJSON payloads small.
const SELECT = "id,title,brand,category,price,rating,stock,thumbnail,shippingInformation";

// Stock reductions made by local checkouts (replaces the backend's in-memory stock cache).
export const STOCK_KEY = "shopfrontend.stockAdjustments";

function applyStock(p: Product): Product {
  const adj = readJSON<Record<string, number>>(STOCK_KEY, {});
  const delta = adj[p.id] ?? 0;
  return delta ? { ...p, stock: Math.max(0, p.stock + delta) } : p;
}

// Full catalogue (~194 items) fetched once, used for title search like the old
// backend did (case-insensitive substring match on title).
let catalogue: Promise<Product[]> | null = null;

function loadCatalogue(): Promise<Product[]> {
  if (!catalogue) {
    catalogue = api
      .get<{ products: Product[] }>("/products", {
        params: { limit: 0, select: SELECT },
      })
      .then((res) => res.data.products)
      .catch((err) => {
        catalogue = null; // allow retry after a failure
        throw err;
      });
  }
  return catalogue;
}

export async function fetchProducts(
  search: string,
  page: number,
  limit: number
): Promise<ProductResponse> {
  const skip = (page - 1) * limit;
  const q = search.trim().toLowerCase();

  let data: ProductResponse;
  if (q) {
    const all = await loadCatalogue();
    const matches = all.filter((p) => p.title?.toLowerCase().includes(q));
    data = {
      products: matches.slice(skip, skip + limit),
      total: matches.length,
      skip,
      limit,
    };
  } else {
    const res = await api.get<ProductResponse>("/products", {
      params: { limit, skip, select: SELECT },
    });
    data = res.data;
  }

  return {
    ...data,
    products: data.products.map((p) =>
      applyStock({
        ...p,
        shippingInformation:
          p.shippingInformation ??
          (Math.random() > 0.5 ? "Free Shipping" : "Standard Shipping"),
      })
    ),
  };
}
