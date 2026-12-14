'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Sparkles, ArrowRight, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface WelcomeSplashProps {
  durationSeconds?: number;
  onComplete?: () => void;
}

export default function WelcomeSplash({
  durationSeconds = 10,
  onComplete,
}: WelcomeSplashProps) {
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [isPlayingAudio, setIsPlayingAudio] = useState(true);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { language } = useLanguage();

  // Lock body scroll while splash screen is active
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Initialize and handle welcome audio playback using project's 'welcome.mp3'
  useEffect(() => {
    const audio = new Audio('/welcome.mp3');
    audio.preload = 'auto';
    audio.volume = 0.95;
    audio.autoplay = true;
    audioRef.current = audio;

    // Fallback to .mpeg or .wav if needed
    audio.onerror = () => {
      if (!audio.src.includes('welcome.mpeg')) {
        audio.src = '/welcome.mpeg';
        audio.load();
        audio.play().then(() => setIsPlayingAudio(true)).catch(() => {});
      } else if (!audio.src.includes('welcome.wav')) {
        audio.src = '/welcome.wav';
        audio.load();
        audio.play().then(() => setIsPlayingAudio(true)).catch(() => {});
      }
    };

    // Attempt autoplay immediately with sound ON by default
    const startAudio = () => {
      audio
        .play()
        .then(() => {
          setIsPlayingAudio(true);
          setNeedsGesture(false);
        })
        .catch(() => {
          // If browser policy defers autoplay until user interaction, mark needsGesture
          setIsPlayingAudio(false);
          setNeedsGesture(true);
        });
    };

    startAudio();

    // Trigger audio on first gesture anywhere on screen
    const handleFirstGesture = () => {
      if (audioRef.current && audioRef.current.paused) {
        audioRef.current
          .play()
          .then(() => {
            setIsPlayingAudio(true);
            setNeedsGesture(false);
          })
          .catch(() => {});
      }
      cleanupListeners();
    };

    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('click', handleFirstGesture, { once: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });

    return () => {
      cleanupListeners();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Countdown timer
  useEffect(() => {
    if (secondsLeft <= 0) {
      handleClose();
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const toggleSound = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!audioRef.current) return;

    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlayingAudio(true);
          setNeedsGesture(false);
        })
        .catch(() => {});
    }
  };

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);

    // Fade out audio gently over 400ms
    if (audioRef.current) {
      const currentVol = audioRef.current.volume;
      const steps = 8;
      let count = 0;
      const fadeInterval = setInterval(() => {
        count++;
        if (audioRef.current && count < steps) {
          audioRef.current.volume = Math.max(0, currentVol * (1 - count / steps));
        } else {
          clearInterval(fadeInterval);
          if (audioRef.current) {
            audioRef.current.pause();
          }
        }
      }, 40);
    }

    setTimeout(() => {
      if (onComplete) onComplete();
    }, 500);
  };

  const progressPercent = Math.min(
    100,
    Math.round(((durationSeconds - secondsLeft) / durationSeconds) * 100)
  );

  return (
    <div
      id="gita-welcome-splash"
      className={`fixed inset-0 z-[999999] flex items-center justify-center bg-[#16221D]/80 backdrop-blur-md transition-all duration-500 ${
        isClosing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* App Container matching MobileAppShell dimensions with Theme UI */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative w-full max-w-md h-full sm:h-[860px] sm:max-h-[94vh] sm:rounded-3xl shadow-2xl border-x sm:border border-[#E8E1D3] overflow-hidden bg-[#FAF6EC] flex flex-col justify-between select-none"
      >
        {/* Background Divine Artwork - splash_mockup.jpg */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/splash_mockup.jpg"
            alt="GitaSaarthi Divine Splash Screen"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 448px"
            className="object-cover object-top select-none pointer-events-none"
          />
          {/* Subtle gradient vignette to blend top and bottom UI controls perfectly */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#FAF8F5]/80 via-[#FAF8F5]/30 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#16221D]/90 via-[#16221D]/40 to-transparent pointer-events-none" />
        </div>

        {/* Ambient Top Shimmer Ray across the emblem */}
        <motion.div
          animate={{
            x: ['-120%', '160%'],
          }}
          transition={{
            repeat: Infinity,
            duration: 3,
            ease: 'easeInOut',
            repeatDelay: 2,
          }}
          className="absolute top-16 left-0 w-1/2 h-40 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent transform -skew-x-25 pointer-events-none z-10"
        />

        {/* Top Header Bar */}
        <header className="relative z-20 px-4 pt-4 sm:pt-5 flex items-center justify-between">
          {/* Sacred Mantra Pill */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F5]/90 border border-[#D6A84B]/40 shadow-xs backdrop-blur-xs"
          >
            <Sparkles className="w-3 h-3 text-[#D6A84B]" />
            <span className="text-[10.5px] font-serif font-bold text-[#075B42] tracking-wider">
              ॐ श्री परमात्मने नमः
            </span>
          </motion.div>

          {/* Right Action Controls: Sound Toggle & Skip */}
          <div className="flex items-center gap-2">
            {/* Audio Toggle Pill */}
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              onClick={toggleSound}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md transition-all cursor-pointer ${
                isPlayingAudio
                  ? 'bg-[#075B42] text-white border-[#D6A84B]/60 shadow-[0_2px_8px_rgba(7,91,66,0.3)]'
                  : 'bg-white/80 border-[#E8E1D3] text-[#4A5B53] hover:text-[#075B42]'
              }`}
              title={isPlayingAudio ? 'Mute Sacred Audio' : 'Play Sacred Audio'}
            >
              {isPlayingAudio ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#D6A84B]" />
                  {/* Visualizer Waves */}
                  <div className="flex items-end gap-0.5 h-3">
                    <motion.span
                      animate={{ height: ['35%', '100%', '50%'] }}
                      transition={{ repeat: Infinity, duration: 0.6, ease: 'easeInOut' }}
                      className="w-0.5 bg-[#D6A84B] rounded-full"
                    />
                    <motion.span
                      animate={{ height: ['70%', '25%', '90%'] }}
                      transition={{ repeat: Infinity, duration: 0.8, ease: 'easeInOut' }}
                      className="w-0.5 bg-amber-200 rounded-full"
                    />
                    <motion.span
                      animate={{ height: ['40%', '85%', '30%'] }}
                      transition={{ repeat: Infinity, duration: 0.5, ease: 'easeInOut' }}
                      className="w-0.5 bg-[#D6A84B] rounded-full"
                    />
                  </div>
                  <span className="text-[10px] text-amber-100 font-medium">Chant</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#788A82]" />
                  <span className="text-[10px] text-[#4A5B53]">Chant Off</span>
                </>
              )}
            </motion.button>

            {/* Skip Button */}
            <motion.button
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              onClick={handleClose}
              className="px-3 py-1.5 rounded-full bg-[#FAF8F5]/90 hover:bg-[#FAF8F5] border border-[#E8E1D3] text-[#075B42] hover:text-[#0D7A5A] text-xs font-bold flex items-center gap-1 backdrop-blur-md shadow-xs transition-all hover:scale-102 active:scale-98 cursor-pointer"
            >
              <span>Skip</span>
              <ArrowRight className="w-3 h-3 text-[#D6A84B]" />
            </motion.button>
          </div>
        </header>

        {/* Center Branded Logo Showcase & Tap Area (User can tap artwork to enter immediately) */}
        <div
          className="flex-1 cursor-pointer z-10 flex flex-col items-center justify-center px-6"
          onClick={handleClose}
          title="Tap anywhere to enter GitaSaarthi"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="relative flex flex-col items-center"
          >
            {/* Radiant golden halo behind logo */}
            <motion.div
              animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.75, 0.45] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
              className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[#D6A84B]/40 via-amber-200/30 to-[#075B42]/30 blur-xl pointer-events-none"
            />
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[2rem] p-1 bg-gradient-to-b from-[#D6A84B]/80 to-[#075B42]/60 shadow-[0_12px_40px_rgba(7,91,66,0.45)]"
            >
              <img
                src="/images/app_logo.png"
                alt="GitaSaarthi App Logo"
                className="w-full h-full object-contain rounded-[1.8rem]"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Interactive Loading & Enter Area */}
        <footer className="relative z-20 px-5 pb-6 pt-2 flex flex-col items-center gap-3">
          {/* Animated Spinner matching splash mockup */}
          <div className="relative flex items-center justify-center">
            {/* Soft radiant golden glow behind loader */}
            <div className="absolute w-12 h-12 rounded-full bg-[#D6A84B]/30 blur-md pointer-events-none" />
            
            {/* Spinning Arc Ring */}
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-[#D6A84B] border-r-[#D6A84B] animate-spin shadow-xs" />
          </div>

          {/* Status Message & Countdown */}
          <div className="text-center space-y-0.5">
            <p className="text-xs font-serif font-semibold text-white tracking-wide drop-shadow-sm">
              {language === 'te'
                ? 'దివ్య జ్ఞాన ప్రవేశం...'
                : language === 'hi'
                ? 'दिव्य ज्ञान प्रवेश...'
                : 'Entering Divine Sanctuary...'}
            </p>
            <p className="text-[10px] text-amber-200/90 font-mono">
              Auto-advancing in {secondsLeft}s
            </p>
          </div>

          {/* Elegant Progress Bar */}
          <div className="w-full max-w-xs h-1.5 bg-black/40 rounded-full overflow-hidden border border-white/10 shadow-inner">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ ease: 'linear', duration: 0.3 }}
              className="h-full bg-gradient-to-r from-[#075B42] via-[#D6A84B] to-[#F59E0B] rounded-full shadow-[0_0_8px_#D6A84B]"
            />
          </div>

          {/* Autoplay blocked notice if user gesture is required */}
          {needsGesture && !isPlayingAudio && (
            <motion.button
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={toggleSound}
              className="text-[11px] text-amber-200 bg-black/50 border border-[#D6A84B]/40 px-3 py-1 rounded-full flex items-center gap-1.5 cursor-pointer backdrop-blur-md animate-pulse shadow-sm"
            >
              <Volume2 className="w-3 h-3 text-[#D6A84B]" />
              <span>Tap to enable sacred chant</span>
            </motion.button>
          )}

          {/* Enter Button in Emerald & Gold Brand Palette */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleClose}
            className="w-full max-w-xs py-3 rounded-2xl bg-gradient-to-r from-[#075B42] via-[#0D7A5A] to-[#075B42] text-white font-serif font-bold text-sm tracking-wide border border-[#D6A84B]/50 shadow-[0_4px_20px_rgba(7,91,66,0.5)] hover:shadow-[0_6px_24px_rgba(7,91,66,0.7)] flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <span>
              {language === 'te'
                ? 'గీతాసారథి ప్రవేశించండి'
                : language === 'hi'
                ? 'गीतासारथी में प्रवेश करें'
                : 'Enter GitaSaarthi'}
            </span>
            <ArrowRight className="w-4 h-4 text-[#D6A84B]" />
          </motion.button>
        </footer>
      </motion.div>
    </div>
  );
}
