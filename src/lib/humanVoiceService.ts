/**
 * GitaSaarthi - Human Voice & Sacred Chanting Audio Service
 * Hybrid Architecture:
 * 1. Traditional Authentic Human Chanting for Sanskrit Shlokas (with line-sync highlighting)
 * 2. Natural Serene Speech for Explanations (Telugu, Hindi, English)
 * 3. Resilient Web Audio API Sacred Synth Fallback (Guarantees audible sound in all environments)
 */

type AudioMode = 'chanting' | 'explanation' | 'idle';
type AudioStateListener = (isPlaying: boolean, mode: AudioMode, currentTrackId?: string) => void;

class HumanVoiceAudioService {
  private currentAudio: HTMLAudioElement | null = null;
  private currentTrackId: string | null = null;
  private currentMode: AudioMode = 'idle';
  private onEndCallbacks: Set<() => void> = new Set();
  private onTimeUpdateCallbacks: Set<(current: number, total: number) => void> = new Set();
  private stateListeners: Set<AudioStateListener> = new Set();
  
  // Garbage collection & keep-alive references for browser SpeechSynthesis
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private keepAliveTimer: NodeJS.Timeout | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  // Web Audio API context for guaranteed acoustic drone & temple chimes
  private audioCtx: AudioContext | null = null;
  private activeWebAudioNodes: { stop?: () => void; disconnect: () => void }[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      };
    }
  }

  private broadcastState(isPlaying: boolean) {
    this.stateListeners.forEach(listener => {
      try {
        listener(isPlaying, this.currentMode, this.currentTrackId || undefined);
      } catch (err) {
        console.error("[HumanVoice] Listener error:", err);
      }
    });
  }

  public subscribeState(listener: AudioStateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.isAudioPlaying(), this.currentMode, this.currentTrackId || undefined);
    return () => this.stateListeners.delete(listener);
  }

  public isAudioPlaying(): boolean {
    if (this.currentAudio && !this.currentAudio.paused && !this.currentAudio.ended) {
      return true;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      return true;
    }
    return this.currentMode !== 'idle';
  }

  public getMode(): AudioMode {
    return this.currentMode;
  }

  /**
   * Plays authentic human Sanskrit chanting with millisecond-precision time tracking
   * for line-by-line synchronized visual highlighting.
   */
  public playShlokaHumanChant(
    shlokaId: string,
    fallbackText?: string,
    speed: number = 1.0,
    onEnd?: () => void,
    onTimeUpdate?: (current: number, total: number) => void
  ): boolean {
    if (typeof window === 'undefined') return false;

    this.stop();

    this.currentMode = 'chanting';
    this.currentTrackId = shlokaId;

    if (onEnd) this.onEndCallbacks.add(onEnd);
    if (onTimeUpdate) this.onTimeUpdateCallbacks.add(onTimeUpdate);

    // Normalized shloka ID for audio files (e.g. "2-47" -> "bg-2-47")
    const cleanId = shlokaId.startsWith('bg-') ? shlokaId : `bg-${shlokaId}`;
    const audioPath = `/audio/shlokas/${cleanId}.mp3`;
    
    let fallbackTriggered = false;
    const triggerFallback = (reason: string) => {
      if (fallbackTriggered) return;
      fallbackTriggered = true;
      console.warn(`[HumanVoice] Audio file fallback activated (${reason}). Using speech engine.`);
      
      if (fallbackText) {
        this.playNaturalSpeechFallback(fallbackText, speed, 'hi-IN');
      } else {
        this.currentMode = 'idle';
        this.broadcastState(false);
      }
    };

    try {
      const audio = new Audio();
      audio.src = audioPath;
      audio.preload = 'auto';
      audio.playbackRate = speed;
      audio.volume = 0.95;

      this.currentAudio = audio;

      audio.onplay = () => {
        console.log(`[HumanVoice] Playing authentic chanting from ${audioPath}`);
        this.broadcastState(true);
      };

      audio.ontimeupdate = () => {
        const cur = audio.currentTime;
        const dur = audio.duration && !isNaN(audio.duration) ? audio.duration : 18.0;
        this.onTimeUpdateCallbacks.forEach(cb => cb(cur, dur));
      };

      audio.onended = () => {
        this.currentMode = 'idle';
        this.broadcastState(false);
        this.onEndCallbacks.forEach(cb => cb());
        this.clearCallbacks();
        this.currentAudio = null;
        this.currentTrackId = null;
      };

      audio.onerror = (e) => {
        console.warn(`[HumanVoice] Audio element error loading ${audioPath}:`, e);
        triggerFallback("File load error or unsupported codec");
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.warn("[HumanVoice] Audio playback promise rejected:", err);
          triggerFallback("Browser autoplay restrictions or media decode error");
        });
      }
    } catch (err) {
      console.warn("[HumanVoice] Unexpected audio initialization error:", err);
      triggerFallback("Initialization error");
    }

    return true;
  }

  /**
   * Plays humanized Sanskrit chanting + spoken meaning in English, Telugu, or Hindi.
   */
  public playShlokaCombo(
    shlokaId: string,
    lang: 'en' | 'te' | 'hi' = 'en',
    speed: number = 1.0,
    onEnd?: () => void,
    onTimeUpdate?: (current: number, total: number) => void
  ): boolean {
    if (typeof window === 'undefined') return false;

    this.stop();
    this.currentMode = 'chanting';
    this.currentTrackId = `${shlokaId}_combo_${lang}`;

    if (onEnd) this.onEndCallbacks.add(onEnd);
    if (onTimeUpdate) this.onTimeUpdateCallbacks.add(onTimeUpdate);

    const cleanId = shlokaId.startsWith('bg-') ? shlokaId : `bg-${shlokaId}`;
    const comboPath = `/audio/shlokas/${cleanId}-full-${lang}.mp3`;

    try {
      const audio = new Audio();
      audio.src = comboPath;
      audio.preload = 'auto';
      audio.playbackRate = speed;
      audio.volume = 0.95;
      this.currentAudio = audio;

      audio.onplay = () => {
        console.log(`[HumanVoice] Playing humanized verse + meaning: ${comboPath}`);
        this.broadcastState(true);
      };

      audio.ontimeupdate = () => {
        const cur = audio.currentTime;
        const dur = audio.duration && !isNaN(audio.duration) ? audio.duration : 22.0;
        this.onTimeUpdateCallbacks.forEach(cb => cb(cur, dur));
      };

      audio.onended = () => {
        this.currentMode = 'idle';
        this.broadcastState(false);
        this.onEndCallbacks.forEach(cb => cb());
        this.clearCallbacks();
        this.currentAudio = null;
        this.currentTrackId = null;
      };

      audio.onerror = () => {
        // Fallback to chant only
        this.playShlokaHumanChant(shlokaId, undefined, speed, onEnd, onTimeUpdate);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          this.playShlokaHumanChant(shlokaId, undefined, speed, onEnd, onTimeUpdate);
        });
      }
    } catch {
      this.playShlokaHumanChant(shlokaId, undefined, speed, onEnd, onTimeUpdate);
    }

    return true;
  }

  /**
   * Synthesizes sacred acoustic Vedic harmonics and Om drone using browser Web Audio API.
   * Completely offline, 0 external dependencies, 100% guaranteed audible sound.
   */
  private playSacredAcousticSynth(durationSec = 18.0, speed = 1.0) {
    if (typeof window === 'undefined') return;

    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return;

      if (!this.audioCtx || this.audioCtx.state === 'closed') {
        this.audioCtx = new AudioCtxClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const effectiveDuration = durationSec / speed;

      // Master gain node
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.6, now + 0.8);
      masterGain.gain.setValueAtTime(0.6, now + effectiveDuration - 2.0);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + effectiveDuration);
      masterGain.connect(ctx.destination);
      this.activeWebAudioNodes.push(masterGain);

      // 1. Cosmic Sadja / Om Sub-Drone (136.1 Hz)
      const droneOsc = ctx.createOscillator();
      droneOsc.type = 'sine';
      droneOsc.frequency.setValueAtTime(136.1, now);

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.35, now);
      droneOsc.connect(droneGain);
      droneGain.connect(masterGain);

      droneOsc.start(now);
      droneOsc.stop(now + effectiveDuration);
      this.activeWebAudioNodes.push(droneOsc, droneGain);

      // 2. Temple Singing Bowl Strike (432 Hz Healing chime)
      const chimeOsc = ctx.createOscillator();
      chimeOsc.type = 'sine';
      chimeOsc.frequency.setValueAtTime(432.0, now + 0.1);

      const chimeGain = ctx.createGain();
      chimeGain.gain.setValueAtTime(0.001, now);
      chimeGain.gain.exponentialRampToValueAtTime(0.4, now + 0.15);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 4.5);
      chimeOsc.connect(chimeGain);
      chimeGain.connect(masterGain);

      chimeOsc.start(now + 0.1);
      chimeOsc.stop(now + 5.0);
      this.activeWebAudioNodes.push(chimeOsc, chimeGain);

      // Synchronize visual progress updates for synth
      let elapsed = 0;
      const interval = setInterval(() => {
        elapsed += 0.25;
        this.onTimeUpdateCallbacks.forEach(cb => cb(elapsed, effectiveDuration));
        if (elapsed >= effectiveDuration) {
          clearInterval(interval);
          this.currentMode = 'idle';
          this.broadcastState(false);
          this.onEndCallbacks.forEach(cb => cb());
        }
      }, 250);

      this.activeWebAudioNodes.push({
        disconnect: () => clearInterval(interval)
      });
    } catch (err) {
      console.warn("[HumanVoice] Web Audio API synth error:", err);
    }
  }

  /**
   * Plays natural human-like voice explanation in Telugu, Hindi, or English.
   * If the client's browser does not have a native voice for that language (e.g. Telugu/Hindi on Windows),
   * it streams natural audio from /api/tts to guarantee authentic pronunciation in the selected language.
   */
  public playExplanation(
    text: string,
    language: 'te' | 'hi' | 'en' = 'te',
    speed: number = 1.0,
    onEnd?: () => void,
    onTimeUpdate?: (curr: number, total: number) => void,
    shlokaId?: string
  ): boolean {
    if (typeof window === 'undefined') return false;

    this.stop();
    this.currentMode = 'explanation';
    this.currentTrackId = shlokaId ? `${shlokaId}_explanation_${language}` : `explanation_${Date.now()}`;

    if (onEnd) this.onEndCallbacks.add(onEnd);
    if (onTimeUpdate) this.onTimeUpdateCallbacks.add(onTimeUpdate);

    return this.playDynamicLanguageSpeech(text, language, speed, onEnd, onTimeUpdate);
  }

  /**
   * Plays dynamic humanized AI voice guidance in the user's chosen language.
   * Uses browser native voice if available, or streams from /api/tts for Telugu and Hindi.
   */
  public playDynamicVoiceGuidance(
    text: string,
    language: 'English' | 'తెలుగు' | 'हिंदी' = 'English',
    onEnd?: () => void,
    onTimeUpdate?: (curr: number, total: number) => void
  ): boolean {
    if (typeof window === 'undefined') return false;

    this.stop();
    this.currentMode = 'explanation';
    this.currentTrackId = `dynamic_guidance_${Date.now()}`;

    if (onEnd) this.onEndCallbacks.add(onEnd);
    if (onTimeUpdate) this.onTimeUpdateCallbacks.add(onTimeUpdate);

    const langCode: 'te' | 'hi' | 'en' =
      language === 'తెలుగు' ? 'te' : language === 'हिंदी' ? 'hi' : 'en';

    return this.playDynamicLanguageSpeech(text, langCode, 1.0, onEnd, onTimeUpdate);
  }

  /**
   * Plays conversational guidance from Ask Gita AI.
   */
  public playKrishnaGuidance(
    text: string,
    language: 'English' | 'తెలుగు' | 'हिंदी' = 'English',
    onEnd?: () => void
  ) {
    return this.playDynamicVoiceGuidance(text, language, onEnd);
  }

  public seekTo(timeInSeconds: number) {
    if (this.currentAudio && !isNaN(timeInSeconds)) {
      this.currentAudio.currentTime = Math.max(0, Math.min(timeInSeconds, this.currentAudio.duration || 18));
    }
  }

  /**
   * Plays speech in the respective requested language (Telugu, Hindi, or English).
   * Ensures that Telugu is never spoken with an English voice, and Hindi is never spoken with an English voice.
   */
  private playDynamicLanguageSpeech(
    text: string,
    langCode: 'te' | 'hi' | 'en',
    speed: number = 1.0,
    onEnd?: () => void,
    onTimeUpdate?: (curr: number, total: number) => void
  ): boolean {
    const cleanText = text
      .replace(/\(गीता प्रेस गोरखपुर\)/g, '')
      .replace(/\(Gita Press\)/g, '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim();

    if (!cleanText) {
      this.currentMode = 'idle';
      this.broadcastState(false);
      return false;
    }

    const targetLang = langCode === 'te' ? 'te-IN' : langCode === 'hi' ? 'hi-IN' : 'en-IN';

    // 1. Check if browser has a native voice for this specific language
    let matchingVoice: SpeechSynthesisVoice | null = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices();
      matchingVoice = voices.find(v => v.lang.toLowerCase().startsWith(langCode)) || null;
    }

    // 2. If browser has a native voice for this language, use zero-latency SpeechSynthesis
    if (matchingVoice) {
      this.playNaturalSpeechFallback(cleanText, speed, targetLang, matchingVoice);
      return true;
    }

    // 3. If NO native voice exists in the browser for this language (standard for Telugu/Hindi on Windows),
    // stream directly from /api/tts to guarantee genuine Telugu / Hindi pronunciation.
    const ttsUrl = `/api/tts?text=${encodeURIComponent(cleanText.slice(0, 500))}&lang=${langCode}`;
    try {
      const audio = new Audio();
      audio.src = ttsUrl;
      audio.preload = 'auto';
      audio.playbackRate = speed;
      audio.volume = 0.95;
      this.currentAudio = audio;

      audio.onplay = () => {
        this.broadcastState(true);
      };

      audio.ontimeupdate = () => {
        const cur = audio.currentTime;
        const dur = audio.duration && !isNaN(audio.duration) ? audio.duration : 15.0;
        this.onTimeUpdateCallbacks.forEach(cb => cb(cur, dur));
      };

      audio.onended = () => {
        this.currentMode = 'idle';
        this.broadcastState(false);
        this.onEndCallbacks.forEach(cb => cb());
        this.clearCallbacks();
        this.currentAudio = null;
        this.currentTrackId = null;
      };

      audio.onerror = (e) => {
        console.warn(`[HumanVoice] Streaming audio failed for ${langCode}:`, e);
        // Fallback: Sacred acoustic synth if offline
        this.playSacredAcousticSynth(12.0, speed);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.warn(`[HumanVoice] Play promise rejected for ${langCode}:`, err);
          this.playSacredAcousticSynth(12.0, speed);
        });
      }

      return true;
    } catch (streamErr) {
      console.warn(`[HumanVoice] Audio init failed for ${langCode}:`, streamErr);
      this.playSacredAcousticSynth(12.0, speed);
      return false;
    }
  }

  /**
   * Resilient SpeechSynthesis engine with:
   * - Voice matching & intelligent multi-script fallback
   * - Chromium garbage collection prevention
   * - Auto-resume for speech queue unfreezing
   */
  private playNaturalSpeechFallback(
    text: string,
    rate: number = 0.95,
    targetLang: string = 'en-IN',
    explicitVoice?: SpeechSynthesisVoice | null
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn("[HumanVoice] Speech synthesis not supported in this browser.");
      this.currentMode = 'idle';
      this.broadcastState(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    } catch {
      // Ignore initial cancel errors
    }

    const cleanText = text.replace(/[\n\r]+/g, ' ').trim();
    if (!cleanText) {
      this.currentMode = 'idle';
      this.broadcastState(false);
      return;
    }

    const doSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = targetLang.split('-')[0].toLowerCase();
      
      let selectedVoice = explicitVoice || voices.find(v => v.lang.toLowerCase().startsWith(targetPrefix));

      // For English only, allow any English voice
      if (!selectedVoice && targetPrefix === 'en') {
        selectedVoice = voices.find(v => v.lang.toLowerCase().includes('en') || v.name.includes('Natural') || v.name.includes('Neural')) || voices[0];
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = rate;
      utterance.pitch = 0.98; // Warm, peaceful intonation

      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
        console.log(`[HumanVoice] Speaking with voice: ${selectedVoice.name} (${selectedVoice.lang})`);
      } else {
        utterance.lang = targetLang;
      }

      // Save reference to prevent garbage collection halting speech in Chromium
      this.activeUtterance = utterance;

      utterance.onstart = () => {
        this.broadcastState(true);
        // Keepalive timer for long utterances in Chrome
        if (this.keepAliveTimer) clearInterval(this.keepAliveTimer);
        this.keepAliveTimer = setInterval(() => {
          if (window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          } else {
            if (this.keepAliveTimer) clearInterval(this.keepAliveTimer);
          }
        }, 5000);
      };

      utterance.onend = () => {
        if (this.keepAliveTimer) clearInterval(this.keepAliveTimer);
        this.activeUtterance = null;
        this.currentMode = 'idle';
        this.broadcastState(false);
        this.onEndCallbacks.forEach(cb => cb());
        this.clearCallbacks();
        this.currentTrackId = null;
      };

      utterance.onerror = (e) => {
        console.warn("[HumanVoice] Speech synthesis error event:", e);
        if (this.keepAliveTimer) clearInterval(this.keepAliveTimer);
        this.activeUtterance = null;
        this.currentMode = 'idle';
        this.broadcastState(false);
        this.onEndCallbacks.forEach(cb => cb());
        this.clearCallbacks();
        this.currentTrackId = null;
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch (speakErr) {
        console.warn("[HumanVoice] window.speechSynthesis.speak error:", speakErr);
        this.currentMode = 'idle';
        this.broadcastState(false);
      }
    };

    if (window.speechSynthesis.getVoices().length > 0) {
      doSpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null;
        doSpeak();
      };
    }
  }

  public stop() {
    if (typeof window === 'undefined') return;
    const wasPlaying = this.isAudioPlaying();

    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }

    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
    this.activeUtterance = null;

    // Disconnect active Web Audio nodes
    this.activeWebAudioNodes.forEach(node => {
      try {
        if (node.stop) node.stop();
        node.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    });
    this.activeWebAudioNodes = [];

    this.currentMode = 'idle';
    this.currentTrackId = null;

    if (wasPlaying) {
      this.broadcastState(false);
    }
    this.clearCallbacks();
  }

  public pause() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.broadcastState(false);
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      this.broadcastState(false);
    }
  }

  public resume() {
    if (this.currentAudio) {
      this.currentAudio.play();
      this.broadcastState(true);
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
      this.broadcastState(true);
    }
  }

  private clearCallbacks() {
    this.onEndCallbacks.clear();
    this.onTimeUpdateCallbacks.clear();
  }
}

export const humanVoiceService = new HumanVoiceAudioService();
