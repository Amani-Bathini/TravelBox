import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Compass,
  Cpu,
  Droplets,
  Filter,
  Headphones,
  Layers,
  Moon,
  RotateCcw,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import { ProductSkeletonGrid } from '../components/UIPrimitives';
import { useStore } from '../context/StoreContext';

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-2500', label: '₹1,000 – ₹2,500', min: 1000, max: 2500 },
  { id: '2500-5000', label: '₹2,500 – ₹5,000', min: 2501, max: 5000 },
  { id: 'over-5000', label: '₹5,000 & Above', min: 5001, max: Infinity },
];

const RATING_FILTERS = [
  { id: 'all', label: 'All Ratings', min: 0 },
  { id: '4.8', label: '4.8 & up', min: 4.8 },
  { id: '4.5', label: '4.5 & up', min: 4.5 },
  { id: '4.0', label: '4.0 & up', min: 4.0 },
];

const CATEGORY_ICONS = {
  All: Compass,
  'Travel backpacks': Briefcase,
  'Cabin trolley bags': Briefcase,
  'Check-in luggage': Layers,
  'Duffel bags': Briefcase,
  'Laptop travel bags': Cpu,
  'Packing cubes and luggage organizers': Layers,
  'Toiletry and cosmetic bags': Droplets,
  'Passport holders and travel wallets': Tag,
  'Travel neck pillows': Moon,
  'Luggage tags and locks': ShieldCheck,
  'Travel pouches': Headphones,
  'Travel accessories': Sparkles,
  'Travel electronics and adapters': Cpu,
};

