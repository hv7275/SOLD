import React from 'react';
import { X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';
import { API_BASE_URL } from '../services/api';

export const CartDrawer = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cartItems,
    updateQuantity,
    removeFromCart,
    subtotal,
    deliveryFee,
    discountAmount,
    totalAmount,
    appliedCoupon
  } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex w-full sm:w-auto">
        {/* Mobile Full-Width & Desktop Slide-out Drawer */}
        <div className="w-full sm:w-96 sm:max-w-md bg-midnight-surface border-l border-ocean/50 shadow-2xl flex flex-col text-white h-full">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-ocean/40 flex items-center justify-between bg-midnight">
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight">Shopping Bag</h2>
              <span className="text-[11px] text-muted-slate font-medium">{cartItems.length} items selected</span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="min-h-[44px] min-w-[44px] p-2 text-slate-300 hover:text-white rounded-xl hover:bg-ocean/30 flex items-center justify-center transition active:scale-95"
              aria-label="Close Shopping Bag"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 overscroll-contain">
            {cartItems.length === 0 ? (
              <div className="text-center py-20 px-4 space-y-4">
                <div className="text-5xl">🛍️</div>
                <h3 className="text-base font-bold text-white">Your bag is empty</h3>
                <p className="text-xs text-muted-slate max-w-xs mx-auto">
                  Pick quality everyday apparel crafted strictly between ₹299 and ₹1,499.
                </p>
                <button
                  onClick={() => { setIsCartOpen(false); navigate('/shop'); }}
                  className="btn-primary-white min-h-[44px] w-full max-w-xs mx-auto text-xs"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cartItems.map((item, idx) => {
                const imgUrl = item.image?.startsWith('http') 
                  ? item.image 
                  : `${API_BASE_URL}${item.image || ''}`;

                return (
                  <div 
                    key={`${item.product.id}-${item.variantId || 'novar'}-${idx}`} 
                    className="flex gap-3 sm:gap-4 p-3 border border-ocean/40 rounded-2xl bg-midnight/60 shadow-sm"
                  >
                    <img
                      src={imgUrl}
                      alt={item.product.title}
                      className="w-20 h-20 sm:w-22 sm:h-22 object-cover rounded-xl bg-midnight border border-ocean/40 flex-shrink-0"
                      onError={(e) => { 
                        e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><rect width='100%' height='100%' fill='%23121B2E'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23D4AF7A' font-size='10'>SOLDOUT</text></svg>"; 
                      }}
                    />
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-xs font-bold text-white truncate">{item.product.title}</h4>
                          <button
                            onClick={() => removeFromCart(item.product.id, item.variantId)}
                            className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 p-1 text-slate-400 hover:text-rose-400 flex items-center justify-center transition"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-[11px] text-muted-slate mt-0.5">
                          Size: <span className="font-semibold text-champagne">{item.size}</span> • Color: <span className="font-semibold text-slate-200">{item.color}</span>
                        </p>
                        <p className="text-xs font-black text-champagne mt-1">{formatINR(item.price)}</p>
                      </div>

                      {/* Quantity Selector with 44px Touch Targets */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center border border-ocean/60 rounded-xl bg-midnight-surface overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.variantId, item.quantity - 1)}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-200 hover:bg-ocean/40 active:scale-95 transition"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-white select-none">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.variantId, item.quantity + 1)}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-200 hover:bg-ocean/40 active:scale-95 transition"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-[11px] text-muted-slate font-semibold">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-ocean/40 bg-midnight space-y-3">
              <div className="space-y-1.5 text-xs text-muted-slate">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-white">{formatINR(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>- {formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span className={deliveryFee === 0 ? "text-emerald-400 font-semibold" : "font-semibold text-white"}>
                    {deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}
                  </span>
                </div>
                {subtotal < 799 && (
                  <p className="text-[11px] text-electric bg-ocean/30 border border-ocean/50 px-2.5 py-1.5 rounded-lg">
                    Add {formatINR(799 - subtotal)} more for <strong>FREE Delivery</strong>!
                  </p>
                )}
                <div className="flex justify-between text-sm sm:text-base font-black text-white pt-2.5 border-t border-ocean/30">
                  <span>Total Amount</span>
                  <span className="text-champagne font-black">{formatINR(totalAmount)}</span>
                </div>
              </div>

              <button
                onClick={() => { setIsCartOpen(false); navigate('/checkout'); }}
                className="btn-primary-white w-full min-h-[48px] py-3 text-xs sm:text-sm font-black flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
