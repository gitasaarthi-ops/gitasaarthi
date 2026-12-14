import 'package:flutter/foundation.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:just_audio/just_audio.dart';
import '../models/shloka_model.dart';
import '../providers/shloka_provider.dart';

class GitaAudioService {
  GitaAudioService._();
  static final GitaAudioService instance = GitaAudioService._();

  final AudioPlayer _player = AudioPlayer();
  final FlutterTts _tts = FlutterTts();
  bool _isPlaying = false;
  String? _activeShlokaId;
  int _playbackToken = 0;

  bool get isPlaying => _isPlaying;
  String? get activeShlokaId => _activeShlokaId;

  Future<void> playOrPause(
    Shloka shloka, {
    AppLanguage language = AppLanguage.english,
    VoidCallback? onStateChanged,
  }) async {
    if (_isPlaying && _activeShlokaId == shloka.id) {
      await stop();
      onStateChanged?.call();
      return;
    }

    await stop();
    final token = ++_playbackToken;
    _isPlaying = true;
    _activeShlokaId = shloka.id;
    onStateChanged?.call();

    // 1. Try asset or remote audio via just_audio if audioPath is configured
    if (shloka.audioPath != null && shloka.audioPath!.isNotEmpty) {
      try {
        if (shloka.audioPath!.startsWith('http')) {
          await _player.setUrl(shloka.audioPath!);
        } else {
          await _player.setAsset(shloka.audioPath!);
        }
        _player.playerStateStream.listen((state) {
          if (state.processingState == ProcessingState.completed &&
              token == _playbackToken) {
            _isPlaying = false;
            _activeShlokaId = null;
            onStateChanged?.call();
          }
        });
        await _player.play();
        return;
      } catch (e) {
        debugPrint('[GitaAudioService] Falling back to TTS: $e');
      }
    }

    // 2. Two-stage Zero-Touch TTS:
    //    Stage 1: Devanagari Sanskrit via sa-IN / hi-IN (slow devotional pace)
    //    Stage 2: Meaning & Life Lesson in user's sticky language (te-IN / en-IN)
    try {
      await _tts.awaitSpeakCompletion(true);
      await _tts.setVolume(1.0);

      if (token != _playbackToken) return;

      final hasSa = await _isLangAvailable('sa-IN');
      final hasHi = await _isLangAvailable('hi-IN');

      if (hasSa || hasHi) {
        await _tts.setLanguage(hasSa ? 'sa-IN' : 'hi-IN');
        await _tts.setSpeechRate(0.38);
        await _tts.setPitch(0.95);
        final sanskritClean = _prepareDevanagariForTts(shloka.sanskrit);
        if (sanskritClean.isNotEmpty) {
          await _tts.speak(sanskritClean);
        }
      } else {
        final enLocale = await _isLangAvailable('en-IN') ? 'en-IN' : 'en-US';
        await _tts.setLanguage(enLocale);
        await _tts.setSpeechRate(0.40);
        await _tts.setPitch(0.95);
        await _tts.speak(_phoneticTransliteration(shloka.transliteration));
      }

      if (token != _playbackToken) return;

      // Stage 2: Meaning & Life Lesson
      if (language == AppLanguage.telugu && await _isLangAvailable('te-IN')) {
        await _tts.setLanguage('te-IN');
        await _tts.setSpeechRate(0.44);
        await _tts.setPitch(1.0);
        await _tts.speak(shloka.teluguMeaning);
      } else {
        final enLocale = await _isLangAvailable('en-IN') ? 'en-IN' : 'en-US';
        await _tts.setLanguage(enLocale);
        await _tts.setSpeechRate(0.45);
        await _tts.setPitch(1.0);
        await _tts.speak(
          '${shloka.simpleExplanation}. Life lesson: ${shloka.lifeLesson}',
        );
      }
    } catch (e) {
      debugPrint('[GitaAudioService] TTS error: $e');
    } finally {
      if (token == _playbackToken) {
        _isPlaying = false;
        _activeShlokaId = null;
        onStateChanged?.call();
      }
    }
  }

  Future<bool> _isLangAvailable(String locale) async {
    try {
      final res = await _tts.isLanguageAvailable(locale);
      return res == true || res == 1;
    } catch (_) {
      return false;
    }
  }

  /// Cleans Devanagari dandas & verse numbers so TTS pauses naturally at padas.
  static String _prepareDevanagariForTts(String raw) {
    return raw
        .replaceAll(RegExp(r'\|\|.*?\|\|'), '.')
        .replaceAll(RegExp(r'॥[\s०-९0-9\-]*॥'), '.')
        .replaceAll('॥', '. ')
        .replaceAll('।', ', ')
        .replaceAll('|', ', ')
        .replaceAll('\n', ' ')
        .replaceAll(RegExp(r'\s+'), ' ')
        .trim();
  }

  /// Fallback phonetic mapping for devices without sa-IN / hi-IN TTS voices.
  static String _phoneticTransliteration(String iast) {
    return iast
        .replaceAll('ā', 'aa')
        .replaceAll('ī', 'ee')
        .replaceAll('ū', 'oo')
        .replaceAll('ṛ', 'ri')
        .replaceAll('ṝ', 'ree')
        .replaceAll('ś', 'sh')
        .replaceAll('ṣ', 'sh')
        .replaceAll('ṇ', 'n')
        .replaceAll('ṅ', 'n')
        .replaceAll('ñ', 'ny')
        .replaceAll('ṭ', 't')
        .replaceAll('ḍ', 'd')
        .replaceAll('ḥ', 'ha')
        .replaceAll('ṃ', 'm')
        .replaceAll('|', ', ');
  }

  Future<void> stop() async {
    _playbackToken++;
    _isPlaying = false;
    _activeShlokaId = null;
    try {
      await _player.stop();
    } catch (_) {}
    try {
      await _tts.stop();
    } catch (_) {}
  }
}