export default function Shop() {
  const { categories, products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const PAGE_SIZE = 16;

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All'
  );
  const [priceRange, setPriceRange] = useState('all');
  const [minRating, setMinRating] = useState('all');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [sortBy, setSortBy] = useState('popularity');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const catParam = searchParams.get('category') || 'All';
    setSearchQuery(qParam);
    setSelectedCategory(catParam);
  }, [searchParams]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, selectedCategory, priceRange, minRating, selectedBrands, sortBy, inStockOnly]);

  const triggerFilterShimmer = () => {
    setIsFiltering(true);
    setTimeout(() => setIsFiltering(false), 160);
  };

  const handleCategoryChange = (catName) => {
    setSelectedCategory(catName);
    const next = new URLSearchParams(searchParams);
    if (catName === 'All') next.delete('category');
    else next.set('category', catName);
    setSearchParams(next);
    triggerFilterShimmer();
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    const next = new URLSearchParams(searchParams);
    if (query.trim()) next.set('q', query.trim());
    else next.delete('q');
    setSearchParams(next);
    triggerFilterShimmer();
  };

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
    triggerFilterShimmer();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setPriceRange('all');
    setMinRating('all');
    setSelectedBrands([]);
    setSortBy('popularity');
    setInStockOnly(false);
    setSearchParams({});
  };

  const categoryCounts = useMemo(() => {
    const map = { All: products.length };
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [products]);

  const brandOptions = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      const b = (p.brand || 'TravelBox').trim();
      counts[b] = (counts[b] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [products]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'All') count += 1;
    if (priceRange !== 'all') count += 1;
    if (minRating !== 'all') count += 1;
    if (selectedBrands.length > 0) count += selectedBrands.length;
    if (inStockOnly) count += 1;
    if (searchQuery.trim()) count += 1;
    return count;
  }, [selectedCategory, priceRange, minRating, selectedBrands, inStockOnly, searchQuery]);

  const filteredProducts = useMemo(() => {
    const rangeObj = PRICE_RANGES.find((r) => r.id === priceRange);
    const ratingObj = RATING_FILTERS.find((r) => r.id === minRating);
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (rangeObj && rangeObj.id !== 'all') {
        if (p.price < rangeObj.min || p.price > rangeObj.max) return false;
      }
      if (ratingObj && ratingObj.min > 0) {
        if (Number(p.rating) < ratingObj.min) return false;
      }
      if (selectedBrands.length > 0) {
        const brand = (p.brand || 'TravelBox').trim();
        if (!selectedBrands.includes(brand)) return false;
      }
      if (q) {
        const hay = `${p.name} ${p.brand || ''} ${p.category} ${p.description} ${(
          p.tags || []
        ).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'newest')
      sorted.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (dateA !== dateB) return dateB - dateA;
        return String(b.id).localeCompare(String(a.id));
      });
    else sorted.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

    return sorted;
  }, [
    products,
    selectedCategory,
    priceRange,
    minRating,
    selectedBrands,
    sortBy,
    inStockOnly,
    searchQuery,
  ]);

  const renderSidebarContent = () => (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span
          className="fw-bold d-inline-flex align-items-center gap-2"
          style={{ color: '#073B46', fontSize: '0.98rem' }}
        >
          <Filter size={16} /> Filter Gear
          {activeFilterCount > 0 && (
            <span
              className="badge rounded-pill text-white"
              style={{ backgroundColor: '#F46B2D', fontSize: '0.7rem' }}
            >
              {activeFilterCount}
            </span>
          )}
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            className="btn btn-link btn-sm text-decoration-none p-0 fw-semibold d-inline-flex align-items-center gap-1"
            style={{ color: '#F46B2D' }}
            onClick={handleResetFilters}
          >
            <RotateCcw size={13} /> Reset
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="tb-shop-filter-section">
        <h2 className="tb-shop-filter-heading">Categories</h2>
        <div className="d-flex flex-column gap-1">
          <button
            type="button"
            className={`tb-shop-filter-list-btn ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('All')}
          >
            <span>All Categories</span>
            <span className="small opacity-75">{categoryCounts.All || 0}</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`tb-shop-filter-list-btn ${
                selectedCategory === c.name ? 'active' : ''
              }`}
              onClick={() => handleCategoryChange(c.name)}
            >
              <span className="text-truncate pe-2">{c.name}</span>
              <span className="small opacity-75">{categoryCounts[c.name] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="tb-shop-filter-section">
        <h2 className="tb-shop-filter-heading">Price Range</h2>
        <div className="d-flex flex-column gap-2">
          {PRICE_RANGES.map((r) => (
            <div className="form-check m-0" key={r.id}>
              <input
                className="form-check-input"
                type="radio"
                name="priceRangeSidebar"
                id={`price-${r.id}`}
                checked={priceRange === r.id}
                onChange={() => {
                  setPriceRange(r.id);
                  triggerFilterShimmer();
                }}
              />
              <label
                className="form-check-label small"
                style={{ color: '#18343D', cursor: 'pointer' }}
                htmlFor={`price-${r.id}`}
              >
                {r.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Ratings Filter */}
      <div className="tb-shop-filter-section">
        <h2 className="tb-shop-filter-heading">Customer Ratings</h2>
        <div className="d-flex flex-column gap-2">
          {RATING_FILTERS.map((rf) => (
            <div className="form-check m-0" key={rf.id}>
              <input
                className="form-check-input"
                type="radio"
                name="ratingFilter"
                id={`rating-${rf.id}`}
                checked={minRating === rf.id}
                onChange={() => {
                  setMinRating(rf.id);
                  triggerFilterShimmer();
                }}
              />
              <label
                className="form-check-label small d-inline-flex align-items-center gap-1"
                style={{ color: '#18343D', cursor: 'pointer' }}
                htmlFor={`rating-${rf.id}`}
              >
                {rf.min > 0 && <Star size={12} fill="#f4b400" stroke="#f4b400" />}
                <span>{rf.label}</span>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Brand Filters */}
      <div className="tb-shop-filter-section">
        <h2 className="tb-shop-filter-heading">Brands</h2>
        <div className="d-flex flex-column gap-2" style={{ maxHeight: 210, overflowY: 'auto' }}>
          {brandOptions.map((b) => (
            <div
              className="form-check m-0 d-flex align-items-center justify-content-between pe-1"
              key={b.name}
            >
              <div>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`brand-${b.name}`}
                  checked={selectedBrands.includes(b.name)}
                  onChange={() => toggleBrand(b.name)}
                />
                <label
                  className="form-check-label small"
                  style={{ color: '#18343D', cursor: 'pointer' }}
                  htmlFor={`brand-${b.name}`}
                >
                  {b.name}
                </label>
              </div>
              <span className="text-secondary" style={{ fontSize: '0.74rem' }}>
                {b.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="tb-shop-filter-section">
        <div className="form-check form-switch m-0">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            id="inStockSwitch"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              triggerFilterShimmer();
            }}
          />
          <label
            className="form-check-label small fw-semibold"
            style={{ color: '#18343D', cursor: 'pointer' }}
            htmlFor="inStockSwitch"
          >
            In Stock Only
          </label>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-outline-secondary btn-sm w-100 mt-4 rounded-3 d-inline-flex align-items-center justify-content-center gap-1 fw-semibold"
        onClick={handleResetFilters}
      >
        <RotateCcw size={14} /> Reset Filters
      </button>
    </>
  );

  return (
    <div className="tb-shop-page">
      <div className="tb-shop-backdrop" aria-hidden="true" />

      <div className="tb-shop-inner">
        {/* Shop Header */}
        <div className="tb-shop-header-card mb-4">
          <svg
            className="tb-shop-header-decor"
            viewBox="0 0 340 155"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M15 128 Q 140 20 292 58"
              stroke="#E1EFE5"
              strokeOpacity="0.22"
              strokeWidth="1.6"
              strokeDasharray="5 6"
            />
            <circle cx="292" cy="58" r="24" stroke="#92E6B5" strokeOpacity="0.22" strokeWidth="1.3" strokeDasharray="3 4" />
            <circle cx="292" cy="58" r="4" fill="#EF7138" fillOpacity="0.65" />
            <path
              d="M188 38 L206 44 L192 50 L194 57 L186 49 L175 52 L179 45 L171 39 Z"
              fill="#92E6B5"
              fillOpacity="0.32"
            />
          </svg>
          <div className="row g-3 align-items-center justify-content-between position-relative" style={{ zIndex: 1 }}>
            <div className="col-12 col-lg-7">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                <span className="tb-shop-count-pill">
                  <Sparkles size={13} />
                  <span>Authentic Indian Travel Brands · INR Pricing</span>
                </span>
              </div>
              <h1 className="tb-shop-title font-display mb-2">
                Shop <span className="tb-shop-title-mint">Travel Essentials</span>
              </h1>
              <p className="tb-shop-subtitle mb-0">
                Discover everything you need for comfortable, organized and stress-free journeys.
              </p>
            </div>

            <div className="col-12 col-lg-5">
              <SearchBar
                initialValue={searchQuery}
                onSearch={handleSearch}
                placeholder="Search backpacks, cubes, adapters, locks..."
              />
            </div>
          </div>

          {/* Horizontal Scrollable Category Pills */}
          <div
            className="tb-shop-cat-strip mt-3 pt-3"
            style={{ borderTop: '1px solid rgba(225, 239, 229, 0.16)' }}
          >
            <button
              type="button"
              className={`tb-shop-cat-pill ${selectedCategory === 'All' ? 'active' : ''}`}
              onClick={() => handleCategoryChange('All')}
            >
              <Compass size={15} />
              <span>All Categories</span>
            </button>
            {categories.map((cat) => {
              const IconComp = CATEGORY_ICONS[cat.name] || Tag;
              const isActive = selectedCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`tb-shop-cat-pill ${isActive ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat.name)}
                >
                  <IconComp size={15} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Layout: Left Sidebar + Right Product Grid */}
        <div className="row g-4 align-items-start">
          {/* Desktop Left Sidebar */}
          <aside className="col-lg-3 d-none d-lg-block">
            <div className="tb-shop-sidebar">{renderSidebarContent()}</div>
          </aside>

          {/* Right Product Area */}
          <div className="col-12 col-lg-9">
            {/* Toolbar */}
            <div className="tb-shop-toolbar d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-sm d-lg-none d-inline-flex align-items-center gap-1 fw-semibold"
                  style={{
                    backgroundColor: '#073F46',
                    color: '#FFFFFF',
                    borderRadius: '10px',
                    padding: '0.45rem 0.85rem',
                  }}
                  onClick={() => setMobileFiltersOpen(true)}
                >
                  <Filter size={14} />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span
                      className="badge rounded-pill ms-1"
                      style={{ backgroundColor: '#F47735' }}
                    >
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {(selectedCategory !== 'All' || searchQuery) && (
                  <span className="small fw-semibold" style={{ color: '#073F46' }}>
                    {selectedCategory !== 'All' && <span>{selectedCategory}</span>}
                    {searchQuery && (
                      <span style={{ color: '#75818A' }}> · &ldquo;{searchQuery}&rdquo;</span>
                    )}
                  </span>
                )}
              </div>

              <div className="d-flex align-items-center gap-2 ms-auto">
                <label
                  htmlFor="shop-sort-select"
                  className="small d-inline-flex align-items-center gap-1 mb-0"
                  style={{ color: '#75818A' }}
                >
                  <SlidersHorizontal size={14} /> Sort:
                </label>
                <select
                  id="shop-sort-select"
                  className="form-select form-select-sm"
                  style={{
                    width: 'auto',
                    minWidth: '175px',
                    borderRadius: '10px',
                    borderColor: 'rgba(7, 59, 70, 0.16)',
                    color: '#18343D',
                    fontWeight: 600,
                  }}
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    triggerFilterShimmer();
                  }}
                >
                  <option value="popularity">Popularity</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest Arrivals</option>
                </select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterCount > 0 && (
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                {selectedBrands.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className="btn btn-sm bg-white border rounded-pill d-inline-flex align-items-center gap-1 shadow-sm"
                    style={{ fontSize: '0.76rem', color: '#073B46', fontWeight: 600 }}
                    onClick={() => toggleBrand(brand)}
                  >
                    <span>Brand: {brand}</span>
                    <X size={12} />
                  </button>
                ))}
                {minRating !== 'all' && (
                  <button
                    type="button"
                    className="btn btn-sm bg-white border rounded-pill d-inline-flex align-items-center gap-1 shadow-sm"
                    style={{ fontSize: '0.76rem', color: '#073B46', fontWeight: 600 }}
                    onClick={() => setMinRating('all')}
                  >
                    <span>{minRating}★ &amp; up</span>
                    <X size={12} />
                  </button>
                )}
                {priceRange !== 'all' && (
                  <button
                    type="button"
                    className="btn btn-sm bg-white border rounded-pill d-inline-flex align-items-center gap-1 shadow-sm"
                    style={{ fontSize: '0.76rem', color: '#073B46', fontWeight: 600 }}
                    onClick={() => setPriceRange('all')}
                  >
                    <span>{PRICE_RANGES.find((r) => r.id === priceRange)?.label}</span>
                    <X size={12} />
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    className="btn btn-sm bg-white border rounded-pill d-inline-flex align-items-center gap-1 shadow-sm"
                    style={{ fontSize: '0.76rem', color: '#073B46', fontWeight: 600 }}
                    onClick={() => setInStockOnly(false)}
                  >
                    <span>In Stock Only</span>
                    <X size={12} />
                  </button>
                )}
              </div>
            )}

            {/* Product Grid or Skeleton / Empty State */}
            {isFiltering ? (
              <ProductSkeletonGrid count={8} />
            ) : filteredProducts.length === 0 ? (
              <div className="tb-shop-sidebar text-center p-5">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                  style={{
                    width: 60,
                    height: 60,
                    backgroundColor: 'rgba(244, 107, 45, 0.12)',
                    color: '#F46B2D',
                  }}
                >
                  <Compass size={28} />
                </div>
                <h2 className="h5 fw-bold mb-2" style={{ color: '#073B46' }}>
                  No travel essentials matched your filters
                </h2>
                <p className="mb-4 mx-auto" style={{ color: '#75818A', maxWidth: 420 }}>
                  Try broadening your price range, clearing brand selections, or browsing all
                  travel gear categories.
                </p>
                <button
                  type="button"
                  className="btn tb-shop-add-btn px-4 py-2"
                  onClick={handleResetFilters}
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="tb-shop-grid">
                  {filteredProducts.slice(0, visibleCount).map((product, idx) => (
                    <ProductCard key={product.id} product={product} index={idx} />
                  ))}
                </div>

                {filteredProducts.length > visibleCount && (
                  <div className="mt-4 d-flex flex-wrap justify-content-center gap-2">
                    <button
                      type="button"
                      className="btn tb-shop-add-btn px-4 py-2"
                      onClick={() =>
                        setVisibleCount((prev) =>
                          Math.min(prev + PAGE_SIZE, filteredProducts.length)
                        )
                      }
                    >
                      Load More Products
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm px-3 py-2 fw-semibold rounded-3"
                      style={{
                        backgroundColor: 'rgba(248, 247, 243, 0.14)',
                        color: '#FFFFFF',
                        border: '1px solid rgba(248, 247, 243, 0.3)',
                      }}
                      onClick={() => setVisibleCount(filteredProducts.length)}
                    >
                      View All
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <>
          <div
            className="tb-shop-drawer-backdrop d-lg-none"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="tb-shop-drawer-panel d-lg-none" role="dialog" aria-label="Filters">
            <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom">
              <span className="fw-bold" style={{ color: '#073B46' }}>
                Shop Filters
              </span>
              <button
                type="button"
                className="btn btn-sm btn-light rounded-circle"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            {renderSidebarContent()}
            <button
              type="button"
              className="btn tb-shop-add-btn w-100 mt-3 py-2"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </>
      )}
    </div>
  );
}
