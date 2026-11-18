import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Package, Clock, Truck, CheckCircle2, AlertCircle } from 'lucide-react';
import { orderService } from '../services';
import { formatINR } from '../utils/currency';

export const OrderTrackingPage = () => {
  const [searchParams] = useSearchParams();
  const initialOrder = searchParams.get('order') || '';
  const [orderIdInput, setOrderIdInput] = useState(initialOrder);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTracking = (idToFetch) => {
    if (!idToFetch) return;
    setLoading(true);
    setError('');
    orderService.trackOrder(idToFetch)
      .then(setOrder)
      .catch((err) => {
        setOrder(null);
        setError(err.response?.data?.error || 'No order found with this tracking ID.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (initialOrder) {
      fetchTracking(initialOrder);
    }
  }, [initialOrder]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (orderIdInput.trim()) {
      fetchTracking(orderIdInput.trim());
    }
  };

  const getStepStatus = (stepName) => {
    const steps = ['PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
    if (!order) return 'upcoming';
    const currentIdx = steps.indexOf(order.status);
    const stepIdx = steps.indexOf(stepName);
    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'active';
    return 'upcoming';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Track Your Order
        </h1>
        <p className="text-xs text-slate-500">
          Enter your Order Number (e.g. TF-XXXXX) to check live fulfillment status.
        </p>

        {/* Search input */}
        <form onSubmit={handleSearch} className="flex gap-2 pt-4">
          <input
            type="text"
            placeholder="e.g. TF-SAMPLE-01"
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value.toUpperCase())}
            className="flex-1 text-xs uppercase p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500"
            required
          />
          <button
            type="submit"
            className="px-6 py-3 bg-slate-900 hover:bg-sky-600 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5"
          >
            <Search className="w-4 h-4" /> Track
          </button>
        </form>
      </div>

      {loading && (
        <div className="text-center py-12 text-xs text-slate-500 font-semibold animate-pulse">
          Searching logistics database...
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex items-center gap-2 max-w-md mx-auto">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {order && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
          
          {/* Header Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
            <div>
              <span className="text-xs font-bold text-slate-400">Order Number</span>
              <h2 className="text-lg font-black text-slate-900 font-mono">{order.order_number}</h2>
              <span className="text-xs text-slate-500">Placed on {order.created_at_formatted}</span>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-400">Total Value</span>
              <p className="text-lg font-black text-slate-900">{formatINR(order.total_amount)}</p>
              <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
                Payment: {order.payment_status}
              </span>
            </div>
          </div>

          {/* Tracking Stepper */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Fulfillment Progression</h3>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              {[
                { key: 'PLACED', label: 'Order Placed', icon: Clock },
                { key: 'PROCESSING', label: 'Packaging', icon: Package },
                { key: 'SHIPPED', label: 'Dispatched', icon: Truck },
                { key: 'DELIVERED', label: 'Delivered', icon: CheckCircle2 },
              ].map((step, idx) => {
                const status = getStepStatus(step.key);
                const IconComponent = step.icon;
                return (
                  <div key={idx} className="flex flex-col items-center space-y-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                      status === 'completed'
                        ? 'bg-emerald-600 text-white'
                        : status === 'active'
                        ? 'bg-sky-600 text-white ring-4 ring-sky-100'
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className={`text-[11px] font-bold ${
                      status === 'active' ? 'text-sky-600' : status === 'completed' ? 'text-slate-800' : 'text-slate-400'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Shipping Carrier Details */}
          {order.tracking_number && (
            <div className="p-4 bg-sky-50/60 border border-sky-100 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500 font-medium">Carrier:</span>{' '}
                <strong className="text-slate-800">{order.shipping_carrier}</strong>
              </div>
              <div>
                <span className="text-slate-500 font-medium">AWB Tracking:</span>{' '}
                <strong className="font-mono text-sky-800">{order.tracking_number}</strong>
              </div>
            </div>
          )}

          {/* Items breakdown */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">Items in this Package</h4>
            <div className="divide-y divide-slate-100 text-xs">
              {order.items?.map((item, idx) => (
                <div key={idx} className="py-2.5 flex justify-between">
                  <div>
                    <span className="font-bold text-slate-900">{item.product_title}</span>
                    <span className="text-slate-400 block text-[11px]">
                      {item.size} / {item.color} • Qty: {item.quantity}
                    </span>
                  </div>
                  <span className="font-semibold text-slate-900">{formatINR(item.total_price)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Destination */}
          <div className="p-4 bg-slate-50 rounded-2xl text-xs space-y-1 text-slate-600">
            <span className="font-bold text-slate-900 block">Shipping Destination</span>
            <p>{order.shipping_full_name} | {order.shipping_phone}</p>
            <p>{order.shipping_street}, {order.shipping_city}, {order.shipping_state} - {order.shipping_postal_code}</p>
          </div>

        </div>
      )}
    </div>
  );
};
