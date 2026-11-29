'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Check, 
  Sparkles, 
  Repeat, 
  Headphones, 
  Volume2, 
  RotateCcw,
  FastForward,
  ChevronRight
} from 'lucide-react';
import { FEATURED_SHLOKAS } from '../../data/shlokas';
import { Shloka } from '../../types/gita';
import { humanVoiceService } from '../../lib/humanVoiceService';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedShloka } from '../../lib/shlokaLanguage';

interface ShlokaTrackLineProps {
  shlokas?: Shloka[];
  currentShlokaId?: string;
  onSelectShloka?: (shlokaId: string) => void;
  className?: string;
  showFullPlayer?: boolean;
}

export default function ShlokaTrackLine({
  shlokas = FEATURED_SHLOKAS,
  currentShlokaId = '2-47',
  onSelectShloka,
  className = '',
  showFullPlayer = true
}: ShlokaTrackLineProps) {
  const { listenedShlokas, markShlokaListened } = useAuth();
  const { language } = useLanguage();
  
  // Clean shloka ID
  const cleanCurrentId = (currentShlokaId || '2-47').replace(/^bg-/, '');
  
  const [activeIdx, setActiveIdx] = useState<number>(() => {
    const idx = shlokas.findIndex(s => s.id === cleanCurrentId || s.id === currentShlokaId);
    return idx !== -1 ? idx : 0;
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayNext, setAutoplayNext] = useState(true); // "listen the shlokas one by one"
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(18);
  const [audioMode, setAudioMode] = useState<'chanting' | 'combo'>('combo');
  const [audioLang, setAudioLang] = useState<'en' | 'te' | 'hi'>(language);

  // Auto-sync audio language with app language
  useEffect(() => {
    setAudioLang(language);
  }, [language]);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const currentShloka = shlokas[activeIdx] || shlokas[0];

  // Sync activeIdx if currentShlokaId prop changes externally
  useEffect(() => {
    const idx = shlokas.findIndex(s => s.id === cleanCurrentId || s.id === currentShlokaId);
    if (idx !== -1 && idx !== activeIdx) {
      setActiveIdx(idx);
    }
  }, [currentShlokaId, cleanCurrentId, shlokas]);

  // Subscribe to humanVoiceService
  useEffect(() => {
    const unsub = humanVoiceService.subscribeState((playing) => {
      setIsPlaying(playing);
      if (!playing && audioProgress >= audioDuration - 1) {
        // Track finished! Mark as listened
        if (currentShloka) {
          markShlokaListened(currentShloka.id);
        }
      }
    });
    return () => unsub();
  }, [audioProgress, audioDuration, currentShloka]);

  // Auto-scroll active track node into view
  useEffect(() => {
    if (scrollContainerRef.current) {
      const activeElement = scrollContainerRef.current.querySelector(`[data-track-idx="${activeIdx}"]`);
      if (activeElement) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [activeIdx]);

  // Play a specific shloka by index
  const playTrackAtIndex = (index: number) => {
    if (index < 0 || index >= shlokas.length) return;
    
    setActiveIdx(index);
    const target = shlokas[index];
    if (onSelectShloka) {
      onSelectShloka(target.id);
    }

    setAudioProgress(0);
    setIsPlaying(true);

    const onComplete = () => {
      markShlokaListened(target.id);
      setAudioProgress(0);
      setIsPlaying(false);

      // ONE BY ONE CONTINUOUS PLAYBACK:
      if (autoplayNext && index < shlokas.length - 1) {
        setTimeout(() => {
          playTrackAtIndex(index + 1);
        }, 800);
      }
    };

    const onTimeUpdate = (curr: number, dur: number) => {
      setAudioProgress(curr);
      if (dur) setAudioDuration(dur);
    };

    if (audioMode === 'combo') {
      humanVoiceService.playShlokaCombo(target.id, audioLang, 1.0, onComplete, onTimeUpdate);
    } else {
      humanVoiceService.playShlokaHumanChant(
        target.id,
        target.transliteration || target.shlokaSanskrit,
        1.0,
        onComplete,
        onTimeUpdate
      );
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      humanVoiceService.stop();
      setIsPlaying(false);
    } else {
      playTrackAtIndex(activeIdx);
    }
  };

  const handleNext = () => {
    if (activeIdx < shlokas.length - 1) {
      playTrackAtIndex(activeIdx + 1);
    }
  };

  const handlePrev = () => {
    if (activeIdx > 0) {
      playTrackAtIndex(activeIdx - 1);
    }
  };

  const completedCount = shlokas.filter(s => listenedShlokas.includes(s.id)).length;
  const progressPercent = Math.round((completedCount / shlokas.length) * 100);

  return (
    <div className={`bg-[#FAF6EC] rounded-3xl p-4 sm:p-5 border border-[#D6A84B]/40 shadow-xs space-y-4 ${className}`}>
      {/* Top Header of Track Line: Title & Autoplay Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#853F00]">
            <Sparkles className="w-3.5 h-3.5 text-[#D6A84B]" />
            <span>Sequential Wisdom Track Line</span>
          </div>
          <h3 className="text-sm font-serif font-bold text-[#075B42]">
            Listen Shlokas One-by-One
          </h3>
        </div>

        {/* Autoplay Next Switch (One-by-one auto progression) */}
        <button
          onClick={() => setAutoplayNext(!autoplayNext)}
          className={`px-2.5 py-1 rounded-full border text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            autoplayNext
              ? 'bg-[#075B42] text-white border-[#075B42] shadow-2xs'
              : 'bg-white border-[#E8E1D3] text-[#788A82]'
          }`}
          title="When enabled, automatically plays next shloka when current finishes"
        >
          <FastForward className="w-3 h-3 text-[#D6A84B]" />
          <span>Autoplay Next: {autoplayNext ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Track Line Visual Road Map (Connected nodes with track line) */}
      <div className="relative py-2">
        {/* Horizontal Connecting Base Track Line */}
        <div className="absolute top-5 left-4 right-4 h-1 bg-[#E8E1D3] rounded-full z-0" />
        
        {/* Active Progress Fill on Track Line */}
        <div 
          className="absolute top-5 left-4 h-1 bg-gradient-to-r from-[#075B42] to-[#D6A84B] rounded-full z-0 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(5, ((activeIdx + 1) / shlokas.length) * 100))}%` }}
        />

        {/* Scrollable Track Nodes */}
        <div 
          ref={scrollContainerRef}
          className="relative z-10 flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none px-1"
        >
          {shlokas.map((s, idx) => {
            const isActive = idx === activeIdx;
            const isListened = listenedShlokas.includes(s.id);

            return (
              <button
                key={s.id}
                data-track-idx={idx}
                onClick={() => playTrackAtIndex(idx)}
                className="flex flex-col items-center gap-1 shrink-0 group cursor-pointer focus:outline-none"
                title={`Track ${idx + 1}: Shloka ${s.chapterNumber}.${s.verseNumber}`}
              >
                {/* Node Circle */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-mono text-[11px] font-bold transition-all ${
                    isActive
                      ? 'bg-[#075B42] text-white ring-4 ring-[#D6A84B]/50 shadow-md scale-110'
                      : isListened
                      ? 'bg-[#DCFCE7] text-[#075B42] border-2 border-[#075B42] shadow-2xs'
                      : 'bg-white text-[#788A82] border-2 border-[#E8E1D3] group-hover:border-[#075B42]'
                  }`}
                >
                  {isActive && isPlaying ? (
                    /* Animated mini equalizer bars */
                    <div className="flex items-end gap-0.5 h-3">
                      <span className="w-0.5 bg-[#D6A84B] animate-pulse h-2.5 rounded-full" />
                      <span className="w-0.5 bg-white animate-pulse h-3.5 rounded-full" />
                      <span className="w-0.5 bg-[#D6A84B] animate-pulse h-2 rounded-full" />
                    </div>
                  ) : isListened ? (
                    <Check className="w-4 h-4 text-[#075B42] stroke-[2.5]" />
                  ) : (
                    <span>{s.verseNumber}</span>
                  )}
                </div>

                {/* Track Label under node */}
                <span
                  className={`text-[9.5px] font-mono whitespace-nowrap transition-colors ${
                    isActive ? 'font-bold text-[#075B42]' : 'text-[#788A82]'
                  }`}
                >
                  {s.chapterNumber}.{s.verseNumber}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Track Highlight Banner */}
      <div className="bg-white rounded-2xl p-3.5 border border-[#E8E1D3] shadow-2xs space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#853F00] font-mono text-[10px] font-bold">
              Track {activeIdx + 1} of {shlokas.length}
            </span>
            <span className="font-serif font-bold text-[#075B42]">
              BG {currentShloka.chapterNumber}.{currentShloka.verseNumber}
            </span>
          </div>

          <span className="text-[10px] font-mono text-[#788A82]">
            {completedCount} / {shlokas.length} Listened ({progressPercent}%)
          </span>
        </div>

        {/* Shloka Text snippet in selected language */}
        <p className="font-serif text-xs sm:text-sm font-bold text-[#075B42] line-clamp-1 italic">
          &ldquo;{getLocalizedShloka(currentShloka, language).verseText.split('\n')[0]}&rdquo;
        </p>

        {/* Translation snippet in selected language */}
        <p className="text-[11px] text-[#4A5B53] line-clamp-1">
          {getLocalizedShloka(currentShloka, language).translation}
        </p>

        {/* Scrubber Track Line (Time & Slider) */}
        {showFullPlayer && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-[#788A82] w-7">
                0:{Math.floor(audioProgress) < 10 ? `0${Math.floor(audioProgress)}` : Math.floor(audioProgress)}
              </span>

              {/* Seekable Track Line Slider */}
              <input
                type="range"
                min="0"
                max={audioDuration || 18}
                step="0.1"
                value={audioProgress}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setAudioProgress(val);
                  humanVoiceService.seekTo(val);
                }}
                className="flex-1 h-1.5 bg-[#E8E1D3] rounded-lg appearance-none cursor-pointer accent-[#075B42]"
              />

              <span className="text-[10px] font-mono text-[#788A82] w-7 text-right">
                0:{Math.floor(audioDuration) < 10 ? `0${Math.floor(audioDuration)}` : Math.floor(audioDuration)}
              </span>
            </div>

            {/* Playback Controls (Previous, Play/Pause, Next, Mode, Language) */}
            <div className="flex items-center justify-between pt-1">
              {/* Previous / Play / Next */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrev}
                  disabled={activeIdx === 0}
                  className="p-1.5 rounded-full hover:bg-[#FAF6EC] text-[#075B42] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  title="Previous Shloka in Track Line"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  onClick={handleTogglePlay}
                  className="w-9 h-9 rounded-full bg-[#075B42] text-white flex items-center justify-center hover:bg-[#0D7A5A] transition-colors shadow-xs cursor-pointer"
                  title={isPlaying ? 'Pause' : 'Play Shloka'}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 stroke-[2.2]" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  onClick={handleNext}
                  disabled={activeIdx === shlokas.length - 1}
                  className="p-1.5 rounded-full hover:bg-[#FAF6EC] text-[#075B42] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  title="Next Shloka in Track Line"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              {/* Mode Toggle (Chant vs Chant+Meaning) */}
              <div className="flex bg-[#FAF6EC] p-0.5 rounded-xl border border-[#E8E1D3] text-[10px] font-bold">
                <button
                  onClick={() => setAudioMode('combo')}
                  className={`px-2 py-0.5 rounded-lg transition-all ${
                    audioMode === 'combo' ? 'bg-[#075B42] text-white' : 'text-[#788A82]'
                  }`}
                >
                  Combo
                </button>
                <button
                  onClick={() => setAudioMode('chanting')}
                  className={`px-2 py-0.5 rounded-lg transition-all ${
                    audioMode === 'chanting' ? 'bg-[#075B42] text-white' : 'text-[#788A82]'
                  }`}
                >
                  Chant
                </button>
              </div>

              {/* Language Pills for Meaning */}
              {audioMode === 'combo' && (
                <div className="flex gap-1 text-[10px] font-bold">
                  {(['te', 'hi', 'en'] as const).map(l => (
                    <button
                      key={l}
                      onClick={() => setAudioLang(l)}
                      className={`px-1.5 py-0.5 rounded-md transition-all ${
                        audioLang === l ? 'bg-[#D6A84B] text-[#075B42]' : 'text-[#788A82] hover:bg-slate-100'
                      }`}
                    >
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
