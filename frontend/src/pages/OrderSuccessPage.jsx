import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, PackageCheck, ArrowRight, Home } from 'lucide-react';

export const OrderSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const orderNumber = searchParams.get('order_number') || 'TF-CONFIRMED';

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6">
      <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto shadow-inner">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
          Order Successfully Placed
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Thank you for choosing Soldout!
        </h1>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          We have received your order and our fulfillment team is preparing your clothes for dispatch.
        </p>
      </div>

      <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm text-xs space-y-2 max-w-sm mx-auto">
        <div className="flex justify-between text-slate-500">
          <span>Order Number:</span>
          <span className="font-mono font-bold text-slate-900">{orderNumber}</span>
        </div>
        <div className="flex justify-between text-slate-500">
          <span>Estimated Dispatch:</span>
          <span className="font-semibold text-slate-800">Within 24–48 Hours</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
        <Link
          to={`/track?order=${orderNumber}`}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 hover:bg-sky-600 text-white text-xs font-bold rounded-xl transition"
        >
          <PackageCheck className="w-4 h-4" /> Track Order Status
        </Link>
        <Link
          to="/shop"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition"
        >
          <Home className="w-4 h-4" /> Continue Shopping
        </Link>
      </div>
    </div>
  );
};
