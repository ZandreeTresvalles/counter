import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchCart,
  putCartItem,
  deleteCartItem,
  type CartItem,
} from "../services/cartService";
import { Link, useNavigate } from "react-router-dom";
import "../styles/content.css";
import "../styles/cart.css";

const CartPage = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    data: cart = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
  });

  const updateQuantity = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      putCartItem(id, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const removeItem = useMutation({
    mutationFn: (id: number) => deleteCartItem(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const subtotal = cart.reduce(
    (sum: number, item: CartItem) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="cart-page">
      <div className="content">
        <h2 className="cart-title">Your Cart</h2>
        {isLoading ? (
          <div className="cart-placeholder">Loading cart...</div>
        ) : error ? (
          <div className="cart-placeholder error">Error loading cart.</div>
        ) : cart.length === 0 ? (
          <div className="cart-empty-state">
            <span
              role="img"
              aria-label="Empty cart"
              style={{ fontSize: "2rem" }}
            >
              🛒
            </span>
            <p>Your cart is empty.</p>
            <Link to="/" className="button">
              Back to Shop
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-table-wrapper">
              <table className="cart-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Brand</th>
                    <th>Category</th>
                    <th>Unit Price</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item: CartItem) => (
                    <tr key={item.id}>
                      <td className="cart-product-cell">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          width={48}
                          height={48}
                          className="cart-thumb"
                        />
                        <span>{item.title}</span>
                      </td>
                      <td>{item.brand}</td>
                      <td>{item.category}</td>
                      <td>${item.price.toFixed(2)}</td>
                      <td>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            updateQuantity.mutate({
                              id: item.id,
                              quantity: Number(e.target.value),
                            })
                          }
                          disabled={updateQuantity.isPending}
                          className="cart-qty-input"
                        />
                      </td>
                      <td>${(item.price * item.quantity).toFixed(2)}</td>
                      <td>
                        <button
                          onClick={() => removeItem.mutate(item.id)}
                          disabled={removeItem.isPending}
                          className="button button-danger"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="cart-summary">
              <div className="cart-total">
                <span>Subtotal:</span>
                <span className="cart-total-amount">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <button
                onClick={() => navigate("/checkout")}
                disabled={cart.length === 0}
                className="button button-primary"
              >
                Proceed to Checkout
              </button>
              <Link to="/" className="button button-link">
                Back to Shop
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartPage;
