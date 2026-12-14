import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../providers/shloka_provider.dart';

class GeminiService {
  static const String _apiKey = String.fromEnvironment(
    'GEMINI_API_KEY',
    defaultValue: '',
  );

  static const List<String> _models = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
  ];

  static String _stripMarkdownFences(String raw) {
    final trimmed = raw.trim();
    if (trimmed.startsWith('```')) {
      return trimmed
          .replaceFirst(RegExp(r'^```(?:json)?\s*', caseSensitive: false), '')
          .replaceFirst(RegExp(r'\s*```$'), '')
          .trim();
    }
    return trimmed;
  }

  static String _languageLabel(AppLanguage lang) {
    switch (lang) {
      case AppLanguage.telugu:
        return 'Telugu (తెలుగు)';
      case AppLanguage.hindi:
        return 'Hindi (हिंदी)';
      case AppLanguage.english:
        return 'English';
    }
  }

  /// Queries Gemini directly for Bhagavad Gita guidance.
  /// Returns null on network error, timeout, or invalid response so callers can fall back offline.
  static Future<String?> askGita(
    String question,
    AppLanguage language, {
    String userName = 'Seeker',
  }) async {
    if (_apiKey.isEmpty) return null;

    final targetLang = _languageLabel(language);
    final hasName = userName.trim().isNotEmpty && userName != 'Seeker';
    final nameNote = hasName
        ? 'Address the user affectionately by their name "$userName" (like Krishna fondly calling Arjuna).'
        : 'Address the user warmly like a dear friend (e.g., "My dear friend" or "Sakha").';
    final prompt = '''
You are Sri Krishna speaking directly as a warm, loving, compassionate friend and guide (Sakha), just like in the Bhagavad Gita.
$nameNote
Speak in first person as Krishna with gentle warmth, reassurance, and practical wisdom—never stiff or textbook-like.
Answer in $targetLang.
Return ONLY a valid JSON object with these exact keys:
- "chapter": integer (1-18)
- "verse": integer
- "sanskrit": string (authentic Sanskrit shloka in Devanagari)
- "answer": string (2-3 warm, friendly, comforting sentences as Krishna in $targetLang)
- "practicalStep": string (1 gentle, actionable daily step in $targetLang)

User message: $question''';

    for (final model in _models) {
      try {
        final uri = Uri.parse(
          'https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=${Uri.encodeComponent(_apiKey)}',
        );
        final response = await http
            .post(
              uri,
              headers: {'Content-Type': 'application/json'},
              body: jsonEncode({
                'contents': [
                  {
                    'parts': [
                      {'text': prompt}
                    ]
                  }
                ],
                'generationConfig': {
                  'responseMimeType': 'application/json',
                  'temperature': 0.6,
                },
              }),
            )
            .timeout(const Duration(seconds: 8));

        if (response.statusCode != 200) {
          debugPrint('[GeminiService] $model failed (${response.statusCode})');
          final retryable = response.statusCode == 404 ||
              response.statusCode == 429 ||
              response.statusCode >= 500;
          if (!retryable) return null;
          continue;
        }

        final decoded = jsonDecode(response.body) as Map<String, dynamic>;
        final candidates = decoded['candidates'] as List<dynamic>?;
        final rawText =
            candidates?.firstOrNull?['content']?['parts']?[0]?['text'] as String?;
        if (rawText == null || rawText.trim().isEmpty) continue;

        final dynamic rawParsed = jsonDecode(_stripMarkdownFences(rawText));
        final Map<String, dynamic>? parsed = rawParsed is Map<String, dynamic>
            ? rawParsed
            : (rawParsed is List &&
                    rawParsed.isNotEmpty &&
                    rawParsed.first is Map
                ? Map<String, dynamic>.from(rawParsed.first as Map)
                : null);
        if (parsed == null) continue;
        final chapter = parsed['chapter'] ?? 2;
        final verse = parsed['verse'] ?? 47;
        final sanskrit = (parsed['sanskrit'] as String? ?? '').trim();
        final answer = (parsed['answer'] as String? ?? '').trim();
        final step = (parsed['practicalStep'] as String? ?? '').trim();

        if (answer.isEmpty) continue;

        final parts = <String>['Chapter $chapter, Verse $verse'];
        if (sanskrit.isNotEmpty) parts.add(sanskrit);
        parts.add(answer);
        if (step.isNotEmpty) parts.add('Next Step: $step');
        return parts.join('\n\n');
      } catch (e) {
        debugPrint('[GeminiService] $model error: $e');
      }
    }
    return null;
  }
}
