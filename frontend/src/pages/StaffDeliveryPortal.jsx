import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Truck, CheckCircle2, Clock, Phone, MapPin, Search, Filter, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services';
import { formatINR } from '../utils/currency';

export const StaffDeliveryPortal = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);
  const [notification, setNotification] = useState('');

  const isAuthorized = isAuthenticated && (user?.is_staff || user?.role === 'DELIVERY' || user?.role === 'STAFF' || user?.role === 'ADMIN');

  const loadOrders = () => {
    setLoading(true);
    orderService.getDeliveryOrders()
      .then((data) => {
        setOrders(data.results || data || []);
      })
      .catch((err) => {
        console.error("Portal error:", err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/delivery-portal');
      return;
    }
    loadOrders();
  }, [isAuthenticated]);

  const handleStatusUpdate = async (orderNumber, newStatus) => {
    setUpdatingId(orderNumber);
    setNotification('');
    try {
      await orderService.updateOrderStatus(orderNumber, { status: newStatus });
      setNotification(`Order #${orderNumber} marked as ${newStatus}!`);
      loadOrders();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePaymentUpdate = async (orderNumber, newPaymentStatus) => {
    setUpdatingId(orderNumber);
    setNotification('');
    try {
      await orderService.updateOrderStatus(orderNumber, { payment_status: newPaymentStatus });
      setNotification(`Order #${orderNumber} payment updated to ${newPaymentStatus}!`);
      loadOrders();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update payment status");
    } finally {
      setUpdatingId(null);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4 text-white">
        <div className="p-8 bg-midnight-surface border border-ocean/60 rounded-3xl space-y-3">
          <AlertCircle className="w-12 h-12 text-terracotta mx-auto" />
          <h2 className="text-xl font-bold text-white">Access Denied</h2>
          <p className="text-xs text-muted-slate">
            This portal is restricted to Soldout Delivery Partners, Store Associates, and Admins.
          </p>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    const matchesSearch = 
      o.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.shipping_full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.shipping_phone.includes(searchTerm);
    const matchesFilter = filterStatus === 'ALL' || o.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 text-white overflow-x-hidden">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-midnight-surface border border-ocean/50 p-5 sm:p-6 rounded-3xl shadow-xl">
        <div>
          <div className="badge-ocean-pill text-[10px] mb-2">
            <Truck className="w-3.5 h-3.5 text-electric" /> Partner Hub
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Delivery & Dispatch Portal</h1>
          <p className="text-xs text-muted-slate">Manage order fulfillment, delivery statuses, and COD collection</p>
        </div>
        <button
          onClick={loadOrders}
          className="min-h-[44px] px-4 py-2 bg-midnight border border-ocean/60 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Feed
        </button>
      </div>

      {notification && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 rounded-2xl text-xs font-semibold">
          {notification}
        </div>
      )}

      {/* Filters & Search Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search by Order #, Customer Name, Phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full min-h-[44px] p-2.5 pl-9 bg-midnight-surface border border-ocean/60 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-champagne"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="min-h-[44px] px-3.5 py-2.5 bg-midnight-surface border border-ocean/60 rounded-xl text-xs text-white font-medium focus:outline-none focus:ring-2 focus:ring-champagne"
        >
          <option value="ALL">All Delivery Statuses</option>
          <option value="PENDING">Pending Orders</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="SHIPPED">Shipped / Dispatched</option>
          <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Orders View: Responsive Cards on Mobile & Table on Desktop */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 bg-midnight-surface rounded-2xl animate-pulse border border-ocean/30" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-midnight-surface rounded-3xl border border-ocean/40 space-y-2">
          <Package className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-sm font-bold text-white">No delivery orders found</h3>
          <p className="text-xs text-muted-slate">Try searching with a different order number or clear filter status.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => (
            <div 
              key={ord.id} 
              className="p-5 bg-midnight-surface border border-ocean/40 rounded-3xl space-y-4 shadow-lg"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-ocean/20">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-champagne">#{ord.order_number}</span>
                  <span className="badge-ocean-pill text-[10px]">{ord.status_display || ord.status}</span>
                </div>
                <div className="text-xs flex items-center gap-2 text-slate-300">
                  <span>Pay: <strong>{ord.payment_method}</strong> ({ord.payment_status})</span>
                  <span>•</span>
                  <span className="text-sm font-black text-white">{formatINR(ord.total_amount)}</span>
                </div>
              </div>

              {/* Customer & Address Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                <div>
                  <p className="font-bold text-white">{ord.shipping_full_name}</p>
                  <p className="text-muted-slate">📞 {ord.shipping_phone}</p>
                </div>
                <div>
                  <p className="text-muted-slate flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-champagne flex-shrink-0 mt-0.5" />
                    <span>{ord.shipping_address_line1}, {ord.shipping_city}, {ord.shipping_state} - {ord.shipping_postal_code}</span>
                  </p>
                </div>
              </div>

              {/* Status Action Buttons with 44px Touch Targets */}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                {ord.status !== 'CONFIRMED' && (
                  <button
                    disabled={updatingId === ord.order_number}
                    onClick={() => handleStatusUpdate(ord.order_number, 'CONFIRMED')}
                    className="min-h-[44px] px-3 py-2 bg-midnight hover:bg-ocean/40 border border-ocean/60 rounded-xl text-[11px] font-bold text-white transition active:scale-95"
                  >
                    Confirm
                  </button>
                )}
                {ord.status !== 'SHIPPED' && (
                  <button
                    disabled={updatingId === ord.order_number}
                    onClick={() => handleStatusUpdate(ord.order_number, 'SHIPPED')}
                    className="min-h-[44px] px-3 py-2 bg-midnight hover:bg-ocean/40 border border-ocean/60 rounded-xl text-[11px] font-bold text-electric transition active:scale-95"
                  >
                    Dispatch / Shipped
                  </button>
                )}
                {ord.status !== 'OUT_FOR_DELIVERY' && (
                  <button
                    disabled={updatingId === ord.order_number}
                    onClick={() => handleStatusUpdate(ord.order_number, 'OUT_FOR_DELIVERY')}
                    className="min-h-[44px] px-3 py-2 bg-midnight hover:bg-ocean/40 border border-ocean/60 rounded-xl text-[11px] font-bold text-champagne transition active:scale-95"
                  >
                    Out for Delivery
                  </button>
                )}
                {ord.status !== 'DELIVERED' && (
                  <button
                    disabled={updatingId === ord.order_number}
                    onClick={() => handleStatusUpdate(ord.order_number, 'DELIVERED')}
                    className="min-h-[44px] px-3 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-[11px] font-bold text-white transition active:scale-95"
                  >
                    Mark Delivered ✓
                  </button>
                )}
                {ord.payment_status === 'PENDING' && (
                  <button
                    disabled={updatingId === ord.order_number}
                    onClick={() => handlePaymentUpdate(ord.order_number, 'PAID')}
                    className="min-h-[44px] px-3 py-2 bg-champagne hover:bg-white text-midnight rounded-xl text-[11px] font-bold transition ml-auto active:scale-95"
                  >
                    Collect Payment (COD Paid)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
