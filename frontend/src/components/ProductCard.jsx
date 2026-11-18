import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../utils/currency';
import { API_BASE_URL } from '../services/api';

export const ProductCard = ({ product }) => {
  const imgUrl = product.primary_image?.startsWith('http')
    ? product.primary_image
    : `${API_BASE_URL}${product.primary_image || ''}`;

  return (
    <div className="group relative bg-white border border-slate-200/80 rounded-2xl overflow-hidden hover:shadow-xl hover:border-slate-300 transition duration-300 flex flex-col justify-between">
      <div>
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-slate-100">
          <img
            src={imgUrl}
            alt={product.title}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
            onError={(e) => {
              e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><rect width='100%' height='100%' fill='%231e293b'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-size='16'>TrendFit Product</text></svg>";
            }}
          />

          {/* Discount Badge */}
          {product.discount_percent > 0 && (
            <span className="absolute top-3 left-3 bg-rose-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
              {product.discount_percent}% OFF
            </span>
          )}

          {/* Stock or Featured Indicator */}
          {product.is_featured && (
            <span className="absolute top-3 right-3 bg-amber-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              Featured
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            {product.category_name}
          </p>

          <Link to={`/products/${product.slug}`} className="block">
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-600 transition line-clamp-1">
              {product.title}
            </h3>
          </Link>

          {/* Color & Size Preview */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <div className="flex items-center gap-1">
              {product.available_colors?.slice(0, 4).map((c, idx) => (
                <span
                  key={idx}
                  title={c.color_name}
                  className="w-3.5 h-3.5 rounded-full border border-slate-300"
                  style={{ backgroundColor: c.color_hex }}
                />
              ))}
              {product.available_colors?.length > 4 && (
                <span className="text-[10px] text-slate-400">+{product.available_colors.length - 4}</span>
              )}
            </div>
            <span>{product.available_sizes?.join(', ')}</span>
          </div>
        </div>
      </div>

      {/* Pricing & CTA */}
      <div className="px-4 pb-4 pt-1 flex items-center justify-between border-t border-slate-100">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-slate-900">
              {formatINR(product.discount_price)}
            </span>
            {product.base_price > product.discount_price && (
              <span className="text-xs text-slate-600 line-through">
                {formatINR(product.base_price)}
              </span>
            )}
          </div>
          <span className="text-[10px] text-emerald-800 font-semibold">Value Best Price</span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="text-xs font-bold text-slate-900 group-hover:text-sky-600 bg-slate-100 group-hover:bg-sky-50 px-3 py-1.5 rounded-lg transition"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};
