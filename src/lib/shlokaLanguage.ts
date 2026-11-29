import { Shloka, Chapter } from '../types/gita';
import { AppLanguage } from '../context/LanguageContext';

export interface LocalizedShloka {
  verseText: string;
  transliterationText: string;
  sanskritText: string;
  teluguText: string;
  translation: string;
  simpleExplanation: string;
  chapterName: string;
  languageLabel: string;
}

/**
 * Returns localized shloka fields based on the currently selected app language ('en' | 'te' | 'hi').
 */
export function getLocalizedShloka(shloka: Shloka, lang: AppLanguage): LocalizedShloka {
  if (lang === 'te') {
    return {
      verseText: shloka.shlokaTelugu || shloka.shlokaSanskrit,
      transliterationText: shloka.transliteration,
      sanskritText: shloka.shlokaSanskrit,
      teluguText: shloka.shlokaTelugu,
      translation: shloka.translationTe || shloka.translationEn,
      simpleExplanation: shloka.simpleExplanationTe || shloka.translationTe || shloka.translationEn,
      chapterName: shloka.chapterNameTe || shloka.chapterNameEn,
      languageLabel: 'తెలుగు'
    };
  }

  if (lang === 'hi') {
    return {
      verseText: shloka.shlokaSanskrit,
      transliterationText: shloka.transliteration,
      sanskritText: shloka.shlokaSanskrit,
      teluguText: shloka.shlokaTelugu,
      translation: shloka.translationHi || shloka.translationEn,
      simpleExplanation: shloka.translationHi || shloka.simpleExplanationEn || shloka.translationEn,
      chapterName: shloka.chapterNameEn,
      languageLabel: 'हिंदी'
    };
  }

  // English default
  return {
    verseText: shloka.shlokaSanskrit,
    transliterationText: shloka.transliteration,
    sanskritText: shloka.shlokaSanskrit,
    teluguText: shloka.shlokaTelugu,
    translation: shloka.translationEn,
    simpleExplanation: shloka.simpleExplanationEn || shloka.translationEn,
    chapterName: shloka.chapterNameEn,
    languageLabel: 'English'
  };
}

/**
 * Returns localized chapter metadata for the selected app language.
 */
export function getLocalizedChapter(chapter: Chapter, lang: AppLanguage) {
  if (lang === 'te') {
    return {
      name: chapter.nameTelugu || chapter.nameEnglish,
      subName: chapter.nameSanskrit,
      summary: chapter.summaryTe || chapter.summaryEn,
      theme: chapter.yogaTheme
    };
  }
  if (lang === 'hi') {
    return {
      name: chapter.nameSanskrit || chapter.nameEnglish,
      subName: chapter.nameEnglish,
      summary: chapter.summaryEn,
      theme: chapter.yogaTheme
    };
  }
  return {
    name: chapter.nameEnglish,
    subName: chapter.nameSanskrit,
    summary: chapter.summaryEn,
    theme: chapter.yogaTheme
  };
}
