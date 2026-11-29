'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  RotateCcw,
  Headphones,
  Volume2,
  BookOpen, 
  Leaf, 
  Share2, 
  Calendar, 
  MessageSquare, 
  Bookmark, 
  Clock, 
  ArrowRight, 
  Sparkles,
  Check,
  Compass,
  X,
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward
} from 'lucide-react';
import { FEATURED_SHLOKAS } from '../../data/shlokas';
import { Shloka } from '../../types/gita';
import { LotusIcon, ChariotIcon } from '../common/SacredIcons';
import { humanVoiceService } from '../../lib/humanVoiceService';
import ShlokaTrackLine from '../common/ShlokaTrackLine';
import { useLanguage } from '../../context/LanguageContext';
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
  onOpenReminders
}: TodayTabProps) {
  const { language } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayerPanel, setShowPlayerPanel] = useState(false);
  const [listenMode, setListenMode] = useState<'chanting' | 'combo'>('combo');
  const [listenLang, setListenLang] = useState<'en' | 'te' | 'hi'>(language);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(22);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showLifeLesson, setShowLifeLesson] = useState(false);

  // Active Shloka State (allows user to freely navigate previous and successive shlokas while keeping track line)
  const [currentShlokaId, setCurrentShlokaId] = useState<string>('2-47');
  const currentIdx = FEATURED_SHLOKAS.findIndex(s => s.id === currentShlokaId);
  const safeIdx = currentIdx !== -1 ? currentIdx : 0;
  const shloka: Shloka = FEATURED_SHLOKAS[safeIdx];
  const localized = getLocalizedShloka(shloka, language);

  const handlePrevShloka = () => {
    if (safeIdx > 0) {
      humanVoiceService.stop();
      setIsPlaying(false);
      setAudioProgress(0);
      setCurrentShlokaId(FEATURED_SHLOKAS[safeIdx - 1].id);
    }
  };

  const handleNextShloka = () => {
    if (safeIdx < FEATURED_SHLOKAS.length - 1) {
      humanVoiceService.stop();
      setIsPlaying(false);
      setAudioProgress(0);
      setCurrentShlokaId(FEATURED_SHLOKAS[safeIdx + 1].id);
    }
  };

  // Automatically sync voice explanation language when global app language changes
  useEffect(() => {
    setListenLang(language);
  }, [language]);

  // Subscribe to global audio state
  useEffect(() => {
    const unsub = humanVoiceService.subscribeState((playing) => {
      setIsPlaying(playing);
      if (!playing) {
        setAudioProgress(0);
      }
    });
    return () => unsub();
  }, []);

  const startPlayback = (mode: 'chanting' | 'combo', lang: 'en' | 'te' | 'hi') => {
    setIsPlaying(true);
    setShowPlayerPanel(true);
    setAudioProgress(0);

    if (mode === 'combo') {
      humanVoiceService.playShlokaCombo(
        shloka.id,
        lang,
        1.0,
        () => {
          setIsPlaying(false);
          setAudioProgress(0);
        },
        (curr, dur) => {
          setAudioProgress(curr);
          if (dur) setAudioDuration(dur);
        }
      );
    } else {
      humanVoiceService.playShlokaHumanChant(
        shloka.id,
        shloka.transliteration || shloka.shlokaSanskrit,
        1.0,
        () => {
          setIsPlaying(false);
          setAudioProgress(0);
        },
        (curr, dur) => {
          setAudioProgress(curr);
          if (dur) setAudioDuration(dur);
        }
      );
    }
  };

  const handleToggleAudio = () => {
    if (isPlaying) {
      humanVoiceService.stop();
      setIsPlaying(false);
      return;
    }
    startPlayback(listenMode, listenLang);
  };

  const handleModeChange = (newMode: 'chanting' | 'combo') => {
    setListenMode(newMode);
    if (isPlaying) {
      humanVoiceService.stop();
      setTimeout(() => startPlayback(newMode, listenLang), 100);
    }
  };

  const handleLangChange = (newLang: 'en' | 'te' | 'hi') => {
    setListenLang(newLang);
    if (isPlaying && listenMode === 'combo') {
      humanVoiceService.stop();
      setTimeout(() => startPlayback('combo', newLang), 100);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(
        `Today's Gita Shloka (BG 2.47):\n\n"${localized.verseText}"\n\n"${localized.translation}"\n\nDiscover daily wisdom on GitaSaarthi.`
      );
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  return (
    <div className="space-y-4 pb-24 text-[#25372F]">
      {/* Hero Greeting Banner with Sunrise and Flute Motif */}
      <div className="relative rounded-3xl overflow-hidden p-6 bg-gradient-to-r from-[#075B42] via-[#0D7A5A] to-[#124B38] text-white shadow-md">
        {/* Background Decorative Mountain & Sun Radiance */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,#FDE68A,transparent_70%)] pointer-events-none" />
        <div className="absolute -bottom-8 -right-8 w-44 h-44 rounded-full bg-[#D6A84B]/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-[75%] space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D6A84B]">
            <Sparkles className="w-3.5 h-3.5 text-[#D6A84B]" />
            <span>Good Morning, Seeker!</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight leading-tight">
            One Shloka. One Insight. <br className="hidden sm:inline" />A Better You.
          </h2>
          <p className="text-[11px] text-white/80 pt-1 font-medium">
            Begin your morning with Krishna’s psychological grounding.
          </p>
        </div>

        {/* Small chariot decorative icon silhouette */}
        <div className="absolute right-3 bottom-3 opacity-30 pointer-events-none">
          <svg width="70" height="50" viewBox="0 0 100 70" fill="white">
            <circle cx="25" cy="50" r="14" fill="none" stroke="white" strokeWidth="4" />
            <circle cx="25" cy="50" r="4" fill="white" />
            <path d="M 25 45 L 35 15 L 60 15 L 75 45 Z" fill="white" />
            <line x1="10" y1="50" x2="85" y2="40" stroke="white" strokeWidth="3" />
          </svg>
        </div>
      </div>

      {/* Dynamic Promotional Banner (Managed by Ads Admin via /api/ads) */}
      <PromotionalBannerCard placement="home_top" />

      {/* Today's Gita Shloka Card */}
      <div className="bg-[#FAF6EC] rounded-3xl p-5 border border-[#E8E1D3] shadow-xs space-y-4 relative overflow-hidden">
        {/* Card Header: Calendar Icon + Title | Previous & Successive Shloka Navigator */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-[#D6A84B]/20 text-[#075B42]">
              <Calendar className="w-4 h-4 text-[#075B42]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#075B42] tracking-tight leading-tight">
                Daily Gita Shloka
              </h3>
              <span className="text-[10px] text-[#788A82]">
                Track {safeIdx + 1} of {FEATURED_SHLOKAS.length}
              </span>
            </div>
          </div>

          {/* Freely Access Previous & Successive Shlokas */}
          <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-full border border-[#E8E1D3] shadow-2xs">
            <button
              onClick={handlePrevShloka}
              disabled={safeIdx === 0}
              className="p-1 rounded-full hover:bg-[#FAF6EC] text-[#075B42] disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-all"
              title="Previous Shloka (<)"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
            <span className="text-[11px] font-mono font-bold text-[#075B42] px-1 min-w-[36px] text-center">
              {shloka.chapterNumber}.{shloka.verseNumber}
            </span>
            <button
              onClick={handleNextShloka}
              disabled={safeIdx === FEATURED_SHLOKAS.length - 1}
              className="p-1 rounded-full hover:bg-[#FAF6EC] text-[#075B42] disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-all"
              title="Successive Shloka (>)"
            >
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Shloka Typography in Respective Language */}
        <div className="py-2 text-center space-y-1">
          <p className="font-serif text-base sm:text-lg font-bold text-[#075B42] leading-relaxed tracking-wide whitespace-pre-line">
            {localized.verseText}
          </p>
          {language !== 'te' && (
            <p className="text-[11px] text-[#788A82] italic font-serif">
              {localized.transliterationText}
            </p>
          )}
        </div>

        {/* Sacred Lotus Divider */}
        <div className="flex items-center justify-center gap-2">
          <div className="h-[1px] w-12 bg-[#D6A84B]/40" />
          <LotusIcon size={16} color="#D6A84B" />
          <div className="h-[1px] w-12 bg-[#D6A84B]/40" />
        </div>

        {/* Chapter & Verse Reference Pill */}
        <div className="flex justify-center">
          <span className="px-3 py-0.5 rounded-full bg-[#E9EFE8] text-[#075B42] text-[11px] font-bold border border-[#CBD7CA]">
            {language === 'te'
              ? `అధ్యాయం ${shloka.chapterNumber} • శ్లోకం ${shloka.verseNumber} (${localized.chapterName})`
              : language === 'hi'
              ? `अध्याय ${shloka.chapterNumber} • श्लोक ${shloka.verseNumber}`
              : `Chapter ${shloka.chapterNumber} • Verse ${shloka.verseNumber}`}
          </span>
        </div>

        {/* Translation with Gold Quotation Marks */}
        <div className="flex gap-2.5 px-2">
          <span className="font-serif text-2xl font-bold text-[#D6A84B] leading-none shrink-0 select-none">
            “
          </span>
          <p className="text-xs sm:text-sm text-[#25372F] font-medium leading-relaxed italic">
            {localized.translation}
          </p>
        </div>

        {/* Refactored Dedicated Human Voice Player Panel */}
        <AnimatePresence>
          {showPlayerPanel && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3.5 rounded-2xl bg-white border border-[#E8E1D3] space-y-3 shadow-xs"
            >
              {/* Player Top Bar: Badge + Close */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#075B42]">
                  <LotusIcon size={14} color="#D6A84B" />
                  <span>Humanized Voice • Vedic Recitation</span>
                </div>
                <button
                  onClick={() => {
                    humanVoiceService.stop();
                    setIsPlaying(false);
                    setShowPlayerPanel(false);
                  }}
                  className="p-1 rounded-full text-[#788A82] hover:text-[#075B42] cursor-pointer"
                  title="Close Player"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Mode Selector: Chanting vs Verse + Meaning */}
              <div className="flex bg-[#FAF6EC] p-0.5 rounded-xl border border-[#E8E1D3] text-[11px] font-bold">
                <button
                  onClick={() => handleModeChange('combo')}
                  className={`flex-1 py-1 rounded-lg transition-all ${
                    listenMode === 'combo'
                      ? 'bg-[#075B42] text-white shadow-2xs'
                      : 'text-[#4A5B53] hover:text-[#075B42]'
                  }`}
                >
                  Verse + Meaning (వివరణ)
                </button>
                <button
                  onClick={() => handleModeChange('chanting')}
                  className={`flex-1 py-1 rounded-lg transition-all ${
                    listenMode === 'chanting'
                      ? 'bg-[#075B42] text-white shadow-2xs'
                      : 'text-[#4A5B53] hover:text-[#075B42]'
                  }`}
                >
                  Sanskrit Chanting (గానం)
                </button>
              </div>

              {/* Language Pills for Meaning Mode */}
              {listenMode === 'combo' && (
                <div className="flex items-center justify-between px-1">
                  <span className="text-[10px] font-semibold text-[#788A82]">Explanation Voice:</span>
                  <div className="flex gap-1 text-[10px] font-bold">
                    {[
                      { id: 'en', label: 'English' },
                      { id: 'te', label: 'తెలుగు' },
                      { id: 'hi', label: 'हिंदी' }
                    ].map(l => (
                      <button
                        key={l.id}
                        onClick={() => handleLangChange(l.id as any)}
                        className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                          listenLang === l.id
                            ? 'bg-[#D6A84B] text-[#075B42] shadow-2xs font-bold'
                            : 'bg-[#FAF6EC] text-[#4A5B53] hover:bg-[#F3EDE2]'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Playback Controls & Waveform */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={handleToggleAudio}
                  className="w-9 h-9 rounded-full bg-[#075B42] text-white flex items-center justify-center hover:bg-[#0D7A5A] transition-colors shadow-xs shrink-0 cursor-pointer"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                {/* Animated Waveform */}
                <div className="flex-1 flex items-center justify-center gap-0.5 h-6 overflow-hidden">
                  {[5, 12, 18, 9, 22, 14, 20, 11, 16, 8, 19, 13, 10, 17, 7, 14].map((h, i) => (
                    <span
                      key={i}
                      className={`w-1 rounded-full transition-all duration-200 ${
                        isPlaying ? 'bg-[#075B42] animate-pulse' : 'bg-[#CBD7CA]'
                      }`}
                      style={{
                        height: isPlaying ? `${Math.max(4, (h * (1 + (i % 3) * 0.2)) % 22)}px` : `${h * 0.5}px`,
                        animationDelay: `${i * 60}ms`
                      }}
                    />
                  ))}
                </div>

                {/* Replay Button */}
                <button
                  onClick={() => {
                    humanVoiceService.stop();
                    setTimeout(() => startPlayback(listenMode, listenLang), 100);
                  }}
                  className="p-2 rounded-xl text-[#788A82] hover:text-[#075B42] hover:bg-[#FAF6EC] transition-colors cursor-pointer"
                  title="Replay from start"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Bar & Counter */}
              <div className="flex items-center gap-2 pt-0.5 text-[10px] font-mono text-[#788A82]">
                <span className="w-7">
                  0:{Math.floor(audioProgress) < 10 ? `0${Math.floor(audioProgress)}` : Math.floor(audioProgress)}
                </span>
                <div className="flex-1 h-1.5 bg-[#E8E1D3] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#075B42] transition-all duration-200"
                    style={{ width: `${Math.min(100, (audioProgress / (audioDuration || 22)) * 100)}%` }}
                  />
                </div>
                <span className="w-7 text-right">
                  0:{Math.floor(audioDuration) < 10 ? `0${Math.floor(audioDuration)}` : Math.floor(audioDuration)}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 4 Action Buttons Row */}
        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[#E8E1D3]">
          {/* 1. Refactored Listen Pill */}
          <button
            onClick={() => {
              if (!showPlayerPanel) {
                setShowPlayerPanel(true);
                startPlayback(listenMode, listenLang);
              } else {
                handleToggleAudio();
              }
            }}
            className={`col-span-1 py-2 px-2 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-xs cursor-pointer ${
              isPlaying
                ? 'bg-[#D6A84B] text-[#075B42]'
                : 'bg-[#075B42] text-[#FAF6EC] hover:bg-[#0D7A5A]'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Headphones className="w-3.5 h-3.5 stroke-[2]" />
            )}
            <span className="text-[11px]">{isPlaying ? 'Playing' : 'Listen'}</span>
            {isPlaying && (
              <span className="flex items-center gap-0.5 ml-0.5">
                <span className="w-0.5 h-2 bg-[#075B42] animate-pulse" />
                <span className="w-0.5 h-3 bg-[#075B42] animate-pulse delay-75" />
                <span className="w-0.5 h-1.5 bg-[#075B42] animate-pulse delay-150" />
              </span>
            )}
          </button>

          {/* 2. Meaning (Opens Shloka Details) */}
          <button
            onClick={() => onOpenShlokaDetails ? onOpenShlokaDetails(shloka.id) : onSwitchTab('chapters')}
            className="py-2 px-2 rounded-2xl bg-white border border-[#E8E1D3] text-[#25372F] hover:bg-[#FAF6EC] hover:border-[#075B42] flex items-center justify-center gap-1 text-[11px] font-bold transition-colors shadow-2xs cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#075B42]" />
            <span>Meaning</span>
          </button>

          {/* 3. Life Lesson Drawer */}
          <button
            onClick={() => setShowLifeLesson(!showLifeLesson)}
            className={`py-2 px-2 rounded-2xl border flex items-center justify-center gap-1 text-[11px] font-bold transition-colors shadow-2xs cursor-pointer ${
              showLifeLesson
                ? 'bg-[#E9EFE8] border-[#075B42] text-[#075B42]'
                : 'bg-white border-[#E8E1D3] text-[#25372F] hover:bg-[#FAF6EC]'
            }`}
          >
            <Leaf className="w-3.5 h-3.5 text-emerald-600" />
            <span>Lesson</span>
          </button>

          {/* 4. Share Button */}
          <button
            onClick={handleShare}
            className="py-2 px-2 rounded-2xl bg-white border border-[#E8E1D3] text-[#25372F] hover:bg-[#FAF6EC] flex items-center justify-center gap-1 text-[11px] font-bold transition-colors shadow-2xs cursor-pointer"
            title="Share Shloka"
          >
            {copiedShare ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-[#788A82]" />
            )}
            <span>{copiedShare ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        {/* Expandable Life Lesson Drawer */}
        <AnimatePresence>
          {showLifeLesson && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white rounded-2xl p-4 border border-[#E8E1D3] text-xs space-y-2 mt-2"
            >
              <div className="flex items-center justify-between text-[#075B42] font-bold">
                <span className="flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 text-emerald-600" />
                  Practical Life Lesson: Nishkama Karma
                </span>
                <button
                  onClick={() => setShowLifeLesson(false)}
                  className="p-1 rounded-md hover:bg-slate-100 text-slate-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[#4A5B53] leading-relaxed">
                When anxiety grips your chest before an interview, client presentation, or decision, remember that stress is caused by projecting your mind into an imaginary future. Ground your hands in this moment’s duty.
              </p>
              {language === 'te' ? (
                <div className="p-2.5 rounded-xl bg-[#FAF6EC] border border-[#E8E1D3]">
                  <span className="font-bold text-[#075B42] block text-[10px]">
                    తెలుగు జీవిత పాఠం:
                  </span>
                  <p className="text-[11px] text-[#25372F] mt-0.5 leading-relaxed">
                    {shloka.simpleExplanationTe || shloka.translationTe}
                  </p>
                </div>
              ) : language === 'hi' ? (
                <div className="p-2.5 rounded-xl bg-[#FAF6EC] border border-[#E8E1D3]">
                  <span className="font-bold text-[#075B42] block text-[10px]">
                    दैनिक जीवन सूत्र:
                  </span>
                  <p className="text-[11px] text-[#25372F] mt-0.5 leading-relaxed">
                    {shloka.translationHi}
                  </p>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-[#FAF6EC] border border-[#E8E1D3]">
                  <span className="font-bold text-[#075B42] block text-[10px]">
                    Daily Life Lesson:
                  </span>
                  <p className="text-[11px] text-[#25372F] mt-0.5 leading-relaxed">
                    {shloka.simpleExplanationEn || "When anxiety grips your chest before an interview or decision, ground your hands in this moment’s duty."}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sequential Shloka Track Line - Freely Access Previous & Successive Shlokas */}
      <ShlokaTrackLine
        currentShlokaId={currentShlokaId}
        onSelectShloka={(id) => {
          humanVoiceService.stop();
          setIsPlaying(false);
          setAudioProgress(0);
          setCurrentShlokaId(id);
        }}
        showFullPlayer={true}
      />

      {/* 4 Quick Action Cards in 2x2 Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Read Gita */}
        <button
          onClick={() => onSwitchTab('chapters')}
          className="p-4 rounded-3xl bg-white border border-[#E8E1D3] hover:border-[#075B42]/50 hover:bg-[#FAF6EC] transition-all text-left space-y-2 shadow-2xs group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#E9EFE8] flex items-center justify-center text-[#075B42] group-hover:scale-110 transition-transform">
            <BookOpen className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm text-[#075B42]">
              Read Gita
            </h4>
            <p className="text-[11px] text-[#788A82]">
              18 Chapters • 700 Shlokas
            </p>
          </div>
        </button>

        {/* Ask Gita AI */}
        <button
          onClick={() => onSwitchTab('ask')}
          className="p-4 rounded-3xl bg-white border border-[#E8E1D3] hover:border-[#D6A84B] hover:bg-[#FEF3C7]/40 transition-all text-left space-y-2 shadow-2xs group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#FEF3C7] flex items-center justify-center text-[#853F00] group-hover:scale-110 transition-transform">
            <MessageSquare className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm text-[#853F00]">
              Ask Gita
            </h4>
            <p className="text-[11px] text-[#788A82]">
              AI Voice &amp; Chat Guidance
            </p>
          </div>
        </button>

        {/* My Saves */}
        <button
          onClick={() => onSwitchTab('saves')}
          className="p-4 rounded-3xl bg-white border border-[#E8E1D3] hover:border-[#075B42]/50 hover:bg-[#FAF6EC] transition-all text-left space-y-2 shadow-2xs group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#E9EFE8] flex items-center justify-center text-[#075B42] group-hover:scale-110 transition-transform">
            <Bookmark className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm text-[#075B42]">
              My Saves
            </h4>
            <p className="text-[11px] text-[#788A82]">
              Bookmarked Wisdom
            </p>
          </div>
        </button>

        {/* Daily Reminders */}
        <button
          onClick={onOpenReminders ? onOpenReminders : () => {}}
          className="p-4 rounded-3xl bg-white border border-[#E8E1D3] hover:border-[#075B42]/50 hover:bg-[#FAF6EC] transition-all text-left space-y-2 shadow-2xs group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#E9EFE8] flex items-center justify-center text-[#075B42] group-hover:scale-110 transition-transform">
            <Clock className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm text-[#075B42]">
              Reminders
            </h4>
            <p className="text-[11px] text-[#788A82]">
              Peaceful Shloka Alarms
            </p>
          </div>
        </button>
      </div>

      {/* Continue Your Journey Banner */}
      <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] flex items-center justify-between shadow-2xs">
        <div className="space-y-0.5">
          <span className="text-[10px] font-bold text-[#D6A84B] uppercase tracking-wider block">
            Continue Your Journey
          </span>
          <h4 className="font-serif font-bold text-sm text-[#075B42]">
            Chapter 2: Sāṅkhya Yoga
          </h4>
          <p className="text-[11px] text-[#788A82]">
            Verse 47 of 72 • The Eternal Soul &amp; Duty
          </p>
        </div>

        <button
          onClick={() => onOpenShlokaDetails ? onOpenShlokaDetails('2-47') : onSwitchTab('chapters')}
          className="w-10 h-10 rounded-2xl bg-[#075B42] text-white flex items-center justify-center hover:bg-[#0D7A5A] transition-colors shadow-xs shrink-0 cursor-pointer"
          title="Continue to Shloka Details"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
