import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import '../../core/theme/app_colors.dart';
import '../../models/shloka_model.dart';
import '../../providers/shloka_provider.dart';
import '../../services/ad_service.dart';
import '../../services/gemini_service.dart';
import '../../services/offline_counselor.dart';
import '../../widgets/skeleton_loader.dart';

class AskGitaScreen extends ConsumerStatefulWidget {
  const AskGitaScreen({super.key});

  @override
  ConsumerState<AskGitaScreen> createState() => _AskGitaScreenState();
}

class _AskGitaScreenState extends ConsumerState<AskGitaScreen> {
  final TextEditingController _promptController = TextEditingController();
  bool _isLoading = false;

  final List<Map<String, String>> _messages = [
    {
      'role': 'assistant',
      'text':
          'Radhe Radhe, my friend! I am right here with you. Tell me what is on your heart — sadness, stress, anger, or confusion — and let us walk through it together with a shloka from the Gita.'
    }
  ];

  final promptSuggestions = const [
    'I am feeling stressed',
    'How to overcome self-doubt?',
    'What does Gita say about peace?',
    'Facing difficult choices',
  ];

  @override
  void dispose() {
    _promptController.dispose();
    super.dispose();
  }

  String _formatCounselorReply(OfflineCounselorResult r) {
    final s = r.shloka;
    return 'Chapter ${s.chapter}, Verse ${s.verse} • ${s.title}\n\n${s.sanskrit}\n\n${r.guidance}\n\nToday’s Action: ${r.action}';
  }

