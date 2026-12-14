'use client';

import React, { useState, useEffect } from 'react';
import {
  Flame,
  Sprout,
  Check,
  Smile,
  Meh,
  CloudRain,
  Award,
  Trophy,
  LogOut,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FEATURED_SHLOKAS } from '../../data/shlokas';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedShloka } from '../../lib/shlokaLanguage';

interface SavedMoment {
  id: number;
  type: 'SOLVE_APPLIED' | 'EVENING_RELEASE';
  mood?: string;
  note?: string;
  timestamp: string;
}

interface JourneyTabProps {
  onOpenSaves?: () => void;
  onOpenShlokaDetails?: (shlokaId: string) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function JourneyTab({ onOpenSaves, onOpenShlokaDetails }: JourneyTabProps) {
  const { user, signOut, setShowAuthModal, listenedShlokas } = useAuth();
  const { language } = useLanguage();
  const [reflection, setReflection] = useState('');
  const [mood, setMood] = useState<'Calm' | 'Steady' | 'Heavy'>('Calm');
  const [savedMoments, setSavedMoments] = useState<SavedMoment[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [streakDays, setStreakDays] = useState<number>(7);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('saarthi_moments');
      if (stored) setSavedMoments(JSON.parse(stored));
      const returns = localStorage.getItem('saarthi_consciousness_returns');
      if (returns) setStreakDays(Math.max(1, parseInt(returns, 10) || 7));
      const bookmarks = localStorage.getItem('saarthi_saved_shlokas');
      if (bookmarks) setSavedIds(JSON.parse(bookmarks));
    } catch {}
  }, []);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflection.trim()) return;

    const newMoment: SavedMoment = {
      id: Date.now(),
      type: 'EVENING_RELEASE',
      mood,
      note: `[${mood}] ${reflection.trim()}`,
      timestamp: new Date().toISOString(),
    };

    const updated = [newMoment, ...savedMoments];
    setSavedMoments(updated);
    try {
      localStorage.setItem('saarthi_moments', JSON.stringify(updated));
    } catch {}
    setReflection('');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const unlockedCount = Math.max(listenedShlokas.length, 3);
  const savedItems = FEATURED_SHLOKAS.filter((s) => savedIds.includes(s.id));
  const previewShlokas = savedItems.length > 0 ? savedItems : FEATURED_SHLOKAS.slice(0, 3);
  const todayIdx = (new Date().getDay() + 6) % 7; // 0=Mon..6=Sun

  return (
    <div className="space-y-4 pb-28 pt-1 max-w-md mx-auto text-[#25372F]">
      {/* Header matching Showcase */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-serif font-extrabold text-[#075B42]">
          My Spiritual Journey
        </h1>
        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#853F00] text-[11px] font-bold">
          <Flame className="w-3.5 h-3.5 text-[#D97706]" />
          <span>{streakDays} Day Streak</span>
        </div>
      </div>

      {/* Dark Emerald Hero Card (Seedling Stage + Mon-Sun) */}
      <div className="rounded-3xl bg-gradient-to-br from-[#075B42] to-[#05402E] text-white p-5 shadow-md relative overflow-hidden space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-emerald-100/80 font-semibold">
            {user?.name || 'Seeker'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold text-[#FDE68A]">
            {unlockedCount}/700 Unlocked
          </span>
        </div>

        <div className="flex flex-col items-center text-center space-y-1.5">
          <div className="w-12 h-12 rounded-full bg-white/15 border border-[#D6A84B]/60 flex items-center justify-center">
            <Sprout className="w-6 h-6 text-[#FDE68A]" />
          </div>
          <h2 className="text-base font-serif font-bold text-white">
            {unlockedCount >= 200
              ? 'Full Wisdom Tree'
              : unlockedCount >= 50
              ? 'Growing Sapling'
              : 'Seedling Stage'}
          </h2>
          <p className="text-xs text-emerald-100/90">
            Day 1 • {listenedShlokas.length} Shlokas Read
          </p>
        </div>

        {/* Mon - Sun Checkmarks */}
        <div className="grid grid-cols-7 gap-1.5 pt-1">
          {WEEKDAYS.map((day, idx) => {
            const checked = idx <= todayIdx;
            return (
              <div key={day} className="flex flex-col items-center gap-1">
                <span className="text-[10px] text-emerald-100/80 font-medium">{day}</span>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    checked
                      ? 'bg-[#D6A84B] text-[#05402E]'
                      : 'bg-white/15 text-white/40'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Saved Shlokas & Reflections */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#075B42]">
            Saved Shlokas &amp; Reflections
          </h3>
          {onOpenSaves && (
            <button
              onClick={onOpenSaves}
              className="text-xs font-bold text-[#D6A84B] hover:underline cursor-pointer"
            >
              View All
            </button>
          )}
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {previewShlokas.map((s) => {
            const loc = getLocalizedShloka(s, language);
            return (
              <button
                key={s.id}
                onClick={() => onOpenShlokaDetails?.(s.id)}
                className="min-w-[195px] max-w-[195px] text-left bg-white rounded-2xl p-3 border border-[#E8E1D3] hover:border-[#D6A84B] space-y-1 shrink-0 cursor-pointer"
              >
                <span className="text-[10px] font-bold text-[#853F00]">
                  Chapter {s.chapterNumber} • Verse {s.verseNumber}
                </span>
                <p className="text-xs text-[#25372F] line-clamp-2 leading-snug">
                  {loc.translation}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Evening Reflection & Mindfulness */}
      <div className="bg-white rounded-3xl p-4 border border-[#E8E1D3] space-y-3 shadow-2xs">
        <div>
          <h3 className="text-sm font-bold text-[#075B42]">
            Evening Reflection &amp; Mindfulness
          </h3>
          <p className="text-[11px] text-[#788A82]">
            How was today? (Saved privately on your device)
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'Calm', icon: Smile },
              { id: 'Steady', icon: Meh },
              { id: 'Heavy', icon: CloudRain },
            ] as const
          ).map(({ id, icon: Icon }) => {
            const active = mood === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMood(id)}
                className={`py-2 px-2 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E9EFE8] border-[#075B42] text-[#075B42]'
                    : 'bg-[#FAF8F5] border-[#E8E1D3] text-[#4A5B53]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{id}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSaveNote} className="flex gap-2">
          <input
            type="text"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Write 1 line reflection..."
            className="flex-1 px-3 py-2 rounded-xl border border-[#E8E1D3] bg-[#FAF8F5] text-xs text-[#25372F] focus:outline-none focus:ring-1 focus:ring-[#075B42]"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-[#075B42] text-white text-xs font-bold cursor-pointer hover:bg-[#05402E]"
          >
            {savedToast ? 'Saved' : 'Save'}
          </button>
        </form>

        {savedMoments.length > 0 && (
          <div className="space-y-1.5 max-h-32 overflow-y-auto pt-1">
            {savedMoments.slice(0, 3).map((m) => (
              <div
                key={m.id}
                className="px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-[11px] flex items-center justify-between gap-2"
              >
                <span className="truncate font-medium text-[#25372F]">{m.note}</span>
                <span className="text-[10px] text-[#788A82] shrink-0">
                  {new Date(m.timestamp).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Milestones Row */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white rounded-2xl p-3 border border-[#E8E1D3] flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] flex items-center justify-center shrink-0">
            <Award className="w-4 h-4 text-[#D97706]" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#075B42]">First Step</p>
            <p className="text-[10px] text-[#788A82]">Daily quest</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-3 border border-[#E8E1D3] flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#E9EFE8] flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4 text-[#075B42]" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#075B42]">Seeker of Truth</p>
            <p className="text-[10px] text-[#788A82]">Daily quest</p>
          </div>
        </div>
      </div>

      {/* Seeker Account Card */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#E8E1D3] flex items-center justify-between">
        {user ? (
          <>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#075B42] text-white flex items-center justify-center font-serif font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-bold text-[#075B42]">{user.name}</p>
                <p className="text-[10px] text-[#788A82]">{user.email}</p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="p-2 rounded-xl text-red-600 hover:bg-red-50 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#FAF6EC] border border-[#D6A84B]/50 flex items-center justify-center">
                <User className="w-4 h-4 text-[#075B42]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#075B42]">Sync Your Journey</p>
                <p className="text-[10px] text-[#788A82]">Save streaks &amp; bookmarks</p>
              </div>
            </div>
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-3 py-1.5 rounded-xl bg-[#075B42] text-white text-xs font-bold cursor-pointer"
            >
              Sign In
            </button>
          </>
        )}
      </div>
    </div>
  );
}
