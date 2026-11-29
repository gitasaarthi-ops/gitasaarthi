'use client';

import React, { useState } from 'react';
import { GITA_CHAPTERS } from '../../data/chapters';
import { FEATURED_SHLOKAS } from '../../data/shlokas';
import { BookOpen, Search, Sparkles, ChevronRight, Headphones, Play, ArrowRight } from 'lucide-react';
import { LotusIcon } from '../common/SacredIcons';
import ShlokaTrackLine from '../common/ShlokaTrackLine';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedShloka, getLocalizedChapter } from '../../lib/shlokaLanguage';

interface GitaTabProps {
  onOpenShlokaDetails?: (shlokaId: string) => void;
}

export default function GitaTab({ onOpenShlokaDetails }: GitaTabProps) {
  const { language } = useLanguage();
  const [selectedChapter, setSelectedChapter] = useState<number>(2);
  const [searchQuery, setSearchQuery] = useState('');

  const currentChapter = GITA_CHAPTERS.find((c) => c.number === selectedChapter) || GITA_CHAPTERS[1];
  const localizedChapter = getLocalizedChapter(currentChapter, language);
  
  // Filter shlokas across languages
  const chapterShlokas = FEATURED_SHLOKAS.filter((s) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        s.shlokaSanskrit.toLowerCase().includes(q) ||
        (s.shlokaTelugu && s.shlokaTelugu.toLowerCase().includes(q)) ||
        s.translationEn.toLowerCase().includes(q) ||
        (s.translationTe && s.translationTe.toLowerCase().includes(q)) ||
        (s.translationHi && s.translationHi.toLowerCase().includes(q)) ||
        s.transliteration.toLowerCase().includes(q) ||
        `${s.chapterNumber}.${s.verseNumber}`.includes(q)
      );
    }
    return s.chapterNumber === selectedChapter;
  });

  return (
    <div className="space-y-4 pb-28 pt-1 text-[#25372F]">
      {/* Title & Subtitle */}
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#D6A84B]">
          <LotusIcon size={14} color="#D6A84B" />
          <span>Sacred Wisdom Vault</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-serif font-extrabold text-[#075B42]">
          18 Yogas &amp; Shlokas
        </h1>
        <p className="text-xs text-[#4A5B53]">
          Authentic Sanskrit chanting, word-by-word analysis, and life applications.
        </p>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#788A82] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by verse (e.g. 2.47), word, or topic..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#E8E1D3] text-xs text-[#25372F] placeholder-[#788A82] focus:outline-none focus:ring-1 focus:ring-[#075B42] focus:border-[#075B42] shadow-2xs"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#788A82] hover:text-[#25372F]"
          >
            Clear
          </button>
        )}
      </div>

      {/* Chapter Carousel Pills (Only when not searching) */}
      {!searchQuery && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {GITA_CHAPTERS.map((ch) => {
            const isSelected = selectedChapter === ch.number;
            return (
              <button
                key={ch.number}
                onClick={() => setSelectedChapter(ch.number)}
                className={`px-3 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#075B42] text-white shadow-xs'
                    : 'bg-white border border-[#E8E1D3] text-[#4A5B53] hover:bg-[#FAF6EC]'
                }`}
              >
                <span className="opacity-70 font-mono text-[10px]">Ch.{ch.number}</span>
                <span>{language === 'te' ? ch.nameTelugu.split(' ')[0] : language === 'hi' ? ch.nameSanskrit : ch.nameEnglish.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Chapter Summary Banner (Only when not searching) */}
      {!searchQuery && (
        <div className="bg-[#FAF6EC] rounded-3xl p-5 border border-[#E8E1D3] shadow-xs space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#853F00] text-[10px] font-bold border border-[#FDE68A]">
              Chapter {currentChapter.number} • {currentChapter.verseCount} Verses
            </span>
            <span className="text-xs font-serif font-bold text-[#D6A84B]">
              {currentChapter.nameSanskrit}
            </span>
          </div>

          <h2 className="text-base font-serif font-bold text-[#075B42]">
            {localizedChapter.name} {localizedChapter.subName ? `(${localizedChapter.subName})` : ''}
          </h2>

          <p className="text-xs text-[#4A5B53] leading-relaxed">
            {localizedChapter.summary}
          </p>

          <div className="text-[11px] text-[#075B42] font-semibold pt-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D6A84B]" />
            <span>Theme: {currentChapter.yogaTheme}</span>
          </div>
        </div>
      )}

      {/* Chapter Shloka Track Line */}
      {chapterShlokas.length > 0 && (
        <ShlokaTrackLine
          shlokas={chapterShlokas}
          onSelectShloka={onOpenShlokaDetails}
        />
      )}

      {/* Shlokas List */}
      <div className="space-y-3">
        {chapterShlokas.length > 0 ? (
          chapterShlokas.map((shloka) => {
            const localized = getLocalizedShloka(shloka, language);
            return (
              <div
                key={shloka.id}
                className="bg-white rounded-3xl p-5 border border-[#E8E1D3] shadow-2xs hover:border-[#075B42]/50 hover:shadow-xs transition-all space-y-3"
              >
                {/* Card Header: Chapter & Verse Badge */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E9EFE8] text-[#075B42] text-[10px] font-bold border border-[#CBD7CA]">
                    {language === 'te' 
                      ? `అధ్యాయం ${shloka.chapterNumber} • శ్లోకం ${shloka.verseNumber}` 
                      : `Chapter ${shloka.chapterNumber} • Verse ${shloka.verseNumber}`}
                  </span>
                  <span className="text-[11px] font-medium text-[#788A82]">
                    {localized.chapterName}
                  </span>
                </div>

                {/* Shloka Verse in Respective Language */}
                <div className="py-1 space-y-1">
                  <p className="font-serif text-sm sm:text-base font-bold text-[#075B42] leading-relaxed whitespace-pre-line">
                    {localized.verseText}
                  </p>
                  {language !== 'te' && (
                    <p className="text-[11px] text-[#788A82] italic font-serif">
                      {localized.transliterationText}
                    </p>
                  )}
                </div>

                {/* Translation in Respective Language */}
                <p className="text-xs text-[#4A5B53] line-clamp-3 leading-relaxed italic">
                  &ldquo;{localized.translation}&rdquo;
                </p>

                {/* Action: Open Full Shloka Details */}
                <div className="pt-2 border-t border-[#E8E1D3] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#853F00]">
                    <Headphones className="w-3.5 h-3.5 text-[#D6A84B]" />
                    <span>{language === 'te' ? 'గానం & వివరణ' : 'Human Chanting'}</span>
                  </div>

                  <button
                    onClick={() => onOpenShlokaDetails ? onOpenShlokaDetails(shloka.id) : null}
                    className="px-3 py-1.5 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <span>{language === 'te' ? 'పూర్తి వివరణ' : 'Listen & Study'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-3xl p-8 text-center border border-[#E8E1D3] space-y-3">
            <BookOpen className="w-8 h-8 text-[#075B42] mx-auto opacity-60" />
            <h3 className="text-sm font-bold text-[#25372F]">No Verses Found</h3>
            <p className="text-xs text-[#788A82]">
              Try searching with another query or select Chapter 2, 4, 6, 9, or 18 for key highlighted verses.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedChapter(2);
              }}
              className="px-4 py-2 rounded-xl bg-[#075B42] text-white text-xs font-bold hover:bg-[#0D7A5A] transition-colors cursor-pointer"
            >
              Explore Chapter 2
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
