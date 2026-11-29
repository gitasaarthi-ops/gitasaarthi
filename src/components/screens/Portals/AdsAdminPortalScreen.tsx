'use client';

import React, { useState } from 'react';
import { 
  Megaphone, 
  BarChart3, 
  Plus, 
  Calendar, 
  Eye, 
  MousePointerClick, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Layers,
  Smartphone,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import PortalHeader from './PortalHeader';
import { PORTAL_ADS, PromotionalAd } from '../../../data/portalData';
import { DEFAULT_ADMINS } from '../../../lib/adminAuth';

interface AdsAdminPortalScreenProps {
  onLogout?: () => void;
}

export default function AdsAdminPortalScreen({ onLogout }: AdsAdminPortalScreenProps) {
  const [activeTab, setActiveTab] = useState<'campaigns' | 'placements' | 'admob' | 'analytics'>('campaigns');
  const [ads, setAds] = useState<PromotionalAd[]>(PORTAL_ADS);
  const [showCreateAdModal, setShowCreateAdModal] = useState(false);

  const [adForm, setAdForm] = useState<Partial<PromotionalAd>>({
    title: '',
    titleTe: '',
    titleHi: '',
    bannerUrl: '',
    clickUrl: 'screen:pooja_details',
    placement: 'home_top',
    campaignType: 'temple_darshan',
    sponsorName: '',
    priority: 8,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    isActive: true
  });

  const adsAdmin = DEFAULT_ADMINS[2]; // Ads Admin

  const handleToggleAd = (id: string) => {
    setAds(prev =>
      prev.map(a => (a.id === id ? { ...a, isActive: !a.isActive } : a))
    );
  };

  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adForm.title || !adForm.bannerUrl) return;

    const newAd: PromotionalAd = {
      id: `ad-${Date.now()}`,
      title: adForm.title || '',
      titleTe: adForm.titleTe || '',
      titleHi: adForm.titleHi || '',
      bannerUrl: adForm.bannerUrl || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&h=400&q=80',
      clickUrl: adForm.clickUrl || 'screen:pooja_details',
      placement: adForm.placement || 'home_top',
      campaignType: adForm.campaignType || 'temple_darshan',
      sponsorName: adForm.sponsorName || 'GitaSaarthi Sponsor',
      badgeLabel: 'Sponsored',
      startDate: new Date(adForm.startDate || Date.now()).toISOString(),
      endDate: new Date(adForm.endDate || Date.now() + 30 * 86400000).toISOString(),
      priority: Number(adForm.priority) || 5,
      impressionsCount: 0,
      clicksCount: 0,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    setAds(prev => [newAd, ...prev]);
    setShowCreateAdModal(false);
    alert(`Promotional campaign "${newAd.title}" published! It will appear on Flutter clients immediately.`);
  };

  const totalImpressions = ads.reduce((a, b) => a + b.impressionsCount, 0);
  const totalClicks = ads.reduce((a, b) => a + b.clicksCount, 0);
  const avgCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00';

  return (
    <div className="min-h-screen bg-[#110D17] text-[#E8D4A2] flex flex-col font-sans">
      <PortalHeader
        currentPortal="ads"
        adminRole="ads_admin"
        adminName={adsAdmin.fullName}
        onLogout={onLogout || (() => { window.location.href = '/portal'; })}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#1E142B] via-[#2A1B3D] to-[#1E142B] border border-purple-800/60 rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-purple-500/20 text-purple-300 border border-purple-400/30">
                  Monetization & Advertising • ads.gitasaarthi.com
                </span>
                <span className="text-[11px] text-purple-400 font-mono">
                  Role: ads_admin
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-extrabold text-white mt-1">
                Advertising & Promotions Command Center
              </h1>
              <p className="text-xs sm:text-sm text-[#D8CEE8] max-w-2xl mt-1">
                Deploy promotional banners for sponsored temple darshans, pooja packages, and pilgrimage services. Manage Google AdMob mobile integrations with zero app update latency.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCreateAdModal(true)}
                className="px-4 py-2.5 rounded-2xl bg-[#D6A84B] hover:bg-[#E5BA5F] text-[#110D17] font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Promo Campaign</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-[#1B1427] p-1 rounded-2xl border border-[#3A2952] text-xs font-bold gap-1 overflow-x-auto">
          {[
            { id: 'campaigns', label: 'Promotional Campaigns', icon: Megaphone },
            { id: 'placements', label: 'Placement Slots & Targeting', icon: Layers },
            { id: 'admob', label: 'Google AdMob Mobile SDK', icon: Smartphone },
            { id: 'analytics', label: 'Impressions & CTR Analytics', icon: BarChart3 },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-purple-700 text-white shadow-md'
                    : 'text-[#D8CEE8] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PROMOTIONAL CAMPAIGNS */}
        {activeTab === 'campaigns' && (
          <div className="space-y-6">
            {/* KPI Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#1B1427] border border-[#3A2952] p-4 rounded-2xl">
                <div className="text-xs text-[#D8CEE8]">Active Campaigns</div>
                <div className="text-2xl font-bold text-white mt-1">
                  {ads.filter(a => a.isActive).length} / {ads.length}
                </div>
                <div className="text-[10px] text-purple-300 mt-1 font-mono">Live on Flutter & Web</div>
              </div>

              <div className="bg-[#1B1427] border border-[#3A2952] p-4 rounded-2xl">
                <div className="text-xs text-[#D8CEE8]">Served Impressions</div>
                <div className="text-2xl font-bold text-white mt-1">{totalImpressions.toLocaleString()}</div>
                <div className="text-[10px] text-emerald-400 mt-1 font-mono">Dynamic API Delivery</div>
              </div>

              <div className="bg-[#1B1427] border border-[#3A2952] p-4 rounded-2xl">
                <div className="text-xs text-[#D8CEE8]">Devotee Clicks</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">{totalClicks.toLocaleString()}</div>
                <div className="text-[10px] text-emerald-300 mt-1 font-mono">{avgCtr}% Average CTR</div>
              </div>

              <div className="bg-[#1B1427] border border-[#3A2952] p-4 rounded-2xl">
                <div className="text-xs text-[#D8CEE8]">Primary Placements</div>
                <div className="text-2xl font-bold text-white mt-1">4 Active Slots</div>
                <div className="text-[10px] text-purple-300 mt-1 font-mono">Home, Shloka, Pooja</div>
              </div>
            </div>

            {/* Campaigns Table */}
            <div className="bg-[#1B1427] border border-[#3A2952] rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-[#3A2952] flex items-center justify-between">
                <span className="font-bold text-xs text-white">Live Promotional Ad Banners (Instant Flutter Delivery)</span>
                <span className="text-[11px] text-[#A3B899] font-mono">Updated in real-time</span>
              </div>

              <div className="divide-y divide-[#3A2952]">
                {ads.map(ad => (
                  <div key={ad.id} className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-[#251A38]/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <img src={ad.bannerUrl} alt={ad.title} className="w-24 h-14 object-cover rounded-xl border border-[#3A2952] shrink-0" />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono uppercase bg-purple-950 text-purple-300 border border-purple-800 px-2 py-0.5 rounded font-bold">
                            {ad.placement}
                          </span>
                          <span className="text-[10px] text-[#D8CEE8]">Sponsor: {ad.sponsorName || 'Direct'}</span>
                        </div>
                        <h4 className="font-serif font-bold text-sm text-white">{ad.title}</h4>
                        <div className="text-[11px] text-[#A3B899] font-mono flex items-center gap-2">
                          <span>Target: <code className="text-purple-300">{ad.clickUrl}</code></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-xs font-mono">
                      <div>
                        <span className="text-[10px] text-[#D8CEE8] block">Impressions</span>
                        <span className="font-bold text-white">{ad.impressionsCount}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#D8CEE8] block">Clicks</span>
                        <span className="font-bold text-emerald-400">{ad.clicksCount}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#D8CEE8] block">CTR</span>
                        <span className="font-bold text-amber-300">
                          {ad.impressionsCount > 0 ? ((ad.clicksCount / ad.impressionsCount) * 100).toFixed(1) : 0}%
                        </span>
                      </div>
                      <div>
                        <button
                          onClick={() => handleToggleAd(ad.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                            ad.isActive
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-red-950 text-red-300 border border-red-800'
                          }`}
                        >
                          {ad.isActive ? 'Active' : 'Paused'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PLACEMENTS */}
        {activeTab === 'placements' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#1B1427] border border-[#3A2952] p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-purple-300">Slot 1</span>
                <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">High Impact</span>
              </div>
              <h4 className="font-serif font-bold text-base text-white">Home Top Banner (`home_top`)</h4>
              <p className="text-xs text-[#D8CEE8]">
                Displayed prominently at the very top of the pilgrim Home screen in the Flutter mobile app. Ideal for major temple darshan announcements.
              </p>
              <div className="text-[11px] text-[#A3B899] font-mono">Dimensions: 1200 x 400 (3:1 ratio)</div>
            </div>

            <div className="bg-[#1B1427] border border-[#3A2952] p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-purple-300">Slot 2</span>
                <span className="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-800">High Engagement</span>
              </div>
              <h4 className="font-serif font-bold text-base text-white">Shloka Bottom (`shloka_bottom`)</h4>
              <p className="text-xs text-[#D8CEE8]">
                Appears beneath daily Gita verse wisdom reflections. Devotees read the shloka before seeing sacred spiritual book or pilgrimage promotions.
              </p>
              <div className="text-[11px] text-[#A3B899] font-mono">Dimensions: 1200 x 300 (4:1 ratio)</div>
            </div>

            <div className="bg-[#1B1427] border border-[#3A2952] p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-purple-300">Slot 3</span>
                <span className="text-[10px] bg-blue-950 text-blue-300 px-2 py-0.5 rounded border border-blue-800">High Intent</span>
              </div>
              <h4 className="font-serif font-bold text-base text-white">Pooja Screen Banner (`pooja_banner`)</h4>
              <p className="text-xs text-[#D8CEE8]">
                Displayed in the sacred pooja booking tab for special sevas, Kalyanotsavam, and Rudrabhishekam bookings.
              </p>
              <div className="text-[11px] text-[#A3B899] font-mono">Dimensions: 1200 x 400 (3:1 ratio)</div>
            </div>
          </div>
        )}

        {/* TAB 3: ADMOB INTEGRATION */}
        {activeTab === 'admob' && (
          <div className="bg-[#1B1427] border border-[#3A2952] p-6 rounded-3xl space-y-4">
            <h3 className="font-serif font-bold text-base text-white flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-purple-400" />
              <span>Google AdMob Integration (Flutter Android / iOS)</span>
            </h3>
            <p className="text-xs text-[#D8CEE8] max-w-2xl">
              GitaSaarthi Flutter app utilizes the official Google Mobile Ads SDK for programmatic bidding. Configure production Ad Unit IDs below:
            </p>

            <div className="space-y-3 text-xs font-mono max-w-2xl">
              <div className="p-3 rounded-xl bg-[#110D17] border border-[#3A2952]">
                <span className="text-[#A3B899] block text-[10px]">Android Banner Ad Unit ID</span>
                <span className="text-emerald-400 font-bold">ca-app-pub-3940256099942544/6300978111 (Test / Ready)</span>
              </div>

              <div className="p-3 rounded-xl bg-[#110D17] border border-[#3A2952]">
                <span className="text-[#A3B899] block text-[10px]">iOS Banner Ad Unit ID</span>
                <span className="text-emerald-400 font-bold">ca-app-pub-3940256099942544/2934735716 (Test / Ready)</span>
              </div>

              <div className="p-3 rounded-xl bg-[#110D17] border border-[#3A2952]">
                <span className="text-[#A3B899] block text-[10px]">Interstitial Ad Unit ID (Between Chapters)</span>
                <span className="text-purple-300 font-bold">ca-app-pub-3940256099942544/1033173712</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="bg-[#1B1427] border border-[#3A2952] p-6 rounded-3xl space-y-4">
            <h3 className="font-serif font-bold text-base text-white">Monetization & Conversion Analytics</h3>
            <p className="text-xs text-[#D8CEE8]">
              Comprehensive tracking across both Google AdMob programmatic mobile ads and in-house promotional pooja packages.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[#110D17] border border-[#3A2952]">
                <div className="text-xs text-[#D8CEE8]">Total Impressions</div>
                <div className="text-2xl font-bold text-white mt-1">{totalImpressions.toLocaleString()}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#110D17] border border-[#3A2952]">
                <div className="text-xs text-[#D8CEE8]">Direct Click-Throughs</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">{totalClicks.toLocaleString()}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#110D17] border border-[#3A2952]">
                <div className="text-xs text-[#D8CEE8]">Overall CTR Performance</div>
                <div className="text-2xl font-bold text-amber-300 mt-1">{avgCtr}%</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Ad Modal */}
      {showCreateAdModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1B1427] border border-purple-700/80 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-white">Create Promotional Ad Campaign</h3>
            <p className="text-xs text-[#D8CEE8]">
              The Flutter client will fetch this banner dynamically without requiring an app store release.
            </p>

            <form onSubmit={handleCreateAd} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#D8CEE8] mb-1 font-semibold">Campaign Title (English)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Special Somavara Abhishekam Booking"
                  value={adForm.title}
                  onChange={e => setAdForm({ ...adForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#110D17] border border-[#3A2952] text-white"
                />
              </div>

              <div>
                <label className="block text-[#D8CEE8] mb-1 font-semibold">Title (Telugu)</label>
                <input
                  type="text"
                  placeholder="ప్రత్యేక సోమవార రుద్రాభిషేకం"
                  value={adForm.titleTe}
                  onChange={e => setAdForm({ ...adForm, titleTe: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#110D17] border border-[#3A2952] text-white"
                />
              </div>

              <div>
                <label className="block text-[#D8CEE8] mb-1 font-semibold">Banner Image URL (1200x400 recommended)</label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={adForm.bannerUrl}
                  onChange={e => setAdForm({ ...adForm, bannerUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#110D17] border border-[#3A2952] text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#D8CEE8] mb-1 font-semibold">Placement Slot</label>
                  <select
                    value={adForm.placement}
                    onChange={e => setAdForm({ ...adForm, placement: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#110D17] border border-[#3A2952] text-white"
                  >
                    <option value="home_top">Home Top (`home_top`)</option>
                    <option value="shloka_bottom">Shloka Bottom (`shloka_bottom`)</option>
                    <option value="pooja_banner">Pooja Screen (`pooja_banner`)</option>
                    <option value="interstitial">Interstitial (`interstitial`)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#D8CEE8] mb-1 font-semibold">Campaign Type</label>
                  <select
                    value={adForm.campaignType}
                    onChange={e => setAdForm({ ...adForm, campaignType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#110D17] border border-[#3A2952] text-white"
                  >
                    <option value="temple_darshan">Temple Darshan</option>
                    <option value="pooja_booking">Pooja Booking</option>
                    <option value="pilgrimage">Pilgrimage Package</option>
                    <option value="partner_business">Partner Business</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#D8CEE8] mb-1 font-semibold">Target Action (Deep Link)</label>
                  <input
                    type="text"
                    placeholder="screen:pooja_details?id=kashi"
                    value={adForm.clickUrl}
                    onChange={e => setAdForm({ ...adForm, clickUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#110D17] border border-[#3A2952] text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[#D8CEE8] mb-1 font-semibold">Sponsor Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Kashi Vedic Trust"
                    value={adForm.sponsorName}
                    onChange={e => setAdForm({ ...adForm, sponsorName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#110D17] border border-[#3A2952] text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateAdModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-bold shadow-md"
                >
                  Publish Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
