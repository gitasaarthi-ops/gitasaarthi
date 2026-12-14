import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_colors.dart';
import '../../models/shloka_model.dart';
import '../../providers/shloka_provider.dart';
import '../shloka/shloka_detail_screen.dart';

class ChaptersScreen extends ConsumerStatefulWidget {
  const ChaptersScreen({super.key});

  @override
  ConsumerState<ChaptersScreen> createState() => _ChaptersScreenState();
}

class _ChaptersScreenState extends ConsumerState<ChaptersScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _query = '';

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final chapters = ref.watch(allChaptersProvider);
    final allShlokas = ref.watch(allShlokasProvider);
    final journey = ref.watch(journeyProvider);
    final totalShlokas = allShlokas.length;
    final totalRead = journey.readShlokaIds.length;
    final overallProgress =
        totalShlokas > 0 ? totalRead / totalShlokas : 0.0;

    final q = _query.trim().toLowerCase();
    final filteredChapters = q.isEmpty
        ? chapters
        : chapters.where((ch) {
            final numStr = '${ch['number']}';
            final name = (ch['name'] as String).toLowerCase();
            final nameTe = (ch['nameTe'] as String).toLowerCase();
            return numStr.contains(q) ||
                name.contains(q) ||
                nameTe.contains(q);
          }).toList();

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        title: const Text(
          '18 Chapters • 700 Shlokas',
          style: TextStyle(
            fontFamily: 'serif',
            fontWeight: FontWeight.bold,
            fontSize: 19,
            color: AppColors.emeraldDark,
          ),
        ),
      ),
      body: Column(
        children: [
          // Search Bar
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 10),
            child: TextField(
              controller: _searchController,
              onChanged: (val) => setState(() => _query = val),
              decoration: InputDecoration(
                hintText: 'Search',
                hintStyle: const TextStyle(
                  fontSize: 13.5,
                  color: AppColors.textMuted,
                ),
                prefixIcon: const Icon(
                  Icons.search,
                  size: 19,
                  color: AppColors.textMuted,
                ),
                suffixIcon: _query.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.close, size: 17),
                        onPressed: () {
                          _searchController.clear();
                          setState(() => _query = '');
                        },
                      )
                    : null,
                filled: true,
                fillColor: Colors.white,
                isDense: true,
                contentPadding: const EdgeInsets.symmetric(vertical: 11),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14),
                  borderSide: const BorderSide(color: AppColors.borderIvory),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14),
                  borderSide: const BorderSide(color: AppColors.goldDark),
                ),
              ),
            ),
          ),

          // Overall Progress Card
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: AppColors.borderIvory),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '$totalRead / $totalShlokas Shlokas Read',
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 12.5,
                          color: AppColors.charcoal,
                        ),
                      ),
                      Text(
                        '${journey.unlockedCount} unlocked',
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: AppColors.goldDark,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(6),
                    child: LinearProgressIndicator(
                      value: overallProgress.clamp(0.015, 1.0),
                      minHeight: 5,
                      backgroundColor: AppColors.ivoryCard,
                      valueColor: const AlwaysStoppedAnimation<Color>(
                          AppColors.goldDark),
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Visual Chapter Cards
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
              itemCount: filteredChapters.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (ctx, i) {
                final ch = filteredChapters[i];
                final chNum = ch['number'] as int;
                final totalVerses = ch['verses'] as int;
                final startIdx = chapterStartGlobalIndex(chNum);
                final isUnlocked = startIdx <= journey.unlockedUpToIndex;

                final unlockedInChapter = isUnlocked
                    ? ((journey.unlockedUpToIndex - startIdx + 1)
                        .clamp(0, totalVerses))
                    : 0;
                final chapterShlokas =
                    allShlokas.sublist(startIdx, startIdx + totalVerses);
                final readInChapter = chapterShlokas
                    .where((s) => journey.readShlokaIds.contains(s.id))
                    .length;
                final progress =
                    totalVerses > 0 ? unlockedInChapter / totalVerses : 0.0;
                final nextVerse = (unlockedInChapter + 1).clamp(1, totalVerses);
                final chapterAsset = 'assets/images/chapters/ch_$chNum.jpg';

                return InkWell(
                  onTap: () {
                    if (!isUnlocked) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                            'Chapter $chNum unlocks automatically after Chapter ${chNum - 1}.',
                          ),
                          duration: const Duration(seconds: 2),
                        ),
                      );
                      return;
                    }
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => _ChapterVersesScreen(
                          chapter: ch,
                          shlokas: chapterShlokas,
                          startGlobalIndex: startIdx,
                        ),
                      ),
                    );
                  },
                  borderRadius: BorderRadius.circular(18),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(18),
                    child: Container(
                      constraints: const BoxConstraints(minHeight: 120),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(18),
                        border: Border.all(
                          color: isUnlocked
                              ? AppColors.goldDark.withValues(alpha: 0.75)
                              : AppColors.borderIvory,
                          width: isUnlocked ? 1.4 : 1,
                        ),
                      ),
                      child: Stack(
                        children: [
                          // Right-side blended chapter illustration
                          Positioned(
                            top: 0,
                            bottom: 0,
                            right: 0,
                            width: 128,
                            child: Opacity(
                              opacity: isUnlocked ? 0.92 : 0.55,
                              child: Stack(
                                fit: StackFit.expand,
                                children: [
                                  Image.asset(
                                    chapterAsset,
                                    fit: BoxFit.cover,
                                    errorBuilder: (_, __, ___) => Container(
                                      decoration: BoxDecoration(
                                        gradient: LinearGradient(
                                          begin: Alignment.topLeft,
                                          end: Alignment.bottomRight,
                                          colors: [
                                            AppColors.ivoryCard,
                                            AppColors.goldLight
                                                .withValues(alpha: 0.65),
                                          ],
                                        ),
                                      ),
                                      child: const Center(
                                        child: Icon(
                                          Icons.spa_outlined,
                                          color: AppColors.goldDark,
                                          size: 32,
                                        ),
                                      ),
                                    ),
                                  ),
                                  Container(
                                    decoration: BoxDecoration(
                                      gradient: LinearGradient(
                                        begin: Alignment.centerLeft,
                                        end: Alignment.centerRight,
                                        colors: [
                                          Colors.white,
                                          Colors.white.withValues(alpha: 0.55),
                                          Colors.white.withValues(alpha: 0.0),
                                        ],
                                        stops: const [0.0, 0.35, 0.95],
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),

                          // Left-side Chapter Content
                          Padding(
                            padding: const EdgeInsets.fromLTRB(16, 14, 112, 14),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                if (!isUnlocked) ...[
                                  Container(
                                    width: 34,
                                    height: 34,
                                    margin: const EdgeInsets.only(
                                        top: 4, right: 12),
                                    decoration: BoxDecoration(
                                      color: AppColors.ivoryCard,
                                      borderRadius: BorderRadius.circular(10),
                                      border: Border.all(
                                        color: AppColors.gold
                                            .withValues(alpha: 0.45),
                                      ),
                                    ),
                                    child: const Icon(
                                      Icons.lock_outline,
                                      size: 17,
                                      color: AppColors.goldDark,
                                    ),
                                  ),
                                ],
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        'Chapter $chNum',
                                        style: const TextStyle(
                                          fontSize: 11.5,
                                          fontWeight: FontWeight.w700,
                                          color: AppColors.goldDark,
                                        ),
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        ch['name'] as String,
                                        style: TextStyle(
                                          fontWeight: FontWeight.bold,
                                          fontSize: 15,
                                          color: isUnlocked
                                              ? AppColors.charcoal
                                              : AppColors.textMuted,
                                        ),
                                      ),
                                      const SizedBox(height: 2),
                                      if (isUnlocked) ...[
                                        Text(
                                          ch['nameTe'] as String,
                                          style: const TextStyle(
                                            color: AppColors.emeraldDark,
                                            fontSize: 12,
                                            fontWeight: FontWeight.w500,
                                          ),
                                        ),
                                        const SizedBox(height: 10),
                                        Text(
                                          '$unlockedInChapter/$totalVerses Completed',
                                          style: const TextStyle(
                                            fontSize: 11.5,
                                            fontWeight: FontWeight.w700,
                                            color: AppColors.charcoal,
                                          ),
                                        ),
                                        const SizedBox(height: 5),
                                        ClipRRect(
                                          borderRadius:
                                              BorderRadius.circular(6),
                                          child: LinearProgressIndicator(
                                            value: progress,
                                            minHeight: 5,
                                            backgroundColor:
                                                AppColors.ivoryCard,
                                            valueColor:
                                                const AlwaysStoppedAnimation<
                                                    Color>(AppColors.goldDark),
                                          ),
                                        ),
                                        const SizedBox(height: 5),
                                        Text(
                                          readInChapter > 0
                                              ? '$readInChapter read • Next: Shloka $nextVerse'
                                              : 'Next: Shloka $nextVerse',
                                          style: const TextStyle(
                                            fontSize: 11,
                                            color: AppColors.textMuted,
                                          ),
                                        ),
                                      ] else ...[
                                        Text(
                                          '$totalVerses Shlokas',
                                          style: const TextStyle(
                                            fontSize: 11.5,
                                            color: AppColors.textMuted,
                                          ),
                                        ),
                                        const SizedBox(height: 8),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                              horizontal: 9, vertical: 4),
                                          decoration: BoxDecoration(
                                            color: AppColors.ivoryCard,
                                            borderRadius:
                                                BorderRadius.circular(10),
                                          ),
                                          child: Text(
                                            'Unlocks after Ch ${chNum - 1}',
                                            style: const TextStyle(
                                              fontSize: 10.5,
                                              fontWeight: FontWeight.w600,
                                              color: AppColors.goldDark,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _ChapterVersesScreen extends ConsumerStatefulWidget {
  final Map<String, dynamic> chapter;
  final List<Shloka> shlokas;
  final int startGlobalIndex;

  const _ChapterVersesScreen({
    required this.chapter,
    required this.shlokas,
    required this.startGlobalIndex,
  });

  @override
  ConsumerState<_ChapterVersesScreen> createState() =>
      _ChapterVersesScreenState();
}

class _ChapterVersesScreenState extends ConsumerState<_ChapterVersesScreen> {
  bool _gridMode = true;

  @override
  Widget build(BuildContext context) {
    final journey = ref.watch(journeyProvider);
    final shlokas = widget.shlokas;

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        iconTheme: const IconThemeData(color: AppColors.emeraldDark),
        title: Text(
          'Ch ${widget.chapter['number']}: ${widget.chapter['name']}',
          style: const TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 16,
            color: AppColors.emeraldDark,
          ),
        ),
        actions: [
          IconButton(
            icon: Icon(
              _gridMode ? Icons.view_list_outlined : Icons.grid_view_rounded,
              color: AppColors.emeraldDark,
            ),
            tooltip: _gridMode ? 'List View' : 'Grid View',
            onPressed: () => setState(() => _gridMode = !_gridMode),
          ),
        ],
      ),
      body: _gridMode
          ? GridView.builder(
              padding: const EdgeInsets.all(16),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 5,
                crossAxisSpacing: 10,
                mainAxisSpacing: 10,
                childAspectRatio: 1.0,
              ),
              itemCount: shlokas.length,
              itemBuilder: (ctx, i) {
                final s = shlokas[i];
                final globalIdx = widget.startGlobalIndex + i;
                final isUnlocked = globalIdx <= journey.unlockedUpToIndex;
                final isRead = journey.readShlokaIds.contains(s.id);
                final isCurrent = globalIdx == journey.unlockedUpToIndex;
                final unlockDay = (globalIdx ~/ kShlokasPerDay) + 1;

                return InkWell(
                  onTap: () {
                    if (!isUnlocked) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                            'Verse ${s.chapter}.${s.verse} unlocks on Day $unlockDay.',
                          ),
                          duration: const Duration(seconds: 2),
                        ),
                      );
                      return;
                    }
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => ShlokaDetailScreen(shloka: s),
                      ),
                    );
                  },
                  borderRadius: BorderRadius.circular(14),
                  child: Container(
                    decoration: BoxDecoration(
                      color: !isUnlocked
                          ? AppColors.ivoryCard
                          : (isRead
                              ? AppColors.emeraldDark
                              : Colors.white),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: isCurrent
                            ? AppColors.goldDark
                            : AppColors.borderIvory,
                        width: isCurrent ? 2 : 1,
                      ),
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          '${s.verse}',
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 15,
                            color: !isUnlocked
                                ? AppColors.textMuted
                                : (isRead ? Colors.white : AppColors.charcoal),
                          ),
                        ),
                        const SizedBox(height: 2),
                        Icon(
                          !isUnlocked
                              ? Icons.lock_outline
                              : (isRead
                                  ? Icons.check_circle
                                  : Icons.play_arrow_rounded),
                          size: 13,
                          color: !isUnlocked
                              ? AppColors.textMuted
                              : (isRead
                                  ? AppColors.gold
                                  : AppColors.emeraldDark),
                        ),
                      ],
                    ),
                  ),
                );
              },
            )
          : ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: shlokas.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (ctx, i) {
                final s = shlokas[i];
                final globalIdx = widget.startGlobalIndex + i;
                final isUnlocked = globalIdx <= journey.unlockedUpToIndex;
                final isRead = journey.readShlokaIds.contains(s.id);
                final unlockDay = (globalIdx ~/ kShlokasPerDay) + 1;

                return InkWell(
                  onTap: () {
                    if (!isUnlocked) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                            'Verse ${s.chapter}.${s.verse} unlocks on Day $unlockDay.',
                          ),
                          duration: const Duration(seconds: 2),
                        ),
                      );
                      return;
                    }
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => ShlokaDetailScreen(shloka: s),
                      ),
                    );
                  },
                  borderRadius: BorderRadius.circular(14),
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: isUnlocked ? Colors.white : AppColors.ivoryCard,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: AppColors.borderIvory),
                    ),
                    child: Row(
                      children: [
                        CircleAvatar(
                          radius: 16,
                          backgroundColor: !isUnlocked
                              ? AppColors.borderIvory
                              : (isRead
                                  ? AppColors.stockGreen
                                  : AppColors.emeraldLight),
                          child: Icon(
                            !isUnlocked
                                ? Icons.lock_outline
                                : (isRead
                                    ? Icons.check
                                    : Icons.menu_book_outlined),
                            size: 15,
                            color: !isUnlocked
                                ? AppColors.textMuted
                                : (isRead
                                    ? Colors.white
                                    : AppColors.emeraldDark),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                isUnlocked
                                    ? 'Verse ${s.chapter}.${s.verse} • ${s.title}'
                                    : 'Verse ${s.chapter}.${s.verse} • Locked',
                                style: TextStyle(
                                  fontWeight: FontWeight.bold,
                                  fontSize: 13.5,
                                  color: isUnlocked
                                      ? AppColors.charcoal
                                      : AppColors.textMuted,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                isUnlocked
                                    ? s.shortLesson
                                    : 'Unlocks automatically on Day $unlockDay',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.textMuted,
                                ),
                              ),
                            ],
                          ),
                        ),
                        if (isUnlocked)
                          const Icon(Icons.chevron_right,
                              color: AppColors.goldDark, size: 18),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
