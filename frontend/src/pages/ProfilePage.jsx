import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Package, User, MapPin, Plus, LogOut, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { orderService, authService } from '../services';
import { formatINR } from '../utils/currency';

export const ProfilePage = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');

  // New Address form modal
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddr, setNewAddr] = useState({
    full_name: '',
    phone: '',
    street_address: '',
    city: '',
    state: '',
    postal_code: '',
    is_default: true,
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/profile');
      return;
    }

    Promise.all([
      orderService.getOrders(),
      authService.getAddresses()
    ]).then(([ordersData, addrData]) => {
      setOrders(ordersData.results || ordersData || []);
      setAddresses(addrData.results || addrData || []);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [isAuthenticated, navigate]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const added = await authService.addAddress(newAddr);
      setAddresses([...addresses, added]);
      setShowAddressModal(false);
      setNewAddr({ full_name: '', phone: '', street_address: '', city: '', state: '', postal_code: '', is_default: true });
    } catch (err) {
      alert("Failed to save address.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8 text-white overflow-x-hidden">
      {/* User Header Profile */}
      <div className="p-5 sm:p-6 bg-midnight-surface border border-ocean/50 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-champagne text-midnight font-black text-xl rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
            {user?.first_name ? user.first_name[0] : 'U'}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-white truncate">{user?.first_name} {user?.last_name}</h1>
            <p className="text-xs text-muted-slate truncate">{user?.email}</p>
            {user?.phone_number && <p className="text-xs text-muted-slate">{user.phone_number}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {(user?.is_staff || user?.role === 'STAFF' || user?.role === 'DELIVERY' || user?.role === 'ADMIN') && (
            <Link
              to="/delivery-portal"
              className="min-h-[44px] px-4 py-2 bg-ocean/50 border border-ocean text-electric font-bold text-xs rounded-xl flex items-center gap-1.5 transition hover:bg-ocean"
            >
              🚚 Delivery Portal
            </Link>
          )}

          <button
            onClick={logout}
            className="min-h-[44px] px-4 py-2 border border-ocean/60 text-slate-300 hover:text-rose-400 hover:border-rose-400/50 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ml-auto sm:ml-0"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs Switcher with 44px+ touch targets */}
      <div className="flex border-b border-ocean/30 gap-2 sm:gap-6 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('orders')}
          className={`min-h-[44px] pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'border-champagne text-champagne'
              : 'border-transparent text-muted-slate hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" /> My Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('addresses')}
          className={`min-h-[44px] pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'addresses'
              ? 'border-champagne text-champagne'
              : 'border-transparent text-muted-slate hover:text-white'
          }`}
        >
          <MapPin className="w-4 h-4" /> Saved Addresses ({addresses.length})
        </button>
      </div>

      {/* Orders Tab Content */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-32 bg-midnight-surface rounded-2xl animate-pulse border border-ocean/30" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center bg-midnight-surface rounded-3xl border border-ocean/40 space-y-3">
              <div className="text-4xl">📦</div>
              <h3 className="text-base font-bold text-white">No orders yet</h3>
              <p className="text-xs text-muted-slate">Explore our comfortable essentials crafted strictly between ₹299 and ₹1,499.</p>
              <Link to="/shop" className="btn-primary-white inline-flex min-h-[44px] items-center text-xs">
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="p-5 sm:p-6 bg-midnight-surface border border-ocean/40 rounded-3xl space-y-4 shadow-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-ocean/30">
                  <div>
                    <span className="text-xs font-bold text-champagne">Order #{ord.order_number}</span>
                    <span className="text-[11px] text-muted-slate block sm:inline sm:ml-2">
                      Placed on {new Date(ord.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge-ocean-pill text-[10px]">
                      {ord.status_display || ord.status}
                    </span>
                    <span className="text-sm font-black text-champagne">{formatINR(ord.total_amount)}</span>
                  </div>
                </div>

                {/* Items in Order */}
                <div className="divide-y divide-ocean/20">
                  {ord.items?.map((item, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between text-xs gap-3">
                      <div className="min-w-0">
                        <span className="font-bold text-white block truncate">{item.product_title}</span>
                        <span className="text-[11px] text-muted-slate">
                          Size: {item.size} • Color: {item.color} • Qty: {item.quantity}
                        </span>
                      </div>
                      <span className="font-semibold text-slate-200 whitespace-nowrap">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-slate">
                  <span className="truncate max-w-md">Delivery to: {ord.shipping_address_line1}, {ord.shipping_city}</span>
                  <Link
                    to={`/track?order_number=${ord.order_number}`}
                    className="min-h-[44px] flex items-center gap-1 font-bold text-champagne hover:text-white transition whitespace-nowrap"
                  >
                    Track Shipment <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Addresses Tab Content */}
      {activeTab === 'addresses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white">Your Saved Shipping Addresses</h3>
            <button
              onClick={() => setShowAddressModal(true)}
              className="min-h-[44px] px-4 py-2 bg-champagne hover:bg-white text-midnight font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {addresses.map((addr) => (
              <div key={addr.id} className="p-4 sm:p-5 bg-midnight-surface border border-ocean/40 rounded-2xl space-y-2 relative shadow-md">
                {addr.is_default && (
                  <span className="inline-block px-2 py-0.5 rounded-full bg-champagne/20 text-champagne text-[10px] font-bold uppercase tracking-wider mb-1">
                    Default Address
                  </span>
                )}
                <h4 className="text-xs font-bold text-white">{addr.full_name}</h4>
                <p className="text-xs text-muted-slate leading-relaxed">
                  {addr.street_address}<br />
                  {addr.city}, {addr.state} - {addr.postal_code}
                </p>
                <p className="text-xs text-slate-300 font-medium">📞 {addr.phone}</p>
              </div>
            ))}
          </div>

          {/* Modal for adding address */}
          {showAddressModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <div className="bg-midnight-surface border border-ocean/60 rounded-3xl p-6 max-w-md w-full space-y-4 text-white shadow-2xl">
                <h3 className="text-base font-bold text-white">Add Delivery Address</h3>
                <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-200 font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newAddr.full_name}
                      onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                      className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-champagne"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-200 font-semibold mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={newAddr.phone}
                      onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                      className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-champagne"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-200 font-semibold mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={newAddr.street_address}
                      onChange={(e) => setNewAddr({ ...newAddr, street_address: e.target.value })}
                      className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-champagne"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-200 font-semibold mb-1">City</label>
                      <input
                        type="text"
                        required
                        value={newAddr.city}
                        onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                        className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-champagne"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-200 font-semibold mb-1">PIN Code</label>
                      <input
                        type="text"
                        required
                        value={newAddr.postal_code}
                        onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })}
                        className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-champagne"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-200 font-semibold mb-1">State</label>
                    <input
                      type="text"
                      required
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                      className="w-full min-h-[44px] p-2.5 bg-midnight border border-ocean/60 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-champagne"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowAddressModal(false)}
                      className="min-h-[44px] px-4 py-2 border border-ocean/60 rounded-xl text-slate-300 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary-white min-h-[44px] px-5 text-xs"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
