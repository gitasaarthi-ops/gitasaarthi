import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../core/theme/app_colors.dart';
import '../../providers/shloka_provider.dart';
import '../../widgets/promotional_banner_widget.dart';
import '../../widgets/admob_banner_widget.dart';

class TodayTab extends ConsumerStatefulWidget {
  final Function(int) onNavigateTab;

  const TodayTab({super.key, required this.onNavigateTab});

  @override
  ConsumerState<TodayTab> createState() => _TodayTabState();
}

class _TodayTabState extends ConsumerState<TodayTab> {
  bool _isPlaying = false;
  String _selectedMood = 'All';

  final moods = [
    {'label': 'All', 'icon': LucideIcons.sparkles},
    {'label': 'Anxiety', 'icon': LucideIcons.compass},
    {'label': 'Anger', 'icon': LucideIcons.flame},
    {'label': 'Duty', 'icon': LucideIcons.bookOpen},
    {'label': 'Peace', 'icon': LucideIcons.smile},
  ];

  @override
  Widget build(BuildContext context) {
    final shloka = ref.watch(dailyShlokaProvider);

    return Scaffold(
      backgroundColor: AppColors.ivory,
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Top Welcome Header
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppColors.ivoryCard,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AppColors.borderIvory),
              ),
              child: Row(
                children: [
                  Container(
                    width: 44,
                    height: 44,
                    decoration: BoxDecoration(
                      color: AppColors.emeraldDark,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: const Icon(LucideIcons.sparkles, color: AppColors.gold, size: 22),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: const [
                        Text('Brahma Muhurta Wisdom', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.goldDark)),
                        Text('Your Daily Shloka & Life Guidance', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.charcoal)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Mood Selector Chips
            const Text('What are you experiencing right now?', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.textMuted)),
            const SizedBox(height: 8),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: moods.map((m) {
                  final isSelected = _selectedMood == m['label'];
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Row(
                        children: [
                          Icon(m['icon'] as IconData, size: 14, color: isSelected ? Colors.white : AppColors.goldDark),
                          const SizedBox(width: 4),
                          Text(m['label'] as String),
                        ],
                      ),
                      selected: isSelected,
                      selectedColor: AppColors.emeraldDark,
                      labelStyle: TextStyle(color: isSelected ? Colors.white : AppColors.charcoal, fontSize: 11, fontWeight: FontWeight.bold),
                      onSelected: (_) => setState(() => _selectedMood = m['label'] as String),
                    ),
                  );
                }).toList(),
              ),
            ),
            const SizedBox(height: 12),

            // Dynamic Promotional Banner (Managed by Ads Admin via /api/ads)
            const PromotionalBannerWidget(placement: 'home_top'),
            const SizedBox(height: 12),

            // Daily Shloka Card
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: AppColors.emeraldDark,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text('Chapter ${shloka.chapter} • Verse ${shloka.verse}', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                        ),
                        // Audio Chanting Button
                        IconButton.filled(
                          style: IconButton.styleFrom(backgroundColor: AppColors.emeraldLight),
                          icon: Icon(_isPlaying ? Icons.pause : Icons.play_arrow, color: AppColors.emeraldDark),
                          onPressed: () {
                            setState(() => _isPlaying = !_isPlaying);
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(_isPlaying ? 'Chanting Verse ${shloka.chapter}.${shloka.verse}...' : 'Chanting Paused'),
                                duration: const Duration(milliseconds: 1000),
                              ),
                            );
                          },
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),

                    // Sanskrit Verse
                    Text(
                      shloka.sanskrit,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontFamily: 'serif',
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: AppColors.charcoal,
                        height: 1.6,
                      ),
                    ),
                    const SizedBox(height: 12),

                    // Transliteration
                    Text(
                      shloka.transliteration,
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontSize: 12, fontStyle: FontStyle.italic, color: AppColors.textMuted),
                    ),
                    const Divider(height: 28),

                    // Telugu Meaning
                    const Text('తెలుగు భావం:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.emeraldDark)),
                    const SizedBox(height: 4),
                    Text(shloka.teluguMeaning, style: const TextStyle(fontSize: 13, height: 1.5)),
                    const SizedBox(height: 14),

                    // English Meaning
                    const Text('English Translation:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.emeraldDark)),
                    const SizedBox(height: 4),
                    Text(shloka.englishMeaning, style: const TextStyle(fontSize: 12, color: AppColors.charcoal, height: 1.4)),
                    const SizedBox(height: 14),

                    // Word-by-Word Anvaya
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: AppColors.ivoryCard,
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('పద విభాగం (Anvaya):', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 11, color: AppColors.goldDark)),
                          const SizedBox(height: 4),
                          Text(shloka.wordByWord, style: const TextStyle(fontSize: 11, height: 1.4)),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Practical Life Application
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFECFDF5),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: Colors.emerald.shade200),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('🧠 Mind Management Application:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: AppColors.emeraldDark)),
                          const SizedBox(height: 4),
                          Text(shloka.application, style: const TextStyle(fontSize: 12, height: 1.4, color: AppColors.charcoal)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Quick Ask Gita Counselor CTA
            InkWell(
              onTap: () => widget.onNavigateTab(2), // Switch to Ask Gita Tab
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [AppColors.emeraldDark, AppColors.emeraldMedium]),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  children: const [
                    Icon(LucideIcons.sparkles, color: AppColors.gold, size: 24),
                    SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Confused or Overwhelmed?', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14)),
                          Text('Ask Gita AI for Vedic psychological solutions', style: TextStyle(color: Colors.white70, fontSize: 11)),
                        ],
                      ),
                    ),
                    Icon(LucideIcons.arrowRight, color: AppColors.gold),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),

            // Google AdMob Standard Mobile Banner
            const AdMobBannerWidget(),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }
}
