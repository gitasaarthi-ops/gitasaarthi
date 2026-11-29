'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Headphones, 
  Share2, 
  Bookmark, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  BookOpen, 
  Layers, 
  MessageSquare, 
  Target, 
  Lightbulb, 
  Check, 
  Leaf, 
  Scale, 
  Sparkles,
  RotateCcw,
  Volume2
} from 'lucide-react';
import { FEATURED_SHLOKAS } from '../../../data/shlokas';
import { GITA_CHAPTERS } from '../../../data/chapters';
import { SHLOKA_AUDIO_REGISTRY } from '../../../data/shlokaAudioTimings';
import { Shloka } from '../../../types/gita';
import GitaSaarthiLogo from '../../common/GitaSaarthiLogo';
import { LotusIcon, PeacockFeatherIcon } from '../../common/SacredIcons';
import { humanVoiceService } from '../../../lib/humanVoiceService';
import ShlokaTrackLine from '../../common/ShlokaTrackLine';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '../../../context/LanguageContext';
import { getLocalizedShloka, getLocalizedChapter } from '../../../lib/shlokaLanguage';

interface ShlokaDetailsScreenProps {
  initialShlokaId?: string;
  onBack?: () => void;
  onNavigateToInsight?: (insightKey: string) => void;
}

export default function ShlokaDetailsScreen({
  initialShlokaId = '2-47',
  onBack,
  onNavigateToInsight
}: ShlokaDetailsScreenProps) {
  const { markShlokaListened } = useAuth();
  const { language } = useLanguage();
  // Normalize shloka ID (strip bg- prefix if needed)
  const normalizedId = initialShlokaId.replace(/^bg-/, '');
  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    const idx = FEATURED_SHLOKAS.findIndex(s => s.id === normalizedId || s.id === initialShlokaId);
    return idx !== -1 ? idx : 1; // Default to 2-47
  });

  const [activeTab, setActiveTab] = useState<'meaning' | 'words' | 'commentary' | 'application'>('meaning');
  const [audioMode, setAudioMode] = useState<'chanting' | 'explanation'>('chanting');
  const [explanationLang, setExplanationLang] = useState<'te' | 'hi' | 'en'>(language);
  const [scriptMode, setScriptMode] = useState<'sanskrit' | 'telugu'>(language === 'te' ? 'telugu' : 'sanskrit');
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(18);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [isLooping, setIsLooping] = useState(false);

  const shloka: Shloka = FEATURED_SHLOKAS[currentIdx] || FEATURED_SHLOKAS[0];
  const chapter = GITA_CHAPTERS.find(c => c.number === shloka.chapterNumber) || GITA_CHAPTERS[1];
  const totalVersesInChapter = chapter.verseCount || 72;

  const localizedShloka = getLocalizedShloka(shloka, language);
  const localizedChapter = getLocalizedChapter(chapter, language);

  // Auto-sync scriptMode and explanationLang when app language changes
  useEffect(() => {
    if (language === 'te') {
      setScriptMode('telugu');
      setExplanationLang('te');
    } else if (language === 'hi') {
      setScriptMode('sanskrit');
      setExplanationLang('hi');
    } else {
      setScriptMode('sanskrit');
      setExplanationLang('en');
    }
  }, [language]);

  // Retrieve line timing synchronization metadata
  const timingData = SHLOKA_AUDIO_REGISTRY[shloka.id] || {
    shlokaId: shloka.id,
    duration: 18.0,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: `/audio/shlokas/bg-${shloka.id}.mp3`,
    lines: shloka.shlokaSanskrit.split('\n').map((line, idx) => ({
      lineIndex: idx,
      sanskrit: line,
      telugu: (shloka.shlokaTelugu.split('\n')[idx] || line),
      transliteration: (shloka.transliteration.split('\n')[idx] || line),
      startTime: idx * 7.5,
      endTime: (idx + 1) * 7.5
    }))
  };

  // Determine active synchronized verse line based on currentTime
  const activeLineIndex = timingData.lines.findIndex(
    line => currentTime >= line.startTime && currentTime < line.endTime
  );

  // Global audio listener subscription
  useEffect(() => {
    const unsubscribe = humanVoiceService.subscribeState((playing) => {
      setIsPlaying(playing);
    });
    return () => {
      unsubscribe();
      humanVoiceService.stop();
    };
  }, []);

  // Stop audio on verse switch
  const handleNextVerse = () => {
    if (currentIdx < FEATURED_SHLOKAS.length - 1) {
      stopAudio();
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrevVerse = () => {
    if (currentIdx > 0) {
      stopAudio();
      setCurrentIdx(currentIdx - 1);
    }
  };

  const stopAudio = () => {
    humanVoiceService.stop();
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const playExplanationInLang = (lang: 'te' | 'hi' | 'en') => {
    const rawText = lang === 'te'
      ? (shloka.simpleExplanationTe || shloka.translationTe)
      : lang === 'hi'
      ? shloka.translationHi
      : (shloka.simpleExplanationEn || shloka.translationEn);

    const textToSpeak = (rawText || '')
      .replace(/\(गीता प्रेस गोरखपुर\)/g, '')
      .replace(/\(Gita Press\)/g, '')
      .trim();

    setIsPlaying(true);
    humanVoiceService.playExplanation(
      textToSpeak,
      lang,
      playbackSpeed,
      () => {
        setIsPlaying(false);
        setCurrentTime(0);
      },
      (curr, dur) => {
        setCurrentTime(curr);
        if (dur) setDuration(dur);
      },
      shloka.id
    );
  };

  // Toggle Human Chanting vs Explanation
  const togglePlayAudio = () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    if (audioMode === 'chanting') {
      setIsPlaying(true);
      humanVoiceService.playShlokaHumanChant(
        shloka.id,
        shloka.transliteration || shloka.shlokaSanskrit,
        playbackSpeed,
        () => {
          markShlokaListened(shloka.id);
          if (isLooping) {
            togglePlayAudio();
          } else {
            setIsPlaying(false);
            setCurrentTime(0);
          }
        },
        (curr, dur) => {
          setCurrentTime(curr);
          if (dur) setDuration(dur);
        }
      );
    } else {
      playExplanationInLang(explanationLang);
    }
  };

  const handleSeekLine = (startTime: number) => {
    setCurrentTime(startTime);
    humanVoiceService.seekTo(startTime);
    if (!isPlaying && audioMode === 'chanting') {
      togglePlayAudio();
    }
  };

  const toggleSpeed = () => {
    const nextSpeed = playbackSpeed === 1 ? 1.25 : playbackSpeed === 1.25 ? 1.5 : 1;
    setPlaybackSpeed(nextSpeed);
    if (isPlaying) {
      // Re-trigger with new speed
      humanVoiceService.stop();
      setTimeout(togglePlayAudio, 100);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(
        `Bhagavad Gita ${shloka.chapterNumber}.${shloka.verseNumber} (${localizedChapter.name})\n\n"${localizedShloka.verseText}"\n\nMeaning: ${localizedShloka.translation}\n\nVia GitaSaarthi.`
      );
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-[#FAF8F5] text-[#25372F] pb-24 font-sans">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#075B42] text-[#FAF6EC] px-4 py-2.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={() => {
                stopAudio();
                onBack();
              }}
              className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2]" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <LotusIcon size={20} color="#D6A84B" />
            <span className="font-serif font-bold text-sm tracking-tight text-[#FAF6EC]">
              GitaSaarthi
            </span>
          </div>
        </div>

        {/* Right Actions: Audio mode indicator, Share, Bookmark */}
        <div className="flex items-center gap-2 text-white">
          <button
            onClick={togglePlayAudio}
            className={`p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer ${
              isPlaying ? 'bg-[#D6A84B] text-[#075B42]' : ''
            }`}
            title="Listen"
          >
            <Headphones className="w-4 h-4 stroke-[2]" />
          </button>
          <button
            onClick={handleShare}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            title="Share"
          >
            {copiedShare ? <Check className="w-4 h-4 text-emerald-300" /> : <Share2 className="w-4 h-4 stroke-[2]" />}
          </button>
          <button
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer ${
              isBookmarked ? 'text-[#D6A84B]' : ''
            }`}
            title="Bookmark"
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#D6A84B]' : ''}`} />
          </button>
        </div>
      </header>

      {/* Chapter & Verse Hero Header with Chariot Landscape */}
      <div className="relative p-5 bg-gradient-to-b from-[#FAF6EC] to-[#FAF8F5] border-b border-[#E8E1D3] space-y-2">
        <div className="text-center space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#788A82]">
            {language === 'te' ? `అధ్యాయం ${shloka.chapterNumber}` : `Chapter ${shloka.chapterNumber}`}
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-[#075B42] leading-tight">
            {localizedChapter.name} {localizedChapter.subName ? `(${localizedChapter.subName})` : ''}
          </h2>
          <p className="text-xs font-medium text-[#4A5B53]">
            {localizedChapter.summary}
          </p>
        </div>

        {/* Verse Navigator Pill (< Verse 47 of 72 >) */}
        <div className="flex justify-center pt-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E8E1D3] shadow-2xs text-xs font-semibold text-[#25372F]">
            <button
              onClick={handlePrevVerse}
              disabled={currentIdx === 0}
              className="p-1 rounded-full hover:bg-[#FAF6EC] text-[#075B42] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Previous Shloka (<)"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
            </button>
            <span className="font-mono text-[11px] font-bold text-[#075B42] px-1">
              BG {shloka.chapterNumber}.{shloka.verseNumber} • Track {currentIdx + 1}/{FEATURED_SHLOKAS.length}
            </span>
            <button
              onClick={handleNextVerse}
              disabled={currentIdx === FEATURED_SHLOKAS.length - 1}
              className="p-1 rounded-full hover:bg-[#FAF6EC] text-[#075B42] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Successive Shloka (>)"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        </div>

        {/* Shloka Track Line */}
        <div className="pt-2">
          <ShlokaTrackLine
            currentShlokaId={shloka.id}
            onSelectShloka={(id) => {
              const idx = FEATURED_SHLOKAS.findIndex(s => s.id === id);
              if (idx !== -1) {
                stopAudio();
                setCurrentIdx(idx);
              }
            }}
            showFullPlayer={false}
          />
        </div>
      </div>

      <main className="px-4 py-4 space-y-4 flex-1">
        {/* Sacred Shloka Card with Synchronized Line Highlighting */}
        <div className="relative bg-[#FAF6EC] rounded-3xl p-5 border border-[#D6A84B]/40 shadow-xs space-y-4">
          {/* Golden ornamental corner brackets */}
          <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#D6A84B]" />
          <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#D6A84B]" />
          <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-[#D6A84B]" />
          <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-[#D6A84B]" />

          {/* Top Row: Script Selector & Chanter Badge */}
          <div className="flex items-center justify-between">
            <div className="flex bg-white/80 p-0.5 rounded-xl border border-[#E8E1D3] text-[10px] font-bold">
              <button
                onClick={() => setScriptMode('sanskrit')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  scriptMode === 'sanskrit' ? 'bg-[#075B42] text-white shadow-xs' : 'text-[#788A82]'
                }`}
              >
                संस्कृतम्
              </button>
              <button
                onClick={() => setScriptMode('telugu')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  scriptMode === 'telugu' ? 'bg-[#075B42] text-white shadow-xs' : 'text-[#788A82]'
                }`}
              >
                తెలుగు
              </button>
            </div>

            <div className="flex items-center gap-1 text-[10px] font-medium text-[#853F00] bg-[#FEF3C7] px-2.5 py-0.5 rounded-full border border-[#FDE68A]">
              <LotusIcon size={12} color="#853F00" />
              <span>{timingData.chanterName}</span>
            </div>
          </div>

          {/* Synchronized Verse Lines with Real-Time Vocal Tracking */}
          <div className="py-2 space-y-2 text-center">
            {timingData.lines.map((line, idx) => {
              const isCurrentLine = isPlaying && audioMode === 'chanting' && activeLineIndex === idx;
              const displayText = scriptMode === 'sanskrit' ? line.sanskrit : line.telugu;

              return (
                <div
                  key={idx}
                  onClick={() => handleSeekLine(line.startTime)}
                  className={`p-2.5 rounded-2xl transition-all duration-300 cursor-pointer ${
                    isCurrentLine
                      ? 'bg-[#FEF3C7] border border-[#FDE68A] text-[#075B42] shadow-xs scale-[1.02]'
                      : 'hover:bg-white/60 text-[#25372F]'
                  }`}
                  title="Click to jump to this line"
                >
                  <p className="font-serif text-base sm:text-lg font-bold leading-relaxed tracking-wide">
                    {displayText}
                  </p>
                  {isCurrentLine && (
                    <div className="flex items-center justify-center gap-1 mt-1 text-[9px] font-mono text-[#853F00]">
                      <Sparkles className="w-3 h-3 text-[#D6A84B]" />
                      <span>Chanting now • Tap to repeat line</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Dual-Mode Audio Switcher: Human Chanting vs. Natural Explanation */}
          <div className="flex bg-[#E9EFE8] p-1 rounded-2xl border border-[#CBD7CA] text-xs font-bold">
            <button
              onClick={() => {
                if (audioMode !== 'chanting') {
                  stopAudio();
                  setAudioMode('chanting');
                }
              }}
              className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                audioMode === 'chanting'
                  ? 'bg-[#075B42] text-white shadow-xs'
                  : 'text-[#4A5B53] hover:text-[#075B42]'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 stroke-[2]" />
              <span>Chanting (మానవ గానం)</span>
            </button>
            <button
              onClick={() => {
                if (audioMode !== 'explanation') {
                  stopAudio();
                  setAudioMode('explanation');
                }
              }}
              className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                audioMode === 'explanation'
                  ? 'bg-[#075B42] text-white shadow-xs'
                  : 'text-[#4A5B53] hover:text-[#075B42]'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 stroke-[2]" />
              <span>Explanation (వివరణ)</span>
            </button>
          </div>

          {/* Explanation Language Bar (when explanation mode is active) */}
          {audioMode === 'explanation' && (
            <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#E8E1D3]">
              <span className="text-[11px] font-bold text-[#075B42]">Select Voice Language:</span>
              <div className="flex gap-1 text-[10px] font-bold">
                {[
                  { id: 'te', label: 'తెలుగు' },
                  { id: 'hi', label: 'हिंदी' },
                  { id: 'en', label: 'English' }
                ].map(l => (
                  <button
                    key={l.id}
                    onClick={() => {
                      const wasPlaying = isPlaying;
                      stopAudio();
                      const nextLang = l.id as 'te' | 'hi' | 'en';
                      setExplanationLang(nextLang);
                      if (wasPlaying) {
                        setTimeout(() => {
                          playExplanationInLang(nextLang);
                        }, 50);
                      }
                    }}
                    className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                      explanationLang === l.id
                        ? 'bg-[#D6A84B] text-[#075B42] font-extrabold shadow-2xs'
                        : 'bg-[#FAF6EC] text-[#4A5B53] hover:text-[#075B42]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Master Audio Playback Controls */}
          <div className="p-3 rounded-2xl bg-white border border-[#E8E1D3] space-y-2 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              {/* Play / Pause Round Button */}
              <button
                onClick={togglePlayAudio}
                className="w-10 h-10 rounded-full bg-[#075B42] text-white flex items-center justify-center hover:bg-[#0D7A5A] transition-colors shadow-xs shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 stroke-[2.2]" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>

              {/* Animated Waveform Bars */}
              <div className="flex-1 flex items-center justify-center gap-0.5 h-7 px-1 overflow-hidden">
                {[4, 10, 16, 8, 20, 14, 22, 12, 18, 9, 21, 15, 11, 19, 13, 23, 10, 16, 7, 14, 6, 11].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all duration-200 ${
                      isPlaying ? 'bg-[#075B42] animate-pulse' : 'bg-[#CBD7CA]'
                    }`}
                    style={{
                      height: isPlaying ? `${Math.max(4, (h * (1 + (i % 3) * 0.2)) % 24)}px` : `${h}px`,
                      animationDelay: `${i * 50}ms`
                    }}
                  />
                ))}
              </div>

              {/* Loop Chanting Button */}
              <button
                onClick={() => setIsLooping(!isLooping)}
                className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                  isLooping ? 'bg-[#FEF3C7] border-[#D6A84B] text-[#853F00]' : 'border-transparent text-[#788A82]'
                }`}
                title="Continuous Chanting Loop"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Speed Toggle Pill */}
              <button
                onClick={toggleSpeed}
                className="px-2 py-1 rounded-xl bg-[#FAF6EC] border border-[#E8E1D3] text-[10px] font-bold text-[#853F00] hover:bg-[#FEF3C7] transition-colors cursor-pointer"
              >
                {playbackSpeed}x
              </button>
            </div>

            {/* Progress Bar & Time */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] font-mono text-[#788A82] w-8">
                0:{Math.floor(currentTime) < 10 ? `0${Math.floor(currentTime)}` : Math.floor(currentTime)}
              </span>
              <input
                type="range"
                min="0"
                max={duration || 18}
                step="0.1"
                value={currentTime}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setCurrentTime(val);
                  humanVoiceService.seekTo(val);
                }}
                className="flex-1 h-1.5 bg-[#E8E1D3] rounded-lg appearance-none cursor-pointer accent-[#075B42]"
              />
              <span className="text-[10px] font-mono text-[#788A82] w-8 text-right">
                0:{Math.floor(duration) < 10 ? `0${Math.floor(duration)}` : Math.floor(duration)}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Navigation Pill Tabs (Meaning, Word-by-Word, Commentary, Life Application) */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-white rounded-2xl border border-[#E8E1D3]">
          {[
            { id: 'meaning', label: 'Meaning', icon: BookOpen },
            { id: 'words', label: 'Word-by-Word', icon: Layers },
            { id: 'commentary', label: 'Commentary', icon: MessageSquare },
            { id: 'application', label: 'Life Application', icon: Target },
          ].map(tab => {
            const isSelected = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 rounded-xl text-[10px] font-bold flex flex-col sm:flex-row items-center justify-center gap-1 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#075B42] text-white shadow-xs'
                    : 'text-[#788A82] hover:text-[#075B42]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 stroke-[2]" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Detail Panels */}
        <div className="bg-[#FAF6EC] rounded-3xl p-5 border border-[#E8E1D3] shadow-xs space-y-4 relative overflow-hidden">
          {activeTab === 'meaning' && (
            <>
              {/* Primary Translation in Selected Language */}
              <div className="flex gap-2 relative">
                <span className="font-serif text-2xl font-bold text-[#D6A84B] leading-none shrink-0 select-none">
                  “
                </span>
                <p className="text-xs sm:text-sm text-[#25372F] font-medium leading-relaxed italic pr-12">
                  {localizedShloka.translation}
                </p>

                {/* Peacock Feather decorative accent */}
                <div className="absolute right-0 bottom-0 opacity-80 pointer-events-none">
                  <PeacockFeatherIcon size={32} />
                </div>
              </div>

              {/* Key Takeaway Callout Box */}
              <div className="p-3.5 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#853F00]">
                  <Lightbulb className="w-4 h-4 text-[#D97706] stroke-[2]" />
                  <span>
                    {language === 'te' ? 'జీవన సారాంశం (Key Takeaway)' : language === 'hi' ? 'मुख्य सूत्र (Key Takeaway)' : 'Key Takeaway'}
                  </span>
                </div>
                <p className="text-xs text-[#713F12] leading-relaxed font-medium">
                  {language === 'te'
                    ? (shloka.simpleExplanationTe || "ఫలితంపై ఆందోళన చెందకుండా కర్తవ్యాన్ని నిష్కామంగా ఆచరించండి.")
                    : language === 'hi'
                    ? (shloka.translationHi)
                    : (shloka.simpleExplanationEn || "Focus on doing the right action with sincerity, without worrying about the results.")}
                </p>
              </div>

              {/* Classical / Companion Translations */}
              {language !== 'te' && shloka.translationTe && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8E1D3]">
                  <span className="font-bold text-[#075B42] block text-[11px] mb-1">
                    తెలుగు తాత్పర్యం (Telugu Translation):
                  </span>
                  <p className="text-xs text-[#4A5B53] leading-relaxed">
                    {shloka.translationTe}
                  </p>
                  {shloka.simpleExplanationTe && (
                    <p className="text-[11px] text-[#075B42] mt-1 font-medium">
                      సరళ వివరణ: {shloka.simpleExplanationTe}
                    </p>
                  )}
                </div>
              )}

              {language !== 'hi' && shloka.translationHi && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8E1D3]">
                  <span className="font-bold text-[#075B42] block text-[11px] mb-1">
                    हिंदी अनुवाद (Gita Press Gorakhpur):
                  </span>
                  <p className="text-xs text-[#4A5B53] leading-relaxed">
                    {shloka.translationHi}
                  </p>
                </div>
              )}

              {language !== 'en' && shloka.translationEn && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8E1D3]">
                  <span className="font-bold text-[#075B42] block text-[11px] mb-1">
                    English Translation:
                  </span>
                  <p className="text-xs text-[#4A5B53] leading-relaxed italic">
                    {shloka.translationEn}
                  </p>
                </div>
              )}
            </>
          )}

          {activeTab === 'words' && (
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6A84B] block">
                Sanskrit Word Breakdown
              </span>
              <div className="space-y-1.5">
                {shloka.wordMeanings && shloka.wordMeanings.length > 0 ? (
                  shloka.wordMeanings.map((w, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#E8E1D3] text-xs"
                    >
                      <span className="font-serif font-bold text-[#075B42]">{w.sanskrit}</span>
                      <span className="text-[11px] text-[#4A5B53]">{w.meaningTe || w.meaningEn || w.meaning}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#788A82]">Word-by-word analysis loaded from repository.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'commentary' && (
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6A84B] block">
                Mind &amp; Peace Commentary
              </span>
              <p className="text-xs sm:text-sm text-[#25372F] leading-relaxed">
                {shloka.lifeLayers?.mindAndPeace || shloka.simpleExplanationEn || "When consciousness becomes anchored in duty rather than ego, psychological friction dissolves."}
              </p>
            </div>
          )}

          {activeTab === 'application' && (
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6A84B] block">
                Kurukshetra to Modern Battlefield
              </span>
              <p className="text-xs sm:text-sm text-[#25372F] leading-relaxed">
                {shloka.lifeLayers?.workAndDuty || "In boardrooms, creative sprints, or family care, treat the endeavor as pure devotion. Detach yourself from applause or criticism."}
              </p>
            </div>
          )}
        </div>

        {/* Related Insights Section */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#075B42]">
            <Leaf className="w-4 h-4 text-emerald-600 stroke-[2]" />
            <span>Related Insights</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { title: 'Detachment from Results', icon: Target },
              { title: 'The Spirit of Karma Yoga', icon: Scale },
              { title: 'Work with Equanimity', icon: Sparkles }
            ].map((insight, i) => {
              const Icon = insight.icon;
              return (
                <button
                  key={i}
                  onClick={() => onNavigateToInsight ? onNavigateToInsight(insight.title) : null}
                  className="p-3 rounded-2xl bg-white border border-[#E8E1D3] text-left flex items-center justify-between hover:border-[#075B42] hover:bg-[#FAF6EC] transition-all shadow-2xs group cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-[#E9EFE8] flex items-center justify-center text-[#075B42] group-hover:scale-105 transition-transform">
                      <Icon className="w-3.5 h-3.5 stroke-[2]" />
                    </div>
                    <span className="text-[11px] font-bold text-[#25372F] leading-tight">
                      {insight.title}
                    </span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[#788A82] group-hover:translate-x-0.5 transition-transform" />
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
