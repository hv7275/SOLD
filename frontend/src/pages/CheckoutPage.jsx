import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Tag, Check, CreditCard, Banknote } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services';
import { formatINR } from '../utils/currency';

export const CheckoutPage = () => {
  const { cartItems, subtotal, deliveryFee, discountAmount, totalAmount, appliedCoupon, setAppliedCoupon, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Valued Customer' : '',
    phone: user?.phone_number || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    paymentMethod: 'RAZORPAY',
  });

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="text-4xl">🛍️</div>
        <h2 className="text-xl font-bold text-slate-800">Your bag is empty</h2>
        <p className="text-xs text-slate-500">Please add products to your cart before proceeding to checkout.</p>
        <Link to="/shop" className="inline-block px-6 py-2.5 bg-slate-900 text-white text-xs font-semibold rounded-xl">
          Browse Clothing (₹299–₹1,499)
        </Link>
      </div>
    );
  }

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    setCouponError('');
    setCouponSuccess('');

    try {
      const res = await orderService.validateCoupon(couponCodeInput.trim(), subtotal);
      setAppliedCoupon(res);
      setCouponSuccess(res.message);
    } catch (err) {
      setCouponError(err.response?.data?.error || 'Invalid or expired coupon code.');
    }
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }

    setIsSubmitting(true);
    setOrderError('');

    try {
      const payload = {
        items: cartItems.map(item => ({
          product_id: item.product.id,
          variant_id: item.variantId,
          quantity: item.quantity
        })),
        shipping_full_name: formData.fullName,
        shipping_phone: formData.phone,
        shipping_street: formData.street,
        shipping_city: formData.city,
        shipping_state: formData.state,
        shipping_postal_code: formData.postalCode,
        coupon_code: appliedCoupon ? appliedCoupon.code : '',
        payment_method: formData.paymentMethod,
      };

      const res = await orderService.createOrder(payload);
      const createdOrder = res.order;

      // Handle Razorpay Payment flow
      if (formData.paymentMethod === 'RAZORPAY') {
        const rzpData = res.razorpay;

        if (!rzpData || !rzpData.order_id) {
          throw new Error("Razorpay order creation failed on backend");
        }

        // Ensure SDK script is present
        const loadScript = (src) => {
          return new Promise((resolve) => {
            if (document.querySelector(`script[src="${src}"]`)) {
              resolve(true);
              return;
            }
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
          });
        };

        const scriptLoaded = await loadScript('https://checkout.razorpay.com/v1/checkout.js');

        if (!scriptLoaded || !window.Razorpay) {
          throw new Error("Unable to load Razorpay Checkout SDK. Please check your internet connection.");
        }

        const options = {
          key: rzpData.key || import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: rzpData.amount,
          currency: rzpData.currency || "INR",
          name: "Soldout Apparel",
          description: `Order ${createdOrder.order_number}`,
          order_id: rzpData.order_id,
          handler: async (response) => {
            try {
              // Send razorpay_payment_id, razorpay_order_id, razorpay_signature to backend verify endpoint
              const verifyRes = await orderService.verifyRazorpayPayment({
                order_number: createdOrder.order_number,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              });

              if (verifyRes.success) {
                clearCart();
                navigate(`/order-success?order_number=${createdOrder.order_number}`);
              } else {
                setOrderError(verifyRes.error || "Payment verification failed. Please contact support.");
              }
            } catch (vErr) {
              setOrderError(vErr.response?.data?.error || "Payment verification error.");
            }
          },
          prefill: {
            name: formData.fullName,
            email: user?.email || "",
            contact: formData.phone
          },
          theme: { color: "#0f172a" },
          modal: {
            ondismiss: () => {
              setOrderError("Payment cancelled by user. You can retry paying anytime.");
              setIsSubmitting(false);
            }
          }
        };

        const razorpayInstance = new window.Razorpay(options);
        razorpayInstance.on('payment.failed', (failedResponse) => {
          console.error("Razorpay Payment Failed:", failedResponse.error);
          setOrderError(`Payment Failed: ${failedResponse.error.description || failedResponse.error.reason || 'Transaction could not be completed'}`);
          setIsSubmitting(false);
        });
        razorpayInstance.open();
      } else {
        // COD or other methods
        clearCart();
        navigate(`/order-success?order_number=${createdOrder.order_number}`);
      }
    } catch (err) {
      setOrderError(err.response?.data?.error || err.message || 'Order placement failed. Please verify your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-black text-slate-900 tracking-tight pb-6 border-b border-slate-200">
        Checkout & Shipping
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-8">
        
        {/* Left 2 Cols: Shipping Information & Payment */}
        <div className="lg:col-span-2 space-y-8">
          
          {!isAuthenticated && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between text-xs text-amber-900">
              <span>Already have a TrendFit account? Sign in for saved delivery addresses.</span>
              <Link to="/login?redirect=/checkout" className="font-bold underline hover:text-amber-700">
                Sign In Now
              </Link>
            </div>
          )}

          {orderError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800">
              {orderError}
            </div>
          )}

          <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
            
            {/* Delivery Address */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                1. Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleFormChange}
                    className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phone Number (For Delivery SMS) *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleFormChange}
                    className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500"
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">Street Address / House / Flat No. *</label>
                  <input
                    type="text"
                    name="street"
                    required
                    value={formData.street}
                    onChange={handleFormChange}
                    className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500"
                    placeholder="Flat 302, Green Avenue, 8th Main"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">City *</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleFormChange}
                    className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500"
                    placeholder="Bengaluru"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">State *</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleFormChange}
                    className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500"
                    placeholder="Karnataka"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">PIN Code *</label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    value={formData.postalCode}
                    onChange={handleFormChange}
                    className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500"
                    placeholder="560034"
                  />
                </div>
              </div>
            </div>

            {/* Payment Mode Selection */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                2. Payment Method
              </h2>

              <div className="space-y-3">
                <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
                  formData.paymentMethod === 'RAZORPAY' ? 'border-sky-600 bg-sky-50/50 ring-2 ring-sky-600/20' : 'border-slate-200 hover:bg-slate-50'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="RAZORPAY"
                      checked={formData.paymentMethod === 'RAZORPAY'}
                      onChange={handleFormChange}
                      className="text-sky-600"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Razorpay (Cards, UPI, NetBanking, Wallets)</span>
                      <span className="text-[11px] text-slate-500">Fast, instant checkout with test mode support</span>
                    </div>
                  </div>
                  <CreditCard className="w-5 h-5 text-sky-600" />
                </label>

                <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
                  formData.paymentMethod === 'COD' ? 'border-sky-600 bg-sky-50/50 ring-2 ring-sky-600/20' : 'border-slate-200 hover:bg-slate-50'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={formData.paymentMethod === 'COD'}
                      onChange={handleFormChange}
                      className="text-sky-600"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Cash on Delivery (COD)</span>
                      <span className="text-[11px] text-slate-500">Pay cash upon delivery at your doorstep</span>
                    </div>
                  </div>
                  <Banknote className="w-5 h-5 text-slate-500" />
                </label>
              </div>
            </div>

          </form>

        </div>

        {/* Right Col: Order Summary & Coupon */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
              Order Summary ({cartItems.length} items)
            </h2>

            {/* Item Thumbnails */}
            <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
              {cartItems.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{item.product.title}</span>
                    <span className="text-slate-400 block text-[11px]">
                      {item.size} / {item.color} × {item.quantity}
                    </span>
                  </div>
                  <span className="font-bold text-slate-800">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            {/* Coupon Code Input */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-sky-600" /> Have a Promo Code?
              </label>
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. FIRST100"
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                  className="flex-1 text-xs uppercase p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-sky-600 text-white text-xs font-bold rounded-lg transition"
                >
                  Apply
                </button>
              </form>
              {couponError && <p className="text-[11px] font-semibold text-rose-600">{couponError}</p>}
              {couponSuccess && <p className="text-[11px] font-semibold text-emerald-800">{couponSuccess}</p>}
            </div>

            {/* Breakdown */}
            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">{formatINR(subtotal)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-800 font-semibold">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>- {formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charges</span>
                <span className={deliveryFee === 0 ? "text-emerald-800 font-semibold" : "font-semibold text-slate-900"}>
                  {deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-900 pt-3 border-t border-slate-200">
                <span>Payable Amount</span>
                <span className="text-sky-600">{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="w-full py-4 bg-slate-900 hover:bg-sky-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? 'Processing Order...' : `Pay ${formatINR(totalAmount)} & Place Order`}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Safe & 256-bit Encrypted Checkout</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
