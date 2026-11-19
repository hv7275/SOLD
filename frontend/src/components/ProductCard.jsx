import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../utils/currency';
import { API_BASE_URL } from '../services/api';

export const ProductCard = ({ product }) => {
  const imgUrl = product.primary_image?.startsWith('http')
    ? product.primary_image
    : `${API_BASE_URL}${product.primary_image || ''}`;

  return (
    <div className="group relative bg-midnight-surface border border-ocean/40 rounded-2xl overflow-hidden hover:border-champagne/60 hover:shadow-2xl hover:shadow-black/50 transition duration-300 flex flex-col justify-between max-w-xs w-full">
      <div>
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-midnight">
          <img
            src={imgUrl}
            alt={product.title}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
            onError={(e) => {
              e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><rect width='100%' height='100%' fill='%23121B2E'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23D4AF7A' font-size='16'>SOLDOUT Menswear</text></svg>";
            }}
          />

          {/* Discount Badge */}
          {product.discount_percent > 0 && (
            <span className="absolute top-3 left-3 bg-terracotta text-white text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-md">
              {product.discount_percent}% OFF
            </span>
          )}

          {/* Featured Indicator */}
          {product.is_featured && (
            <span className="absolute top-3 right-3 bg-ocean/90 border border-electric/40 text-electric text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full shadow-md backdrop-blur-sm">
              Featured
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-slate">
            {product.category_name}
          </p>

          <Link to={`/products/${product.slug}`} className="block">
            <h3 className="text-sm font-bold text-white group-hover:text-champagne transition line-clamp-1">
              {product.title}
            </h3>
          </Link>

          {/* Color & Size Preview */}
          <div className="flex items-center justify-between text-[11px] text-muted-slate pt-1">
            <div className="flex items-center gap-1.5">
              {product.available_colors?.slice(0, 4).map((c, idx) => (
                <span
                  key={idx}
                  title={c.color_name}
                  className="w-3.5 h-3.5 rounded-full border border-ocean/60 shadow-xs"
                  style={{ backgroundColor: c.color_hex }}
                />
              ))}
              {product.available_colors?.length > 4 && (
                <span className="text-[10px] text-muted-slate">+{product.available_colors.length - 4}</span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">{product.available_sizes?.join(', ')}</span>
          </div>
        </div>
      </div>

      {/* Pricing & CTA */}
      <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-ocean/30 bg-midnight/30">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-black text-champagne">
              {formatINR(product.discount_price)}
            </span>
            {product.base_price > product.discount_price && (
              <span className="text-xs text-muted-slate line-through">
                {formatINR(product.base_price)}
              </span>
            )}
          </div>
          <span className="text-[10px] text-khaki font-serif italic">Fair Pricing</span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="text-xs font-bold text-white group-hover:text-midnight bg-ocean/50 group-hover:bg-champagne px-3 py-1.5 rounded-lg border border-ocean group-hover:border-champagne transition duration-200"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};
