interface Props {
  current: number;
  total: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<Props> = ({ current, total, onPageChange }) => {
  const pages = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <nav className="pagination" aria-label="Product pages">
      {pages.map((page) => (
        <button
          key={page}
          className={page === current ? "active" : ""}
          onClick={() => onPageChange(page)}
          aria-current={page === current ? "page" : undefined}
        >
          {page}
        </button>
      ))}
    </nav>
  );
};

export default Pagination;
