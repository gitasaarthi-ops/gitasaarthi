'use client';

import React, { useState } from 'react';
import { Bookmark, Sparkles, BookOpen, Trash2, ArrowRight, Share2, Check } from 'lucide-react';
import { FEATURED_SHLOKAS } from '../../data/shlokas';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedShloka } from '../../lib/shlokaLanguage';

interface SavesTabProps {
  onOpenShlokaDetails?: (shlokaId: string) => void;
  onExploreChapters?: () => void;
}

export default function SavesTab({ onOpenShlokaDetails, onExploreChapters }: SavesTabProps) {
  const { language } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<'all' | 'peace' | 'karma'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Pre-seeded saved shlokas from featured list
  const savedShlokas = FEATURED_SHLOKAS.slice(0, 3);

  const handleShare = (id: string, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${text}\n\nSaved from GitaSaarthi`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className="space-y-4 pb-28 text-[#25372F]">
      {/* Header Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-[#075B42] to-[#0D7A5A] text-[#FAF6EC] shadow-sm">
        <div className="flex items-center gap-2 mb-1 text-[#D6A84B]">
          <Bookmark className="w-5 h-5 fill-[#D6A84B]" />
          <span className="text-[11px] font-bold uppercase tracking-wider">
            Sacred Sanctuary
          </span>
        </div>
        <h2 className="text-xl font-serif font-bold text-white">
          My Saved Shlokas
        </h2>
        <p className="text-xs text-[#FAF6EC]/80 mt-1">
          Your personal treasury of Bhagavad Gita verses for daily contemplation.
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All Saved (3)' },
          { id: 'peace', label: 'Inner Peace' },
          { id: 'karma', label: 'Duty & Karma' },
        ].map(chip => (
          <button
            key={chip.id}
            onClick={() => setActiveFilter(chip.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeFilter === chip.id
                ? 'bg-[#075B42] text-white shadow-xs'
                : 'bg-white border border-[#E8E1D3] text-[#4A5B53] hover:bg-[#FAF6EC]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Saved Shloka Cards List */}
      <div className="space-y-3">
        {savedShlokas.map((shloka) => {
          const localized = getLocalizedShloka(shloka, language);
          return (
            <div
              key={shloka.id}
              className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-xs space-y-3 hover:border-[#D6A84B] transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6EC] text-[#075B42] text-[10px] font-bold border border-[#E8E1D3]">
                  {language === 'te' 
                    ? `అధ్యాయం ${shloka.chapterNumber} • శ్లోకం ${shloka.verseNumber} (${localized.chapterName})`
                    : `Chapter ${shloka.chapterNumber} • Verse ${shloka.verseNumber}`}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleShare(shloka.id, `${localized.verseText}\n${localized.translation}`)}
                    className="p-1.5 text-[#788A82] hover:text-[#075B42] transition-colors cursor-pointer"
                    title="Share"
                  >
                    {copiedId === shloka.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                  </button>
                  <button
                    className="p-1.5 text-[#D6A84B] hover:text-red-500 transition-colors cursor-pointer"
                    title="Remove from saved"
                    onClick={() => alert("Shloka bookmark toggled.")}
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <p className="font-serif text-sm font-bold text-[#075B42] leading-relaxed whitespace-pre-line">
                  {localized.verseText}
                </p>
                {language !== 'te' && (
                  <p className="text-[10px] text-[#788A82] italic font-serif">
                    {localized.transliterationText}
                  </p>
                )}
              </div>

              <p className="text-xs text-[#4A5B53] line-clamp-2 leading-relaxed">
                &ldquo;{localized.translation}&rdquo;
              </p>

              <div className="pt-2 border-t border-[#E8E1D3] flex items-center justify-between">
                <span className="text-[10px] font-mono text-[#788A82]">
                  Saved yesterday
                </span>
                <button
                  onClick={() => onOpenShlokaDetails && onOpenShlokaDetails(shloka.id)}
                  className="flex items-center gap-1 text-xs font-bold text-[#075B42] hover:text-[#0D7A5A] cursor-pointer"
                >
                  <span>{language === 'te' ? 'పూర్తి వివరణ' : 'Read Deep Dive'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Explore More Verses Prompt */}
      <div className="p-4 rounded-3xl bg-[#FAF6EC] border border-[#E8E1D3] text-center space-y-2">
        <Sparkles className="w-6 h-6 text-[#D6A84B] mx-auto" />
        <h3 className="text-xs font-bold text-[#075B42]">Explore More Wisdom</h3>
        <p className="text-[11px] text-[#4A5B53]">
          Bookmark verses from all 18 Chapters to access them here anytime.
        </p>
        <button
          onClick={onExploreChapters}
          className="px-4 py-2 rounded-2xl bg-[#075B42] text-white text-xs font-bold hover:bg-[#0D7A5A] transition-colors cursor-pointer shadow-xs inline-flex items-center gap-1.5"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Browse 18 Chapters</span>
        </button>
      </div>
    </div>
  );
}
