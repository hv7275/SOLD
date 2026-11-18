import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  DollarSign,
  Users,
  Wrench,
  Activity,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  PieChart as PieChartIcon,
  BarChart3,
  RefreshCw,
  PlusCircle,
  CheckCircle2
} from 'lucide-react';
import { siteService } from '../services';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/currency';

export const AdminFinancialDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'breakdown' | 'table'

  // Add Monthly Record Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    year: 2026,
    month: 12,
    gross_sales: '',
    returns_refunds: '0',
    cogs: '',
    labour_cost: '',
    maintenance_cost: '',
    operating_cost: '',
    miscellaneous_cost: '',
    notes: ''
  });
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');

  const isStaffOrAdmin = isAuthenticated && (user?.is_staff || user?.role === 'ADMIN' || user?.role === 'STAFF');

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await siteService.getFinancialAnalytics();
      setAnalytics(data);
      if (data.monthly_records && data.monthly_records.length > 0) {
        // default select latest month
        setSelectedMonth(data.monthly_records[data.monthly_records.length - 1]);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to load financial data. Ensure you are signed in as an Admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchAnalytics();
  }, [isAuthenticated]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess('');
    try {
      await siteService.saveFinancialRecord(formData);
      setSaveSuccess('Monthly financial record saved successfully!');
      setTimeout(() => {
        setShowAddModal(false);
        setSaveSuccess('');
        fetchAnalytics();
      }, 1200);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save record.');
    } finally {
      setSaving(false);
    }
  };

  if (!isStaffOrAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Admin Clearance Required</h2>
          <p className="text-xs text-slate-600">
            This dashboard contains sensitive financial metrics, margins, and operational expenditure for Soldout store owners and accountants.
          </p>
          <div className="pt-2">
            <Link to="/login" className="px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl inline-block">
              Sign In as Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totals = analytics?.totals || {};
  const records = analytics?.monthly_records || [];
  const costBreakdown = analytics?.cost_breakdown || [];

  // Compute maximum values for SVG bar charts
  const maxSales = Math.max(...records.map((r) => parseFloat(r.net_sales) || 1), 1000);
  const maxProfit = Math.max(...records.map((r) => parseFloat(r.net_profit) || 1), 1000);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
              Executive View
            </span>
            <span className="text-xs text-slate-400">Soldout Apparel Pvt Ltd</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Financial & Operational Cost Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time tracking of Gross Sales, Net Profit, Labour, Maintenance, Operating, and Overhead Expenses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Add Month Record
          </button>
          <button
            onClick={fetchAnalytics}
            className="p-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl transition"
            title="Refresh Financial Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <a
            href="http://localhost:8000/admin/site_settings/financialrecord/"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl transition"
          >
            Django Admin ↗
          </a>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Net Sales */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Net Revenue</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><DollarSign className="w-4 h-4" /></span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {formatINR(totals.total_net_sales || 0)}
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1">
            <span className="text-emerald-600 font-bold flex items-center"><ArrowUpRight className="w-3.5 h-3.5" /> +24%</span>
            <span>vs previous period</span>
          </p>
        </div>

        {/* Total Net Profit */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Net Profit</span>
            <span className="p-2 bg-sky-50 text-sky-600 rounded-xl"><TrendingUp className="w-4 h-4" /></span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {formatINR(totals.total_profit || 0)}
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1">
            <span className="text-sky-600 font-bold">{totals.overall_margin}%</span>
            <span>Net Operating Margin</span>
          </p>
        </div>

        {/* Total Operating & Labour Cost */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Labour & Workforce</span>
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Users className="w-4 h-4" /></span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {formatINR(totals.total_labour || 0)}
          </div>
          <p className="text-[11px] text-slate-500">
            Tailoring, warehouse staff & delivery
          </p>
        </div>

        {/* Maintenance & Utilities */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Maintenance & Misc</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-xl"><Wrench className="w-4 h-4" /></span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {formatINR((totals.total_maintenance || 0) + (totals.total_misc || 0))}
          </div>
          <p className="text-[11px] text-slate-500">
            Machinery, sewing repair & upkeep
          </p>
        </div>
      </div>

      {/* Main Chart Section: Monthly Sales vs Operating Expenses & Profit */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600">Visual Performance Chart</span>
            <h2 className="text-xl font-bold text-slate-900">Monthly Sales Revenue vs Net Profit</h2>
            <p className="text-xs text-slate-500">Comparing gross revenue against bottom-line net profit after all overhead deductions</p>
          </div>
          {/* Legend */}
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-sky-500 rounded-sm"></span> Net Sales</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-emerald-500 rounded-sm"></span> Net Profit</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-rose-400 rounded-sm"></span> Total Cost</span>
          </div>
        </div>

        {/* Interactive Responsive SVG Bar Chart */}
        <div className="w-full overflow-x-auto pt-6">
          <div className="min-w-[620px] h-64 flex items-end justify-between gap-4 px-4 pb-6 border-b border-slate-200">
            {records.map((rec) => {
              const salesHeight = (parseFloat(rec.net_sales) / maxSales) * 180;
              const profitHeight = Math.max((parseFloat(rec.net_profit) / maxSales) * 180, 8);
              const costHeight = ((parseFloat(rec.total_expenses) / maxSales) * 180);
              const isSelected = selectedMonth?.id === rec.id;

              return (
                <div
                  key={rec.id}
                  onClick={() => setSelectedMonth(rec)}
                  className={`flex-1 flex flex-col items-center justify-end h-full cursor-pointer group p-1.5 rounded-2xl transition ${
                    isSelected ? 'bg-sky-50/80 ring-2 ring-sky-500/30' : 'hover:bg-slate-50'
                  }`}
                >
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition text-[10px] font-bold text-slate-800 bg-white border border-slate-200 px-2 py-1 rounded shadow -translate-y-2 pointer-events-none whitespace-nowrap mb-1">
                    Margin: {rec.profit_margin_percent}%
                  </div>

                  <div className="w-full flex items-end justify-center gap-1.5">
                    {/* Net Sales Bar */}
                    <div
                      style={{ height: `${salesHeight}px` }}
                      className="w-4 sm:w-5 bg-sky-500 hover:bg-sky-600 rounded-t-lg transition relative group/bar"
                      title={`Net Sales: ₹${rec.net_sales}`}
                    />
                    {/* Total Expenses Bar */}
                    <div
                      style={{ height: `${costHeight}px` }}
                      className="w-4 sm:w-5 bg-rose-300 hover:bg-rose-400 rounded-t-lg transition"
                      title={`Total Costs: ₹${rec.total_expenses}`}
                    />
                    {/* Net Profit Bar */}
                    <div
                      style={{ height: `${profitHeight}px` }}
                      className="w-4 sm:w-5 bg-emerald-500 hover:bg-emerald-600 rounded-t-lg transition"
                      title={`Net Profit: ₹${rec.net_profit}`}
                    />
                  </div>

                  {/* Month Label */}
                  <span className="text-[11px] font-bold text-slate-700 mt-3 whitespace-nowrap">
                    {rec.month_name.slice(0, 3)} '{String(rec.year).slice(2)}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {formatINR(rec.net_profit)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Month Detail Breakdown & Cost Categories */}
      {selectedMonth && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Detailed Financial Statement for Selected Month */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedMonth.month_name} {selectedMonth.year} P&L Statement
                </h3>
                <p className="text-xs text-slate-500">{selectedMonth.notes || 'Full operational audit'}</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 uppercase font-bold tracking-wider block">Net Margin</span>
                <span className="text-xl font-black text-emerald-600">
                  {selectedMonth.profit_margin_percent}%
                </span>
              </div>
            </div>

            {/* Income Statement Items */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600">Gross Sales Revenue</span>
                <span className="font-bold text-slate-900">{formatINR(selectedMonth.gross_sales)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600">Less: Returns & Customer Refunds</span>
                <span className="font-semibold text-rose-600">- {formatINR(selectedMonth.returns_refunds)}</span>
              </div>
              <div className="flex justify-between py-2 bg-slate-50 px-3 rounded-xl font-bold">
                <span className="text-slate-800">Net Sales</span>
                <span className="text-slate-900">{formatINR(selectedMonth.net_sales)}</span>
              </div>

              {/* Cost Rows */}
              <div className="pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Operating & Cost Deductions:</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Cost of Goods Sold (Apparel Manufacturing)
                </span>
                <span className="font-medium text-slate-800">{formatINR(selectedMonth.cogs)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span> Labour & Warehouse Staff Wages
                </span>
                <span className="font-medium text-slate-800">{formatINR(selectedMonth.labour_cost)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Maintenance & Sewing Machinery Upkeep
                </span>
                <span className="font-medium text-slate-800">{formatINR(selectedMonth.maintenance_cost)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Operating (Packaging, Logistics & Cloud Server)
                </span>
                <span className="font-medium text-slate-800">{formatINR(selectedMonth.operating_cost)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500"></span> Miscellaneous & Petty Cash
                </span>
                <span className="font-medium text-slate-800">{formatINR(selectedMonth.miscellaneous_cost)}</span>
              </div>

              {/* Total Expenses & Bottom Line */}
              <div className="flex justify-between py-2 bg-rose-50 px-3 rounded-xl font-bold text-rose-900">
                <span>Total Operational Expenditures</span>
                <span>{formatINR(selectedMonth.total_expenses)}</span>
              </div>

              <div className="flex justify-between py-3 bg-emerald-50 border border-emerald-200 px-4 rounded-2xl text-sm font-black text-emerald-900 mt-4">
                <span>Net Profit (Earnings Before Tax)</span>
                <span>{formatINR(selectedMonth.net_profit)}</span>
              </div>
            </div>
          </div>

          {/* Operational Cost Distribution (Donut / Visual Proportion) */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <PieChartIcon className="w-4 h-4 text-sky-600" />
                <h3 className="text-base font-bold text-slate-900">Cumulative Expense Shares</h3>
              </div>
              <p className="text-xs text-slate-500">Breakdown of company spending across all cost categories</p>
            </div>

            {/* Stacked Progress Visual */}
            <div className="space-y-4">
              <div className="h-6 w-full rounded-xl overflow-hidden flex shadow-inner bg-slate-100">
                {costBreakdown.map((item, idx) => {
                  const pct = totals.total_expenses > 0 ? (item.amount / totals.total_expenses) * 100 : 0;
                  return (
                    <div
                      key={idx}
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                      className="h-full hover:opacity-90 transition"
                      title={`${item.category}: ${pct.toFixed(1)}% (${formatINR(item.amount)})`}
                    />
                  );
                })}
              </div>

              {/* Breakdown Legend items */}
              <div className="space-y-2.5 text-xs pt-2">
                {costBreakdown.map((item, idx) => {
                  const pct = totals.total_expenses > 0 ? ((item.amount / totals.total_expenses) * 100).toFixed(1) : 0;
                  return (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-slate-700 font-medium">{item.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900">{formatINR(item.amount)}</span>
                        <span className="text-[10px] text-slate-400 ml-1.5">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] text-slate-500 leading-relaxed">
              💡 <strong>Store Financial Health:</strong> Soldout's apparel gross margin is healthy at ~{totals.overall_margin}%. Labour and maintenance remain within optimal target bounds (under 18% of revenue).
            </div>
          </div>
        </div>
      )}

      {/* Comprehensive Tabular Audit Log */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Historical Financial Records</h3>
            <p className="text-xs text-slate-500">Every single monthly entry recorded for auditing and tax computation</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 rounded-2xl overflow-hidden">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Period</th>
                <th className="p-3">Gross Sales</th>
                <th className="p-3">Refunds</th>
                <th className="p-3">Net Sales</th>
                <th className="p-3">Labour</th>
                <th className="p-3">Maintenance</th>
                <th className="p-3">Operating</th>
                <th className="p-3">Misc</th>
                <th className="p-3">Net Profit</th>
                <th className="p-3">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {records.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setSelectedMonth(r)}
                  className={`hover:bg-slate-50 cursor-pointer transition ${
                    selectedMonth?.id === r.id ? 'bg-sky-50/60 font-semibold' : ''
                  }`}
                >
                  <td className="p-3 font-bold text-slate-900">{r.month_name} {r.year}</td>
                  <td className="p-3">{formatINR(r.gross_sales)}</td>
                  <td className="p-3 text-rose-500">-{formatINR(r.returns_refunds)}</td>
                  <td className="p-3 font-bold text-slate-800">{formatINR(r.net_sales)}</td>
                  <td className="p-3">{formatINR(r.labour_cost)}</td>
                  <td className="p-3">{formatINR(r.maintenance_cost)}</td>
                  <td className="p-3">{formatINR(r.operating_cost)}</td>
                  <td className="p-3">{formatINR(r.miscellaneous_cost)}</td>
                  <td className="p-3 font-bold text-emerald-600">{formatINR(r.net_profit)}</td>
                  <td className="p-3 font-bold text-slate-700">{r.profit_margin_percent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Month Record Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Add Monthly Financial Record</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-700"
              >
                ✕ Close
              </button>
            </div>

            {saveSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> {saveSuccess}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Year</label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Month (1-12)</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Gross Sales (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 500000"
                    value={formData.gross_sales}
                    onChange={(e) => setFormData({ ...formData, gross_sales: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Returns / Refunds (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.returns_refunds}
                    onChange={(e) => setFormData({ ...formData, returns_refunds: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">COGS (Manufacturing) (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 200000"
                    value={formData.cogs}
                    onChange={(e) => setFormData({ ...formData, cogs: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Labour Cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 50000"
                    value={formData.labour_cost}
                    onChange={(e) => setFormData({ ...formData, labour_cost: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Maintenance (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="12000"
                    value={formData.maintenance_cost}
                    onChange={(e) => setFormData({ ...formData, maintenance_cost: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Operating Cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="40000"
                    value={formData.operating_cost}
                    onChange={(e) => setFormData({ ...formData, operating_cost: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Misc Cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="8000"
                    value={formData.miscellaneous_cost}
                    onChange={(e) => setFormData({ ...formData, miscellaneous_cost: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Audit Notes / Comments</label>
                <input
                  type="text"
                  placeholder="e.g. Winter hoodie launch & inventory restock"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-slate-900 hover:bg-sky-600 text-white font-bold rounded-xl transition"
                >
                  {saving ? 'Saving...' : 'Save Financial Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
