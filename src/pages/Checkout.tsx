import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchCart,
  checkoutCart,
  type CartItem,
} from "../services/cartService";
import { useNavigate } from "react-router-dom";
import "../styles/content.css";
import "../styles/checkout.css";

function getRandomDeliveryRange(): string {
  const now = new Date();
  const minDays = 2;
  const maxDays = 7;
  const startOffset =
    Math.floor(Math.random() * (maxDays - minDays + 1)) + minDays;
  const endOffset =
    startOffset + Math.floor(Math.random() * (maxDays - minDays + 1));
  const startDate = new Date(now);
  startDate.setDate(now.getDate() + startOffset);
  const endDate = new Date(now);
  endDate.setDate(now.getDate() + endOffset);

  const format = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  return `${format(startDate)} to ${format(endDate)}`;
}

interface CheckoutInfo {
  name: string;
  address: string;
  contactNumber: string;
  deliveryDateRange: string;
}

const initialForm: CheckoutInfo = {
  name: "",
  address: "",
  contactNumber: "",
  deliveryDateRange: getRandomDeliveryRange(),
};

const CheckoutPage = () => {
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState<{ [k: string]: boolean }>({});
  const [showConfirmation, setShowConfirmation] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: cart = [], isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
  });

  const mutation = useMutation({
    mutationFn: (info: CheckoutInfo) => checkoutCart(info),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      setShowConfirmation(true);
      setTimeout(() => {
        setShowConfirmation(false);
        navigate("/");
      }, 2500);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const isValid =
    form.name &&
    form.address &&
    form.contactNumber &&
    form.deliveryDateRange &&
    cart.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      mutation.mutate(form);
    }
  };

  if (isLoading) return <div className="checkout-placeholder">Loading...</div>;

  return (
    <div className="checkout-page">
      <div className="content checkout-content">
        <h2 className="checkout-title">Confirm Checkout</h2>
        <div className="checkout-main">
          <form className="checkout-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label>
                Name
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className={touched.name && !form.name ? "input-error" : ""}
                  autoComplete="name"
                />
                {touched.name && !form.name && (
                  <span className="error">Required</span>
                )}
              </label>
              <label>
                Address
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className={
                    touched.address && !form.address ? "input-error" : ""
                  }
                  autoComplete="street-address"
                />
                {touched.address && !form.address && (
                  <span className="error">Required</span>
                )}
              </label>
              <label>
                Contact Number
                <input
                  name="contactNumber"
                  value={form.contactNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className={
                    touched.contactNumber && !form.contactNumber
                      ? "input-error"
                      : ""
                  }
                  autoComplete="tel"
                />
                {touched.contactNumber && !form.contactNumber && (
                  <span className="error">Required</span>
                )}
              </label>
              <label>
                Delivery Date Range
                <input
                  name="deliveryDateRange"
                  value={form.deliveryDateRange}
                  readOnly
                  className="input-readonly"
                  style={{ background: "#f3f4f6", color: "#64748b" }}
                />
                <span className="info">
                  Delivery will occur between these dates.
                </span>
              </label>
            </div>
            <button
              type="submit"
              disabled={!isValid || mutation.isPending}
              className="button button-primary"
            >
              {mutation.isPending ? "Processing..." : "Checkout"}
            </button>
          </form>
          <div className="checkout-summary">
            <h3>Order Summary</h3>
            <ul>
              {cart.map((item: CartItem) => (
                <li key={item.id}>
                  {item.title} x {item.quantity} = ${item.price * item.quantity}
                </li>
              ))}
            </ul>
            <div className="checkout-total">
              Total: $
              {cart.reduce(
                (sum: number, item: CartItem) =>
                  sum + item.price * item.quantity,
                0
              )}
            </div>
          </div>
        </div>
        {showConfirmation && (
          <div className="checkout-confirmation-popup">
            <div className="confirmation-content">
              <h3>Order Confirmed!</h3>
              <p>
                Thank you for your purchase.
                <br />
                Your order will be delivered between{" "}
                <b>{form.deliveryDateRange}</b>.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
