import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Package, User, MapPin, Plus, LogOut, ArrowRight } from 'lucide-react';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* User Header Profile */}
      <div className="p-6 bg-slate-900 text-white rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-sky-500 text-white font-black text-xl rounded-2xl flex items-center justify-center shadow-lg">
            {user?.first_name ? user.first_name[0] : 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold">{user?.first_name} {user?.last_name}</h1>
            <p className="text-xs text-slate-400">{user?.email}</p>
            {user?.phone_number && <p className="text-xs text-slate-400">{user.phone_number}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {(user?.is_staff || user?.is_superuser) && (
            <a
              href="http://localhost:8000/admin/"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition"
            >
              Store Owner Admin ↗
            </a>
          )}
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200 text-xs font-bold uppercase tracking-wider">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition ${
            activeTab === 'orders' ? 'border-sky-600 text-sky-600' : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Package className="w-4 h-4" /> Order History ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('addresses')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition ${
            activeTab === 'addresses' ? 'border-sky-600 text-sky-600' : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <MapPin className="w-4 h-4" /> Saved Addresses ({addresses.length})
        </button>
      </div>

      {/* Tab 1: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-xs text-slate-400">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl space-y-3">
              <Package className="w-8 h-8 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No orders placed yet</h3>
              <p className="text-xs text-slate-500">Pick wardrobe essentials between ₹299 and ₹1,499</p>
              <Link to="/shop" className="inline-block px-5 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl">
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
                  <div>
                    <span className="font-mono font-bold text-xs text-slate-900">{ord.order_number}</span>
                    <span className="text-[11px] text-slate-400 block">{ord.created_at_formatted}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-900">{formatINR(ord.total_amount)}</span>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                      {ord.status}
                    </span>
                    <Link
                      to={`/track?order=${ord.order_number}`}
                      className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
                    >
                      Track Package <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Items in order */}
                <div className="space-y-2 text-xs">
                  {ord.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700">
                      <span>{item.quantity}x {item.product_title} ({item.size}/{item.color})</span>
                      <span className="font-semibold text-slate-900">{formatINR(item.total_price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Addresses */}
      {activeTab === 'addresses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900">Your Saved Shipping Locations</h3>
            <button
              onClick={() => setShowAddressModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-sky-600 text-white text-xs font-semibold rounded-xl transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Address
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {addresses.map((addr) => (
              <div key={addr.id} className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm text-xs space-y-2 relative">
                {addr.is_default && (
                  <span className="absolute top-3 right-3 text-[10px] bg-slate-900 text-white font-bold px-2 py-0.5 rounded-md">
                    Default
                  </span>
                )}
                <h4 className="font-bold text-slate-900">{addr.full_name}</h4>
                <p className="text-slate-500">{addr.phone}</p>
                <p className="text-slate-600">{addr.street_address}</p>
                <p className="text-slate-600">{addr.city}, {addr.state} - {addr.postal_code}</p>
              </div>
            ))}
          </div>

          {/* New address modal */}
          {showAddressModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
              <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Add Delivery Address</h3>
                <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newAddr.full_name}
                      onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Phone</label>
                    <input
                      type="tel"
                      required
                      value={newAddr.phone}
                      onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={newAddr.street_address}
                      onChange={(e) => setNewAddr({ ...newAddr, street_address: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">City</label>
                      <input
                        type="text"
                        required
                        value={newAddr.city}
                        onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">PIN Code</label>
                      <input
                        type="text"
                        required
                        value={newAddr.postal_code}
                        onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">State</label>
                    <input
                      type="text"
                      required
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddressModal(false)}
                      className="px-4 py-2 border rounded-lg text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-900 text-white rounded-lg font-bold"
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
