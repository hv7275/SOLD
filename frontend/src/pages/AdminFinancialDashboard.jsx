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
  LineChart as LineChartIcon,
  RefreshCw,
  PlusCircle,
  CheckCircle2,
  Package
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  LineChart,
  Bar,
  Area,
  AreaChart,
  BarChart,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { siteService } from '../services';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/currency';

export const AdminFinancialDashboard = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [chartView, setChartView] = useState('monthly_comparison'); // 'monthly_comparison' | 'cost_stacked' | 'margins'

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

  const isStaffOrAdmin = isAuthenticated && (user?.is_staff || user?.role === 'ADMIN' || user?.role === 'STAFF' || user?.is_superuser);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await siteService.getFinancialAnalytics();
      setAnalytics(data);
      if (data.monthly_records && data.monthly_records.length > 0) {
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
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchAnalytics();
  }, [isAuthenticated, authLoading]);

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

  if (authLoading || (loading && !analytics)) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="inline-flex items-center gap-2 p-4 bg-sky-50 text-sky-700 rounded-2xl text-xs font-bold animate-pulse">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Loading Financial Analytics & Charts...
        </div>
      </div>
    );
  }

  if (!isStaffOrAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Admin Clearance Required</h2>
          <p className="text-xs text-slate-600">
            This dashboard contains executive financial charts, revenue curves, and operational expenditures for Soldout store owners.
          </p>
          <div className="pt-2">
            <Link to="/login" className="px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl inline-block">
              Sign In as Store Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totals = analytics?.totals || {};
  const records = analytics?.monthly_records || [];
  const costBreakdown = analytics?.cost_breakdown || [];

  // Format data for Recharts
  const chartData = records.map((r) => ({
    name: `${r.month_name.slice(0, 3)} '${String(r.year).slice(2)}`,
    fullName: `${r.month_name} ${r.year}`,
    grossSales: parseFloat(r.gross_sales),
    netSales: parseFloat(r.net_sales),
    cogs: parseFloat(r.cogs),
    labour: parseFloat(r.labour_cost),
    maintenance: parseFloat(r.maintenance_cost),
    operating: parseFloat(r.operating_cost),
    misc: parseFloat(r.miscellaneous_cost),
    totalExpenses: parseFloat(r.total_expenses),
    netProfit: parseFloat(r.net_profit),
    margin: parseFloat(r.profit_margin_percent),
    rawRecord: r
  }));

  // Palette for cost breakdown donut
  const PIE_COLORS = ['#6366f1', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ec4899'];

  // Tooltip Formatter for currency
  const customTooltipFormatter = (value, name) => {
    if (name === 'Net Profit Margin') return [`${value}%`, name];
    return [formatINR(value), name];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
              Live BI & Financials
            </span>
            <span className="text-xs text-slate-400">Soldout Apparel Pvt Ltd</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Financial & Cost Analysis Graphs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Interactive visual charts analyzing Monthly Sales, Net Profit, Labour Cost, Maintenance Cost, Operating Expenses, and Miscellaneous Costs.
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
            className="p-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl transition shadow-sm"
            title="Refresh Financial Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <a
            href="http://localhost:8000/admin/site_settings/financialrecord/"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl transition shadow-sm"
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
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Net Revenue</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><DollarSign className="w-4 h-4" /></span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {formatINR(totals.total_net_sales || 0)}
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1">
            <span className="text-emerald-600 font-bold flex items-center"><ArrowUpRight className="w-3.5 h-3.5" /> Profitable</span>
            <span>All sales in ₹299–₹1,499 bracket</span>
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Net Profit</span>
            <span className="p-2 bg-sky-50 text-sky-600 rounded-xl"><TrendingUp className="w-4 h-4" /></span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-600">
            {formatINR(totals.total_profit || 0)}
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1">
            <span className="text-sky-600 font-bold">{totals.overall_margin}%</span>
            <span>Average Net Margin</span>
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Workforce & Labour Cost</span>
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Users className="w-4 h-4" /></span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {formatINR(totals.total_labour || 0)}
          </div>
          <p className="text-[11px] text-slate-500">
            Tailoring, warehouse & delivery staff
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Operating, Maint & Misc</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-xl"><Wrench className="w-4 h-4" /></span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {formatINR((totals.total_operating || 0) + (totals.total_maintenance || 0) + (totals.total_misc || 0))}
          </div>
          <p className="text-[11px] text-slate-500">
            Packaging, logistics, machinery & utilities
          </p>
        </div>
      </div>

      {/* GRAPH 1: Primary Monthly Performance Visualizer (Composed Sales & Profit Chart) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-4 h-4 text-sky-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600">Graph 1: Revenue vs Bottom-Line</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Monthly Sales Revenue, Total Expenses & Net Profit</h2>
            <p className="text-xs text-slate-500">
              Interactive dual-axis graph displaying Monthly Net Sales (Bars), Total Deductions (Area), and Net Profit (Green Trendline)
            </p>
          </div>

          {/* Chart View Switcher */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-bold">
            <button
              onClick={() => setChartView('monthly_comparison')}
              className={`px-3 py-1.5 rounded-lg transition ${
                chartView === 'monthly_comparison' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sales & Profit
            </button>
            <button
              onClick={() => setChartView('cost_stacked')}
              className={`px-3 py-1.5 rounded-lg transition ${
                chartView === 'cost_stacked' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Cost Streams
            </button>
            <button
              onClick={() => setChartView('margins')}
              className={`px-3 py-1.5 rounded-lg transition ${
                chartView === 'margins' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Profit Margin Trend
            </button>
          </div>
        </div>

        {/* Recharts Canvas */}
        <div className="h-80 w-full pt-4">
          {chartView === 'monthly_comparison' && (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} stroke="#cbd5e1" />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                  stroke="#cbd5e1"
                />
                <Tooltip
                  formatter={customTooltipFormatter}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                  labelStyle={{ fontWeight: 'bold', color: '#38bdf8', marginBottom: '4px' }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: '600' }} />
                <Bar dataKey="netSales" name="Net Sales Revenue" fill="#0284c7" radius={[8, 8, 0, 0]} maxBarSize={48} />
                <Bar dataKey="totalExpenses" name="Total Expenses" fill="#f43f5e" opacity={0.65} radius={[8, 8, 0, 0]} maxBarSize={48} />
                <Line
                  type="monotone"
                  dataKey="netProfit"
                  name="Net Profit"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 7 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}

          {chartView === 'cost_stacked' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} stroke="#cbd5e1" />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                  stroke="#cbd5e1"
                />
                <Tooltip
                  formatter={customTooltipFormatter}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                  labelStyle={{ fontWeight: 'bold', color: '#38bdf8', marginBottom: '4px' }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: '600' }} />
                <Bar dataKey="cogs" name="COGS (Manufacturing)" stackId="costs" fill="#6366f1" />
                <Bar dataKey="labour" name="Labour & Staff" stackId="costs" fill="#0ea5e9" />
                <Bar dataKey="operating" name="Operating & Logistics" stackId="costs" fill="#f59e0b" />
                <Bar dataKey="maintenance" name="Maintenance" stackId="costs" fill="#8b5cf6" />
                <Bar dataKey="misc" name="Miscellaneous" stackId="costs" fill="#ec4899" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {chartView === 'margins' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                <defs>
                  <linearGradient id="marginGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} stroke="#cbd5e1" />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val) => `${val}%`}
                  stroke="#cbd5e1"
                />
                <Tooltip
                  formatter={customTooltipFormatter}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                  labelStyle={{ fontWeight: 'bold', color: '#38bdf8', marginBottom: '4px' }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: '600' }} />
                <Area
                  type="monotone"
                  dataKey="margin"
                  name="Net Profit Margin"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#marginGrad)"
                  dot={{ r: 5, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* GRAPH 2 & GRAPH 3: Detailed Operating Cost Breakdown Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GRAPH 2: Cumulative Expense Donut Chart */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PieChartIcon className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Graph 2: Expense Proportions</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Cumulative Expense Distribution</h3>
            <p className="text-xs text-slate-500">Breakdown of total company expenditures across all 5 operational categories</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={costBreakdown}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {costBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val, name) => [formatINR(val), name]}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
            {costBreakdown.map((item, idx) => {
              const pct = totals.total_expenses > 0 ? ((item.amount / totals.total_expenses) * 100).toFixed(1) : 0;
              return (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                    <span className="text-slate-700 font-medium truncate">{item.category}</span>
                  </div>
                  <span className="font-bold text-slate-900 ml-2">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* GRAPH 3: Labour & Maintenance Trend Graph */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <LineChartIcon className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Graph 3: Labour, Maintenance & Misc</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Workforce & Upkeep Trajectory</h3>
            <p className="text-xs text-slate-500">Tracking monthly changes in sewing maintenance, operating costs, and labour wages</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} stroke="#cbd5e1" />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                  stroke="#cbd5e1"
                />
                <Tooltip
                  formatter={customTooltipFormatter}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: '600' }} />
                <Line type="monotone" dataKey="labour" name="Labour Cost" stroke="#0ea5e9" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="operating" name="Operating Cost" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="maintenance" name="Maintenance" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="misc" name="Miscellaneous" stroke="#ec4899" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3.5 bg-sky-50/50 border border-sky-100 rounded-2xl text-[11px] text-slate-600 leading-relaxed">
            🔍 <strong>Efficiency Metric:</strong> Labour and maintenance costs scaled linearly with high festive output in October without unexpected operational cost spikes.
          </div>
        </div>
      </div>

      {/* Selected Month Detail Audit & P&L Statement */}
      {selectedMonth && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Selected Month Deep Dive</span>
              <h3 className="text-lg font-bold text-slate-900">
                {selectedMonth.month_name} {selectedMonth.year} P&L Statement
              </h3>
              <p className="text-xs text-slate-500">{selectedMonth.notes || 'Full operational audit'}</p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs text-slate-400 uppercase font-bold tracking-wider block">Net Margin</span>
              <span className="text-2xl font-black text-emerald-600">
                {selectedMonth.profit_margin_percent}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Revenue Column */}
            <div className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-slate-800 text-sm pb-1 border-b border-slate-200">Revenue Breakdown</h4>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">Gross Sales Revenue</span>
                <span className="font-bold text-slate-900">{formatINR(selectedMonth.gross_sales)}</span>
              </div>
              <div className="flex justify-between py-1 text-rose-600">
                <span>Less: Returns & Customer Refunds</span>
                <span className="font-semibold">- {formatINR(selectedMonth.returns_refunds)}</span>
              </div>
              <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-slate-900 text-sm">
                <span>Net Sales Realized</span>
                <span className="text-sky-700">{formatINR(selectedMonth.net_sales)}</span>
              </div>
            </div>

            {/* Deductions Column */}
            <div className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-slate-800 text-sm pb-1 border-b border-slate-200">Expenditure Deductions</h4>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">1. COGS (Raw Materials & Fabric)</span>
                <span className="font-medium text-slate-900">{formatINR(selectedMonth.cogs)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">2. Labour Cost (Tailors & Staff)</span>
                <span className="font-medium text-slate-900">{formatINR(selectedMonth.labour_cost)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">3. Maintenance Cost (Machinery)</span>
                <span className="font-medium text-slate-900">{formatINR(selectedMonth.maintenance_cost)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">4. Operating Cost (Packaging & Logistics)</span>
                <span className="font-medium text-slate-900">{formatINR(selectedMonth.operating_cost)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">5. Miscellaneous Costs</span>
                <span className="font-medium text-slate-900">{formatINR(selectedMonth.miscellaneous_cost)}</span>
              </div>
              <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-rose-900 text-sm">
                <span>Total Operational Costs</span>
                <span>{formatINR(selectedMonth.total_expenses)}</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-emerald-950 font-black text-base">
            <span>Net Profit After All Expenses</span>
            <span className="text-xl text-emerald-700">{formatINR(selectedMonth.net_profit)}</span>
          </div>
        </div>
      )}

      {/* Comprehensive Audit Table */}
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
                <th className="p-3">COGS</th>
                <th className="p-3">Labour Cost</th>
                <th className="p-3">Maintenance</th>
                <th className="p-3">Operating Cost</th>
                <th className="p-3">Misc Cost</th>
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
                  <td className="p-3">{formatINR(r.cogs)}</td>
                  <td className="p-3 text-sky-700 font-medium">{formatINR(r.labour_cost)}</td>
                  <td className="p-3 text-purple-700 font-medium">{formatINR(r.maintenance_cost)}</td>
                  <td className="p-3 text-amber-700 font-medium">{formatINR(r.operating_cost)}</td>
                  <td className="p-3 text-pink-700 font-medium">{formatINR(r.miscellaneous_cost)}</td>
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
