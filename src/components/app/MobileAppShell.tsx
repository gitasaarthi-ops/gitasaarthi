'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TodayTab from './TodayTab';
import GitaTab from './GitaTab';
import SavesTab from './SavesTab';
import JourneyTab from './JourneyTab';
import AskGitaScreen from '../screens/AskGita/AskGitaScreen';
import ShlokaDetailsScreen from '../screens/ShlokaDetails/ShlokaDetailsScreen';
import SpiritualAlarmModal from '../SpiritualAlarmModal';
import GitaSaarthiLogo from '../common/GitaSaarthiLogo';
import Link from 'next/link';
import WelcomeSplash from '../WelcomeSplash';
import AuthModal from '../auth/AuthModal';
import { useAuth } from '../../context/AuthContext';
import { humanVoiceService } from '../../lib/humanVoiceService';
import { 
  Home, 
  BookOpen, 
  MessageSquare, 
  Route,
  Bookmark,
  User,
  Menu, 
  Bell, 
  Shield, 
  HeartHandshake, 
  X,
  Sparkles,
  ChevronRight,
  Package,
  Globe,
  Check
} from 'lucide-react';
import { useLanguage, AppLanguage } from '../../context/LanguageContext';

const TABS = [
  { id: 'home', label: 'Today', icon: Home },
  { id: 'profile', label: 'Journey', icon: Route },
  { id: 'chapters', label: 'Chapters', icon: BookOpen },
  { id: 'ask', label: 'Ask Gita', icon: MessageSquare }
] as const;

type TabId = typeof TABS[number]['id'] | 'saves';

