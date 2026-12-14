'use client';

import React, { useState } from 'react';
import { GITA_CHAPTERS } from '../../data/chapters';
import { FEATURED_SHLOKAS } from '../../data/shlokas';
import { Search, ArrowLeft, ChevronRight, Lock, Headphones } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { getLocalizedShloka, getLocalizedChapter } from '../../lib/shlokaLanguage';

interface GitaTabProps {
  onOpenShlokaDetails?: (shlokaId: string) => void;
}

export default function GitaTab({ onOpenShlokaDetails }: GitaTabProps) {
  const { language } = useLanguage();
  const { listenedShlokas } = useAuth();
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const matchingShlokas = q
    ? FEATURED_SHLOKAS.filter(
        (s) =>
          s.shlokaSanskrit.toLowerCase().includes(q) ||
          (s.shlokaTelugu && s.shlokaTelugu.toLowerCase().includes(q)) ||
          s.translationEn.toLowerCase().includes(q) ||
          (s.translationTe && s.translationTe.toLowerCase().includes(q)) ||
          (s.translationHi && s.translationHi.toLowerCase().includes(q)) ||
          s.transliteration.toLowerCase().includes(q) ||
          `${s.chapterNumber}.${s.verseNumber}`.includes(q)
      )
    : [];

  const filteredChapters = q
    ? GITA_CHAPTERS.filter(
        (ch) =>
          `${ch.number}`.includes(q) ||
          ch.nameEnglish.toLowerCase().includes(q) ||
          ch.nameTransliteration.toLowerCase().includes(q) ||
          ch.nameTelugu.toLowerCase().includes(q)
      )
    : GITA_CHAPTERS;

  const totalRead = Math.max(listenedShlokas.length, 0);
  const overallProgress = Math.min(1, totalRead / 700);

  // Chapter Verses Detail View
  if (selectedChapter !== null && !q) {
    const ch = GITA_CHAPTERS.find((c) => c.number === selectedChapter) || GITA_CHAPTERS[0];
    const localizedCh = getLocalizedChapter(ch, language);
    const verses = FEATURED_SHLOKAS.filter((s) => s.chapterNumber === ch.number);

    return (
      <div className="space-y-4 pb-28 pt-1 text-[#25372F]">
        <button
          onClick={() => setSelectedChapter(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#075B42] hover:opacity-80 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All 18 Chapters</span>
        </button>

        <div className="bg-[#FAF6EC] rounded-2xl p-4 border border-[#E8E1D3] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#853F00] text-[10px] font-bold border border-[#FDE68A]">
              Chapter {ch.number} • {ch.verseCount} Shlokas
            </span>
            <span className="text-xs font-serif font-bold text-[#D6A84B]">
              {ch.nameSanskrit}
            </span>
          </div>
          <h2 className="text-lg font-serif font-extrabold text-[#075B42]">
            {localizedCh.name}
          </h2>
          <p className="text-xs text-[#4A5B53] leading-relaxed">{localizedCh.summary}</p>
        </div>

        <div className="space-y-2.5">
          {verses.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-[#E8E1D3] text-center text-xs text-[#788A82]">
              Featured verses for Chapter {ch.number} are coming soon.
            </div>
          ) : (
            verses.map((shloka) => {
              const loc = getLocalizedShloka(shloka, language);
              return (
                <button
                  key={shloka.id}
                  onClick={() => onOpenShlokaDetails?.(shloka.id)}
                  className="w-full text-left bg-white rounded-2xl p-4 border border-[#E8E1D3] hover:border-[#D6A84B] transition-all shadow-2xs space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-[#E9EFE8] text-[#075B42] text-[10px] font-bold">
                      Chapter {shloka.chapterNumber} • Verse {shloka.verseNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D6A84B]">
                      <Headphones className="w-3.5 h-3.5" />
                      <span>Read</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-sm font-serif font-bold text-[#075B42] leading-snug line-clamp-2">
                    {loc.verseText}
                  </p>
                  <p className="text-xs text-[#4A5B53] line-clamp-2">{loc.translation}</p>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3.5 pb-28 pt-1 text-[#25372F]">
      {/* Header matching Showcase & Flutter */}
      <h1 className="text-xl font-serif font-bold text-[#075B42]">
        18 Chapters • 700 Shlokas
      </h1>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#788A82] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search"
          className="w-full pl-10 pr-14 py-2.5 rounded-2xl bg-white border border-[#E8E1D3] text-xs text-[#25372F] placeholder-[#788A82] focus:outline-none focus:ring-1 focus:ring-[#D6A84B] focus:border-[#D6A84B]"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#788A82] hover:text-[#25372F] cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Overall Progress Card */}
      <div className="bg-white rounded-2xl px-4 py-3 border border-[#E8E1D3] space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#075B42]">
            {totalRead} / 700 Shlokas Read
          </span>
          <span className="text-[11px] font-semibold text-[#D6A84B]">
            {Math.round(overallProgress * 100)}%
          </span>
        </div>
        <div className="h-1.5 w-full bg-[#E9EFE8] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#075B42] rounded-full transition-all"
            style={{ width: `${Math.max(2, overallProgress * 100)}%` }}
          />
        </div>
      </div>

      {/* Matching Shlokas when searching */}
      {q && matchingShlokas.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#788A82]">
            Matching Shlokas ({matchingShlokas.length})
          </p>
          {matchingShlokas.slice(0, 6).map((shloka) => {
            const loc = getLocalizedShloka(shloka, language);
            return (
              <button
                key={shloka.id}
                onClick={() => onOpenShlokaDetails?.(shloka.id)}
                className="w-full text-left bg-white rounded-2xl p-3.5 border border-[#E8E1D3] hover:border-[#D6A84B] flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#075B42]">
                    Chapter {shloka.chapterNumber} • Verse {shloka.verseNumber}
                  </span>
                  <p className="text-xs text-[#25372F] truncate mt-0.5">{loc.translation}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#788A82] shrink-0" />
              </button>
            );
          })}
        </div>
      )}

      {/* 18 Chapters List with Right-Side Watercolor Artwork */}
      <div className="space-y-3">
        {filteredChapters.map((ch) => {
          const chVerses = FEATURED_SHLOKAS.filter((s) => s.chapterNumber === ch.number);
          const readInCh = chVerses.filter((s) => listenedShlokas.includes(s.id)).length;
          const chProgress = ch.verseCount > 0 ? readInCh / ch.verseCount : 0;
          const imgSrc = `/images/chapters/ch_${ch.number}.jpg`;

          return (
            <button
              key={ch.number}
              onClick={() => {
                setSearchQuery('');
                setSelectedChapter(ch.number);
              }}
              className="w-full text-left relative overflow-hidden rounded-[18px] bg-white border border-[#D6A84B]/65 hover:border-[#075B42] min-h-[120px] transition-all shadow-2xs cursor-pointer group"
            >
              {/* Right-side blended chapter illustration */}
              <div className="absolute inset-y-0 right-0 w-[48%] pointer-events-none">
                <img
                  src={imgSrc}
                  alt={ch.nameTransliteration}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to right, #FFFFFF 0%, rgba(255,255,255,0.65) 35%, rgba(255,255,255,0) 100%)',
                  }}
                />
              </div>

              {/* Left-side Chapter Metadata */}
              <div className="relative z-10 p-4 pr-[36%] space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#853F00]">
                    Chapter {ch.number}
                  </span>
                </div>
                <h2 className="text-sm font-serif font-extrabold text-[#075B42] leading-tight">
                  {ch.nameTransliteration}
                </h2>
                <p className="text-[11px] text-[#4A5B53] font-medium">
                  {language === 'te' ? ch.nameTelugu : language === 'hi' ? ch.nameSanskrit : ch.nameEnglish}
                </p>

                <div className="pt-1 space-y-1">
                  <div className="h-1.5 w-32 bg-[#E9EFE8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#075B42] rounded-full"
                      style={{ width: `${Math.max(4, chProgress * 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-[#788A82]">
                    <span>
                      {readInCh}/{ch.verseCount} Completed
                    </span>
                    <span>•</span>
                    <span className="text-[#075B42]">
                      {chVerses.length > 0 ? `Next Shloka ${chVerses[0].verseNumber}` : `${ch.verseCount} Shlokas`}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