  Future<String> _askGitaOfflineFirst(
      String question, List<Shloka> unlocked) async {
    final journey = ref.read(journeyProvider);
    final language = journey.language;

    // 1. Try live backend /api/ask-gita first (keeps Gemini API key server-side
    //    and handles English/Telugu/Hindi + conversation history consistently).
    try {
      final uri = Uri.parse('${AdService.baseUrl}/api/ask-gita');
      final langParam = language == AppLanguage.telugu
          ? 'తెలుగు'
          : (language == AppLanguage.hindi ? 'हिंदी' : 'English');
      final recentHistory = _messages
          .skip(_messages.length > 6 ? _messages.length - 6 : 0)
          .map((m) => {
                'role': m['role'] == 'user' ? 'user' : 'ai',
                'text': m['text'] ?? '',
              })
          .toList();

      final response = await http
          .post(
            uri,
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'query': question,
              'language': langParam,
              'userName': journey.userName,
              'history': recentHistory,
            }),
          )
          .timeout(const Duration(seconds: 9));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body) as Map<String, dynamic>;
        final refData = data['reference'] as Map<String, dynamic>?;
        final chapter = refData?['chapter'] ?? 2;
        final verse = refData?['verse'] ?? 47;
        final sanskrit = (refData?['sanskrit'] as String? ?? '').trim();
        final answer = (data['answer'] as String? ?? '').trim();
        final practicalStep = (data['practicalStep'] as String? ?? '').trim();

        if (answer.isNotEmpty) {
          final parts = <String>['Chapter $chapter, Verse $verse'];
          if (sanskrit.isNotEmpty) parts.add(sanskrit);
          parts.add(answer);
          if (practicalStep.isNotEmpty) parts.add('Next Step: $practicalStep');
          return parts.join('\n\n');
        }
      }
    } catch (_) {
      // Fall through to direct Gemini (if configured) or offline counselor
    }

    // 2. Direct Gemini fallback if GEMINI_API_KEY was provided at build time
    final geminiReply = await GeminiService.askGita(
      question,
      language,
      userName: journey.userName,
    );
    if (geminiReply != null) {
      return geminiReply;
    }

    // 3. Offline fallback from 30 emotion x 2 variation counselor
    final offline = OfflineCounselor.match(question, unlocked);
    return _formatCounselorReply(offline);
  }

  Future<void> _sendMessage(String text) async {
    final trimmed = text.trim();
    if (trimmed.isEmpty || _isLoading) return;

    final unlocked = ref.read(unlockedShlokasProvider);
    setState(() {
      _messages.add({'role': 'user', 'text': trimmed});
      _promptController.clear();
      _isLoading = true;
    });

    final replyText = await _askGitaOfflineFirst(trimmed, unlocked);
    if (!mounted) return;
    setState(() {
      _isLoading = false;
      _messages.add({'role': 'assistant', 'text': replyText});
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        centerTitle: true,
        title: const Column(
          children: [
            Icon(Icons.auto_awesome, color: AppColors.gold, size: 22),
            SizedBox(height: 2),
            Text(
              'Ask Gita AI Counselor',
              style: TextStyle(
                fontFamily: 'serif',
                fontWeight: FontWeight.bold,
                fontSize: 18,
                color: AppColors.emeraldDark,
              ),
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          // Centered stacked suggestion pills matching Showcase
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 6, 20, 6),
            child: Wrap(
              alignment: WrapAlignment.center,
              spacing: 8,
              runSpacing: 6,
              children: promptSuggestions.map((prompt) {
                return ActionChip(
                  label: Text(
                    prompt,
                    style: const TextStyle(
                      fontSize: 11.5,
                      color: AppColors.charcoal,
                    ),
                  ),
                  backgroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(20),
                    side: const BorderSide(color: AppColors.borderIvory),
                  ),
                  onPressed: () => _sendMessage(prompt),
                );
              }).toList(),
            ),
          ),

          // Chat history
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: _messages.length + (_isLoading ? 1 : 0),
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (ctx, i) {
                if (_isLoading && i == _messages.length) {
                  return Align(
                    alignment: Alignment.centerLeft,
                    child: ConstrainedBox(
                      constraints: BoxConstraints(
                        maxWidth: MediaQuery.of(context).size.width * 0.82,
                      ),
                      child: const ChatSkeletonBubble(),
                    ),
                  );
                }
                final msg = _messages[i];
                final isUser = msg['role'] == 'user';
                return Row(
                  mainAxisAlignment:
                      isUser ? MainAxisAlignment.end : MainAxisAlignment.start,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (!isUser) ...[
                      const CircleAvatar(
                        radius: 15,
                        backgroundImage:
                            AssetImage('assets/images/krishna_hero.jpg'),
                        backgroundColor: AppColors.emeraldLight,
                      ),
                      const SizedBox(width: 8),
                    ],
                    Flexible(
                      child: Container(
                        padding: const EdgeInsets.all(14),
                        constraints: BoxConstraints(
                          maxWidth: MediaQuery.of(context).size.width * 0.76,
                        ),
                        decoration: BoxDecoration(
                          color: isUser ? AppColors.emeraldDark : Colors.white,
                          borderRadius: BorderRadius.circular(18),
                          border: isUser
                              ? null
                              : Border.all(color: AppColors.borderIvory),
                        ),
                        child: Text(
                          msg['text']!,
                          style: TextStyle(
                            color: isUser ? Colors.white : AppColors.charcoal,
                            fontSize: 13,
                            height: 1.45,
                          ),
                        ),
                      ),
                    ),
                  ],
                );
              },
            ),
          ),

          // Message input bar
          Container(
            padding: const EdgeInsets.all(12),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(top: BorderSide(color: AppColors.borderIvory)),
            ),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _promptController,
                    textInputAction: TextInputAction.send,
                    onSubmitted: _sendMessage,
                    decoration: InputDecoration(
                      hintText: 'Write a message...',
                      hintStyle: const TextStyle(fontSize: 13),
                      filled: true,
                      fillColor: AppColors.ivory,
                      contentPadding: const EdgeInsets.symmetric(
                          horizontal: 14, vertical: 10),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(24),
                        borderSide:
                            const BorderSide(color: AppColors.borderIvory),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  style: IconButton.styleFrom(
                    backgroundColor: AppColors.emeraldDark,
                  ),
                  icon: const Icon(Icons.send, color: Colors.white, size: 18),
                  onPressed: () => _sendMessage(_promptController.text),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
