import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, RefreshCw, Sparkles, Cpu } from 'lucide-react';
import { siteService, productService } from '../services';
import { ProductCard } from '../components/ProductCard';
import { API_BASE_URL } from '../services/api';

export const HomePage = () => {
  const [config, setConfig] = useState(null);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [mlRecommendations, setMlRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      siteService.getConfig(),
      productService.getProducts({ is_featured: true }),
      productService.getPersonalizedRecommendations(4)
    ]).then(([confData, prodData, mlData]) => {
      setConfig(confData);
      setFeaturedProducts(prodData.results || prodData || []);
      setMlRecommendations(mlData?.recommendations || []);
    }).catch(err => {
      console.error("Failed loading home data:", err);
    }).finally(() => setLoading(false));
  }, []);

  const heroBanner = config?.banners?.[0];
  const heroImg = heroBanner?.image?.startsWith('http')
    ? heroBanner.image
    : heroBanner?.image 
      ? `${API_BASE_URL}${heroBanner.image}`
      : '/logo-round.png';

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-midnight text-white rounded-3xl mx-4 sm:mx-8 mt-6 shadow-2xl border border-midnight-50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center min-h-[480px]">
          <div className="p-8 sm:p-12 lg:p-16 space-y-6 z-10">
            {/* Deep Ocean Blue Pill Badge with Bright Blue Text */}
            <span className="badge-ocean-pill">
              <Sparkles className="w-3.5 h-3.5 text-electric" />
              {heroBanner?.badge || 'Affordable Essentials'}
            </span>
            
            {/* Pure White Headline with Champagne Gold Luxury Accent */}
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              {heroBanner?.title ? (
                heroBanner.title
              ) : (
                <>
                  Everyday Quality Clothing, <span className="accent-serif">Fair Pricing</span>.
                </>
              )}
            </h1>
            
            {/* Muted Slate Body Text */}
            <p className="text-muted-slate text-sm sm:text-base leading-relaxed max-w-xl">
              {heroBanner?.subtitle || 'Premium cotton T-shirts, linen shirts, and comfortable chinos strictly between ₹299 and ₹1,499.'}
            </p>
            
            {/* Primary Pure White Button & Warm Terracotta / Olive Accents */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={heroBanner?.cta_link || '/shop'}
                className="btn-primary-white"
              >
                {heroBanner?.cta_text || 'Shop All Styles'} <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              
              <div className="text-xs flex flex-col">
                <span className="font-serif italic text-champagne text-sm font-semibold">Under ₹1,499</span>
                <span className="text-muted-slate text-[11px]">Direct-to-consumer value</span>
              </div>
            </div>
          </div>

          {/* Hero Banner Visual Emblem */}
          <div className="relative h-full min-h-[280px] lg:min-h-[480px] w-full flex items-center justify-center p-8 bg-gradient-to-br from-midnight via-midnight to-ocean/30">
            <div className="relative flex items-center justify-center group">
              <div className="absolute inset-0 bg-champagne/10 rounded-full blur-3xl group-hover:bg-electric/10 transition duration-700" />
              <img
                src={heroImg}
                alt="SOLDOUT Everyday Quality Clothing"
                className="w-64 h-64 sm:w-80 sm:h-80 object-contain drop-shadow-2xl transition duration-500 hover:scale-105"
                onError={(e) => {
                  e.target.src = '/logo-round.png';
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
            <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Fast Indian Delivery</h3>
              <p className="text-xs text-slate-600">Free delivery on all orders above ₹799</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Quality Verified</h3>
              <p className="text-xs text-slate-600">Breathable cotton & durable fabrics</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
            <div className="p-3 bg-amber-50 text-amber-700 rounded-xl">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">7-Day Easy Returns</h3>
              <p className="text-xs text-slate-600">Hassle-free doorstep pickup & exchange</p>
            </div>
          </div>
        </div>
      </section>

      {/* Target Price Brackets Quick Shop */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Shop by Target Price Range</h2>
          <p className="text-xs text-slate-500">Pick honest prices crafted to fit your monthly budget.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Link
            to="/shop?max_price=499"
            className="group relative overflow-hidden bg-midnight border border-ocean/40 p-8 rounded-2xl text-white shadow-md hover:shadow-2xl hover:border-ocean transition duration-300"
          >
            <div className="space-y-2">
              <span className="badge-ocean-pill">Everyday Basics</span>
              <h3 className="text-2xl font-black text-white mt-2">Under ₹499</h3>
              <p className="text-xs text-muted-slate">Crew neck t-shirts, solid pocket tees & lounge wear.</p>
            </div>
            <div className="mt-6 flex items-center text-xs font-bold text-electric group-hover:translate-x-1 transition">
              Explore ₹299–₹499 <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </Link>

          <Link
            to="/shop?min_price=500&max_price=999"
            className="group relative overflow-hidden bg-midnight border border-terracotta/40 p-8 rounded-2xl text-white shadow-md hover:shadow-2xl hover:border-terracotta transition duration-300"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-terracotta/20 text-terracotta border border-terracotta/30 text-xs font-bold uppercase tracking-wider">
                Smart Casuals
              </span>
              <h3 className="text-2xl font-black text-white mt-2">₹500 – ₹999</h3>
              <p className="text-xs text-muted-slate">Mandarin collar shirts, Oxford weaves & chinos.</p>
            </div>
            <div className="mt-6 flex items-center text-xs font-bold text-terracotta group-hover:translate-x-1 transition">
              Explore ₹500–₹999 <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </Link>

          <Link
            to="/shop?min_price=1000&max_price=1499"
            className="group relative overflow-hidden bg-midnight border border-khaki/40 p-8 rounded-2xl text-white shadow-md hover:shadow-2xl hover:border-khaki transition duration-300"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-khaki/20 text-[#D4AF7A] border border-khaki/30 text-xs font-bold uppercase tracking-wider">
                Heavyweight & Denim
              </span>
              <h3 className="text-2xl font-black text-white mt-2">₹1,000 – ₹1,499</h3>
              <p className="text-xs text-muted-slate">Brushed fleece hoodies & washed stretch denim.</p>
            </div>
            <div className="mt-6 flex items-center text-xs font-bold text-champagne group-hover:translate-x-1 transition">
              Explore Premium Range <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-600">Handpicked Quality</span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Trending Essentials</h2>
          </div>
          <Link to="/shop" className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1">
            View All Clothing <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* AI / Machine Learning Personalized Recommendations */}
      {mlRecommendations.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-sky-50 via-indigo-50/40 to-slate-50 border border-sky-100 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-600/10 text-sky-700 text-[11px] font-bold tracking-wide uppercase mb-1">
                  <Cpu className="w-3.5 h-3.5" />
                  AI Curated Fits
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Recommended For You</h2>
                <p className="text-xs text-slate-500">Personalized matching based on your style choices, fabric preferences & budget</p>
              </div>
              <Link to="/shop" className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1">
                Explore More Fits <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {mlRecommendations.map((product) => (
                <ProductCard key={`ml-${product.id}`} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
};
