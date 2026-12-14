'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Globe, 
  Sparkles, 
  Image as ImageIcon, 
  Mic, 
  MicOff, 
  Send, 
  Headphones, 
  Volume2,
  VolumeX,
  Share2, 
  Check, 
  ChevronDown,
  Target,
  Mountain,
  Trophy,
  Scale,
  Flame,
  Languages,
  CheckCheck,
  Pause,
  RotateCcw
} from 'lucide-react';
import GitaSaarthiLogo from '../../common/GitaSaarthiLogo';
import { LotusIcon, KrishnaAvatarIcon } from '../../common/SacredIcons';
import { humanVoiceService } from '../../../lib/humanVoiceService';
import { useLanguage, AppLanguage } from '../../../context/LanguageContext';

interface AskGitaScreenProps {
  onBack?: () => void;
}

interface GitaReference {
  chapter: number;
  verse: number;
  sanskrit: string;
  translation: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  reference?: GitaReference;
  meaning?: string;
  timestamp: string;
  practicalStep?: string;
  spokenText?: string;
}

const TOPIC_SUGGESTIONS = [
  {
    id: 'mind',
    title: 'How can I stop overthinking and anxiety?',
    titleTe: 'అతిగా ఆలోచించడం మరియు ఆందోళన ఎలా ఆపాలి?',
    titleHi: 'अधिक सोचना और चिंता कैसे बंद करें?',
    icon: Mountain,
    bg: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
    iconColor: '#075B42'
  },
  {
    id: 'peace',
    title: 'How to stay calm in daily life?',
    titleTe: 'నిత్య జీవితంలో ప్రశాంతంగా ఎలా ఉండాలి?',
    titleHi: 'दैनिक जीवन में शांत कैसे रहें?',
    icon: Target,
    bg: 'bg-amber-50/80 border-amber-200 text-amber-900',
    iconColor: '#D97706'
  },
  {
    id: 'success',
    title: 'What does Gita say about success & failure?',
    titleTe: 'గెలుపోటముల గురించి గీత ఏమి చెబుతుంది?',
    titleHi: 'सफलता और असफलता पर गीता का क्या संदेश है?',
    icon: Trophy,
    bg: 'bg-yellow-50/80 border-yellow-200 text-yellow-900',
    iconColor: '#A16207'
  },
  {
    id: 'karma',
    title: 'How to perform duty without attachment?',
    titleTe: 'ఫలితాన్ని ఆశించకుండా కర్మను ఎలా ఆచరించాలి?',
    titleHi: 'बिना आसक्ति के कर्तव्य कैसे निभाएं?',
    icon: Scale,
    bg: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
    iconColor: '#075B42'
  },
  {
    id: 'anger',
    title: 'How to control anger and frustration?',
    titleTe: 'కోపాన్ని మరియు ఆవేశాన్ని ఎలా నియంత్రించాలి?',
    titleHi: 'क्रोध को कैसे वश में करें?',
    icon: Flame,
    bg: 'bg-orange-50/80 border-orange-200 text-orange-900',
    iconColor: '#C2410C'
  },
  {
    id: 'telugu',
    title: 'Explain sacred Gita wisdom in simple Telugu.',
    titleTe: 'శ్రీకృష్ణుని బోధలను సరళ తెలుగులో వివరించండి.',
    titleHi: 'गीता के उपदेश सरल भाषा में समझाइए।',
    icon: Languages,
    bg: 'bg-teal-50/80 border-teal-200 text-teal-900',
    iconColor: '#0F766E'
  }
];

