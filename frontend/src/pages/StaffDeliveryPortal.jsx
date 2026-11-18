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

  if (!isAuthorized && !loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-500">
          This portal is reserved for Store Operations Staff and Delivery Partners.
        </p>
      </div>
    );
  }

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shipping_full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shipping_phone.includes(searchTerm) ||
      order.shipping_city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'ALL' || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider bg-sky-500 text-white px-2.5 py-0.5 rounded-full">
              {user?.role || (user?.is_staff ? 'Staff / Admin' : 'Portal')}
            </span>
            <span className="text-xs text-slate-400">Soldout Fulfillment</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight mt-1">
            Fulfillment & Delivery Hub
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Logged in as <strong>{user?.first_name || user?.email}</strong> — Update shipment progression in 1 click
          </p>
        </div>

        <button
          onClick={loadOrders}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Feed
        </button>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Control Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Order ID, Customer name, phone, city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
          {['ALL', 'PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition ${
                filterStatus === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Order Cards Grid */}
      {loading ? (
        <div className="text-center py-16 text-xs text-slate-400 font-semibold animate-pulse">
          Loading active shipments...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl text-xs text-slate-500">
          No orders found matching the filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredOrders.map((ord) => {
            const isDelivered = ord.status === 'DELIVERED';
            const isShipped = ord.status === 'SHIPPED';
            const isProcessing = ord.status === 'PROCESSING';

            return (
              <div
                key={ord.id}
                className={`bg-white border rounded-2xl p-5 shadow-sm space-y-4 transition ${
                  isDelivered ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Header */}
                <div className="flex justify-between items-start pb-3 border-b border-slate-100">
                  <div>
                    <span className="font-mono text-sm font-extrabold text-slate-900">
                      {ord.order_number}
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      {ord.created_at_formatted}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-900">{formatINR(ord.total_amount)}</span>
                    <span className={`block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mt-1 ${
                      ord.payment_status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {ord.payment_status} ({ord.payment_method})
                    </span>
                  </div>
                </div>

                {/* Shipping & Contact Details */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2 font-bold text-slate-800">
                    <span>{ord.shipping_full_name}</span>
                    <a
                      href={`tel:${ord.shipping_phone}`}
                      className="inline-flex items-center gap-1 text-[11px] text-sky-600 hover:underline bg-sky-50 px-2 py-0.5 rounded-md"
                    >
                      <Phone className="w-3 h-3" /> {ord.shipping_phone}
                    </a>
                  </div>
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-slate-400 mt-0.5" />
                    <span>{ord.shipping_street}, {ord.shipping_city}, {ord.shipping_state} - {ord.shipping_postal_code}</span>
                  </div>
                </div>

                {/* Items Summary */}
                <div className="bg-slate-50 p-2.5 rounded-xl text-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Package Items:</span>
                  {ord.items?.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700 text-[11px]">
                      <span>{it.quantity}x {it.product_title} ({it.size}/{it.color})</span>
                      <span className="font-semibold">{formatINR(it.total_price)}</span>
                    </div>
                  ))}
                </div>

                {/* Quick Status Action Buttons */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Change Fulfillment Status:
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    
                    {/* Processing */}
                    <button
                      disabled={updatingId === ord.order_number || isProcessing}
                      onClick={() => handleStatusUpdate(ord.order_number, 'PROCESSING')}
                      className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition ${
                        isProcessing
                          ? 'bg-amber-500 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-amber-100 text-slate-700'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" /> Pack
                    </button>

                    {/* Shipped */}
                    <button
                      disabled={updatingId === ord.order_number || isShipped}
                      onClick={() => handleStatusUpdate(ord.order_number, 'SHIPPED')}
                      className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition ${
                        isShipped
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-sky-100 text-slate-700'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" /> Out for Delivery
                    </button>

                    {/* Delivered */}
                    <button
                      disabled={updatingId === ord.order_number || isDelivered}
                      onClick={() => handleStatusUpdate(ord.order_number, 'DELIVERED')}
                      className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition ${
                        isDelivered
                          ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-200'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                    </button>
                  </div>

                  {/* COD Collection Button */}
                  {ord.payment_status === 'PENDING' && (
                    <button
                      onClick={() => handlePaymentUpdate(ord.order_number, 'PAID')}
                      className="w-full mt-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      Collect Cash & Mark Payment as PAID
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
