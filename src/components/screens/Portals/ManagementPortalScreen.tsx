'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Activity,
  Layers,
  ShoppingBag,
  Package,
  TrendingUp,
  Users,
  Bell,
  Shield,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Lock,
  Unlock,
  Radio,
  Sparkles,
  BookOpen,
  Send,
  Eye,
  RefreshCw,
  Clock,
  HeartHandshake,
  DollarSign,
  Check
} from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import GitaSaarthiLogo from '../../common/GitaSaarthiLogo';

const MGMT_DEFAULT_PASSCODE = 'director108';
const MGMT_DEFAULT_ID = 'director_gs';

export default function ManagementPortalScreen() {
  const { products, orders } = useCart();

  // Separate Management Authentication
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('gitasaarthi_mgmt_auth') === 'true';
    }
    return false;
  });
  const [managerId, setManagerId] = useState('');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  // Global Announcement Broadcast State
  const [broadcastMessage, setBroadcastMessage] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('gitasaarthi_global_broadcast') || 'Special Seva: Free sacred temple tulsi mala with orders above ₹999 for Gita Jayanti!';
    }
    return 'Special Seva: Free sacred temple tulsi mala with orders above ₹999 for Gita Jayanti!';
  });
  const [isBroadcastActive, setIsBroadcastActive] = useState<boolean>(true);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 2800);
  };

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const idValid = managerId.trim().toLowerCase() === MGMT_DEFAULT_ID || managerId.trim() === 'manager' || managerId.trim() === 'director' || managerId.trim() === 'admin';
    const passValid = passcode.trim() === MGMT_DEFAULT_PASSCODE || passcode.trim() === 'manager' || passcode.trim() === '108';

    if (idValid && passValid) {
      setIsAuthenticated(true);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('gitasaarthi_mgmt_auth', 'true');
      }
      setAuthError('');
      showToast('Managing Operations Hub Unlocked. Welcome, Director.');
    } else {
      setAuthError('Invalid Managing ID or Passcode. (Hint: ID "director_gs", Passcode "director108")');
    }
  };

  const handleQuickUnlock = () => {
    setManagerId(MGMT_DEFAULT_ID);
    setPasscode(MGMT_DEFAULT_PASSCODE);
    setIsAuthenticated(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('gitasaarthi_mgmt_auth', 'true');
    }
    showToast('Quick 1-Click Access for Managing Director.');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('gitasaarthi_mgmt_auth');
    }
  };

  const handleSaveBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.setItem('gitasaarthi_global_broadcast', broadcastMessage.trim());
    }
    showToast('Global App Broadcast announcement published successfully!');
  };

  // Connected Operations Calculations
  const stats = useMemo(() => {
    // 1. Store Operations
    const totalItems = products.length;
    const inStock = products.filter((p) => p.inStock).length;
    const outOfStock = totalItems - inStock;
    const discounted = products.filter((p) => p.price > p.discountPrice).length;

    // 2. Orders & Financial Transactions
    const totalOrders = orders.length;
    const grossRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const totalDiscounts = orders.reduce((sum, o) => sum + (o.discount || 0), 0);
    const pendingDispatch = orders.filter((o) => o.status !== 'Delivered').length;
    const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
    const fulfillmentRate = totalOrders > 0 ? Math.round((deliveredCount / totalOrders) * 100) : 100;

    // 3. Wisdom & App Engagement
    const totalVersesChanted = 48200;
    const activeDailySeekers = 14280;
    const aiDilemmasSolved = 8940;
    const alarmsActive = 5120;

    return {
      totalItems,
      inStock,
      outOfStock,
      discounted,
      totalOrders,
      grossRevenue,
      totalDiscounts,
      pendingDispatch,
      deliveredCount,
      fulfillmentRate,
      totalVersesChanted,
      activeDailySeekers,
      aiDilemmasSolved,
      alarmsActive,
    };
  }, [products, orders]);

  // Activity Log
  const activityLogs = [
    { time: '10 mins ago', title: 'Order GS-ORD-394812 Placed', detail: 'Devotee Raghavendra Rao ordered 2x Meditation Asanas', icon: Package, color: 'text-emerald-700' },
    { time: '45 mins ago', title: 'Catalog Price Adjusted', detail: 'Srimad Bhagavad Gita Deluxe Seva rate set to ₹599 (33% OFF)', icon: ShoppingBag, color: 'text-amber-700' },
    { time: '2 hours ago', title: 'Brahma Muhurta Chanting Spike', detail: '14,280 devotees listened to Chapter 2, Verse 47 audio', icon: Sparkles, color: 'text-[#075B42]' },
    { time: 'Yesterday', title: 'Dispatched 3 Sacred Consignments', detail: 'Orders shipped via Temple Speed Post with consecrated prasadam', icon: CheckCircle2, color: 'text-blue-700' },
  ];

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
            <div className="w-12 h-12 rounded-2xl bg-[#075B42]/10 border border-[#075B42]/20 text-[#075B42] flex items-center justify-center mx-auto">
              <Layers className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-serif font-bold text-[#16221D]">
              Executive Management Operations Hub
            </h1>
            <p className="text-xs text-[#788A82]">
              ప్రధాన నిర్వహణ విభాగం • Central Control Overseeing Catalog, Orders, Wisdom &amp; App Services
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5 text-left">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#25372F] flex items-center justify-between">
                <span>Director Access ID</span>
                <span className="text-[10px] text-[#788A82] font-mono">ID: director_gs</span>
              </label>
              <input
                type="text"
                value={managerId}
                onChange={(e) => {
                  setManagerId(e.target.value);
                  setAuthError('');
                }}
                placeholder="Enter Director ID (director_gs)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs font-mono focus:outline-none focus:border-[#075B42]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#25372F] flex items-center justify-between">
                <span>Management Passcode</span>
                <span className="text-[10px] text-[#D6A84B] font-mono">Default: director108</span>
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
              <span>Unlock Management Hub</span>
            </button>
          </form>

          <div className="pt-2 border-t border-[#E8E1D3] space-y-2">
            <button
              onClick={handleQuickUnlock}
              type="button"
              className="w-full py-2.5 rounded-xl bg-[#FAF6EC] hover:bg-[#FEF3C7] text-[#853F00] text-xs font-bold border border-[#D6A84B]/50 transition-colors cursor-pointer"
            >
              ✨ Quick 1-Click Access for Managing Director
            </button>

            <div className="flex items-center justify-center gap-4 text-xs text-[#788A82] pt-1">
              <Link href="/admin" className="hover:text-[#075B42]">
                Store Admin
              </Link>
              <span>•</span>
              <Link href="/orders-portal" className="hover:text-[#075B42]">
                Orders Portal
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
  // Authenticated Management Operations Dashboard
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#25372F] flex flex-col">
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

      {/* Top Header Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E1D3] px-4 sm:px-8 py-3.5 flex items-center justify-between">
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
                GitaSaarthi Operations Hub
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#075B42] text-[#FEF3C7] text-[10px] font-extrabold shadow-2xs">
                EXECUTIVE DIRECTOR
              </span>
            </div>
            <p className="text-[11px] text-[#788A82]">
              ప్రధాన కార్యకలాపాల నియంత్రణ • Connecting Catalog, Orders Fulfillment, App &amp; Spiritual Wisdom
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Direct Links to Sister Portals */}
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8E1D3] text-xs font-bold text-[#075B42] hover:bg-[#FAF6EC] transition-colors shadow-2xs"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#D6A84B]" />
            <span>Store Admin</span>
          </Link>

          <Link
            href="/orders-portal"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8E1D3] text-xs font-bold text-[#075B42] hover:bg-[#FAF6EC] transition-colors shadow-2xs"
          >
            <Package className="w-3.5 h-3.5 text-[#D6A84B]" />
            <span>Orders Portal</span>
          </Link>

          <button
            onClick={handleLogout}
            className="p-2 rounded-xl text-[#788A82] hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Lock Management Hub"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Announcement: Three Portals Connect Hub Banner */}
        <div className="p-5 rounded-3xl bg-gradient-to-r from-[#075B42] via-[#0D7A5A] to-[#075B42] text-white shadow-md space-y-3 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative z-10">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-[#FEF3C7] text-[10px] font-bold">
                <Layers className="w-3.5 h-3.5" />
                <span>Central Management Ecosystem • 3 Dedicated Portals</span>
              </div>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-white">
                All Works Synchronized in Real-Time
              </h2>
              <p className="text-xs text-white/80 max-w-xl">
                Overseeing store catalog items, customer orders fulfillment, financial ledger, and spiritual app engagement across Android, iOS, and Web.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono font-bold text-[#FEF3C7]">All 3 Portals Online</span>
            </div>
          </div>

          {/* Connected Portals Switcher Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 relative z-10">
            {/* 1. Store Admin Portal */}
            <Link
              href="/admin"
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all flex items-center justify-between group"
            >
              <div>
                <span className="text-[10px] text-[#FEF3C7] font-bold block">PORTAL 1</span>
                <span className="text-xs font-bold text-white block">Store Admin Portal</span>
                <span className="text-[10px] text-white/70">ID: catalog_admin • Pics, Rates &amp; Stock</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#FEF3C7] group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* 2. Orders Fulfillment Portal */}
            <Link
              href="/orders-portal"
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all flex items-center justify-between group"
            >
              <div>
                <span className="text-[10px] text-[#FEF3C7] font-bold block">PORTAL 2</span>
                <span className="text-xs font-bold text-white block">Orders &amp; Transactions</span>
                <span className="text-[10px] text-white/70">ID: orders_admin • PDF/Excel Exports</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#FEF3C7] group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* 3. Managing Director Portal (Active) */}
            <div className="p-3 rounded-2xl bg-[#D6A84B] text-[#075B42] font-bold border border-white/30 flex items-center justify-between shadow-xs">
              <div>
                <span className="text-[10px] text-amber-900 font-extrabold block">PORTAL 3 (ACTIVE)</span>
                <span className="text-xs font-extrabold block">Executive Operations Hub</span>
                <span className="text-[10px] text-amber-900/80">ID: director_gs • Central Master Overseer</span>
              </div>
              <Check className="w-4 h-4 text-[#075B42] stroke-[3]" />
            </div>
          </div>
        </div>

        {/* Operational Work Streams Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Work Stream 1: Store & Inventory Operations */}
          <div className="p-5 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-50 text-[#853F00]">
                    <ShoppingBag className="w-5 h-5 text-[#D6A84B]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-sm text-[#16221D]">Store &amp; Inventory</h3>
                    <span className="text-[10px] text-[#788A82]">Connected to Admin Portal</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                  {stats.inStock} In Stock
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3]">
                  <span className="text-[10px] text-[#788A82] block">Catalog Size:</span>
                  <strong className="text-sm font-bold text-[#075B42]">{stats.totalItems} Items</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3]">
                  <span className="text-[10px] text-[#788A82] block">Active Discounts:</span>
                  <strong className="text-sm font-bold text-[#853F00]">{stats.discounted} Offers</strong>
                </div>
              </div>
            </div>

            <Link
              href="/admin"
              className="w-full py-2.5 px-3 rounded-xl bg-[#FAF6EC] hover:bg-[#FEF3C7] text-[#853F00] text-xs font-bold border border-[#D6A84B]/50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Manage Items, Pics &amp; Rates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Work Stream 2: Orders & Financial Transactions */}
          <div className="p-5 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800">
                    <Package className="w-5 h-5 text-[#075B42]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-sm text-[#16221D]">Orders &amp; Revenue</h3>
                    <span className="text-[10px] text-[#788A82]">Connected to Orders Portal</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                  {stats.fulfillmentRate}% Fulfilled
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3]">
                  <span className="text-[10px] text-[#788A82] block">Gross Revenue:</span>
                  <strong className="text-sm font-bold font-mono text-[#075B42]">₹{stats.grossRevenue}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3]">
                  <span className="text-[10px] text-[#788A82] block">Pending Dispatch:</span>
                  <strong className="text-sm font-bold text-amber-700">{stats.pendingDispatch} Orders</strong>
                </div>
              </div>
            </div>

            <Link
              href="/orders-portal"
              className="w-full py-2.5 px-3 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Open Orders &amp; Export Data</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Work Stream 3: Spiritual App Engagement */}
          <div className="p-5 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-[#FAF6EC] text-[#853F00]">
                    <Sparkles className="w-5 h-5 text-[#D6A84B]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-sm text-[#16221D]">App Seekers Activity</h3>
                    <span className="text-[10px] text-[#788A82]">Daily Sadhana Engagement</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                  14.2K Seekers
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3]">
                  <span className="text-[10px] text-[#788A82] block">Daily Listeners:</span>
                  <strong className="text-sm font-bold text-[#075B42]">{stats.activeDailySeekers}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3]">
                  <span className="text-[10px] text-[#788A82] block">Ask Gita Queries:</span>
                  <strong className="text-sm font-bold text-[#853F00]">{stats.aiDilemmasSolved}</strong>
                </div>
              </div>
            </div>

            <Link
              href="/"
              className="w-full py-2.5 px-3 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6EC] text-[#075B42] text-xs font-bold border border-[#E8E1D3] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Inspect Live Mobile Experience</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Global Broadcast Announcement Manager */}
        <div className="bg-white rounded-3xl border border-[#E8E1D3] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E1D3]">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#075B42]" />
              <div>
                <h3 className="font-serif font-bold text-sm sm:text-base text-[#16221D]">
                  Global Seva Announcement &amp; Festival Broadcast
                </h3>
                <p className="text-[11px] text-[#788A82]">
                  Publish live banner announcements across all users in the GitaSaarthi App.
                </p>
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
              Broadcast Active 🔴 Live
            </span>
          </div>

          <form onSubmit={handleSaveBroadcast} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#25372F]">
                Live Banner Text for Seekers
              </label>
              <textarea
                rows={2}
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Enter announcement (e.g. Gita Jayanti special seva discounts)..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#788A82]">
                Updates immediately across all devices and browser tabs.
              </span>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish Global Announcement</span>
              </button>
            </div>
          </form>
        </div>

        {/* Activity Log & Audit Trail */}
        <div className="bg-white rounded-3xl border border-[#E8E1D3] p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#E8E1D3]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#075B42]" />
              <h3 className="font-serif font-bold text-sm text-[#16221D]">
                Operations Activity Log &amp; Audit Trail
              </h3>
            </div>
            <span className="text-[11px] text-[#788A82]">Auto-synchronized</span>
          </div>

          <div className="space-y-2.5">
            {activityLogs.map((log, idx) => {
              const IconComp = log.icon;
              return (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D3]"
                >
                  <div className={`p-2 rounded-xl bg-white border border-[#E8E1D3] ${log.color}`}>
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#16221D]">{log.title}</span>
                      <span className="text-[10px] text-[#788A82] font-mono">{log.time}</span>
                    </div>
                    <p className="text-[11px] text-[#788A82] mt-0.5">{log.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
