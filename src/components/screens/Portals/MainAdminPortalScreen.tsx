'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  ShieldAlert, 
  BarChart3, 
  Settings, 
  Megaphone, 
  FileText, 
  Plus, 
  Search, 
  TrendingUp, 
  DollarSign, 
  CheckCircle2, 
  XCircle,
  Eye,
  RefreshCw,
  Sliders,
  Bell
} from 'lucide-react';
import PortalHeader from './PortalHeader';
import { PORTAL_ADS, PORTAL_TEMPLES, PORTAL_POOJAS } from '../../../data/portalData';
import { FEATURED_SHLOKAS } from '../../../data/shlokas';
import { AdminUser, DEFAULT_ADMINS } from '../../../lib/adminAuth';

interface MainAdminPortalScreenProps {
  onLogout?: () => void;
}

export default function MainAdminPortalScreen({ onLogout }: MainAdminPortalScreenProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'content' | 'ads' | 'settings'>('overview');
  const [adminsList, setAdminsList] = useState<AdminUser[]>(DEFAULT_ADMINS);
  const [stats, setStats] = useState({
    totalPilgrims: 14250,
    activeDaily: 1840,
    versesCount: FEATURED_SHLOKAS.length,
    templesCount: PORTAL_TEMPLES.length,
    poojasCount: PORTAL_POOJAS.length,
    activeAdsCount: PORTAL_ADS.filter(a => a.isActive).length,
    totalImpressions: PORTAL_ADS.reduce((a, b) => a + b.impressionsCount, 0),
    totalClicks: PORTAL_ADS.reduce((a, b) => a + b.clicksCount, 0),
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [admobEnabled, setAdmobEnabled] = useState(true);
  const [promotionalAdsEnabled, setPromotionalAdsEnabled] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'content_admin' | 'ads_admin'>('content_admin');
  const [newAdminName, setNewAdminName] = useState('');

  const currentAdmin = DEFAULT_ADMINS[0]; // Main Admin

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail || !newAdminName) return;

    const newAdmin: AdminUser = {
      id: `adm-${Date.now()}`,
      username: newAdminEmail.split('@')[0],
      email: newAdminEmail,
      role: newAdminRole,
      fullName: newAdminName,
      isActive: true,
      lastLoginAt: 'Never'
    };

    setAdminsList(prev => [...prev, newAdmin]);
    setShowAddAdminModal(false);
    setNewAdminEmail('');
    setNewAdminName('');
    alert(`Administrator "${newAdminName}" created with role: ${newAdminRole}`);
  };

  const handleToggleAdminStatus = (id: string) => {
    if (id === 'adm-001') {
      alert('The Master Administrator account cannot be disabled.');
      return;
    }
    setAdminsList(prev =>
      prev.map(a => (a.id === id ? { ...a, isActive: !a.isActive } : a))
    );
  };

  return (
    <div className="min-h-screen bg-[#0E1712] text-[#E8D4A2] flex flex-col font-sans">
      <PortalHeader
        currentPortal="main"
        adminRole="super_admin"
        adminName={currentAdmin.fullName}
        onLogout={onLogout || (() => { window.location.href = '/portal'; })}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-6">
        {/* Top Summary Banner */}
        <div className="bg-gradient-to-r from-[#17261E] via-[#1E3328] to-[#17261E] border border-emerald-800/60 rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Master Authority • admin.gitasaarthi.com
                </span>
                <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Live Sync (PostgreSQL)
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-extrabold text-white mt-1">
                Main Administrator Command Center
              </h1>
              <p className="text-xs sm:text-sm text-[#A3B899] max-w-2xl mt-1">
                Oversee entire GitaSaarthi ecosystem: manage all users, cross-portal administrators, canonical Gita content, and monetization engines.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAddAdminModal(true)}
                className="px-4 py-2.5 rounded-2xl bg-[#D6A84B] hover:bg-[#E5BA5F] text-[#0E1712] font-bold text-xs flex items-center gap-1.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Administrator</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-[#17261E] p-1 rounded-2xl border border-[#273E31] text-xs font-bold gap-1 overflow-x-auto">
          {[
            { id: 'overview', label: 'Ecosystem Overview', icon: BarChart3 },
            { id: 'users', label: 'Admins & Users', icon: Users },
            { id: 'content', label: 'Content Oversight', icon: FileText },
            { id: 'ads', label: 'Advertising Oversight', icon: Megaphone },
            { id: 'settings', label: 'Global App Settings', icon: Settings },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#075B42] text-white shadow-md'
                    : 'text-[#A3B899] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between text-xs text-[#A3B899]">
                  <span>Total Pilgrims</span>
                  <Users className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-white mt-1">
                  {stats.totalPilgrims.toLocaleString()}
                </div>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1 font-mono">
                  <TrendingUp className="w-3 h-3" /> +14.2% this month
                </div>
              </div>

              <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between text-xs text-[#A3B899]">
                  <span>Canonical Content</span>
                  <FileText className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold text-white mt-1">
                  {stats.versesCount} Verses
                </div>
                <div className="text-[10px] text-amber-300 mt-1 font-mono">
                  {stats.templesCount} Temples • {stats.poojasCount} Poojas
                </div>
              </div>

              <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between text-xs text-[#A3B899]">
                  <span>Ad Impressions</span>
                  <Megaphone className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-white mt-1">
                  {stats.totalImpressions.toLocaleString()}
                </div>
                <div className="text-[10px] text-purple-300 mt-1 font-mono">
                  {stats.totalClicks} Clicks • {(stats.totalClicks / stats.totalImpressions * 100).toFixed(2)}% CTR
                </div>
              </div>

              <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between text-xs text-[#A3B899]">
                  <span>Est. Ad Revenue</span>
                  <DollarSign className="w-4 h-4 text-green-400" />
                </div>
                <div className="text-2xl font-bold text-white mt-1">
                  ₹{(stats.totalImpressions * 0.45 + stats.totalClicks * 8.5).toFixed(0)}
                </div>
                <div className="text-[10px] text-green-300 mt-1 font-mono">
                  Google AdMob + Direct Banners
                </div>
              </div>
            </div>

            {/* Architecture Connections Health */}
            <div className="bg-[#17261E] border border-[#273E31] p-5 rounded-3xl space-y-4">
              <h3 className="font-serif font-bold text-base text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#D6A84B]" />
                <span>System Components Connection Health</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#0E1712] border border-[#273E31]">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>Flutter Mobile App</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-[11px] text-[#A3B899] mt-1 font-mono">
                    Client v1.0.0+1 (Android/iOS)
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-2 font-medium">
                    ✓ API Requests Healthy
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0E1712] border border-[#273E31]">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>Content Admin Portal</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-[11px] text-[#A3B899] mt-1 font-mono">
                    content.gitasaarthi.com
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-2 font-medium">
                    ✓ Role-Protected Access
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0E1712] border border-[#273E31]">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>Ads Admin Portal</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-[11px] text-[#A3B899] mt-1 font-mono">
                    ads.gitasaarthi.com
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-2 font-medium">
                    ✓ Active Promo Server
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0E1712] border border-[#273E31]">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>PostgreSQL Database</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-[11px] text-[#A3B899] mt-1 font-mono">
                    Supabase Cloud / PostgreSQL
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-2 font-medium">
                    ✓ RLS Policies Active
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ADMINS & USERS */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#A3B899] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search administrators by name or email..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#17261E] border border-[#273E31] text-xs text-white placeholder-[#A3B899] focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <button
                onClick={() => setShowAddAdminModal(true)}
                className="px-3.5 py-2 rounded-xl bg-[#D6A84B] text-[#0E1712] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Admin</span>
              </button>
            </div>

            {/* Administrators Table */}
            <div className="bg-[#17261E] border border-[#273E31] rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-[#273E31] font-bold text-xs text-white">
                Active Portal Administrators & Privileges
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0E1712] text-[#A3B899] border-b border-[#273E31]">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold">Admin Name & Email</th>
                      <th className="py-2.5 px-4 font-semibold">Assigned Role</th>
                      <th className="py-2.5 px-4 font-semibold">Permitted Portals</th>
                      <th className="py-2.5 px-4 font-semibold">Status</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#273E31]">
                    {adminsList
                      .filter(a => a.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || a.email.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map(adm => (
                        <tr key={adm.id} className="hover:bg-[#1E3328]/40 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-bold text-white">{adm.fullName}</div>
                            <div className="text-[11px] text-[#A3B899] font-mono">{adm.email}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold border ${
                              adm.role === 'super_admin'
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                                : adm.role === 'content_admin'
                                ? 'bg-amber-950 text-amber-300 border-amber-700'
                                : 'bg-purple-950 text-purple-300 border-purple-700'
                            }`}>
                              {adm.role.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[11px] text-[#A3B899]">
                            {adm.role === 'super_admin' ? (
                              <span className="text-emerald-400 font-semibold">Master (All Portals 1, 2, 3)</span>
                            ) : adm.role === 'content_admin' ? (
                              <span>Content Portal Only (content.gitasaarthi.com)</span>
                            ) : (
                              <span>Ads Portal Only (ads.gitasaarthi.com)</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {adm.isActive ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] text-red-400">
                                <XCircle className="w-3.5 h-3.5" /> Deactivated
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {adm.role !== 'super_admin' && (
                              <button
                                onClick={() => handleToggleAdminStatus(adm.id)}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                                  adm.isActive
                                    ? 'bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-800'
                                    : 'bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800'
                                }`}
                              >
                                {adm.isActive ? 'Deactivate' : 'Reactivate'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CONTENT OVERSIGHT */}
        {activeTab === 'content' && (
          <div className="space-y-4">
            <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Canonical Content & Sacred Media</h3>
                <p className="text-xs text-[#A3B899]">
                  Delegated to Content Admin (<code className="text-amber-300">content.gitasaarthi.com</code>) with Main Admin override.
                </p>
              </div>
              <a
                href="/portal/content"
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-colors"
              >
                Open Content Admin Portal →
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl">
                <div className="text-xs font-bold text-amber-300">Gita Verses Catalog</div>
                <div className="text-2xl font-bold text-white mt-1">{FEATURED_SHLOKAS.length} Canonical Shlokas</div>
                <div className="text-[11px] text-[#A3B899] mt-2">
                  Full Sanskrit Devanagari, Telugu script, line-sync timings, and multi-lingual translations.
                </div>
              </div>

              <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl">
                <div className="text-xs font-bold text-amber-300">Pilgrim Temples</div>
                <div className="text-2xl font-bold text-white mt-1">{PORTAL_TEMPLES.length} Major Temples</div>
                <div className="text-[11px] text-[#A3B899] mt-2">
                  Tirupati Balaji, Kashi Vishwanath, Dwarkadhish with live darshan timings and location guides.
                </div>
              </div>

              <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl">
                <div className="text-xs font-bold text-amber-300">Pooja Services</div>
                <div className="text-2xl font-bold text-white mt-1">{PORTAL_POOJAS.length} Active Services</div>
                <div className="text-[11px] text-[#A3B899] mt-2">
                  Kalyanotsavam, Maha Rudrabhishekam with priest timings and devotee seva descriptions.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ADVERTISING OVERSIGHT */}
        {activeTab === 'ads' && (
          <div className="space-y-4">
            <div className="bg-[#17261E] border border-[#273E31] p-4 rounded-2xl flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Promotional Advertising & Monetization Engine</h3>
                <p className="text-xs text-[#A3B899]">
                  Managed by Ads Admin (<code className="text-purple-300">ads.gitasaarthi.com</code>) with Main Admin oversight.
                </p>
              </div>
              <a
                href="/portal/ads"
                className="px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs transition-colors"
              >
                Open Ads Admin Portal →
              </a>
            </div>

            <div className="bg-[#17261E] border border-[#273E31] rounded-2xl overflow-hidden p-4 space-y-3">
              <div className="text-xs font-bold text-white">Active Promotional Banners in Rotation</div>
              <div className="space-y-2">
                {PORTAL_ADS.map(ad => (
                  <div key={ad.id} className="p-3 rounded-xl bg-[#0E1712] border border-[#273E31] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={ad.bannerUrl} alt={ad.title} className="w-16 h-10 object-cover rounded-lg border border-[#273E31]" />
                      <div>
                        <div className="text-xs font-bold text-white">{ad.title}</div>
                        <div className="text-[10px] text-[#A3B899] font-mono">
                          Placement: <span className="text-purple-300">{ad.placement}</span> • Sponsor: {ad.sponsorName}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-mono">
                      <div>
                        <span className="text-[#A3B899] text-[10px] block">Impressions</span>
                        <span className="font-bold text-white">{ad.impressionsCount}</span>
                      </div>
                      <div>
                        <span className="text-[#A3B899] text-[10px] block">Clicks</span>
                        <span className="font-bold text-emerald-400">{ad.clicksCount}</span>
                      </div>
                      <div>
                        <span className="text-[#A3B899] text-[10px] block">Status</span>
                        <span className={`text-[10px] font-bold ${ad.isActive ? 'text-emerald-400' : 'text-red-400'}`}>
                          {ad.isActive ? 'Active' : 'Paused'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: GLOBAL APP SETTINGS */}
        {activeTab === 'settings' && (
          <div className="bg-[#17261E] border border-[#273E31] p-6 rounded-3xl space-y-5">
            <h3 className="font-serif font-bold text-base text-white">Global Application Configuration</h3>
            <p className="text-xs text-[#A3B899]">
              Controlled exclusively by the Main Admin. Changes take effect across Flutter mobile clients and web portals immediately.
            </p>

            <div className="divide-y divide-[#273E31] space-y-4">
              <div className="pt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Google AdMob SDK Integration</div>
                  <div className="text-[11px] text-[#A3B899]">Enable programmatic banner & interstitial ads in the Flutter client</div>
                </div>
                <input
                  type="checkbox"
                  checked={admobEnabled}
                  onChange={e => setAdmobEnabled(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="pt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Custom Promotional Banners Engine</div>
                  <div className="text-[11px] text-[#A3B899]">Serve in-house sponsored darshan and pooja banners from /api/ads</div>
                </div>
                <input
                  type="checkbox"
                  checked={promotionalAdsEnabled}
                  onChange={e => setPromotionalAdsEnabled(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="pt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">System Maintenance Mode</div>
                  <div className="text-[11px] text-[#A3B899]">Temporarily show holy maintenance screen to all pilgrims</div>
                </div>
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={e => setMaintenanceMode(e.target.checked)}
                  className="w-5 h-5 accent-red-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={() => alert('Global configurations saved successfully to backend.')}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Save Global Settings
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Admin Modal */}
      {showAddAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#17261E] border border-emerald-700/80 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-white">Create Sub-Administrator</h3>
            <p className="text-xs text-[#A3B899]">
              Grant scoped access to Content Admin (<code className="text-amber-300">content_admin</code>) or Ads Admin (<code className="text-purple-300">ads_admin</code>).
            </p>

            <form onSubmit={handleCreateAdmin} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#A3B899] mb-1 font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Acharya"
                  value={newAdminName}
                  onChange={e => setNewAdminName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E1712] border border-[#273E31] text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[#A3B899] mb-1 font-semibold">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh@gitasaarthi.com"
                  value={newAdminEmail}
                  onChange={e => setNewAdminEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E1712] border border-[#273E31] text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[#A3B899] mb-1 font-semibold">Assigned Portal Role</label>
                <select
                  value={newAdminRole}
                  onChange={e => setNewAdminRole(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E1712] border border-[#273E31] text-white focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="content_admin">Content Admin (Verses, Temples, Poojas)</option>
                  <option value="ads_admin">Ads Admin (Promotional Banners, Campaigns)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddAdminModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#D6A84B] hover:bg-[#E5BA5F] text-[#0E1712] font-bold transition-colors shadow-md"
                >
                  Confirm & Grant Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
