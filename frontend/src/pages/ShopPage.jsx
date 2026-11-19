import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { productService } from '../services';
import { ProductCard } from '../components/ProductCard';

export const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const selectedCategory = searchParams.get('category') || '';
  const searchKeyword = searchParams.get('search') || '';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const selectedSize = searchParams.get('size') || '';
  const ordering = searchParams.get('ordering') || '-created_at';

  useEffect(() => {
    productService.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {
      category: selectedCategory || undefined,
      search: searchKeyword || undefined,
      min_price: minPrice || undefined,
      max_price: maxPrice || undefined,
      size: selectedSize || undefined,
      ordering: ordering || undefined,
    };

    productService.getProducts(params)
      .then((data) => {
        setProducts(data.results || data || []);
      })
      .catch((err) => console.error("Error fetching products:", err))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchKeyword, minPrice, maxPrice, selectedSize, ordering]);

  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    setSearchParams(nextParams);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-white">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-ocean/40 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {selectedCategory ? `${selectedCategory.toUpperCase()} COLLECTION` : 'All Apparel (₹299–₹1,499)'}
          </h1>
          <p className="text-xs sm:text-sm text-muted-slate mt-1">
            Showing {products.length} affordable, quality crafted garments
          </p>
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-champagne" /> Sort:
          </label>
          <select
            value={ordering}
            onChange={(e) => updateFilter('ordering', e.target.value)}
            className="text-xs bg-midnight-surface border border-ocean/60 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:ring-2 focus:ring-champagne"
          >
            <option value="-created_at">Newest First</option>
            <option value="discount_price">Price: Low to High</option>
            <option value="-discount_price">Price: High to Low</option>
            <option value="title">Alphabetical (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
        
        {/* Filter Sidebar */}
        <aside className="space-y-6 lg:block">
          <div className="bg-midnight-surface p-5 rounded-2xl border border-ocean/50 shadow-xl space-y-6 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-ocean/30">
              <span className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-champagne" /> Filters
              </span>
              {(selectedCategory || minPrice || maxPrice || selectedSize || searchKeyword) && (
                <button
                  onClick={clearAllFilters}
                  className="text-[11px] text-champagne hover:underline font-semibold"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Categories</h4>
              <div className="space-y-1">
                <button
                  onClick={() => updateFilter('category', '')}
                  className={`w-full text-left text-xs px-3 py-2 rounded-xl transition ${
                    !selectedCategory ? 'bg-champagne text-midnight font-bold shadow-md' : 'text-slate-300 hover:bg-ocean/30'
                  }`}
                >
                  All Products
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => updateFilter('category', c.slug)}
                    className={`w-full text-left text-xs px-3 py-2 rounded-xl transition ${
                      selectedCategory === c.slug ? 'bg-champagne text-midnight font-bold shadow-md' : 'text-slate-300 hover:bg-ocean/30'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Price Brackets (Strictly ₹299–₹1,499) */}
            <div className="space-y-3 pt-3 border-t border-ocean/30">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Target Price Range (₹)</h4>
              <div className="space-y-2 text-xs text-slate-200">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price_bracket"
                    checked={!minPrice && !maxPrice}
                    onChange={() => { updateFilter('min_price', ''); updateFilter('max_price', ''); }}
                    className="accent-champagne"
                  />
                  <span>All (₹299 – ₹1,499)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price_bracket"
                    checked={maxPrice === '499'}
                    onChange={() => { updateFilter('min_price', '299'); updateFilter('max_price', '499'); }}
                    className="accent-champagne"
                  />
                  <span>Under ₹499</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price_bracket"
                    checked={minPrice === '500' && maxPrice === '999'}
                    onChange={() => { updateFilter('min_price', '500'); updateFilter('max_price', '999'); }}
                    className="accent-champagne"
                  />
                  <span>₹500 – ₹999</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price_bracket"
                    checked={minPrice === '1000'}
                    onChange={() => { updateFilter('min_price', '1000'); updateFilter('max_price', '1499'); }}
                    className="accent-champagne"
                  />
                  <span>₹1,000 – ₹1,499</span>
                </label>
              </div>
            </div>

            {/* Size Filter */}
            <div className="space-y-2 pt-3 border-t border-ocean/30">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Size</h4>
              <div className="flex flex-wrap gap-2">
                {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => updateFilter('size', selectedSize === sz ? '' : sz)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                      selectedSize === sz
                        ? 'bg-champagne text-midnight border-champagne font-bold shadow-md'
                        : 'bg-midnight text-slate-200 border-ocean/60 hover:border-champagne hover:text-white'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </aside>

        {/* Product Grid Area */}
        <main className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 bg-midnight-surface animate-pulse rounded-2xl border border-ocean/30" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-midnight-surface border border-ocean/50 rounded-2xl p-12 text-center space-y-3">
              <div className="text-4xl">🔍</div>
              <h3 className="text-base font-bold text-white">No clothing matches your filters</h3>
              <p className="text-xs text-muted-slate">Try loosening your price or category filters to see more results.</p>
              <button
                onClick={clearAllFilters}
                className="mt-2 px-5 py-2.5 bg-champagne text-midnight font-bold text-xs rounded-xl hover:bg-white transition"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>

      </div>
    </div>
  );
};
