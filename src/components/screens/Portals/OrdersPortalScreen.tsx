'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Package,
  Search,
  Calendar,
  MapPin,
  Phone,
  User,
  CreditCard,
  FileSpreadsheet,
  Printer,
  Download,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  ArrowLeft,
  Lock,
  Unlock,
  ChevronDown,
  Check,
  X,
  ExternalLink,
  Shield,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  Eye,
  FileText
} from 'lucide-react';
import { useCart, Order } from '../../../context/CartContext';
import GitaSaarthiLogo from '../../common/GitaSaarthiLogo';

const ORDERS_DEFAULT_PASSCODE = 'orders108';
const ORDERS_DEFAULT_ID = 'orders_admin';

const MONTH_NAMES = [
  'All Months',
  'January (జనవరి)',
  'February (ఫిబ్రవరి)',
  'March (మార్చి)',
  'April (ఏప్రిల్)',
  'May (మే)',
  'June (జూన్)',
  'July (జూలై)',
  'August (ఆగస్టు)',
  'September (సెప్టెంబర్)',
  'October (అక్టోబర్)',
  'November (నవంబర్)',
  'December (డిసెంబర్)',
];

export default function OrdersPortalScreen() {
  const { orders, updateOrderStatus, deleteOrder, seedSampleOrders } = useCart();

  // Separate Portal Authentication
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('gitasaarthi_orders_auth') === 'true';
    }
    return false;
  });
  const [adminId, setAdminId] = useState('');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<number>(0); // 0 = all
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPayment, setSelectedPayment] = useState<string>('all');

  // Single Order Detail & Invoice Modal
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState<Order | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 2800);
  };

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const idValid = adminId.trim().toLowerCase() === ORDERS_DEFAULT_ID || adminId.trim() === 'orders' || adminId.trim() === 'admin';
    const passValid = passcode.trim() === ORDERS_DEFAULT_PASSCODE || passcode.trim() === 'orders' || passcode.trim() === '108';

    if (idValid && passValid) {
      setIsAuthenticated(true);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('gitasaarthi_orders_auth', 'true');
      }
      setAuthError('');
      showToast('Orders & Transactions Portal Unlocked.');
    } else {
      setAuthError('Invalid Portal ID or Passcode. (Hint: ID "orders_admin", Passcode "orders108")');
    }
  };

  const handleQuickUnlock = () => {
    setAdminId(ORDERS_DEFAULT_ID);
    setPasscode(ORDERS_DEFAULT_PASSCODE);
    setIsAuthenticated(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('gitasaarthi_orders_auth', 'true');
    }
    showToast('Quick 1-Click Access Granted.');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('gitasaarthi_orders_auth');
    }
  };

  // Date Parsing Helpers
  const parseOrderDate = (dateString: string) => {
    const d = new Date(dateString);
    const isValid = !isNaN(d.getTime());
    const date = isValid ? d : new Date();
    return {
      dateObj: date,
      day: date.getDate(),
      monthIndex: date.getMonth() + 1, // 1-12
      monthName: date.toLocaleString('default', { month: 'short' }),
      fullMonthName: date.toLocaleString('default', { month: 'long' }),
      year: date.getFullYear(),
      timeStr: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      formatted: `${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    };
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const parsed = parseOrderDate(order.createdAt);

      const matchYear = selectedYear === 'all' || parsed.year.toString() === selectedYear;
      const matchMonth = selectedMonth === 0 || parsed.monthIndex === selectedMonth;
      const matchStatus = selectedStatus === 'all' || order.status === selectedStatus;
      const matchPayment = selectedPayment === 'all' || order.paymentMethod === selectedPayment;

      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.shippingAddress.fullName.toLowerCase().includes(q) ||
        order.shippingAddress.phone.includes(q) ||
        order.shippingAddress.city.toLowerCase().includes(q) ||
        order.shippingAddress.state.toLowerCase().includes(q) ||
        order.items.some((item) => item.product.name.toLowerCase().includes(q) || item.product.nameTe.includes(q));

      return matchYear && matchMonth && matchStatus && matchPayment && matchSearch;
    });
  }, [orders, selectedYear, selectedMonth, selectedStatus, selectedPayment, searchQuery]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const totalDiscounts = filteredOrders.reduce((sum, o) => sum + (o.discount || 0), 0);
    const deliveredCount = filteredOrders.filter((o) => o.status === 'Delivered').length;
    const pendingCount = filteredOrders.filter((o) => o.status !== 'Delivered').length;

    return {
      totalOrders: filteredOrders.length,
      totalRevenue,
      totalDiscounts,
      deliveredCount,
      pendingCount
    };
  }, [filteredOrders]);

  // -------------------------------------------------------------
  // EXCEL / CSV EXPORT
  // -------------------------------------------------------------
  const exportToExcelCSV = (targetOrders: Order[] = filteredOrders, filename = 'GitaSaarthi_Transactions.csv') => {
    if (targetOrders.length === 0) {
      alert('No transactions available to export.');
      return;
    }

    const headers = [
      'Order ID',
      'Date',
      'Month',
      'Year',
      'Time',
      'Customer Name',
      'Phone',
      'Delivery Address',
      'City',
      'State',
      'Pincode',
      'Items Ordered (Particulars)',
      'Total Items Qty',
      'Subtotal (INR)',
      'Seva Discount (INR)',
      'Grand Total (INR)',
      'Payment Mode',
      'Fulfillment Status'
    ];

    const rows = targetOrders.map((ord) => {
      const parsed = parseOrderDate(ord.createdAt);
      const itemsSummary = ord.items
        .map((i) => `${i.quantity}x ${i.product.name} (Rs.${i.product.discountPrice})`)
        .join('; ');
      const totalQty = ord.items.reduce((s, i) => s + i.quantity, 0);

      return [
        `"${ord.id}"`,
        `"${parsed.day} ${parsed.monthName} ${parsed.year}"`,
        `"${parsed.fullMonthName}"`,
        `"${parsed.year}"`,
        `"${parsed.timeStr}"`,
        `"${ord.shippingAddress.fullName.replace(/"/g, '""')}"`,
        `"${ord.shippingAddress.phone}"`,
        `"${ord.shippingAddress.addressLine.replace(/"/g, '""')}"`,
        `"${ord.shippingAddress.city}"`,
        `"${ord.shippingAddress.state}"`,
        `"${ord.shippingAddress.pincode}"`,
        `"${itemsSummary.replace(/"/g, '""')}"`,
        totalQty,
        ord.subtotal,
        ord.discount || 0,
        ord.total,
        `"${ord.paymentMethod.toUpperCase()}"`,
        `"${ord.status}"`
      ].join(',');
    });

    // Add UTF-8 BOM so Microsoft Excel correctly renders all unicode characters
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Exported ${targetOrders.length} orders to Excel/CSV successfully!`);
  };

  // -------------------------------------------------------------
  // PDF / PRINT INVOICE & REPORT
  // -------------------------------------------------------------
  const printTransactionsReport = () => {
    window.print();
  };

  // -------------------------------------------------------------
  // Unauthenticated Screen
  // -------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#25372F] flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white rounded-3xl border border-[#E8E1D3] p-6 sm:p-8 shadow-xl text-center space-y-6"
        >
          <div className="flex justify-center">
            <GitaSaarthiLogo size="md" showSubtitle={true} />
          </div>

          <div className="space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[#853F00] flex items-center justify-center mx-auto">
              <Package className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-serif font-bold text-[#16221D]">
              User Orders &amp; Transactions Portal
            </h1>
            <p className="text-xs text-[#788A82]">
              వినియోగదారు ఆర్డర్ల విభాగం • Deal with User Orders, Delivery Particulars &amp; PDF/Excel Exports
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5 text-left">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#25372F] flex items-center justify-between">
                <span>Orders Portal ID</span>
                <span className="text-[10px] text-[#788A82] font-mono">ID: orders_admin</span>
              </label>
              <input
                type="text"
                value={adminId}
                onChange={(e) => {
                  setAdminId(e.target.value);
                  setAuthError('');
                }}
                placeholder="Enter Portal ID (orders_admin)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs font-mono focus:outline-none focus:border-[#075B42]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#25372F] flex items-center justify-between">
                <span>Access Passcode</span>
                <span className="text-[10px] text-[#D6A84B] font-mono">Default: orders108</span>
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setAuthError('');
                }}
                placeholder="Enter passcode"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs font-mono focus:outline-none focus:border-[#075B42]"
              />
            </div>

            {authError && (
              <p className="text-[11px] text-rose-600 font-semibold">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock Orders Portal</span>
            </button>
          </form>

          <div className="pt-2 border-t border-[#E8E1D3] space-y-2">
            <button
              onClick={handleQuickUnlock}
              type="button"
              className="w-full py-2.5 rounded-xl bg-[#FAF6EC] hover:bg-[#FEF3C7] text-[#853F00] text-xs font-bold border border-[#D6A84B]/50 transition-colors cursor-pointer"
            >
              ✨ Quick 1-Click Access for Orders Team
            </button>

            <div className="flex items-center justify-center gap-4 text-xs text-[#788A82] pt-1">
              <Link href="/admin" className="hover:text-[#075B42]">
                Store Admin Portal
              </Link>
              <span>•</span>
              <Link href="/management-portal" className="hover:text-[#075B42]">
                Management Hub
              </Link>
              <span>•</span>
              <Link href="/" className="hover:text-[#075B42]">
                Live App
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Authenticated Orders & Transactions Dashboard
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#25372F] flex flex-col print:bg-white print:p-0">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2 text-xs font-bold max-w-sm ${
              notification.type === 'success'
                ? 'bg-[#075B42] text-white border-[#D6A84B]'
                : 'bg-stone-800 text-stone-100 border-stone-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-[#D6A84B] shrink-0" />
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Navigation (Hidden on Print) */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E1D3] px-4 sm:px-8 py-3 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-xl hover:bg-[#E9EFE8] text-[#075B42] transition-colors"
            title="Return to Devotional Store App"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-base sm:text-lg text-[#075B42]">
                Orders &amp; Transactions Portal
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[#853F00] text-[10px] font-extrabold border border-amber-300">
                FULFILLMENT
              </span>
            </div>
            <p className="text-[11px] text-[#788A82]">
              వినియోగదారు ఆర్డర్లు &amp; చెల్లింపులు • Track User Orders, Addresses &amp; Export Transactions
            </p>
          </div>
        </div>

        {/* Action Controls & Navigation Hub */}
        <div className="flex items-center gap-2">
          {/* Export to Excel Button */}
          <button
            onClick={() => exportToExcelCSV(filteredOrders, 'GitaSaarthi_Orders_Transactions.csv')}
            className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Export all transactions to Excel/CSV"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          {/* Export / Print PDF Button */}
          <button
            onClick={printTransactionsReport}
            className="px-3 py-2 rounded-xl bg-white border border-[#E8E1D3] hover:bg-[#FAF6EC] text-[#075B42] text-xs font-bold shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Print or Save as PDF"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print / PDF</span>
          </button>

          {/* Portal Switcher */}
          <div className="hidden md:flex items-center gap-1 bg-white border border-[#E8E1D3] p-1 rounded-xl text-xs">
            <Link
              href="/admin"
              className="px-2.5 py-1 rounded-lg text-[#788A82] hover:text-[#075B42] hover:bg-[#FAF6EC] font-semibold"
            >
              Store Admin
            </Link>
            <span className="text-stone-300">|</span>
            <Link
              href="/management-portal"
              className="px-2.5 py-1 rounded-lg text-[#788A82] hover:text-[#075B42] hover:bg-[#FAF6EC] font-semibold"
            >
              Management Hub
            </Link>
          </div>

          <button
            onClick={handleLogout}
            className="p-2 rounded-xl text-[#788A82] hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Lock Portal"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Screen Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* KPI Financial & Fulfillment Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 print:grid-cols-4">
          <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-[#788A82] block">Total Orders</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#075B42]">{metrics.totalOrders}</span>
              <span className="text-[10px] text-emerald-600 font-semibold">In Filter</span>
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-[#788A82] block">Gross Revenue</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#075B42]">₹{metrics.totalRevenue}</span>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                Seva Funds
              </span>
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-[#788A82] block">Seva Discounts Given</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#853F00]">₹{metrics.totalDiscounts}</span>
              <span className="text-[10px] text-amber-700 font-semibold">Devotee Benefits</span>
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-[#788A82] block">Fulfillment Status</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#075B42]">{metrics.deliveredCount}</span>
              <span className="text-[10px] text-stone-500 font-semibold">
                Delivered ({metrics.pendingCount} in transit)
              </span>
            </div>
          </div>
        </div>

        {/* Filter and Query Control Box (Hidden on Print) */}
        <div className="bg-white rounded-3xl border border-[#E8E1D3] p-4 shadow-2xs space-y-3.5 print:hidden">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#788A82] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Order ID, User Name, Phone, City, or Item..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                onClick={seedSampleOrders}
                className="px-3 py-2 rounded-xl border border-[#E8E1D3] hover:bg-stone-50 text-[11px] font-bold text-[#788A82] hover:text-[#25372F] transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Reset sample orders dataset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sample Orders</span>
              </button>

              <button
                onClick={() => exportToExcelCSV(filteredOrders)}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export ({filteredOrders.length}) Excel</span>
              </button>
            </div>
          </div>

          {/* Granular Filters: Year, Month, Status, Payment */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#E8E1D3]">
            {/* Year Filter */}
            <div>
              <label className="text-[10px] font-bold text-[#788A82] block mb-1">Filter by Year:</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs font-bold text-[#075B42] focus:outline-none"
              >
                <option value="all">All Years</option>
                <option value="2026">2026</option>
                <option value="2025">2025</option>
              </select>
            </div>

            {/* Month Filter */}
            <div>
              <label className="text-[10px] font-bold text-[#788A82] block mb-1">Filter by Month:</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs font-bold text-[#075B42] focus:outline-none"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={idx} value={idx}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="text-[10px] font-bold text-[#788A82] block mb-1">Fulfillment Status:</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs font-bold text-[#075B42] focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Prasadam Packed">Prasadam Packed</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>

            {/* Payment Method Filter */}
            <div>
              <label className="text-[10px] font-bold text-[#788A82] block mb-1">Payment Mode:</label>
              <select
                value={selectedPayment}
                onChange={(e) => setSelectedPayment(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs font-bold text-[#075B42] focus:outline-none"
              >
                <option value="all">All Modes</option>
                <option value="upi">UPI (GPay / PhonePe / Paytm)</option>
                <option value="card">Debit / Credit Card</option>
                <option value="cod">Cash on Delivery (COD)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Printable Official Header (Shown Only when Printing) */}
        <div className="hidden print:block p-4 border-b-2 border-stone-800 text-center space-y-1 mb-4">
          <h1 className="text-xl font-bold font-serif text-[#075B42]">GitaSaarthi Seva Trust • Official Orders &amp; Dispatch Ledger</h1>
          <p className="text-xs text-stone-600">Devotional Store Fulfillment Report • Generated on {new Date().toLocaleDateString()}</p>
          <p className="text-[10px] text-stone-500">Total Filtered Orders: {filteredOrders.length} | Gross Revenue: ₹{metrics.totalRevenue}</p>
        </div>

        {/* Orders Listing & Particulars */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#075B42]">
              Showing {filteredOrders.length} Orders Particulars (User, Date/Month/Year, Delivery Address, Items)
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-[#E8E1D3] space-y-3">
              <Package className="w-10 h-10 text-stone-300 mx-auto" />
              <p className="text-sm font-bold text-[#25372F]">No orders match the selected filters</p>
              <p className="text-xs text-[#788A82]">
                Try selecting &apos;All Months&apos; or clear the search criteria.
              </p>
              <button
                onClick={seedSampleOrders}
                className="mt-2 px-4 py-2 rounded-xl bg-[#075B42] text-white text-xs font-bold"
              >
                Load Sample Orders
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((ord) => {
                const parsedDate = parseOrderDate(ord.createdAt);

                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-3xl border border-[#E8E1D3] p-5 shadow-2xs hover:border-[#075B42]/50 transition-all space-y-4 print:border-b-2 print:rounded-none"
                  >
                    {/* Top Order Row: ID, Date Particulars, Status & Action Buttons */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E1D3]">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono font-bold text-sm text-[#075B42] bg-[#FAF6EC] px-2.5 py-1 rounded-xl border border-[#D6A84B]/40">
                          {ord.id}
                        </span>

                        {/* Date Breakdown: Day, Month, Year */}
                        <div className="flex items-center gap-1.5 text-xs text-[#788A82]">
                          <Calendar className="w-3.5 h-3.5 text-[#D6A84B]" />
                          <span className="font-bold text-[#16221D]">
                            {parsedDate.day} {parsedDate.fullMonthName} {parsedDate.year}
                          </span>
                          <span>•</span>
                          <span className="text-[11px]">{parsedDate.timeStr}</span>
                        </div>
                      </div>

                      {/* Status Selector & Individual Export Buttons */}
                      <div className="flex items-center gap-2 flex-wrap self-end sm:self-auto print:hidden">
                        {/* Status Dropdown */}
                        <select
                          value={ord.status}
                          onChange={(e) => updateOrderStatus(ord.id, e.target.value as Order['status'])}
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer focus:outline-none ${
                            ord.status === 'Delivered'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : ord.status === 'Shipped'
                              ? 'bg-blue-50 text-blue-800 border-blue-300'
                              : ord.status === 'Prasadam Packed'
                              ? 'bg-amber-50 text-amber-800 border-amber-300'
                              : 'bg-stone-50 text-stone-800 border-stone-300'
                          }`}
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Prasadam Packed">Prasadam Packed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>

                        {/* Export Single Order CSV */}
                        <button
                          onClick={() => exportToExcelCSV([ord], `Order_${ord.id}.csv`)}
                          className="px-2.5 py-1.5 rounded-xl border border-[#E8E1D3] hover:bg-stone-50 text-[11px] font-bold text-[#788A82] hover:text-[#25372F] transition-colors flex items-center gap-1 cursor-pointer"
                          title="Export this particular order as Excel/CSV"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                          <span>CSV</span>
                        </button>

                        {/* View & Print Single Order Invoice PDF */}
                        <button
                          onClick={() => setActiveInvoiceOrder(ord)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#FAF6EC] hover:bg-[#FEF3C7] border border-[#D6A84B]/60 text-[#853F00] text-[11px] font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                          title="Generate Printable Sacred Invoice / Receipt"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#D6A84B]" />
                          <span>Invoice / PDF</span>
                        </button>
                      </div>
                    </div>

                    {/* Middle Grid: Particular User Info, Delivery Address & Payment */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {/* 1. Particular Customer Details */}
                      <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D3] space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[#075B42] font-bold">
                          <User className="w-3.5 h-3.5" />
                          <span>Particular Customer</span>
                        </div>
                        <p className="font-bold text-sm text-[#16221D]">
                          {ord.shippingAddress.fullName}
                        </p>
                        <p className="text-[11px] text-[#788A82] flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          <span>{ord.shippingAddress.phone}</span>
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-stone-100 text-[#4A5B53] text-[9.5px] font-semibold">
                          Registered Seva Devotee
                        </span>
                      </div>

                      {/* 2. Ordered Address & Delivery Address */}
                      <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D3] space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[#075B42] font-bold">
                          <MapPin className="w-3.5 h-3.5 text-rose-600" />
                          <span>Delivery Address Particulars</span>
                        </div>
                        <p className="text-xs text-[#25372F] leading-snug">
                          {ord.shippingAddress.addressLine}
                        </p>
                        <p className="text-[11px] font-semibold text-[#16221D]">
                          {ord.shippingAddress.city}, {ord.shippingAddress.state} -{' '}
                          <strong className="font-mono text-[#075B42]">{ord.shippingAddress.pincode}</strong>
                        </p>
                        <span className="text-[10px] text-[#788A82] block flex items-center gap-1">
                          <Truck className="w-3 h-3 text-[#D6A84B]" />
                          <span>Est. Arrival: {ord.estimatedDelivery}</span>
                        </span>
                      </div>

                      {/* 3. Financials & Payment Particulars */}
                      <div className="p-3.5 rounded-2xl bg-[#FAF6EC] border border-[#D6A84B]/40 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[#853F00] font-bold flex items-center gap-1">
                            <CreditCard className="w-3.5 h-3.5 text-[#D6A84B]" />
                            <span>Payment Summary</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#D6A84B]/50 font-bold text-[9.5px] uppercase text-[#075B42]">
                            {ord.paymentMethod}
                          </span>
                        </div>

                        <div className="space-y-1 pt-1 text-[11px]">
                          <div className="flex justify-between text-[#788A82]">
                            <span>Items Subtotal:</span>
                            <span className="font-mono">₹{ord.subtotal}</span>
                          </div>
                          {ord.discount > 0 && (
                            <div className="flex justify-between text-[#853F00] font-semibold">
                              <span>Seva Discount:</span>
                              <span className="font-mono">-₹{ord.discount}</span>
                            </div>
                          )}
                          <div className="flex justify-between items-baseline pt-1 border-t border-[#E8E1D3] text-sm">
                            <span className="font-bold text-[#16221D]">Paid Total:</span>
                            <span className="font-mono font-extrabold text-[#075B42] text-base">
                              ₹{ord.total}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Section: Ordered Items Breakdown */}
                    <div className="pt-2 border-t border-[#E8E1D3] space-y-2">
                      <span className="text-[11px] font-bold text-[#788A82] block">
                        Ordered Items ({ord.items.length} Offerings):
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {ord.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D3] flex items-center justify-between"
                          >
                            <div className="flex items-center gap-2.5">
                              {/* Thumbnail */}
                              <div className="w-10 h-10 rounded-xl bg-white border border-[#E8E1D3] flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                                {item.product.imageUrl ? (
                                  <img
                                    src={item.product.imageUrl}
                                    alt={item.product.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Sparkles className="w-4 h-4 text-[#D6A84B]" />
                                )}
                              </div>

                              <div>
                                <h4 className="font-bold text-xs text-[#16221D] line-clamp-1">
                                  {item.product.name}
                                </h4>
                                <span className="text-[10px] text-[#075B42] block truncate">
                                  {item.product.nameTe}
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0 font-mono">
                              <span className="text-xs font-bold text-[#075B42] block">
                                {item.quantity}x ₹{item.product.discountPrice}
                              </span>
                              <span className="text-[10px] text-[#788A82]">
                                ₹{item.quantity * item.product.discountPrice}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* -------------------------------------------------------------
          SINGLE ORDER PRINTABLE INVOICE / RECEIPT MODAL (PDF / PRINT)
      ------------------------------------------------------------- */}
      <AnimatePresence>
        {activeInvoiceOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none print:p-0 print:bg-white print:fixed print:inset-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl border border-[#E8E1D3] shadow-2xl overflow-hidden flex flex-col justify-between print:border-none print:shadow-none print:max-w-none print:max-h-none"
            >
              {/* Modal Top Header (Hidden on Print) */}
              <div className="sticky top-0 z-20 bg-[#FAF8F5] px-6 py-3 border-b border-[#E8E1D3] flex items-center justify-between print:hidden">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#075B42]" />
                  <span className="font-bold text-sm text-[#075B42]">
                    Devotional Invoice &amp; Seva Receipt ({activeInvoiceOrder.id})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-xl bg-[#075B42] text-white text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </button>

                  <button
                    onClick={() => setActiveInvoiceOrder(null)}
                    className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Printable Invoice Body */}
              <div className="p-8 space-y-6 overflow-y-auto font-sans print:p-6 print:overflow-visible">
                {/* Temple Brand & Header */}
                <div className="flex justify-between items-start pb-4 border-b-2 border-[#075B42]">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-[#075B42]">GitaSaarthi Seva Trust</h2>
                    <p className="text-xs text-[#853F00] font-semibold">భక్తి భాండాగార పవిత్ర రసీదు • Sacred Devotional Receipt</p>
                    <p className="text-[11px] text-stone-500 mt-1">
                      Registered Fulfillment Office, Kurukshetra / Hyderabad<br />
                      GST/Seva Registration: GS-2026-VEDIC-108
                    </p>
                  </div>

                  <div className="text-right space-y-0.5">
                    <span className="font-mono font-bold text-sm text-[#075B42] block">
                      {activeInvoiceOrder.id}
                    </span>
                    <span className="text-xs text-stone-600 block">
                      Date: {parseOrderDate(activeInvoiceOrder.createdAt).formatted}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-block">
                      {activeInvoiceOrder.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Customer Particulars & Shipping Address */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E1D3]">
                  <div>
                    <span className="font-bold text-[#075B42] block mb-1">Delivered To (Customer):</span>
                    <p className="font-bold text-sm text-[#16221D]">{activeInvoiceOrder.shippingAddress.fullName}</p>
                    <p className="text-stone-600">Phone: {activeInvoiceOrder.shippingAddress.phone}</p>
                    <p className="text-stone-600">Email: devotee@{activeInvoiceOrder.id.toLowerCase()}.in</p>
                  </div>

                  <div>
                    <span className="font-bold text-[#075B42] block mb-1">Destination Address:</span>
                    <p className="text-stone-800">{activeInvoiceOrder.shippingAddress.addressLine}</p>
                    <p className="text-stone-800 font-semibold">
                      {activeInvoiceOrder.shippingAddress.city}, {activeInvoiceOrder.shippingAddress.state} - {activeInvoiceOrder.shippingAddress.pincode}
                    </p>
                    <p className="text-stone-500 mt-1">Payment Mode: {activeInvoiceOrder.paymentMethod.toUpperCase()}</p>
                  </div>
                </div>

                {/* Itemized Table */}
                <table className="w-full text-left text-xs border border-[#E8E1D3] rounded-xl overflow-hidden">
                  <thead className="bg-[#FAF8F5] border-b border-[#E8E1D3] text-[#788A82] uppercase text-[10px] font-bold">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Devotional Item Particulars</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Seva Rate</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E1D3]">
                    {activeInvoiceOrder.items.map((item, i) => (
                      <tr key={i}>
                        <td className="py-2.5 px-3 text-stone-500 font-mono">{i + 1}</td>
                        <td className="py-2.5 px-3">
                          <strong className="block text-[#16221D]">{item.product.name}</strong>
                          <span className="text-[10px] text-[#075B42]">{item.product.nameTe}</span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-mono">₹{item.product.discountPrice}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-[#075B42]">
                          ₹{item.quantity * item.product.discountPrice}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals Summary */}
                <div className="flex justify-end text-xs">
                  <div className="w-64 space-y-1.5 p-3 rounded-xl bg-[#FAF6EC] border border-[#D6A84B]/40">
                    <div className="flex justify-between text-stone-600">
                      <span>Subtotal:</span>
                      <span className="font-mono">₹{activeInvoiceOrder.subtotal}</span>
                    </div>
                    {activeInvoiceOrder.discount > 0 && (
                      <div className="flex justify-between text-[#853F00] font-semibold">
                        <span>Blessed Discount:</span>
                        <span className="font-mono">-₹{activeInvoiceOrder.discount}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-stone-600">
                      <span>Temple Delivery:</span>
                      <span className="font-bold text-emerald-700">FREE SEVA</span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2 border-t border-[#D6A84B]/40 text-sm font-bold text-[#075B42]">
                      <span>Grand Total:</span>
                      <span className="font-mono text-base">₹{activeInvoiceOrder.total}</span>
                    </div>
                  </div>
                </div>

                {/* Blessed Consecration Seal */}
                <div className="pt-4 border-t border-[#E8E1D3] flex items-center justify-between text-[11px] text-[#788A82]">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#D6A84B]" />
                    <span>Consecrated Temple Prasadam and Charanamrit included with this dispatch.</span>
                  </div>
                  <div className="text-right">
                    <span className="font-serif italic font-bold text-[#075B42] block">“శ్రీకృష్ణార్పణమస్తు”</span>
                    <span>Authorized Trustee Signature</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
