import { useState } from "react";
import type { Product } from "../services/productService";
import ProductCard from "./ProductCard";
import { postCartItem } from "../services/cartService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import "../styles/product.css";
interface ProductListProps {
  products: Product[];
}

const ProductList = ({ products }: ProductListProps) => {
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const queryClient = useQueryClient();

  const addToCartMutation = useMutation({
    mutationFn: async ({
      product,
      quantity,
    }: {
      product: Product;
      quantity: number;
    }) => postCartItem({ ...product, quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: () => {
      setError("Failed to add to cart. Please try again.");
    },
  });

  const handleQuantityChange = (productId: number, delta: number) => {
    setQuantities((prev) => {
      const next = { ...prev };
      const newQty = Math.max(1, (next[productId] ?? 1) + delta);
      next[productId] = newQty;
      return next;
    });
  };

  const handleAddToCart = async (product: Product) => {
    setError(null);
    setLoadingId(product.id);
    setSuccessId(null);
    const quantity = quantities[product.id] ?? 1;
    addToCartMutation.mutate(
      { product, quantity },
      {
        onSuccess: () => {
          setSuccessId(product.id);
          setTimeout(() => setSuccessId(null), 1200);
        },
        onError: () => {
          setError("Failed to add to cart. Please try again.");
        },
        onSettled: () => {
          setLoadingId(null);
        },
      }
    );
  };

  return (
    <section className="product-list" aria-live="polite">
      {products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        products.map((product) => (
          <div
            key={product.id}
            className="product-list-item"
            style={{ position: "relative" }}
          >
            <div style={{ width: "100%" }}>
              <ProductCard
                product={product}
                children={
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      marginTop: "0.5rem",
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => handleQuantityChange(product.id, -1)}
                      disabled={
                        loadingId === product.id ||
                        (quantities[product.id] ?? 1) <= 1
                      }
                      style={{ width: 28, height: 28 }}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={quantities[product.id] ?? 1}
                      onChange={(e) =>
                        setQuantities((q) => ({
                          ...q,
                          [product.id]: Math.max(1, Number(e.target.value)),
                        }))
                      }
                      style={{ width: 40, textAlign: "center" }}
                      disabled={loadingId === product.id}
                      aria-label="Product quantity"
                    />
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => handleQuantityChange(product.id, 1)}
                      disabled={loadingId === product.id}
                      style={{ width: 28, height: 28 }}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="add-to-cart-btn"
                      onClick={() => handleAddToCart(product)}
                      disabled={loadingId === product.id}
                      style={{ marginLeft: "auto", minWidth: 100 }}
                    >
                      {loadingId === product.id
                        ? "Adding..."
                        : successId === product.id
                        ? "Added!"
                        : "Add to Cart"}
                    </button>
                  </div>
                }
              />

              {error && loadingId === product.id && (
                <span className="product-card-status error">{error}</span>
              )}
            </div>
          </div>
        ))
      )}
    </section>
  );
};

export default ProductList;
