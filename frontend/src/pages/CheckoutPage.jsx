import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Tag, CreditCard, Banknote, ShoppingBag } from 'lucide-react';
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
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4 text-white">
        <div className="text-5xl">🛍️</div>
        <h2 className="text-xl font-bold text-white">Your bag is empty</h2>
        <p className="text-xs text-muted-slate">Please add products to your cart before proceeding to checkout.</p>
        <Link to="/shop" className="btn-primary-white inline-flex min-h-[44px] items-center text-xs">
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
        shipping_address_line1: formData.street,
        shipping_city: formData.city,
        shipping_state: formData.state,
        shipping_postal_code: formData.postalCode,
        payment_method: formData.paymentMethod,
        coupon_code: appliedCoupon?.code || null
      };

      const createdOrder = await orderService.createOrder(payload);

      if (formData.paymentMethod === 'RAZORPAY') {
        const razorpayOrder = await orderService.createRazorpayOrder(createdOrder.order_number);

        const options = {
          key: razorpayOrder.key_id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: "Soldout Menswear",
          description: `Order #${createdOrder.order_number}`,
          order_id: razorpayOrder.razorpay_order_id,
          handler: async (response) => {
            try {
              const verifyRes = await orderService.verifyRazorpayPayment({
                order_number: createdOrder.order_number,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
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
          theme: { color: "#121B2E" },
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 text-white overflow-x-hidden">
      <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight pb-4 sm:pb-6 border-b border-ocean/40">
        Checkout & Shipping
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-10 mt-6 sm:mt-8">
        
        {/* Left 2 Cols: Shipping Information & Payment */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          
          {!isAuthenticated && (
            <div className="p-4 bg-midnight-surface border border-champagne/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-200">
              <span>Already have a Soldout account? Sign in for saved delivery addresses.</span>
              <Link to="/login?redirect=/checkout" className="font-bold text-champagne underline whitespace-nowrap min-h-[44px] flex items-center">
                Sign In Now
              </Link>
            </div>
          )}

          {orderError && (
            <div className="p-4 bg-rose-950/60 border border-rose-500/50 rounded-2xl text-xs font-semibold text-rose-200">
              {orderError}
            </div>
          )}

          <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
            
            {/* Delivery Address */}
            <div className="bg-midnight-surface p-5 sm:p-6 rounded-3xl border border-ocean/50 shadow-xl space-y-4">
              <h2 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                1. Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-200 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleFormChange}
                    className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-champagne"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div>
                  <label className="block text-slate-200 font-semibold mb-1">Phone Number (For Delivery SMS) *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleFormChange}
                    className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-champagne"
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-200 font-semibold mb-1">Street Address / House / Flat No. *</label>
                  <input
                    type="text"
                    name="street"
                    required
                    value={formData.street}
                    onChange={handleFormChange}
                    className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-champagne"
                    placeholder="Flat 302, Green Avenue, 8th Main"
                  />
                </div>
                <div>
                  <label className="block text-slate-200 font-semibold mb-1">City *</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleFormChange}
                    className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-champagne"
                    placeholder="Bengaluru"
                  />
                </div>
                <div>
                  <label className="block text-slate-200 font-semibold mb-1">State *</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleFormChange}
                    className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-champagne"
                    placeholder="Karnataka"
                  />
                </div>
                <div>
                  <label className="block text-slate-200 font-semibold mb-1">PIN Code *</label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    value={formData.postalCode}
                    onChange={handleFormChange}
                    className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-champagne"
                    placeholder="560034"
                  />
                </div>
              </div>
            </div>

            {/* Payment Mode Selection */}
            <div className="bg-midnight-surface p-5 sm:p-6 rounded-3xl border border-ocean/50 shadow-xl space-y-4">
              <h2 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                2. Payment Method
              </h2>

              <div className="space-y-3">
                <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition min-h-[56px] ${
                  formData.paymentMethod === 'RAZORPAY' ? 'border-champagne bg-midnight ring-2 ring-champagne/30' : 'border-ocean/60 bg-midnight/50 hover:bg-midnight'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="RAZORPAY"
                      checked={formData.paymentMethod === 'RAZORPAY'}
                      onChange={handleFormChange}
                      className="accent-champagne"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">Razorpay (Cards, UPI, NetBanking, Wallets)</span>
                      <span className="text-[11px] text-muted-slate">Fast, instant checkout with test mode support</span>
                    </div>
                  </div>
                  <CreditCard className="w-5 h-5 text-champagne flex-shrink-0" />
                </label>

                <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition min-h-[56px] ${
                  formData.paymentMethod === 'COD' ? 'border-champagne bg-midnight ring-2 ring-champagne/30' : 'border-ocean/60 bg-midnight/50 hover:bg-midnight'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={formData.paymentMethod === 'COD'}
                      onChange={handleFormChange}
                      className="accent-champagne"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">Cash on Delivery (COD)</span>
                      <span className="text-[11px] text-muted-slate">Pay cash upon delivery at your doorstep</span>
                    </div>
                  </div>
                  <Banknote className="w-5 h-5 text-slate-400 flex-shrink-0" />
                </label>
              </div>
            </div>

          </form>

        </div>

        {/* Right Col: Order Summary & Coupon */}
        <div className="space-y-6">
          <div className="bg-midnight-surface p-5 sm:p-6 rounded-3xl border border-ocean/50 shadow-xl space-y-6">
            <h2 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider pb-3 border-b border-ocean/30">
              Order Summary ({cartItems.length} items)
            </h2>

            {/* Item Thumbnails */}
            <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
              {cartItems.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs gap-3">
                  <div className="min-w-0">
                    <span className="font-bold text-white block truncate">{item.product.title}</span>
                    <span className="text-muted-slate block text-[11px]">
                      {item.size} / {item.color} × {item.quantity}
                    </span>
                  </div>
                  <span className="font-bold text-champagne whitespace-nowrap">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            {/* Coupon Code Input */}
            <div className="pt-4 border-t border-ocean/30 space-y-2">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-champagne" /> Have a Promo Code?
              </label>
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. FIRST100"
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                  className="flex-1 min-h-[44px] text-xs uppercase p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-champagne"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 bg-champagne hover:bg-white text-midnight text-xs font-bold rounded-xl transition"
                >
                  Apply
                </button>
              </form>
              {couponError && <p className="text-[11px] font-semibold text-rose-400">{couponError}</p>}
              {couponSuccess && <p className="text-[11px] font-semibold text-emerald-400">{couponSuccess}</p>}
            </div>

            {/* Breakdown */}
            <div className="pt-4 border-t border-ocean/30 space-y-2 text-xs text-muted-slate">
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
                <span>Delivery Charges</span>
                <span className={deliveryFee === 0 ? "text-emerald-400 font-semibold" : "font-semibold text-white"}>
                  {deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-3 border-t border-ocean/30">
                <span>Payable Amount</span>
                <span className="text-champagne font-black">{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="btn-primary-white w-full min-h-[48px] py-3.5 text-xs sm:text-sm font-black flex items-center justify-center gap-2"
            >
              {isSubmitting ? 'Processing Order...' : `Pay ${formatINR(totalAmount)} & Place Order`}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-muted-slate text-center">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Safe & 256-bit Encrypted Checkout</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
