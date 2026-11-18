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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {selectedCategory ? `${selectedCategory.toUpperCase()} COLLECTION` : 'All Apparel (₹299–₹1,499)'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Showing {products.length} affordable, quality crafted garments
          </p>
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
          </label>
          <select
            value={ordering}
            onChange={(e) => updateFilter('ordering', e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="-created_at">Newest First</option>
            <option value="discount_price">Price: Low to High</option>
            <option value="-discount_price">Price: High to Low</option>
            <option value="title">Alphabetical (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mt-8">
        
        {/* Filter Sidebar */}
        <aside className="space-y-6 lg:block">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-sky-600" /> Filters
              </span>
              {(selectedCategory || minPrice || maxPrice || selectedSize || searchKeyword) && (
                <button
                  onClick={clearAllFilters}
                  className="text-[11px] font-semibold text-rose-600 hover:underline"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Categories</h4>
              <div className="space-y-1">
                <button
                  onClick={() => updateFilter('category', '')}
                  className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition ${
                    !selectedCategory ? 'bg-sky-50 text-sky-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <div key={cat.id} className="space-y-0.5">
                    <button
                      onClick={() => updateFilter('category', cat.slug)}
                      className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition ${
                        selectedCategory === cat.slug ? 'bg-sky-50 text-sky-700 font-bold' : 'text-slate-700 font-medium hover:bg-slate-50'
                      }`}
                    >
                      {cat.name}
                    </button>
                    {cat.subcategories?.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => updateFilter('category', sub.slug)}
                        className={`w-full text-left text-[11px] pl-6 pr-2 py-1 rounded-md transition ${
                          selectedCategory === sub.slug ? 'bg-sky-100 text-sky-800 font-bold' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        ↳ {sub.name}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Price Brackets */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Price Range (₹)</h4>
              <div className="space-y-1.5 text-xs text-slate-600">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price_bracket"
                    checked={!minPrice && !maxPrice}
                    onChange={() => { updateFilter('min_price', ''); updateFilter('max_price', ''); }}
                    className="text-sky-600 focus:ring-sky-500"
                  />
                  <span>All (₹299 – ₹1,499)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price_bracket"
                    checked={maxPrice === '499'}
                    onChange={() => { updateFilter('min_price', '299'); updateFilter('max_price', '499'); }}
                    className="text-sky-600 focus:ring-sky-500"
                  />
                  <span>Under ₹499</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price_bracket"
                    checked={minPrice === '500' && maxPrice === '999'}
                    onChange={() => { updateFilter('min_price', '500'); updateFilter('max_price', '999'); }}
                    className="text-sky-600 focus:ring-sky-500"
                  />
                  <span>₹500 – ₹999</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price_bracket"
                    checked={minPrice === '1000'}
                    onChange={() => { updateFilter('min_price', '1000'); updateFilter('max_price', '1499'); }}
                    className="text-sky-600 focus:ring-sky-500"
                  />
                  <span>₹1,000 – ₹1,499</span>
                </label>
              </div>
            </div>

            {/* Size Filter */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Size</h4>
              <div className="flex flex-wrap gap-2">
                {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => updateFilter('size', selectedSize === sz ? '' : sz)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                      selectedSize === sz
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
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
                <div key={n} className="h-80 bg-slate-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
              <div className="text-4xl">🔍</div>
              <h3 className="text-base font-bold text-slate-900">No clothing matches your filters</h3>
              <p className="text-xs text-slate-500">Try loosening your price or category filters to see more results.</p>
              <button
                onClick={clearAllFilters}
                className="mt-2 px-5 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg"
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