export default function MobileAppShell() {
  const { user, setShowAuthModal } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [activeShlokaDetailId, setActiveShlokaDetailId] = useState<string | null>(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showHelpline, setShowHelpline] = useState(false);
  const [showRemindersModal, setShowRemindersModal] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const handleOpenShlokaDetails = (shlokaId: string) => {
    setActiveShlokaDetailId(shlokaId);
  };

  const handleBackFromShlokaDetails = () => {
    humanVoiceService.stop();
    setActiveShlokaDetailId(null);
  };

  const handleTabChange = (tabId: TabId) => {
    humanVoiceService.stop();
    setActiveTab(tabId);
    setActiveShlokaDetailId(null); // Return to main tab view
  };

  return (
    <>
      {showSplash && (
        <WelcomeSplash
          durationSeconds={8}
          onComplete={() => setShowSplash(false)}
        />
      )}
      <div className="min-h-screen bg-[#FAF8F5] text-[#25372F] flex flex-col justify-between max-w-md mx-auto relative shadow-2xl border-x border-[#E8E1D3]">
      {/* Top Application Bar (shown on Home, Chapters, Saves, Profile) */}
      {!activeShlokaDetailId && activeTab !== 'ask' && (
        <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E1D3] px-4 py-2.5 flex items-center justify-between">
          {/* Hamburger Menu Button */}
          <button
            onClick={() => setShowDrawer(true)}
            className="p-2 rounded-xl text-[#075B42] hover:bg-[#E9EFE8] transition-colors cursor-pointer"
            title="Menu & Settings"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Center Brand Logo */}
          <div className="flex items-center">
            <GitaSaarthiLogo size="sm" showSubtitle={true} />
          </div>

          {/* Right Action: Language Selector + User Auth + Notification Bell */}
          <div className="flex items-center gap-1.5">
            {/* Language Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6EC] border border-[#D6A84B]/60 text-[#075B42] text-[11px] font-bold hover:bg-[#E9EFE8] transition-colors cursor-pointer shadow-2xs"
                title="Change Shloka Language / భాష మార్చుకోండి"
              >
                <Globe className="w-3.5 h-3.5 text-[#D6A84B]" />
                <span>{language === 'te' ? 'తెలుగు' : language === 'hi' ? 'हिंदी' : 'EN'}</span>
              </button>

              {showLangMenu && (
                <div 
                  className="absolute right-0 top-full mt-1.5 w-36 bg-white rounded-2xl border border-[#E8E1D3] shadow-xl p-1.5 z-50 space-y-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {[
                    { id: 'en' as AppLanguage, label: 'English', native: 'English' },
                    { id: 'te' as AppLanguage, label: 'Telugu', native: 'తెలుగు' },
                    { id: 'hi' as AppLanguage, label: 'Hindi', native: 'हिंदी' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setLanguage(item.id);
                        setShowLangMenu(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                        language === item.id 
                          ? 'bg-[#075B42] text-white shadow-xs' 
                          : 'text-[#25372F] hover:bg-[#FAF6EC]'
                      }`}
                    >
                      <span>{item.native}</span>
                      {language === item.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setShowAuthModal(true)}
              className="p-1.5 rounded-xl text-[#075B42] hover:bg-[#E9EFE8] transition-colors flex items-center gap-1 cursor-pointer"
              title={user ? `Signed in as ${user.name}` : 'Sign In'}
            >
              {user ? (
                <div className="w-7 h-7 rounded-full bg-[#075B42] text-[#FAF6EC] flex items-center justify-center font-bold text-xs border border-[#D6A84B] shadow-2xs">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              ) : (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6EC] border border-[#D6A84B]/50 text-[#853F00] text-[10px] font-bold shadow-2xs">
                  <User className="w-3.5 h-3.5 text-[#D6A84B]" />
                  <span>Sign In</span>
                </div>
              )}
            </button>

            <button
              onClick={() => setShowRemindersModal(true)}
              className="p-2 rounded-xl text-[#075B42] hover:bg-[#E9EFE8] transition-colors relative cursor-pointer"
              title="Daily Notifications & Reminders"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>
          </div>
        </header>
      )}

      {/* Side Drawer Navigation */}
      <AnimatePresence>
        {showDrawer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex"
            onClick={() => setShowDrawer(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-[#FAF6EC] w-72 h-full shadow-2xl p-6 flex flex-col justify-between border-r border-[#E8E1D3]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#E8E1D3]">
                  <GitaSaarthiLogo size="sm" showSubtitle={true} />
                  <button
                    onClick={() => setShowDrawer(false)}
                    className="p-1 rounded-full text-[#788A82] hover:text-[#075B42]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* User Status Profile Card in Drawer */}
                <div 
                  onClick={() => {
                    setShowDrawer(false);
                    setShowAuthModal(true);
                  }}
                  className="p-3 rounded-2xl bg-white border border-[#E8E1D3] flex items-center justify-between cursor-pointer hover:border-[#075B42] shadow-2xs transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#075B42] text-[#FAF6EC] flex items-center justify-center font-bold text-xs border border-[#D6A84B] shrink-0">
                      {user ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4 text-[#D6A84B]" />}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#075B42] block truncate">
                        {user ? user.name : 'Join Seeker Community'}
                      </span>
                      <span className="text-[10px] text-[#788A82] block truncate">
                        {user ? (user.isGuest ? 'Guest Seeker' : user.email) : 'Tap to sign in / sync account'}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#788A82] shrink-0" />
                </div>

                {/* Shloka Language Selector Card in Drawer */}
                <div className="p-3 rounded-2xl bg-white border border-[#E8E1D3] space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-[#075B42]">
                      <Globe className="w-3.5 h-3.5 text-[#D6A84B]" />
                      <span>Shloka Language (భాష)</span>
                    </span>
                    <span className="text-[10px] font-bold text-[#853F00] px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#FDE68A]">
                      {language === 'te' ? 'తెలుగు' : language === 'hi' ? 'हिंदी' : 'English'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                    {[
                      { id: 'en' as AppLanguage, label: 'English' },
                      { id: 'te' as AppLanguage, label: 'తెలుగు' },
                      { id: 'hi' as AppLanguage, label: 'हिंदी' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setLanguage(item.id)}
                        className={`py-1.5 px-2 rounded-xl text-center transition-all cursor-pointer ${
                          language === item.id
                            ? 'bg-[#075B42] text-white shadow-2xs'
                            : 'bg-[#FAF6EC] text-[#4A5B53] hover:bg-[#E9EFE8]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 text-xs font-bold">
                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      handleTabChange('home');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#E9EFE8] text-[#075B42] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Home className="w-4 h-4" />
                    <span>Home &amp; Daily Shloka</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      handleTabChange('chapters');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#E9EFE8] text-[#075B42] flex items-center gap-2.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>All 18 Chapters</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      handleTabChange('ask');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#E9EFE8] text-[#075B42] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#D6A84B]" />
                    <span>Ask Gita AI</span>
                  </button>

                  {/* 3 Dedicated Administrative Portals */}
                  <div className="pt-2 pb-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#853F00] px-3 block">
                      Admin Portals (3 విభాగాలు)
                    </span>
                  </div>

                  <Link
                    href="/portal/main"
                    onClick={() => setShowDrawer(false)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FEF3C7] text-[#853F00] flex items-center gap-2.5 cursor-pointer border border-[#D6A84B]/40 bg-[#FAF6EC]/80"
                  >
                    <Shield className="w-4 h-4 text-[#D6A84B]" />
                    <div className="flex-1">
                      <span className="font-bold text-xs block">1. Main Admin Portal</span>
                      <span className="text-[9.5px] text-[#788A82] block">admin.gitasaarthi.com • Users &amp; Analytics</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#D6A84B] shrink-0" />
                  </Link>

                  <Link
                    href="/portal/content"
                    onClick={() => setShowDrawer(false)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-amber-50 text-amber-900 flex items-center gap-2.5 cursor-pointer border border-amber-200 bg-amber-50/50"
                  >
                    <BookOpen className="w-4 h-4 text-amber-700" />
                    <div className="flex-1">
                      <span className="font-bold text-xs block">2. Content Admin Portal</span>
                      <span className="text-[9.5px] text-[#788A82] block">content.gitasaarthi.com • 700 Shlokas &amp; Temples</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  </Link>

                  <Link
                    href="/portal/ads"
                    onClick={() => setShowDrawer(false)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-purple-50 text-purple-900 flex items-center gap-2.5 cursor-pointer border border-purple-200 bg-purple-50/50"
                  >
                    <Sparkles className="w-4 h-4 text-purple-700" />
                    <div className="flex-1">
                      <span className="font-bold text-xs block">3. Ads Admin Portal</span>
                      <span className="text-[9.5px] text-[#788A82] block">ads.gitasaarthi.com • Promo Banners &amp; AdMob</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                  </Link>

                  <Link
                    href="/portal"
                    onClick={() => setShowDrawer(false)}
                    className="w-full text-left px-3 py-1.5 rounded-xl hover:bg-emerald-50 text-emerald-800 flex items-center justify-between text-[11px] font-bold"
                  >
                    <span>Open Multi-Portal Gateway</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      handleTabChange('saves');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#E9EFE8] text-[#075B42] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>My Saved Verses</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      setShowRemindersModal(true);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#E9EFE8] text-[#075B42] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                    <span>Spiritual Reminders &amp; Alarm</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      setShowHelpline(true);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-amber-100/60 text-[#853F00] flex items-center gap-2.5 cursor-pointer"
                  >
                    <HeartHandshake className="w-4 h-4" />
                    <span>Emotional Distress Helplines</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      setShowSplash(true);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#E9EFE8] text-[#075B42] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#D6A84B]" />
                    <span>Replay Welcome Experience</span>
                  </button>

                  <Link
                    href="/landing"
                    onClick={() => setShowDrawer(false)}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#E9EFE8] text-[#4A5B53] hover:text-[#075B42] flex items-center gap-2.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[#788A82]" />
                    <span>Physical Book &amp; Showcase</span>
                  </Link>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E8E1D3] text-[10px] text-[#788A82] text-center">
                <span>GitaSaarthi v1.0 • Kurukshetra to Life</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emergency Crisis Support Modal */}
      <AnimatePresence>
        {showHelpline && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 border border-[#E8E1D3] shadow-xl relative"
            >
              <button
                onClick={() => setShowHelpline(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 text-[#075B42]">
                <HeartHandshake className="w-6 h-6 text-[#D6A84B]" />
                <h3 className="text-base font-bold text-[#16221D]">
                  Compassionate Support
                </h3>
              </div>

              <p className="text-xs text-[#4A5B53] leading-relaxed">
                GitaSaarthi is a spiritual philosophy guide. If you are experiencing acute distress, reach out to trusted national helplines:
              </p>

              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF6EC] border border-[#D6A84B]/40">
                  <span className="font-bold text-[#075B42] block">Tele-MANAS (Govt of India):</span>
                  <span className="text-sm font-extrabold text-[#16221D] font-mono">14416 / 1800-891-4416</span>
                  <span className="text-[10px] text-[#788A82] block mt-0.5">Toll-free, 24x7, multilingual</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-800 block">KIRAN Line:</span>
                  <span className="text-sm font-extrabold text-[#16221D] font-mono">1800-599-0019</span>
                </div>
              </div>

              <button
                onClick={() => setShowHelpline(false)}
                className="w-full py-2.5 rounded-xl bg-[#075B42] text-white text-xs font-bold hover:bg-[#0D7A5A] transition-colors cursor-pointer"
              >
                Return to GitaSaarthi
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily Spiritual Reminders Modal */}
      {showRemindersModal && (
        <SpiritualAlarmModal isOpen={showRemindersModal} onClose={() => setShowRemindersModal(false)} />
      )}

      {/* Main Screen Body */}
      <main className="flex-1 overflow-y-auto">
        {/* If Shloka Details Screen is active */}
        {activeShlokaDetailId ? (
          <ShlokaDetailsScreen
            initialShlokaId={activeShlokaDetailId}
            onBack={handleBackFromShlokaDetails}
          />
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="px-4 pt-3"
              >
                <TodayTab
                  onSwitchTab={handleTabChange}
                  onOpenShlokaDetails={handleOpenShlokaDetails}
                  onOpenReminders={() => setShowRemindersModal(true)}
                />
              </motion.div>
            )}

            {activeTab === 'chapters' && (
              <motion.div
                key="chapters"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="px-4 pt-3"
              >
                <GitaTab onOpenShlokaDetails={handleOpenShlokaDetails} />
              </motion.div>
            )}

            {activeTab === 'ask' && (
              <motion.div
                key="ask"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <AskGitaScreen onBack={() => handleTabChange('home')} />
              </motion.div>
            )}

            {activeTab === 'saves' && (
              <motion.div
                key="saves"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="px-4 pt-3"
              >
                <SavesTab
                  onOpenShlokaDetails={handleOpenShlokaDetails}
                  onExploreChapters={() => handleTabChange('chapters')}
                />
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="px-4 pt-3"
              >
                <JourneyTab
                  onOpenSaves={() => handleTabChange('saves')}
                  onOpenShlokaDetails={handleOpenShlokaDetails}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Persistent 4-Tab Bottom Navigation Bar matching Flutter & Showcase */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#E8E1D3] max-w-md mx-auto px-2 py-1.5 flex items-center justify-around shadow-lg">
        {TABS.map((tab) => {
          const isSelected = !activeShlokaDetailId && activeTab === tab.id;
          const isChaptersSelected = activeShlokaDetailId && tab.id === 'chapters';
          const isHighlight = isSelected || isChaptersSelected;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl transition-all cursor-pointer relative"
            >
              <div
                className={`w-12 h-7 rounded-full flex items-center justify-center transition-all ${
                  isHighlight
                    ? 'bg-[#E9EFE8] text-[#075B42]'
                    : 'text-[#788A82] hover:text-[#075B42]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isHighlight ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              </div>

              <span
                className={`text-[10.5px] tracking-tight transition-colors ${
                  isHighlight ? 'font-bold text-[#075B42]' : 'font-medium text-[#788A82]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
    <AuthModal />
    </>
  );
}
