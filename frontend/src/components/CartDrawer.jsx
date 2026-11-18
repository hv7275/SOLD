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
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Your Shopping Bag ({cartItems.length})</h2>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="text-4xl">🛍️</div>
                <h3 className="text-base font-semibold text-slate-800">Your bag is empty</h3>
                <p className="text-xs text-slate-500">Pick quality everyday essentials between ₹299 and ₹1,499</p>
                <button
                  onClick={() => { setIsCartOpen(false); navigate('/shop'); }}
                  className="mt-4 px-6 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-sky-600 transition"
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
                  <div key={`${item.product.id}-${item.variantId || 'novar'}-${idx}`} className="flex gap-4 p-3 border border-slate-100 rounded-xl bg-slate-50/50">
                    <img
                      src={imgUrl}
                      alt={item.product.title}
                      className="w-20 h-20 object-cover rounded-lg bg-slate-200 border border-slate-200 flex-shrink-0"
                      onError={(e) => { e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><rect width='100%' height='100%' fill='%23e2e8f0'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%2364748b' font-size='12'>Clothing</text></svg>"; }}
                    />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{item.product.title}</h4>
                          <button
                            onClick={() => removeFromCart(item.product.id, item.variantId)}
                            className="text-slate-400 hover:text-rose-600 transition ml-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Size: <span className="font-semibold text-slate-700">{item.size}</span> | Color: <span className="font-semibold text-slate-700">{item.color}</span>
                        </p>
                        <p className="text-xs font-bold text-slate-900 mt-1">{formatINR(item.price)}</p>
                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center space-x-2 mt-2">
                        <div className="flex items-center border border-slate-200 rounded-md bg-white">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.variantId, item.quantity - 1)}
                            className="p-1 text-slate-600 hover:bg-slate-100 rounded-l"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-semibold text-slate-800">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.variantId, item.quantity + 1)}
                            className="p-1 text-slate-600 hover:bg-slate-100 rounded-r"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-[11px] text-slate-400 font-medium">Subtotal: {formatINR(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {cartItems.length > 0 && (
            <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-3">
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">{formatINR(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>- {formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Standard Delivery</span>
                  <span className={deliveryFee === 0 ? "text-emerald-600 font-semibold" : "font-semibold text-slate-900"}>
                    {deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}
                  </span>
                </div>
                {subtotal < 799 && (
                  <p className="text-[11px] text-sky-700 bg-sky-50 px-2 py-1 rounded">
                    Add {formatINR(799 - subtotal)} more for <strong>FREE Delivery</strong>!
                  </p>
                )}
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Estimated Total</span>
                  <span className="text-sky-600">{formatINR(totalAmount)}</span>
                </div>
              </div>

              <button
                onClick={() => { setIsCartOpen(false); navigate('/checkout'); }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 hover:bg-sky-600 text-white font-semibold rounded-xl text-sm transition shadow-sm"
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
