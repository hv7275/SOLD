import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShieldCheck, Truck, RefreshCw, Check, AlertCircle, ShoppingBag, Ruler, Camera, X, Sparkles, Cpu } from 'lucide-react';
import { productService } from '../services';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/currency';
import { API_BASE_URL } from '../services/api';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  // Review Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [deliveryImage, setDeliveryImage] = useState(null);
  const [deliveryImagePreview, setDeliveryImagePreview] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  const fileInputRef = useRef(null);

  // ML Similar Products state
  const [similarProducts, setSimilarProducts] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setSimilarLoading(true);
    productService.getProductDetail(slug)
      .then((data) => {
        setProduct(data);
        if (data.images && data.images.length > 0) {
          const primary = data.images.find(img => img.is_primary) || data.images[0];
          setSelectedImage(primary.image);
        }
        if (data.variants && data.variants.length > 0) {
          const first = data.variants[0];
          setSelectedVariant(first);
          setSelectedSize(first.size);
          setSelectedColor(first.color_name);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    // Fetch ML similar recommendations
    productService.getSimilarProducts(slug, 4)
      .then((res) => {
        setSimilarProducts(res.recommendations || []);
      })
      .catch((err) => {
        console.error("Failed fetching similar products:", err);
        // Fallback: fetch featured or top products if similar fails
        productService.getProducts({ is_featured: true })
          .then((fallbackData) => {
            const list = fallbackData.results || fallbackData || [];
            setSimilarProducts(list.filter(item => item.slug !== slug).slice(0, 4));
          })
          .catch(() => setSimilarProducts([]));
      })
      .finally(() => setSimilarLoading(false));
  }, [slug]);

  // Handle variant picking
  const handleVariantChange = (size, color) => {
    setSelectedSize(size);
    setSelectedColor(color);
    const found = product.variants.find(v => v.size === size && v.color_name === color);
    setSelectedVariant(found || null);
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, selectedVariant, quantity);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit');
        return;
      }
      setDeliveryImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setDeliveryImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeDeliveryImage = () => {
    setDeliveryImage(null);
    setDeliveryImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const formData = new FormData();
      formData.append('rating', rating);
      formData.append('comment', comment);
      if (deliveryImage) {
        formData.append('delivery_image', deliveryImage);
      }

      await productService.addReview(product.slug, formData);
      setReviewMessage('Thank you! Your verified review and delivered item photo have been posted.');
      setComment('');
      removeDeliveryImage();
      // Reload product to show updated review
      const updated = await productService.getProductDetail(slug);
      setProduct(updated);
    } catch (err) {
      setReviewMessage('Failed to post review. Please ensure you are logged in.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-square bg-slate-200 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 bg-slate-200 rounded w-3/4" />
            <div className="h-6 bg-slate-200 rounded w-1/4" />
            <div className="h-24 bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Product Not Found</h2>
        <Link to="/shop" className="mt-4 inline-block text-xs font-semibold text-sky-600 underline">
          Return to All Styles
        </Link>
      </div>
    );
  }

  const currentPrice = selectedVariant ? selectedVariant.final_price : product.discount_price;
  const isOutOfStock = product.stock_quantity === 0 || (selectedVariant && selectedVariant.stock_quantity === 0);

  // Group variants by size and color
  const allSizes = [...new Set(product.variants?.map(v => v.size) || [])];
  const allColors = [...new Set(product.variants?.map(v => v.color_name) || [])];

  const fullImgUrl = selectedImage?.startsWith('http')
    ? selectedImage
    : `${API_BASE_URL}${selectedImage || ''}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Product Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-100 border border-slate-200">
            <img
              src={fullImgUrl}
              alt={product.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><rect width='100%' height='100%' fill='%230f172a'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%2338bdf8' font-size='24'>TrendFit Clothing</text></svg>";
              }}
            />
            {product.discount_percent > 0 && (
              <span className="absolute top-4 left-4 bg-rose-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-md">
                {product.discount_percent}% OFF
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img) => {
                const thumbUrl = img.image.startsWith('http') ? img.image : `${API_BASE_URL}${img.image}`;
                return (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(img.image)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition flex-shrink-0 ${
                      selectedImage === img.image ? 'border-sky-600 shadow-md' : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={thumbUrl} alt={img.alt_text} className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Details & Purchase Form */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <span>{product.category?.name || 'Apparel'}</span>
              <span>•</span>
              <span className="text-slate-400">SKU: {product.sku}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 tracking-tight">
              {product.title}
            </h1>
            
            {/* Reviews summary */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(product.average_rating) ? 'fill-current' : 'text-slate-200'}`} />
                ))}
              </div>
              <span className="text-xs font-bold text-slate-700">{product.average_rating}</span>
              <span className="text-xs text-slate-400">({product.review_count} verified reviews)</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-baseline gap-4">
            <span className="text-3xl font-black text-slate-900">{formatINR(currentPrice)}</span>
            {product.base_price > currentPrice && (
              <span className="text-sm font-semibold text-slate-600 line-through">
                {formatINR(product.base_price)}
              </span>
            )}
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
              Target Value Deal (₹299–₹1,499)
            </span>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selectors: Size */}
          {allSizes.length > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">Select Size</label>
                <button
                  onClick={() => setShowSizeGuide(!showSizeGuide)}
                  className="text-xs text-sky-600 hover:text-sky-700 font-semibold flex items-center gap-1"
                >
                  <Ruler className="w-3.5 h-3.5" /> Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {allSizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => handleVariantChange(sz, selectedColor || allColors[0])}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border transition ${
                      selectedSize === sz
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Variant Selectors: Color */}
          {allColors.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Select Color: <span className="text-slate-600 font-normal">{selectedColor}</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {allColors.map((colName) => {
                  const variantObj = product.variants.find(v => v.color_name === colName);
                  const isSelected = selectedColor === colName;
                  return (
                    <button
                      key={colName}
                      onClick={() => handleVariantChange(selectedSize || allSizes[0], colName)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                        isSelected
                          ? 'border-sky-600 bg-sky-50 text-sky-900 ring-2 ring-sky-600/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: variantObj?.color_hex || '#000' }}
                      />
                      {colName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stock Status Indicator */}
          <div>
            {isOutOfStock ? (
              <p className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Out of stock for this size/color combination.
              </p>
            ) : selectedVariant?.stock_quantity <= 5 ? (
              <p className="text-xs font-bold text-amber-600 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Hurry! Only {selectedVariant.stock_quantity} left in stock.
              </p>
            ) : (
              <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> In Stock & Ready to Ship
              </p>
            )}
          </div>

          {/* Quantity & Add to Bag */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 flex items-center justify-center font-bold text-slate-700 hover:bg-white rounded-lg transition"
              >
                -
              </button>
              <span className="w-10 text-center text-xs font-bold text-slate-900">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 flex items-center justify-center font-bold text-slate-700 hover:bg-white rounded-lg transition"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-md ${
                isOutOfStock
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-900 hover:bg-sky-600 text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4" /> {isOutOfStock ? 'Sold Out' : 'Add to Shopping Bag'}
            </button>
          </div>

          {/* Assurance Badges */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-200 text-center">
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <Truck className="w-4 h-4 mx-auto text-sky-600" />
              <p className="text-[10px] font-bold text-slate-800">Free Ship ₹799+</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <RefreshCw className="w-4 h-4 mx-auto text-sky-600" />
              <p className="text-[10px] font-bold text-slate-800">7-Day Exchange</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <ShieldCheck className="w-4 h-4 mx-auto text-sky-600" />
              <p className="text-[10px] font-bold text-slate-800">100% Genuine</p>
            </div>
          </div>

        </div>
      </div>

      {/* Size Guide Modal (Inline Toggle) */}
      {showSizeGuide && (
        <div className="p-6 bg-sky-50/50 border border-sky-100 rounded-3xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900">Standard Indian Clothing Sizing (Inches)</h3>
            <button onClick={() => setShowSizeGuide(false)} className="text-xs font-semibold text-slate-500 hover:text-slate-800">Close</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs bg-white rounded-xl border border-slate-200">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="p-2.5">Size Tag</th>
                  <th className="p-2.5">Chest / Bust</th>
                  <th className="p-2.5">Length</th>
                  <th className="p-2.5">Waist (Bottoms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr><td className="p-2.5 font-bold">S</td><td className="p-2.5">38"</td><td className="p-2.5">27"</td><td className="p-2.5">30"</td></tr>
                <tr><td className="p-2.5 font-bold">M</td><td className="p-2.5">40"</td><td className="p-2.5">28"</td><td className="p-2.5">32"</td></tr>
                <tr><td className="p-2.5 font-bold">L</td><td className="p-2.5">42"</td><td className="p-2.5">29"</td><td className="p-2.5">34"</td></tr>
                <tr><td className="p-2.5 font-bold">XL</td><td className="p-2.5">44"</td><td className="p-2.5">30"</td><td className="p-2.5">36"</td></tr>
                <tr><td className="p-2.5 font-bold">XXL</td><td className="p-2.5">46"</td><td className="p-2.5">31"</td><td className="p-2.5">38"</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Reviews Section */}
      <section className="border-t border-slate-200 pt-12 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Customer Reviews & Ratings</h2>
            <p className="text-xs text-slate-500">Real feedback from verified clothing buyers</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-slate-900">{product.average_rating}</span>
            <span className="text-xs text-slate-400"> / 5.0</span>
          </div>
        </div>

        {/* Write a review */}
        {isAuthenticated ? (
          <form onSubmit={handleReviewSubmit} className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Leave a Review</h4>
            {reviewMessage && <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 p-2.5 rounded-lg">{reviewMessage}</p>}
            
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-600 font-medium">Your Rating:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className={`w-5 h-5 ${star <= rating ? 'text-amber-500 fill-current' : 'text-slate-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows="3"
              placeholder="How did the fit, fabric quality, and sizing feel?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
              required
            />

            {/* Upload Delivered Item Photo */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-sky-600" />
                Add Photo of Delivered Item (Optional):
              </label>

              {!deliveryImagePreview ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 p-3 border-2 border-dashed border-slate-200 hover:border-sky-400 bg-slate-50 hover:bg-sky-50/50 rounded-xl cursor-pointer transition text-xs text-slate-500 font-medium"
                >
                  <Camera className="w-4 h-4 text-slate-400" />
                  <span>Click to upload an image of your delivered item (JPG, PNG, WebP up to 5MB)</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="relative inline-block border border-slate-200 rounded-xl overflow-hidden p-1 bg-slate-50">
                  <img
                    src={deliveryImagePreview}
                    alt="Delivered item preview"
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeDeliveryImage}
                    className="absolute top-2 right-2 bg-slate-900/80 hover:bg-rose-600 text-white p-1 rounded-full transition shadow"
                    title="Remove photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2 bg-slate-900 hover:bg-sky-600 text-white font-bold text-xs rounded-xl transition"
            >
              {submittingReview ? 'Submitting...' : 'Post Verified Review'}
            </button>
          </form>
        ) : (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
            Please <Link to="/login" className="font-bold text-sky-600 underline">Sign In</Link> to share a review for this purchase.
          </div>
        )}

        {/* Existing Reviews */}
        <div className="space-y-4">
          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((rev) => (
              <div key={rev.id} className="p-4 bg-white border border-slate-200/80 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">{rev.user_name}</span>
                    {rev.is_verified_purchase && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <Check className="w-3 h-3" /> Verified Buyer
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(rev.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <div className="flex text-amber-500 text-xs">
                  {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                {rev.delivery_image_url && (
                  <div className="pt-2">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-1">Delivered item:</span>
                    <a
                      href={rev.delivery_image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block group"
                    >
                      <img
                        src={rev.delivery_image_url}
                        alt="Customer photo of delivered item"
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl border border-slate-200 group-hover:scale-105 transition shadow-sm"
                      />
                    </a>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 italic">No reviews yet. Be the first to review this style!</p>
          )}
        </div>
      </section>

      {/* Machine Learning Similar Styles / You May Also Like Section */}
      <section className="border-t border-slate-200 pt-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold tracking-wide uppercase mb-1.5">
              <Sparkles className="w-3 h-3 text-sky-600" />
              You May Also Like
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Similar Styles & Related Picks</h2>
            <p className="text-xs text-slate-500">AI-matched based on category, style harmony, fabric texture, and value price range (₹299–₹1,499)</p>
          </div>
          <Link to="/shop" className="text-xs font-bold text-sky-600 hover:text-sky-700">
            View All Styles &rarr;
          </Link>
        </div>

        {similarLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : similarProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={`sim-${p.id}`} product={p} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-500">
            No related products found in this category right now.
          </div>
        )}
      </section>

    </div>
  );
};