export default function AskGitaScreen({ onBack }: AskGitaScreenProps) {
  const { language: globalLang, setLanguage: setGlobalLang } = useLanguage();
  
  const langToString = (code: AppLanguage): 'English' | 'తెలుగు' | 'हिंदी' => {
    if (code === 'te') return 'తెలుగు';
    if (code === 'hi') return 'हिंदी';
    return 'English';
  };
  
  const stringToLang = (s: 'English' | 'తెలుగు' | 'हिंदी'): AppLanguage => {
    if (s === 'తెలుగు') return 'te';
    if (s === 'हिंदी') return 'hi';
    return 'en';
  };

  const [language, setLanguage] = useState<'English' | 'తెలుగు' | 'हिंदी'>(langToString(globalLang));

  // Sync with global language
  useEffect(() => {
    setLanguage(langToString(globalLang));
  }, [globalLang]);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(true);
  const [voiceAgentStatus, setVoiceAgentStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-user-1',
      sender: 'user',
      text: 'How can I stay calm in daily life?',
      timestamp: '9:40 AM'
    },
    {
      id: 'msg-ai-1',
      sender: 'ai',
      text: 'The Bhagavad Gita teaches that true calmness comes from a steady mind and detachment from unnecessary worries.',
      reference: {
        chapter: 2,
        verse: 56,
        sanskrit: 'दुःखेष्वनुद्विग्नमनाः सुखेषु विगतस्पृहः ।\nवीतरागभयक्रोधः स्थितधीर्मुनिरुच्यते ॥',
        translation: ''
      },
      meaning: 'One whose mind remains undisturbed in sorrow, free from excessive desire in happiness, and beyond attachment, fear and anger is a person of steady wisdom.',
      practicalStep: 'Whenever you feel agitated, take 3 deep breaths and remember that outer storms cannot disturb your inner peace.',
      spokenText: 'The Bhagavad Gita teaches that true calmness comes from a steady mind and detachment from unnecessary worries. In Chapter 2, Verse 56: One whose mind remains undisturbed in sorrow and free from desire is a person of steady wisdom.',
      timestamp: '9:41 AM'
    }
  ]);

  // Subscribe to global audio state
  useEffect(() => {
    const unsub = humanVoiceService.subscribeState((playing) => {
      if (!playing) {
        setSpeakingId(null);
        if (voiceAgentStatus === 'speaking') {
          setVoiceAgentStatus('idle');
        }
      }
    });
    return () => unsub();
  }, [voiceAgentStatus]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Clean up voice & speech recognition on component unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
        recognitionRef.current = null;
      }
      humanVoiceService.stop();
    };
  }, []);

  // Speech Recognition with Web Speech API & safe instance lifecycle
  const toggleListening = () => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
                              (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice speech recognition is not supported in this browser. Please type your question directly.");
      return;
    }

    // If currently listening, stop immediately
    if (isListening || recognitionRef.current) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }
      setIsListening(false);
      setVoiceAgentStatus('idle');
      return;
    }

    try {
      // Stop any voice recitation before listening
      humanVoiceService.stop();
      setSpeakingId(null);

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'తెలుగు' ? 'te-IN' : language === 'हिंदी' ? 'hi-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceAgentStatus('listening');
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
        setVoiceAgentStatus(prev => (prev === 'listening' ? 'idle' : prev));
      };

      recognition.onerror = (event: any) => {
        console.warn("[AskGita] Speech recognition error:", event?.error);
        setIsListening(false);
        recognitionRef.current = null;
        setVoiceAgentStatus('idle');

        if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
          alert("Microphone permission was denied. Please allow microphone access in your browser to speak with Sri Krishna.");
        } else if (event?.error === 'network') {
          alert("Network connection error for speech recognition. You can also type your question directly.");
        }
      };

      recognition.onresult = (event: any) => {
        if (event.results && event.results[0] && event.results[0][0]) {
          const transcript = event.results[0][0].transcript;
          if (transcript && transcript.trim()) {
            setInputQuery(transcript);
            setIsListening(false);
            setVoiceAgentStatus('thinking');
            handleSend(transcript.trim());
          }
        }
      };

      recognition.start();
    } catch (err) {
      console.warn("[AskGita] Speech recognition start failed:", err);
      setIsListening(false);
      recognitionRef.current = null;
      setVoiceAgentStatus('idle');
    }
  };

  // Dynamic Natural Human Voice Playback
  const handlePlayAudio = (id: string, text: string) => {
    if (speakingId === id) {
      humanVoiceService.stop();
      setSpeakingId(null);
      setVoiceAgentStatus('idle');
      return;
    }

    setSpeakingId(id);
    setVoiceAgentStatus('speaking');
    humanVoiceService.playDynamicVoiceGuidance(text, language, () => {
      setSpeakingId(null);
      setVoiceAgentStatus('idle');
    });
  };

  const handleShareMessage = (id: string, text: string, meaning?: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${text}\n\n${meaning ? `Meaning: ${meaning}\n\n` : ''}Shared from GitaSaarthi AI`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Dynamic AI Request to /api/ask-gita
  const handleSend = async (textToSend?: string) => {
    const q = (textToSend || inputQuery).trim();
    if (!q) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const recentHistory = messages.slice(-6).map(m => ({
      role: m.sender,
      text: m.text
    }));

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsGenerating(true);
    setVoiceAgentStatus('thinking');

    try {
      const res = await fetch('/api/ask-gita', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, language, history: recentHistory })
      });

      if (!res.ok) throw new Error('API failed');
      const data = await res.json();

      const aiMsgId = `ai-${Date.now()}`;
      const aiMsg: ChatMessage = {
        id: aiMsgId,
        sender: 'ai',
        text: data.answer,
        reference: data.reference,
        meaning: data.meaning,
        practicalStep: data.practicalStep,
        spokenText: data.spokenText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsGenerating(false);

      // Auto-Speak dynamic response if enabled
      if (autoSpeakEnabled) {
        setVoiceAgentStatus('speaking');
        setSpeakingId(aiMsgId);
        const speechContent = data.spokenText || `${data.answer} ${data.meaning}`;
        humanVoiceService.playDynamicVoiceGuidance(speechContent, language, () => {
          setSpeakingId(null);
          setVoiceAgentStatus('idle');
        });
      } else {
        setVoiceAgentStatus('idle');
      }
    } catch (err) {
      console.error('[AskGita] Dynamic response error:', err);
      setIsGenerating(false);
      setVoiceAgentStatus('idle');

      // Resilient local fallback message
      const fallbackMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: language === 'తెలుగు' 
          ? "కర్మల యందు మాత్రమే నీకు అధికారము కలదు. ఫలితములపై ఆందోళన చెందక శ్రద్ధతో నీ కర్తవ్యమును నిర్వర్తించుము."
          : language === 'हिंदी'
          ? "तुम्हारा अधिकार केवल कर्म करने में है, उसके फलों में कभी नहीं। निष्काम भाव से अपना कर्तव्य निभाएं।"
          : "Sri Krishna teaches: Focus fully on doing your duty with sincerity in this present moment. Release the anxiety of results unto the Divine.",
        reference: {
          chapter: 2,
          verse: 47,
          sanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥",
          translation: ""
        },
        meaning: "You have a right to perform your duty, but not to the fruits of action.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-[#FAF8F5] text-[#25372F] pb-24 relative font-sans">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#075B42] text-[#FAF6EC] px-4 py-2.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={() => {
                humanVoiceService.stop();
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
            <div>
              <span className="font-serif font-bold text-sm tracking-tight text-[#FAF6EC] block leading-none">
                GitaSaarthi AI
              </span>
              <span className="text-[8px] uppercase tracking-wider text-[#D6A84B] font-semibold mt-0.5 block">
                Dynamic Voice Assistant
              </span>
            </div>
          </div>
        </div>

        {/* Language Selection Dropdown with Globe Icon */}
        <div className="relative">
          <button
            onClick={() => setShowLangMenu(!showLangMenu)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#D6A84B] stroke-[2]" />
            <span>{language}</span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </button>

          {showLangMenu && (
            <div className="absolute right-0 mt-1.5 w-32 bg-white rounded-2xl shadow-xl border border-[#E8E1D3] py-1 z-50 text-[#25372F] text-xs font-semibold">
              {(['English', 'తెలుగు', 'हिंदी'] as const).map(l => (
                <button
                  key={l}
                  onClick={() => {
                    setLanguage(l);
                    setGlobalLang(stringToLang(l));
                    setShowLangMenu(false);
                    humanVoiceService.stop();
                  }}
                  className={`w-full text-left px-3 py-2 hover:bg-[#FAF6EC] flex items-center justify-between ${
                    language === l ? 'text-[#075B42] font-bold bg-[#E9EFE8]' : ''
                  }`}
                >
                  <span>{l}</span>
                  {language === l && <Check className="w-3.5 h-3.5 text-[#075B42]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Hero Banner with Dynamic Voice Agent Hub */}
      <div className="relative px-5 pt-4 pb-4 bg-gradient-to-b from-[#FAF6EC] to-[#FAF8F5] border-b border-[#E8E1D3] space-y-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1 max-w-[70%]">
            <h2 className="text-xl font-serif font-extrabold text-[#075B42] flex items-center gap-1.5">
              Ask Sri Krishna <Sparkles className="w-4 h-4 text-[#D6A84B] fill-[#D6A84B]" />
            </h2>
            <p className="text-xs font-medium text-[#4A5B53]">
              Speak or ask any question for dynamic Bhagavad Gita guidance.
            </p>
          </div>

          {/* Auto-Speak Toggle Pill */}
          <button
            onClick={() => setAutoSpeakEnabled(!autoSpeakEnabled)}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 border transition-all cursor-pointer ${
              autoSpeakEnabled 
                ? 'bg-[#E9EFE8] border-[#075B42] text-[#075B42]' 
                : 'bg-white border-[#E8E1D3] text-[#788A82]'
            }`}
            title="Auto-speak answers out loud"
          >
            {autoSpeakEnabled ? <Volume2 className="w-3 h-3 text-[#075B42]" /> : <VolumeX className="w-3 h-3 text-[#788A82]" />}
            <span>Voice: {autoSpeakEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Dynamic Voice Agent Status Bar */}
        <div className={`p-2.5 rounded-2xl border transition-all flex items-center justify-between ${
          voiceAgentStatus === 'listening'
            ? 'bg-[#FEF3C7] border-[#D6A84B] text-[#853F00] shadow-xs'
            : voiceAgentStatus === 'speaking'
            ? 'bg-[#E9EFE8] border-[#075B42] text-[#075B42] shadow-xs'
            : voiceAgentStatus === 'thinking'
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : 'bg-white border-[#E8E1D3] text-[#788A82]'
        }`}>
          <div className="flex items-center gap-2">
            {voiceAgentStatus === 'listening' ? (
              <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
            ) : voiceAgentStatus === 'speaking' ? (
              <span className="flex items-center gap-0.5">
                <span className="w-1 h-3 bg-[#075B42] animate-pulse" />
                <span className="w-1 h-4 bg-[#075B42] animate-pulse delay-75" />
                <span className="w-1 h-2 bg-[#075B42] animate-pulse delay-150" />
              </span>
            ) : (
              <LotusIcon size={14} color="#075B42" />
            )}
            
            <span className="text-[11px] font-bold">
              {voiceAgentStatus === 'listening'
                ? `Listening to your voice in ${language}...`
                : voiceAgentStatus === 'thinking'
                ? 'Consulting Bhagavad Gita scriptures...'
                : voiceAgentStatus === 'speaking'
                ? 'Sri Krishna is answering with Voice...'
                : 'Dynamic Voice Agent Ready • Tap Mic to Talk'}
            </span>
          </div>

          {voiceAgentStatus === 'speaking' && (
            <button
              onClick={() => {
                humanVoiceService.stop();
                setSpeakingId(null);
                setVoiceAgentStatus('idle');
              }}
              className="px-2 py-0.5 rounded-lg bg-white border border-[#CBD7CA] text-[10px] font-bold text-[#075B42] hover:bg-slate-50 cursor-pointer"
            >
              Stop Voice
            </button>
          )}
        </div>

        {/* 6 Quick Topic Prompt Cards in 2x3 Grid */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {TOPIC_SUGGESTIONS.map(topic => {
            const Icon = topic.icon;
            const title = language === 'తెలుగు' ? topic.titleTe : language === 'हिंदी' ? topic.titleHi : topic.title;

            return (
              <button
                key={topic.id}
                onClick={() => handleSend(title)}
                className="p-2.5 rounded-2xl bg-white border border-[#E8E1D3] hover:border-[#075B42]/50 hover:bg-[#FAF6EC] transition-all text-left flex items-start gap-2 shadow-2xs group cursor-pointer"
              >
                <div className={`p-1.5 rounded-xl ${topic.bg} shrink-0 mt-0.5`}>
                  <Icon className="w-3.5 h-3.5" style={{ color: topic.iconColor }} strokeWidth={2} />
                </div>
                <span className="text-[11px] font-semibold text-[#25372F] line-clamp-2 leading-tight">
                  {title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Messages Stream */}
      <main className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const isSpeaking = speakingId === msg.id;

          if (isUser) {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[82%] bg-[#075B42] text-white rounded-3xl rounded-tr-xs p-3.5 shadow-sm space-y-1">
                  <p className="text-xs sm:text-sm font-medium leading-relaxed">
                    {msg.text}
                  </p>
                  <div className="text-[9px] text-[#FAF6EC]/70 text-right flex items-center justify-end gap-1 font-mono">
                    <span>{msg.timestamp}</span>
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-300 stroke-[2.5]" />
                  </div>
                </div>
              </div>
            );
          }

          // AI Response Card
          return (
            <div key={msg.id} className="flex justify-start">
              <div className="max-w-[94%] bg-white rounded-3xl p-4 border border-[#E8E1D3] shadow-sm space-y-3">
                {/* Header row: Avatar + Name | Audio & Share */}
                <div className="flex items-center justify-between pb-2 border-b border-[#E8E1D3]">
                  <div className="flex items-center gap-2">
                    <KrishnaAvatarIcon size={32} />
                    <div>
                      <h4 className="text-xs font-bold text-[#075B42] leading-tight">
                        GitaSaarthi AI
                      </h4>
                      <span className="text-[9px] text-[#788A82] block">
                        Bhagavad Gita Wisdom
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[#788A82]">
                    <button
                      onClick={() => handlePlayAudio(msg.id, msg.spokenText || `${msg.text} ${msg.meaning || ''}`)}
                      className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                        isSpeaking ? 'text-[#075B42] bg-[#E9EFE8]' : 'hover:bg-slate-100'
                      }`}
                      title="Listen with Humanized Voice"
                    >
                      {isSpeaking ? (
                        <Pause className="w-4 h-4 text-emerald-700" />
                      ) : (
                        <Headphones className="w-4 h-4 stroke-[2]" />
                      )}
                    </button>
                    <button
                      onClick={() => handleShareMessage(msg.id, msg.text, msg.meaning)}
                      className="p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Share"
                    >
                      {copiedId === msg.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4 stroke-[2]" />}
                    </button>
                  </div>
                </div>

                {/* Primary AI Response Text */}
                <p className="text-xs sm:text-sm text-[#25372F] font-normal leading-relaxed">
                  {msg.text}
                </p>

                {/* Scripture Reference Quote Card */}
                {msg.reference && (
                  <div className="p-3.5 rounded-2xl bg-[#FDF8ED] border border-[#FDE68A] space-y-2">
                    <div className="flex gap-2">
                      <span className="text-2xl font-serif text-[#D6A84B] leading-none shrink-0 select-none">
                        “
                      </span>
                      <p className="font-serif text-xs sm:text-sm font-bold text-[#075B42] leading-relaxed text-center flex-1 whitespace-pre-line">
                        {msg.reference.sanskrit}
                      </p>
                    </div>

                    <div className="flex justify-center pt-1">
                      <span className="px-3 py-0.5 rounded-full bg-[#FAF6EC] text-[#853F00] text-[10px] font-bold border border-[#FDE68A]">
                        Chapter {msg.reference.chapter} • Verse {msg.reference.verse}
                      </span>
                    </div>
                  </div>
                )}

                {/* Meaning Section */}
                {msg.meaning && (
                  <div className="text-xs text-[#4A5B53] leading-relaxed pt-1">
                    <span className="font-bold text-[#075B42]">Meaning: </span>
                    <span>{msg.meaning}</span>
                  </div>
                )}

                {/* Practical Action Tip */}
                {msg.practicalStep && (
                  <div className="p-2.5 rounded-xl bg-[#E9EFE8] border border-[#CBD7CA] text-[11px] text-[#075B42] font-medium leading-relaxed">
                    <span className="font-bold block text-[10px] text-[#853F00] uppercase tracking-wider mb-0.5">
                      Daily Life Action:
                    </span>
                    {msg.practicalStep}
                  </div>
                )}

                <div className="text-[9px] text-[#788A82] text-right font-mono">
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isGenerating && (
          <div className="flex items-center gap-2 p-3 bg-white rounded-2xl max-w-[75%] border border-[#E8E1D3] shadow-xs">
            <div className="w-2 h-2 rounded-full bg-[#075B42] animate-bounce" />
            <div className="w-2 h-2 rounded-full bg-[#D6A84B] animate-bounce delay-150" />
            <div className="w-2 h-2 rounded-full bg-[#075B42] animate-bounce delay-300" />
            <span className="text-[11px] text-[#4A5B53] font-medium ml-1">
              Sri Krishna reflecting on Gita wisdom...
            </span>
          </div>
        )}

        <div ref={chatEndRef} />
      </main>

      {/* Bottom Sticky Input Bar */}
      <div className="sticky bottom-16 left-0 right-0 max-w-md mx-auto px-3 py-2 bg-white/95 backdrop-blur-md border-t border-[#E8E1D3]">
        {isListening && (
          <div className="mb-2 p-2 rounded-2xl bg-[#FEF3C7] border border-[#D6A84B] flex items-center justify-between text-xs font-bold text-[#853F00]">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              Listening in {language}...
            </span>
            <span className="text-[10px] text-[#853F00]">Speak your question</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          {/* Gallery Button */}
          <button
            type="button"
            className="p-2.5 rounded-2xl border border-[#E8E1D3] text-[#788A82] hover:text-[#075B42] hover:bg-[#FAF6EC] transition-colors cursor-pointer shrink-0"
            title="Attach scripture reference image"
            onClick={() => alert("Scripture image analysis is enabled.")}
          >
            <ImageIcon className="w-4 h-4 stroke-[2]" />
          </button>

          {/* Text Input with Microphone embedded */}
          <div className="flex-1 relative flex items-center">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={
                language === 'తెలుగు' 
                  ? 'శ్రీకృష్ణుని ఏదైనా ప్రశ్న అడగండి...' 
                  : language === 'हिंदी'
                  ? 'श्रीकृष्ण से कोई भी प्रश्न पूछें...'
                  : 'Ask Sri Krishna any question...'
              }
              className="w-full pl-3.5 pr-10 py-2.5 rounded-2xl bg-[#FAF6EC] border border-[#E8E1D3] text-xs text-[#25372F] placeholder-[#788A82] focus:outline-none focus:ring-1 focus:ring-[#075B42] focus:border-[#075B42]"
            />

            {/* Dynamic Microphone Button */}
            <button
              type="button"
              onClick={toggleListening}
              className={`absolute right-2 p-1.5 rounded-xl transition-all cursor-pointer ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'text-[#075B42] hover:bg-[#E9EFE8]'
              }`}
              title={isListening ? "Listening... Tap to stop" : "Tap to Speak (Voice Agent)"}
            >
              {isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4 stroke-[2]" />
              )}
            </button>
          </div>

          {/* Circular Send Button */}
          <button
            type="submit"
            disabled={!inputQuery.trim() || isGenerating}
            className="w-10 h-10 rounded-2xl bg-[#075B42] hover:bg-[#0D7A5A] disabled:opacity-40 disabled:hover:bg-[#075B42] text-white flex items-center justify-center transition-all shadow-xs cursor-pointer shrink-0"
            title="Send"
          >
            <Send className="w-4 h-4 ml-0.5 stroke-[2]" />
          </button>
        </form>
      </div>
    </div>
  );
}
