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
    <div className="space-y-16 pb-16 overflow-x-hidden">
      
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-midnight text-white rounded-3xl mx-4 sm:mx-8 mt-6 shadow-2xl border border-ocean/50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center min-h-[480px]">
          <div className="p-8 sm:p-12 lg:p-16 space-y-6 z-10">
            {/* Deep Ocean Blue Pill Badge with Bright Blue Text */}
            <span className="badge-ocean-pill">
              <Sparkles className="w-3.5 h-3.5 text-electric" />
              {heroBanner?.badge || 'Affordable Essentials'}
            </span>
            
            {/* Pure White Headline with Champagne Gold Luxury Accent */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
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
          <div className="flex items-center gap-4 p-5 bg-midnight-surface border border-ocean/40 rounded-2xl shadow-sm">
            <div className="p-3 bg-ocean/50 text-electric rounded-xl border border-ocean">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Fast Indian Delivery</h3>
              <p className="text-xs text-muted-slate">Free delivery on all orders above ₹799</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-5 bg-midnight-surface border border-ocean/40 rounded-2xl shadow-sm">
            <div className="p-3 bg-khaki/20 text-champagne rounded-xl border border-khaki/40">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Quality Verified</h3>
              <p className="text-xs text-muted-slate">Breathable cotton & durable fabrics</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-5 bg-midnight-surface border border-ocean/40 rounded-2xl shadow-sm">
            <div className="p-3 bg-terracotta/20 text-terracotta rounded-xl border border-terracotta/30">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">7-Day Easy Returns</h3>
              <p className="text-xs text-muted-slate">Hassle-free doorstep pickup & exchange</p>
            </div>
          </div>
        </div>
      </section>

      {/* Target Price Brackets Quick Shop */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Shop by Target Price Range</h2>
          <p className="text-xs sm:text-sm text-muted-slate">Pick honest prices crafted to fit your monthly budget.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Link
            to="/shop?max_price=499"
            className="group relative overflow-hidden bg-midnight-surface border border-ocean/50 p-8 rounded-2xl text-white shadow-md hover:shadow-2xl hover:border-electric transition duration-300 flex flex-col justify-between"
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
            className="group relative overflow-hidden bg-midnight-surface border border-terracotta/40 p-8 rounded-2xl text-white shadow-md hover:shadow-2xl hover:border-terracotta transition duration-300 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-terracotta/20 text-terracotta border border-terracotta/40 text-xs font-bold uppercase tracking-wider">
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
            className="group relative overflow-hidden bg-midnight-surface border border-khaki/40 p-8 rounded-2xl text-white shadow-md hover:shadow-2xl hover:border-champagne transition duration-300 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-khaki/20 text-champagne border border-khaki/40 text-xs font-bold uppercase tracking-wider">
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
            <span className="text-xs font-extrabold uppercase tracking-widest text-champagne">Handpicked Quality</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Trending Menswear Essentials</h2>
          </div>
          <Link to="/shop" className="text-xs font-bold text-electric hover:text-champagne flex items-center gap-1 transition">
            View All Clothing <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-midnight-surface animate-pulse rounded-2xl border border-ocean/30" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* AI / Machine Learning Personalized Recommendations */}
      {mlRecommendations.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-midnight via-midnight-surface to-ocean/30 border border-ocean/50 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <div className="badge-ocean-pill mb-2">
                  <Cpu className="w-3.5 h-3.5" />
                  AI Curated Fits
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">Recommended For You</h2>
                <p className="text-xs text-muted-slate">Personalized matching based on your style choices, fabric preferences & budget</p>
              </div>
              <Link to="/shop" className="text-xs font-bold text-champagne hover:text-white flex items-center gap-1 transition">
                Explore More Fits <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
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
