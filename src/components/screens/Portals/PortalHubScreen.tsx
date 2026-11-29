'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  FileText, 
  Megaphone, 
  ArrowRight, 
  Lock, 
  CheckCircle2, 
  Smartphone, 
  Database, 
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import GitaSaarthiLogo from '../../common/GitaSaarthiLogo';
import { DEFAULT_ADMINS } from '../../../lib/adminAuth';

export default function PortalHubScreen() {
  const [selectedPortal, setSelectedPortal] = useState<'main' | 'content' | 'ads'>('main');
  const [email, setEmail] = useState('admin@gitasaarthi.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSelectPreset = (portal: 'main' | 'content' | 'ads') => {
    setSelectedPortal(portal);
    setErrorMessage('');
    if (portal === 'main') {
      setEmail('admin@gitasaarthi.com');
      setPassword('admin123');
    } else if (portal === 'content') {
      setEmail('content@gitasaarthi.com');
      setPassword('content123');
    } else {
      setEmail('ads@gitasaarthi.com');
      setPassword('ads123');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, portal: selectedPortal })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Route to chosen portal
      window.location.href = `/portal/${selectedPortal}`;
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E1712] text-[#E8D4A2] flex flex-col font-sans">
      {/* Top Header */}
      <header className="border-b border-[#2C3F34] bg-[#17261E]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <GitaSaarthiLogo size="sm" showSubtitle={false} />
          <div>
            <h1 className="font-serif font-black text-sm text-[#E8D4A2]">GitaSaarthi Enterprise</h1>
            <span className="text-[10px] text-emerald-400 font-mono">Unified Multi-Portal Gateway</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <Link
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
          >
            <span>Pilgrim Client App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex-1 flex flex-col justify-center space-y-10">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
            Role-Based Access Control (RBAC) Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
            GitaSaarthi Administrator Portals
          </h2>
          <p className="text-xs sm:text-sm text-[#A3B899]">
            Three distinct administrative domains connected to a unified PostgreSQL/Supabase database and serving the Flutter pilgrim application.
          </p>
        </div>

        {/* 3 Portal Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Portal 1: Main Admin */}
          <div
            onClick={() => handleSelectPreset('main')}
            className={`p-5 rounded-3xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
              selectedPortal === 'main'
                ? 'bg-gradient-to-b from-[#1C3627] to-[#122319] border-emerald-500 shadow-2xl ring-2 ring-emerald-500/30'
                : 'bg-[#17261E] border-[#273E31] hover:border-[#3C5749]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-emerald-950 border border-emerald-700 flex items-center justify-center text-emerald-300">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">Admin 1</span>
              </div>

              <div>
                <h3 className="font-serif font-bold text-lg text-white">Main Admin Portal</h3>
                <span className="text-[11px] text-emerald-400 font-mono">admin.gitasaarthi.com</span>
              </div>

              <p className="text-xs text-[#A3B899] leading-relaxed">
                Full authority over the ecosystem. Oversee all users, sub-administrators, financial analytics, app settings, and system audits.
              </p>

              <div className="text-[11px] space-y-1 text-white pt-2 border-t border-[#273E31]">
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> All Users & Admins
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Full Revenue & Analytics
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Global Config & Overrides
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#273E31] flex items-center justify-between text-xs font-bold text-emerald-300">
              <span>Preset: admin@gitasaarthi.com</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Portal 2: Content Admin */}
          <div
            onClick={() => handleSelectPreset('content')}
            className={`p-5 rounded-3xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
              selectedPortal === 'content'
                ? 'bg-gradient-to-b from-[#332514] to-[#1E170C] border-amber-500 shadow-2xl ring-2 ring-amber-500/30'
                : 'bg-[#17261E] border-[#273E31] hover:border-[#3C5749]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-amber-950 border border-amber-700 flex items-center justify-center text-amber-300">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono text-amber-400 font-bold uppercase">Admin 2</span>
              </div>

              <div>
                <h3 className="font-serif font-bold text-lg text-white">Content Admin Portal</h3>
                <span className="text-[11px] text-amber-400 font-mono">content.gitasaarthi.com</span>
              </div>

              <p className="text-xs text-[#A3B899] leading-relaxed">
                Curate the 700 Bhagavad Gita verses, multi-language translations, sacred temple darshan schedules, and pooja listings.
              </p>

              <div className="text-[11px] space-y-1 text-white pt-2 border-t border-[#273E31]">
                <div className="flex items-center gap-1.5 text-amber-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 700 Gita Verses & Audio
                </div>
                <div className="flex items-center gap-1.5 text-amber-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Temple Darshan Timings
                </div>
                <div className="flex items-center gap-1.5 text-amber-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Sacred Pooja Catalog
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#273E31] flex items-center justify-between text-xs font-bold text-amber-300">
              <span>Preset: content@gitasaarthi.com</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Portal 3: Ads Admin */}
          <div
            onClick={() => handleSelectPreset('ads')}
            className={`p-5 rounded-3xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
              selectedPortal === 'ads'
                ? 'bg-gradient-to-b from-[#281A3A] to-[#160E21] border-purple-500 shadow-2xl ring-2 ring-purple-500/30'
                : 'bg-[#17261E] border-[#273E31] hover:border-[#3C5749]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-purple-950 border border-purple-700 flex items-center justify-center text-purple-300">
                  <Megaphone className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono text-purple-400 font-bold uppercase">Admin 3</span>
              </div>

              <div>
                <h3 className="font-serif font-bold text-lg text-white">Ads Admin Portal</h3>
                <span className="text-[11px] text-purple-400 font-mono">ads.gitasaarthi.com</span>
              </div>

              <p className="text-xs text-[#A3B899] leading-relaxed">
                Upload promotional banners for sponsored temples and pooja packages. Manage placement slots and Google AdMob mobile integrations.
              </p>

              <div className="text-[11px] space-y-1 text-white pt-2 border-t border-[#273E31]">
                <div className="flex items-center gap-1.5 text-purple-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Promotional Ad Banners
                </div>
                <div className="flex items-center gap-1.5 text-purple-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Placements & Date Scheduling
                </div>
                <div className="flex items-center gap-1.5 text-purple-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> AdMob IDs & CTR Metrics
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#273E31] flex items-center justify-between text-xs font-bold text-purple-300">
              <span>Preset: ads@gitasaarthi.com</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Authenticated Sign-In Form */}
        <div className="max-w-md mx-auto w-full bg-[#17261E] border border-[#273E31] p-6 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#D6A84B]" />
              <span>Sign in to {selectedPortal.toUpperCase()} Portal</span>
            </h3>
            <span className="text-[10px] font-mono uppercase bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">
              Verified Role
            </span>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-200 text-xs">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3 text-xs">
            <div>
              <label className="block text-[#A3B899] mb-1 font-semibold">Admin Account Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0E1712] border border-[#273E31] text-white focus:outline-hidden focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-[#A3B899] mb-1 font-semibold">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0E1712] border border-[#273E31] text-white focus:outline-hidden focus:border-emerald-500 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white font-bold text-xs transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <span>Authenticating with Supabase...</span>
              ) : (
                <>
                  <span>Enter {selectedPortal === 'main' ? 'Main Admin' : selectedPortal === 'content' ? 'Content Admin' : 'Ads Admin'} Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-[#273E31] text-center text-[10px] text-[#A3B899]">
            Protected by Server-Side Role-Based Access Control (RBAC).
          </div>
        </div>
      </main>
    </div>
  );
}
