import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_colors.dart';
import '../../providers/shloka_provider.dart';
import '../shloka/shloka_detail_screen.dart';

class SavesScreen extends ConsumerWidget {
  const SavesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final journey = ref.watch(journeyProvider);
    final allShlokas = ref.watch(allShlokasProvider);
    final saved =
        allShlokas.where((s) => journey.savedShlokaIds.contains(s.id)).toList();

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        title: const Text(
          'My Saved Shlokas',
          style: TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 18,
            color: AppColors.emeraldDark,
          ),
        ),
      ),
      body: saved.isEmpty
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(32),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Container(
                      width: 72,
                      height: 72,
                      decoration: BoxDecoration(
                        color: AppColors.goldLight,
                        borderRadius: BorderRadius.circular(22),
                      ),
                      child: const Icon(Icons.bookmark_border,
                          size: 36, color: AppColors.goldDark),
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'No Saved Shlokas Yet',
                      style: TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.bold,
                        color: AppColors.charcoal,
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'Tap the bookmark icon on any shloka in Home or Chapters to keep it here for quick calm.',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 13,
                        color: AppColors.textMuted,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: saved.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (ctx, i) {
                final s = saved[i];
                return Card(
                  child: ListTile(
                    contentPadding: const EdgeInsets.all(16),
                    title: Text(
                      'BG ${s.chapter}.${s.verse} • ${s.title}',
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 14,
                        color: AppColors.emeraldDark,
                      ),
                    ),
                    subtitle: Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Text(
                        s.lifeLesson,
                        style: const TextStyle(
                          fontSize: 12.5,
                          color: AppColors.charcoal,
                          height: 1.4,
                        ),
                      ),
                    ),
                    trailing: IconButton(
                      icon: const Icon(Icons.bookmark, color: AppColors.goldDark),
                      onPressed: () => ref
                          .read(journeyProvider.notifier)
                          .toggleSaveShloka(s.id),
                    ),
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => ShlokaDetailScreen(shloka: s),
                        ),
                      );
                    },
                  ),
                );
              },
            ),
    );
  }
}
