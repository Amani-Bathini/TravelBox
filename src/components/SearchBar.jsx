import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function SearchBar({
  placeholder = 'Search carry-ons, packing cubes, adapters...',
  initialValue = '',
  onSearch,
  className = '',
  size = 'md',
}) {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query);
    } else {
      const trimmed = query.trim();
      navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`d-flex align-items-center gap-2 ${className}`}>
      <div className="position-relative flex-grow-1">
        <Search
          size={17}
          className="position-absolute top-50 translate-middle-y text-secondary"
          style={{ left: 14 }}
        />
        <input
          type="search"
          className={`form-control ${size === 'lg' ? 'form-control-lg' : ''}`}
          style={{ paddingLeft: 40 }}
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (onSearch) onSearch(e.target.value);
          }}
        />
      </div>
      <button
        type="submit"
        className={`btn btn-tb-accent ${size === 'lg' ? 'btn-lg' : ''}`}
      >
        Search
      </button>
    </form>
  );
}
