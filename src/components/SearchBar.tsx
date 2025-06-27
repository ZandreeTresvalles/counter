interface Props {
  value: string;
  onChange: (v: string) => void;
}

const SearchBar = ({ value, onChange }: Props) => (
  <form
    className="search-bar"
    role="search"
    onSubmit={(e) => e.preventDefault()}
  >
    <label htmlFor="search-input" className="visually-hidden">
      Search products
    </label>
    <input
      id="search-input"
      type="search"
      placeholder="Search by title or brand..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoComplete="off"
      aria-label="Search products"
    />
  </form>
);

export default SearchBar;
