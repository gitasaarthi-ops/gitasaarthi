'use client';

import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  BookOpen,
  Share2,
  MessageSquare,
  Bookmark,
  Bell,
  Compass,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Check,
} from 'lucide-react';
import { FEATURED_SHLOKAS } from '../../data/shlokas';
import { Shloka } from '../../types/gita';
import { humanVoiceService } from '../../lib/humanVoiceService';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { getLocalizedShloka } from '../../lib/shlokaLanguage';
import PromotionalBannerCard from '../common/PromotionalBannerCard';

interface TodayTabProps {
  onSwitchTab: (tab: 'home' | 'chapters' | 'ask' | 'saves' | 'profile') => void;
  onOpenShlokaDetails?: (shlokaId: string) => void;
  onOpenReminders?: () => void;
}

export default function TodayTab({
  onSwitchTab,
  onOpenShlokaDetails,
  onOpenReminders,
}: TodayTabProps) {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [savedShlokas, setSavedShlokas] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('saarthi_saved_shlokas');
      if (raw) setSavedShlokas(JSON.parse(raw));
    } catch {}
  }, []);

  const toggleSaveShloka = (id: string) => {
    setSavedShlokas((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('saarthi_saved_shlokas', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const hour = new Date().getHours();
  const initialPeriod = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
  const [period, setPeriod] = useState<'Morning' | 'Afternoon' | 'Evening'>(initialPeriod);

  const [currentShlokaId, setCurrentShlokaId] = useState<string>('2-47');
  const currentIdx = FEATURED_SHLOKAS.findIndex((s) => s.id === currentShlokaId);
  const safeIdx = currentIdx !== -1 ? currentIdx : 0;
  const shloka: Shloka = FEATURED_SHLOKAS[safeIdx];
  const localized = getLocalizedShloka(shloka, language);
  const isSaved = savedShlokas.includes(shloka.id);

  useEffect(() => {
    const unsub = humanVoiceService.subscribeState((playing) => {
      setIsPlaying(playing);
    });
    return () => unsub();
  }, []);

  const greetingText = () => {
    const name = user?.name || 'Seeker';
    if (language === 'te') {
      return period === 'Morning'
        ? `శుభోదయం, ${name}`
        : period === 'Afternoon'
        ? `శుభ మధ్యాహ్నం, ${name}`
        : `శుభ సాయంత్రం, ${name}`;
    }
    if (language === 'hi') {
      return period === 'Morning'
        ? `सुप्रभात, ${name}`
        : period === 'Afternoon'
        ? `शुभ दोपहर, ${name}`
        : `शुभ संध्या, ${name}`;
    }
    return `Good ${period}, ${name}`;
  };

  const handlePrevShloka = () => {
    if (safeIdx > 0) {
      humanVoiceService.stop();
      setIsPlaying(false);
      setCurrentShlokaId(FEATURED_SHLOKAS[safeIdx - 1].id);
    }
  };

  const handleNextShloka = () => {
    if (safeIdx < FEATURED_SHLOKAS.length - 1) {
      humanVoiceService.stop();
      setIsPlaying(false);
      setCurrentShlokaId(FEATURED_SHLOKAS[safeIdx + 1].id);
    }
  };

  const handleToggleAudio = () => {
    if (isPlaying) {
      humanVoiceService.stop();
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    humanVoiceService.playShlokaCombo(shloka.id, language, 1.0, () => {
      setIsPlaying(false);
    });
  };

  const handleShare = () => {
    const shareText = `${localized.verseText}\n\n${localized.translation}\n— Bhagavad Gita ${shloka.chapterNumber}.${shloka.verseNumber}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  return (
    <div className="space-y-4 pb-28 pt-1 text-[#25372F]">
      {/* Krishna Hero Banner matching Showcase & Flutter */}
      <div className="relative rounded-3xl overflow-hidden border border-[#E8E1D3] bg-[#1D3B2E] min-h-[142px] flex items-end shadow-sm">
        <img
          src="/images/krishna_hero.jpg"
          alt="Sri Krishna"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-90"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,45,34,0.92) 0%, rgba(16,45,34,0.72) 55%, rgba(16,45,34,0.18) 100%)',
          }}
        />
        <div className="relative z-10 p-5 space-y-1">
          <h1 className="text-lg font-serif font-bold text-white leading-snug">
            {greetingText()}
          </h1>
          <p className="text-xs text-amber-100/90 font-medium">
            One Shloka. One Insight. A Better You.
          </p>
        </div>
      </div>

      {/* Today's Shloka Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E8E1D3] shadow-xs space-y-3.5">
        {/* Top Row: Title + Day/Verse Badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#D6A84B]" />
            <span className="text-sm font-bold text-[#075B42]">Today&apos;s Shloka</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevShloka}
              disabled={safeIdx === 0}
              className="p-1 rounded-lg text-[#075B42] disabled:opacity-30 hover:bg-[#FAF6EC] cursor-pointer"
              title="Previous Shloka"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#853F00] text-[10px] font-bold border border-[#FDE68A]">
              CH {shloka.chapterNumber} • VERSE {shloka.verseNumber}
            </span>
            <button
              onClick={handleNextShloka}
              disabled={safeIdx === FEATURED_SHLOKAS.length - 1}
              className="p-1 rounded-lg text-[#075B42] disabled:opacity-30 hover:bg-[#FAF6EC] cursor-pointer"
              title="Next Shloka"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Morning / Afternoon / Evening Pills */}
        <div className="grid grid-cols-3 gap-1.5 bg-[#FAF8F5] p-1 rounded-2xl border border-[#E8E1D3]">
          {(['Morning', 'Afternoon', 'Evening'] as const).map((p) => {
            const active = period === p;
            return (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#075B42] text-white shadow-2xs'
                    : 'text-[#4A5B53] hover:text-[#075B42]'
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>

        {/* Sanskrit / Script */}
        <p className="text-center font-serif text-[15px] font-bold text-[#075B42] leading-relaxed whitespace-pre-line pt-1">
          {localized.verseText}
        </p>

        {/* Translation */}
        <p className="text-center text-xs text-[#4A5B53] leading-relaxed">
          &ldquo;{localized.translation}&rdquo;
        </p>

        {/* Audio Bar */}
        <button
          onClick={handleToggleAudio}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#FAF6EC] border border-[#E8E1D3] hover:border-[#D6A84B] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#075B42] text-white flex items-center justify-center">
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </span>
            <span className="text-xs font-bold text-[#075B42]">
              {isPlaying ? 'Pause Chant' : 'Listen to Chant'}
            </span>
          </div>
          <div className="flex items-center gap-0.5 h-4">
            {[10, 16, 8, 14, 18, 11, 15, 9].map((h, i) => (
              <span
                key={i}
                className={`w-0.5 rounded-full transition-all ${
                  isPlaying ? 'bg-[#075B42] animate-pulse' : 'bg-[#D6A84B]/70'
                }`}
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </button>

        {/* Bottom Actions: Bookmark, Share, Explore Insight */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleSaveShloka(shloka.id)}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#FEF3C7] border-[#D6A84B] text-[#853F00]'
                  : 'bg-[#FAF8F5] border-[#E8E1D3] text-[#4A5B53]'
              }`}
              title="Bookmark"
            >
              <Bookmark className="w-4 h-4" />
            </button>
            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-[#4A5B53] hover:text-[#075B42] cursor-pointer"
              title="Share"
            >
              {copiedShare ? <Check className="w-4 h-4 text-[#075B42]" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>

          <button
            onClick={() => onOpenShlokaDetails?.(shloka.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E9EFE8] hover:bg-[#dce6db] text-[#075B42] text-xs font-bold transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Explore Insight</span>
          </button>
        </div>
      </div>

      {/* 4 Quick Action Tiles matching Showcase & Flutter */}
      <div className="grid grid-cols-4 gap-2">
        {[
          {
            label: 'Read Gita',
            sub: '18 Chapters',
            icon: BookOpen,
            onClick: () => onSwitchTab('chapters'),
          },
          {
            label: 'Ask Gita',
            sub: 'Counselor',
            icon: MessageSquare,
            onClick: () => onSwitchTab('ask'),
          },
          {
            label: 'My Saved',
            sub: 'Insights',
            icon: Bookmark,
            onClick: () => onSwitchTab('saves'),
          },
          {
            label: 'Daily',
            sub: 'Reminders',
            icon: Bell,
            onClick: () => onOpenReminders?.(),
          },
        ].map(({ label, sub, icon: Icon, onClick }) => (
          <button
            key={label}
            onClick={onClick}
            className="bg-white rounded-2xl p-2.5 border border-[#E8E1D3] hover:border-[#D6A84B] flex flex-col items-center text-center gap-1 transition-all cursor-pointer shadow-2xs"
          >
            <div className="w-8 h-8 rounded-xl bg-[#FAF6EC] flex items-center justify-center text-[#075B42]">
              <Icon className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-bold text-[#075B42] leading-tight">
              {label}
            </span>
            <span className="text-[9.5px] text-[#788A82] leading-tight">{sub}</span>
          </button>
        ))}
      </div>

      {/* Dynamic Promotional Banner */}
      <PromotionalBannerCard placement="home_top" />
    </div>
  );
}
