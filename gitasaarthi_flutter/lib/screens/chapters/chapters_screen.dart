import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../core/theme/app_colors.dart';
import '../../providers/shloka_provider.dart';

class ChaptersScreen extends ConsumerWidget {
  const ChaptersScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final chapters = ref.watch(allChaptersProvider);

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        title: const Text(
          '18 Chapters of Gita',
          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: AppColors.emeraldDark),
        ),
      ),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: chapters.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (ctx, i) {
          final ch = chapters[i];
          return Card(
            child: ListTile(
              contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              leading: Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: AppColors.emeraldLight,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Center(
                  child: Text(
                    '${ch['number']}',
                    style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.emeraldDark),
                  ),
                ),
              ),
              title: Text(ch['name'] as String, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
              subtitle: Text(ch['nameTe'] as String, style: const TextStyle(color: AppColors.emeraldDark, fontSize: 12)),
              trailing: Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.ivoryCard,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text('${ch['verses']} Shlokas', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppColors.goldDark)),
              ),
              onTap: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Opening Chapter ${ch['number']}: ${ch['name']}')),
                );
              },
            ),
          );
        },
      ),
    );
  }
}
