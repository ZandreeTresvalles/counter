import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import Pagination from "../components/Pagination";
import { fetchProducts } from "../services/productService";
import { fetchCart, type CartItem } from "../services/cartService";
import "../styles/landing.css";
import "../styles/cart.css";

const PRODUCTS_PER_PAGE = 10;

function CartDropdown({ cart }: { cart: CartItem[] }) {
  return (
    <div className="cart-dropdown">
      {cart.length === 0 ? (
        <div className="cart-empty">Cart is empty</div>
      ) : (
        <ul>
          {cart.map((item) => (
            <li key={item.id} className="cart-dropdown-item">
              <img
                src={item.thumbnail}
                alt={item.title}
                width={40}
                height={40}
              />
              <div>
                <div>{item.title}</div>
                <div>
                  Qty: {item.quantity} &times; ${item.price}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link to="/cart" className="cart-dropdown-link">
        View Cart
      </Link>
    </div>
  );
}

function LandingPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const {
    data: productsData,
    isLoading: productsLoading,
    error: productsError,
  } = useQuery({
    queryKey: ["products", { search, page }],
    queryFn: () => fetchProducts(search, page, PRODUCTS_PER_PAGE),
  });

  const { data: cart = [] } = useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
    staleTime: 200 * 60,
  });

  const [cartOpen, setCartOpen] = useState(false);
  const cartTimeout = useRef<number | null>(null);

  const handleCartEnter = () => {
    if (cartTimeout.current) clearTimeout(cartTimeout.current);
    setCartOpen(true);
  };

  const handleCartLeave = () => {
    cartTimeout.current = setTimeout(() => setCartOpen(false), 120);
  };

  return (
    <div className="landing-root">
      <header className="landing-header" style={{ position: "relative" }}>
        <h1>ShopFront</h1>
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
        />
        <div
          className="cart-header"
          tabIndex={0}
          onMouseEnter={handleCartEnter}
          onMouseLeave={handleCartLeave}
          onFocus={handleCartEnter}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setCartOpen(false);
          }}
          style={{ position: "absolute", top: 32, right: 32 }}
        >
          <button className="cart-btn" aria-label="View cart">
            🛒
            <span className="cart-count">{cart.length}</span>
          </button>
          {cartOpen && <CartDropdown cart={cart} />}
        </div>
      </header>
      <section className="landing-content">
        {productsLoading ? (
          <div className="loading-container">
            <p>Loading...</p>
          </div>
        ) : productsError ? (
          <div className="loading-container">
            <p>Error loading products.</p>
          </div>
        ) : (
          <ProductList products={productsData?.products ?? []} />
        )}
      </section>
      <footer className="landing-footer">
        <Pagination
          current={page}
          total={
            productsData ? Math.ceil(productsData.total / PRODUCTS_PER_PAGE) : 1
          }
          onPageChange={setPage}
        />
      </footer>
    </div>
  );
}

export default LandingPage;
