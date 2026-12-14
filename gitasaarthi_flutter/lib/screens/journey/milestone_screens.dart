import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';

class ChapterCompleteScreen extends StatelessWidget {
  final int chapterNumber;
  final int totalVerses;
  final VoidCallback onRevisit;

  const ChapterCompleteScreen({
    super.key,
    required this.chapterNumber,
    required this.totalVerses,
    required this.onRevisit,
  });

  @override
  Widget build(BuildContext context) {
    final nextChapter = chapterNumber < 18 ? chapterNumber + 1 : 1;

    return Scaffold(
      backgroundColor: AppColors.emeraldDark,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Spacer(),
              Container(
                width: 84,
                height: 84,
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.12),
                  shape: BoxShape.circle,
                  border: Border.all(color: AppColors.gold, width: 1.5),
                ),
                child: const Icon(
                  Icons.emoji_events_outlined,
                  color: AppColors.gold,
                  size: 42,
                ),
              ),
              const SizedBox(height: 20),
              Text(
                'Chapter $chapterNumber Completed',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontFamily: 'serif',
                  fontSize: 28,
                  fontWeight: FontWeight.w800,
                  color: AppColors.gold,
                ),
              ),
              const SizedBox(height: 16),
              ClipRRect(
                borderRadius: BorderRadius.circular(20),
                child: SizedBox(
                  height: 180,
                  width: double.infinity,
                  child: Image.asset(
                    'assets/images/shloka_courage.jpg',
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) =>
                        Container(color: AppColors.emeraldMedium),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Text(
                'You finished $totalVerses shlokas',
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: AppColors.ivory,
                ),
              ),
              const Spacer(),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.gold,
                    foregroundColor: AppColors.charcoal,
                    padding: const EdgeInsets.symmetric(vertical: 15),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                  ),
                  onPressed: () => Navigator.of(context).pop(),
                  child: Text(
                    chapterNumber < 18
                        ? 'Continue to Chapter $nextChapter'
                        : 'Finish Full Gita Journey',
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 15,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 10),
              TextButton(
                onPressed: () {
                  Navigator.of(context).pop();
                  onRevisit();
                },
                child: Text(
                  'Revisit Chapter $chapterNumber',
                  style: const TextStyle(
                    color: AppColors.goldLight,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class GitaCompleteScreen extends StatelessWidget {
  final int totalVerses;
  final VoidCallback onRestartJourney;
  final VoidCallback onOpenSaved;

  const GitaCompleteScreen({
    super.key,
    required this.totalVerses,
    required this.onRestartJourney,
    required this.onOpenSaved,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.emeraldDark,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Spacer(),
              Container(
                width: 96,
                height: 96,
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.12),
                  shape: BoxShape.circle,
                  border: Border.all(color: AppColors.gold, width: 2),
                ),
                child: const Icon(
                  Icons.park_outlined,
                  color: AppColors.gold,
                  size: 48,
                ),
              ),
              const SizedBox(height: 22),
              const Text(
                'You Completed The Gita',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontFamily: 'serif',
                  fontSize: 30,
                  fontWeight: FontWeight.w800,
                  color: AppColors.gold,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                '$totalVerses Shlokas • 234 Days',
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: AppColors.ivory,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Now live it, one day at a time',
                style: TextStyle(
                  fontSize: 14,
                  color: AppColors.ivory.withValues(alpha: 0.8),
                ),
              ),
              const Spacer(),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.gold,
                    foregroundColor: AppColors.charcoal,
                    padding: const EdgeInsets.symmetric(vertical: 15),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                  ),
                  onPressed: () {
                    Navigator.of(context).pop();
                    onRestartJourney();
                  },
                  child: const Text(
                    'Restart Journey — Day 1',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
                  ),
                ),
              ),
              const SizedBox(height: 10),
              TextButton(
                onPressed: () {
                  Navigator.of(context).pop();
                  onOpenSaved();
                },
                child: const Text(
                  'Re-read Favourite Shlokas',
                  style: TextStyle(
                    color: AppColors.goldLight,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
