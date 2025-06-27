import type { Product } from "../services/productService";

interface ProductCardProps {
  product: Product;
  children: React.ReactNode;
}

const ProductCard = ({ product, children }: ProductCardProps) => (
  <article className="product-card">
    <img
      src={product.thumbnail}
      alt={product.title}
      className="product-thumb"
    />
    <div className="product-info">
      <h2>{product.title}</h2>
      <p className="brand">{product.brand}</p>
      <p className="category">{product.category}</p>
      <p className="price">${product.price}</p>
      <p className="rating">⭐ {product.rating}</p>
      <p className="stock">{product.stock} in stock</p>
      <p className="shipping">{product.shippingInformation}</p>
    </div>
    <div>{children}</div>
  </article>
);

export default ProductCard;
