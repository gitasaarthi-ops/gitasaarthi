'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  FileText, 
  Megaphone, 
  Home, 
  LogOut, 
  ArrowRight,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import GitaSaarthiLogo from '../../common/GitaSaarthiLogo';
import { AdminRole } from '../../../lib/adminAuth';

interface PortalHeaderProps {
  currentPortal: 'main' | 'content' | 'ads';
  adminRole: AdminRole;
  adminName: string;
  onLogout: () => void;
}

export default function PortalHeader({
  currentPortal,
  adminRole,
  adminName,
  onLogout
}: PortalHeaderProps) {
  const [showSwitchMenu, setShowSwitchMenu] = React.useState(false);

  const portalConfig = {
    main: {
      title: 'Main Admin Portal',
      domain: 'admin.gitasaarthi.com',
      badge: 'Master Control & Analytics',
      color: 'bg-emerald-800 text-emerald-100 border-emerald-700',
      icon: ShieldCheck
    },
    content: {
      title: 'Content Admin Portal',
      domain: 'content.gitasaarthi.com',
      badge: 'Verses, Temples & Poojas',
      color: 'bg-amber-800 text-amber-100 border-amber-700',
      icon: FileText
    },
    ads: {
      title: 'Ads Admin Portal',
      domain: 'ads.gitasaarthi.com',
      badge: 'Campaigns, Placements & Monetization',
      color: 'bg-purple-800 text-purple-100 border-purple-700',
      icon: Megaphone
    }
  }[currentPortal];

  const Icon = portalConfig.icon;

  return (
    <header className="sticky top-0 z-50 bg-[#1E2922] text-white border-b border-[#2C3F34] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Portal Name */}
        <div className="flex items-center gap-3">
          <Link href="/portal" className="flex items-center gap-2 group">
            <GitaSaarthiLogo size="sm" showSubtitle={false} />
            <div className="leading-tight">
              <span className="font-serif font-black text-sm tracking-wide text-[#E8D4A2] group-hover:text-white transition-colors">
                GitaSaarthi
              </span>
              <span className="block text-[10px] text-emerald-300 font-mono">
                {portalConfig.domain}
              </span>
            </div>
          </Link>

          <span className="hidden sm:inline-block w-px h-6 bg-[#2C3F34]" />

          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg border flex items-center gap-1.5 ${portalConfig.color}`}>
              <Icon className="w-4 h-4" />
              <span className="text-xs font-bold hidden md:inline">{portalConfig.title}</span>
            </div>
            <span className="hidden lg:inline-block text-[11px] text-[#A3B899] font-medium">
              ({portalConfig.badge})
            </span>
          </div>
        </div>

        {/* Portal Switcher & User Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Switch Portal Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowSwitchMenu(!showSwitchMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25372F] hover:bg-[#2C4137] border border-[#3C5749] text-xs font-semibold text-[#E8D4A2] transition-colors cursor-pointer"
            >
              <span>Switch Portal</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {showSwitchMenu && (
              <div 
                className="absolute right-0 mt-2 w-72 bg-[#1E2922] border border-[#3C5749] rounded-2xl shadow-2xl py-2 z-50 text-white"
                onMouseLeave={() => setShowSwitchMenu(false)}
              >
                <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                  Select Admin Portal
                </div>

                <Link
                  href="/portal/main"
                  onClick={() => setShowSwitchMenu(false)}
                  className={`flex items-start gap-2.5 px-3 py-2.5 hover:bg-[#25372F] transition-colors ${
                    currentPortal === 'main' ? 'bg-[#25372F] border-l-4 border-emerald-400' : ''
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      Main Admin <span className="text-[9px] bg-emerald-950 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-800">Master</span>
                    </div>
                    <div className="text-[10px] text-[#A3B899]">Users, all content, all ads, analytics</div>
                  </div>
                </Link>

                <Link
                  href="/portal/content"
                  onClick={() => setShowSwitchMenu(false)}
                  className={`flex items-start gap-2.5 px-3 py-2.5 hover:bg-[#25372F] transition-colors ${
                    currentPortal === 'content' ? 'bg-[#25372F] border-l-4 border-amber-400' : ''
                  }`}
                >
                  <FileText className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">Content Admin</div>
                    <div className="text-[10px] text-[#A3B899]">700 Gita verses, Temples, Poojas & articles</div>
                  </div>
                </Link>

                <Link
                  href="/portal/ads"
                  onClick={() => setShowSwitchMenu(false)}
                  className={`flex items-start gap-2.5 px-3 py-2.5 hover:bg-[#25372F] transition-colors ${
                    currentPortal === 'ads' ? 'bg-[#25372F] border-l-4 border-purple-400' : ''
                  }`}
                >
                  <Megaphone className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">Ads Admin</div>
                    <div className="text-[10px] text-[#A3B899]">Promotional banners, campaigns, placements</div>
                  </div>
                </Link>

                <div className="border-t border-[#2C3F34] mt-1 pt-1">
                  <Link
                    href="/portal"
                    onClick={() => setShowSwitchMenu(false)}
                    className="flex items-center justify-between px-3 py-2 text-xs text-[#E8D4A2] hover:bg-[#25372F]"
                  >
                    <span>Portals Gateway & Auth Hub</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-xl bg-[#25372F] border border-[#3C5749] text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-white truncate max-w-[140px]">{adminName}</span>
            <span className="text-[10px] font-mono uppercase bg-black/40 text-emerald-300 px-1.5 py-0.5 rounded">
              {adminRole.replace('_', ' ')}
            </span>
          </div>

          {/* View Pilgrim App */}
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
            title="Open Pilgrim Client App"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Pilgrim App</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </Link>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="p-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-800/80 text-red-200 transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
