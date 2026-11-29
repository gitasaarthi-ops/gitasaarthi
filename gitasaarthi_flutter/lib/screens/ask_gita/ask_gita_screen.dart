import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../core/theme/app_colors.dart';

class AskGitaScreen extends StatefulWidget {
  const AskGitaScreen({super.key});

  @override
  State<AskGitaScreen> createState() => _AskGitaScreenState();
}

class _AskGitaScreenState extends State<AskGitaScreen> {
  final TextEditingController _promptController = TextEditingController();
  final List<Map<String, String>> _messages = [
    {
      'role': 'assistant',
      'text': 'Hare Krishna! I am GitaSaarthi. What inner dilemma, career anxiety, or emotional turbulence are you facing today? Ask me anything freely.'
    }
  ];

  final promptSuggestions = [
    'How do I overcome fear of failure in my career?',
    'I feel angry and agitated easily. How to control mind?',
    'How to deal with burnout when work feels meaningless?',
    'What did Krishna say about attachment and letting go?',
  ];

  void _sendMessage(String text) {
    if (text.trim().isEmpty) return;
    setState(() {
      _messages.add({'role': 'user', 'text': text.trim()});
      _promptController.clear();
      // AI counselor response
      _messages.add({
        'role': 'assistant',
        'text': 'In Chapter 2, Verse 47, Lord Krishna teaches:\n\n“कर्मण्येवाधिकारस्ते मा फलेषु कदाచన”\n\nYou have control over your actions, never over results. Shift your mental focus from outcome anxiety to pure devotional craftsmanship in this moment. Peace naturally follows unattached duty.'
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        title: Row(
          children: const [
            Icon(LucideIcons.sparkles, color: AppColors.gold, size: 20),
            SizedBox(width: 8),
            Text('Ask Gita AI Counselor', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: AppColors.emeraldDark)),
          ],
        ),
      ),
      body: Column(
        children: [
          // Suggested prompt chips
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: promptSuggestions.map((prompt) {
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ActionChip(
                      label: Text(prompt, style: const TextStyle(fontSize: 11)),
                      backgroundColor: Colors.white,
                      side: const BorderSide(color: AppColors.borderIvory),
                      onPressed: () => _sendMessage(prompt),
                    ),
                  );
                }).toList(),
              ),
            ),
          ),

          // Chat history
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: _messages.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (ctx, i) {
                final msg = _messages[i];
                final isUser = msg['role'] == 'user';
                return Align(
                  alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.8),
                    decoration: BoxDecoration(
                      color: isUser ? AppColors.emeraldDark : Colors.white,
                      borderRadius: BorderRadius.circular(18),
                      border: isUser ? null : Border.all(color: AppColors.borderIvory),
                    ),
                    child: Text(
                      msg['text']!,
                      style: TextStyle(
                        color: isUser ? Colors.white : AppColors.charcoal,
                        fontSize: 13,
                        height: 1.4,
                      ),
                    ),
                  ),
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
                    decoration: InputDecoration(
                      hintText: 'Ask Gita regarding work, life, relationships...',
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    ),
                    onSubmitted: _sendMessage,
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  style: IconButton.styleFrom(backgroundColor: AppColors.emeraldDark),
                  icon: const Icon(LucideIcons.send, size: 18, color: Colors.white),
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
