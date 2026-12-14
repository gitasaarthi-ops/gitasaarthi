import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/theme/app_colors.dart';
import '../../providers/shloka_provider.dart';
import '../saves/saves_screen.dart';
import '../settings/settings_screen.dart';
import '../shloka/shloka_detail_screen.dart';
import 'milestone_screens.dart';

class JourneyScreen extends ConsumerStatefulWidget {
  final Function(int) onNavigateTab;

  const JourneyScreen({super.key, required this.onNavigateTab});

  @override
  ConsumerState<JourneyScreen> createState() => _JourneyScreenState();
}

class _JourneyScreenState extends ConsumerState<JourneyScreen> {
  final TextEditingController _reflectionController = TextEditingController();
  Set<int> _openedWeekdays = {}; // 1=Mon .. 7=Sun
  String? _eveningMood; // 'calm' | 'neutral' | 'heavy'

  static const _kWeekdaysKey = 'gs_opened_weekdays';

  @override
  void initState() {
    super.initState();
    _recordTodayWeekday();
  }

  Future<void> _recordTodayWeekday() async {
    final prefs = await SharedPreferences.getInstance();
    final existing = (prefs.getStringList(_kWeekdaysKey) ?? [])
        .map(int.tryParse)
        .whereType<int>()
        .toSet();
    final todayWd = DateTime.now().weekday;
    existing.add(todayWd);
    await prefs.setStringList(
      _kWeekdaysKey,
      existing.map((e) => e.toString()).toList(),
    );
    if (!mounted) return;
    setState(() => _openedWeekdays = existing);
  }

  @override
  void dispose() {
    _reflectionController.dispose();
    super.dispose();
  }

  void _saveReflection() {
    final text = _reflectionController.text.trim();
    final prefix = _eveningMood != null ? '[${_eveningMood!}] ' : '';
    final full = '$prefix$text'.trim();
    if (full.isEmpty) return;
    ref.read(journeyProvider.notifier).addReflection(full);
    _reflectionController.clear();
    FocusScope.of(context).unfocus();
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Evening reflection saved on device.')),
    );
  }

  IconData _treeIcon(int day) {
    if (day >= 200) return Icons.park_outlined;
    if (day >= 50) return Icons.nature_outlined;
    return Icons.eco_outlined;
  }

  String _treeStageLabel(int day) {
    if (day >= 200) return 'Full Wisdom Tree';
    if (day >= 50) return 'Growing Sapling';
    return 'Seedling Stage';
  }

  @override
  Widget build(BuildContext context) {
    final journey = ref.watch(journeyProvider);
    final allShlokas = ref.watch(allShlokasProvider);
    final chapters = ref.watch(allChaptersProvider);
    final totalShlokas = allShlokas.length;
    final unlockedCount = journey.unlockedCount;
    final readCount = journey.readShlokaIds.length;
    final savedShlokas = allShlokas
        .where((s) => journey.savedShlokaIds.contains(s.id))
        .toList();
    final progress = totalShlokas > 0 ? unlockedCount / totalShlokas : 0.0;
    const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        title: const Text(
          'My Spiritual Journey',
          style: TextStyle(
            fontFamily: 'serif',
            fontWeight: FontWeight.bold,
            fontSize: 20,
            color: AppColors.emeraldDark,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.settings_outlined,
                color: AppColors.emeraldDark),
            tooltip: 'Settings',
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const SettingsScreen()),
              );
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Growing Tree Hero Progress Card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [AppColors.emeraldDark, AppColors.emeraldMedium],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(22),
              ),
              child: Column(
                children: [
                  Container(
                    width: 84,
                    height: 84,
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.12),
                      shape: BoxShape.circle,
                      border: Border.all(color: AppColors.gold, width: 1.5),
                    ),
                    child: Icon(
                      _treeIcon(journey.journeyDay),
                      color: AppColors.gold,
                      size: 44,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    _treeStageLabel(journey.journeyDay),
                    style: const TextStyle(
                      color: AppColors.goldLight,
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Day ${journey.journeyDay} • $readCount Shlokas Read',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '$unlockedCount / $totalShlokas Unlocked (3 Per Day)',
                    style: const TextStyle(color: Colors.white70, fontSize: 12),
                  ),
                  const SizedBox(height: 14),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: LinearProgressIndicator(
                      value: progress,
                      minHeight: 7,
                      backgroundColor: Colors.white24,
                      valueColor:
                          const AlwaysStoppedAnimation<Color>(AppColors.gold),
                    ),
                  ),
                  const SizedBox(height: 16),

                  // 7-Day Mon-Sun Streak Row
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: List.generate(7, (i) {
                      final wd = i + 1;
                      final active = _openedWeekdays.contains(wd);
                      return Column(
                        children: [
                          CircleAvatar(
                            radius: 14,
                            backgroundColor: active
                                ? AppColors.gold
                                : Colors.white.withValues(alpha: 0.14),
                            child: Icon(
                              active ? Icons.check : Icons.circle_outlined,
                              size: 13,
                              color: active
                                  ? AppColors.charcoal
                                  : Colors.white54,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            weekdayLabels[i],
                            style: const TextStyle(
                              fontSize: 10,
                              color: Colors.white70,
                            ),
                          ),
                        ],
                      );
                    }),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Saved Shlokas Horizontal Carousel
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Saved Shlokas',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.bold,
                    color: AppColors.charcoal,
                  ),
                ),
                TextButton(
                  onPressed: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => const SavesScreen()),
                    );
                  },
                  child: const Text(
                    'View All',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: AppColors.emeraldDark,
                    ),
                  ),
                ),
              ],
            ),
            if (savedShlokas.isEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: AppColors.borderIvory),
                ),
                child: const Text(
                  'Bookmark any shloka on Home or Chapters to keep your favorites here.',
                  style: TextStyle(fontSize: 12, color: AppColors.textMuted),
                ),
              )
            else
              SizedBox(
                height: 110,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: savedShlokas.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 10),
                  itemBuilder: (ctx, i) {
                    final s = savedShlokas[i];
                    return InkWell(
                      onTap: () {
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (_) => ShlokaDetailScreen(shloka: s),
                          ),
                        );
                      },
                      borderRadius: BorderRadius.circular(14),
                      child: Container(
                        width: 150,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: AppColors.borderIvory),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            ClipRRect(
                              borderRadius: const BorderRadius.vertical(
                                  top: Radius.circular(13)),
                              child: SizedBox(
                                height: 56,
                                width: double.infinity,
                                child: Image.asset(
                                  s.imageAsset,
                                  fit: BoxFit.cover,
                                  errorBuilder: (_, __, ___) => Container(
                                      color: AppColors.emeraldLight),
                                ),
                              ),
                            ),
                            Padding(
                              padding: const EdgeInsets.all(8),
                              child: Text(
                                'BG ${s.chapter}.${s.verse} • ${s.shortLesson}',
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.charcoal,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
            const SizedBox(height: 20),

            // Evening Reflection (3 Icon Buttons + Optional 1-Line Note)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: AppColors.borderIvory),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Evening Reflection',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 14,
                      color: AppColors.emeraldDark,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'How was today? (Saved privately on your phone)',
                    style: TextStyle(fontSize: 12, color: AppColors.textMuted),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      _EveningMoodBtn(
                        icon: Icons.sentiment_satisfied_alt,
                        label: 'Calm',
                        selected: _eveningMood == 'calm',
                        onTap: () => setState(() => _eveningMood = 'calm'),
                      ),
                      const SizedBox(width: 8),
                      _EveningMoodBtn(
                        icon: Icons.sentiment_neutral,
                        label: 'Steady',
                        selected: _eveningMood == 'neutral',
                        onTap: () => setState(() => _eveningMood = 'neutral'),
                      ),
                      const SizedBox(width: 8),
                      _EveningMoodBtn(
                        icon: Icons.sentiment_dissatisfied,
                        label: 'Heavy',
                        selected: _eveningMood == 'heavy',
                        onTap: () => setState(() => _eveningMood = 'heavy'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _reflectionController,
                    maxLines: 2,
                    decoration: InputDecoration(
                      hintText: 'Write 1 line (optional)...',
                      filled: true,
                      fillColor: AppColors.ivory,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide:
                            const BorderSide(color: AppColors.borderIvory),
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.emeraldDark,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      onPressed: _saveReflection,
                      child: const Text('Save Reflection'),
                    ),
                  ),
                  if (journey.reflections.isNotEmpty) ...[
                    const Divider(height: 24),
                    const Text(
                      'Recent Reflections',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                        color: AppColors.charcoal,
                      ),
                    ),
                    const SizedBox(height: 8),
                    ...journey.reflections.take(3).map(
                          (r) => Padding(
                            padding: const EdgeInsets.only(bottom: 8),
                            child: Container(
                              width: double.infinity,
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: AppColors.ivoryCard,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Text(
                                'Day ${r['day'] ?? '1'}: ${r['note'] ?? ''}',
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.charcoal,
                                ),
                              ),
                            ),
                          ),
                        ),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Chapter-by-Chapter Roadmap
            const Text(
              'Chapter-by-Chapter Roadmap',
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.bold,
                color: AppColors.charcoal,
              ),
            ),
            const SizedBox(height: 10),
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: chapters.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (ctx, i) {
                final ch = chapters[i];
                final chNum = ch['number'] as int;
                final totalVerses = ch['verses'] as int;
                final startIdx = chapterStartGlobalIndex(chNum);
                final endIdx = startIdx + totalVerses - 1;
                final startDay = (startIdx ~/ kShlokasPerDay) + 1;
                final endDay = (endIdx ~/ kShlokasPerDay) + 1;

                final isUnlocked = startIdx <= journey.unlockedUpToIndex;
                final isCompleted = endIdx <= journey.unlockedUpToIndex;

                return InkWell(
                  onTap: () {
                    if (!isUnlocked) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                            'Chapter $chNum unlocks on Day $startDay after Chapter ${chNum - 1}.',
                          ),
                          duration: const Duration(seconds: 2),
                        ),
                      );
                      return;
                    }
                    if (isCompleted) {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => ChapterCompleteScreen(
                            chapterNumber: chNum,
                            totalVerses: totalVerses,
                            onRevisit: () => widget.onNavigateTab(2),
                          ),
                        ),
                      );
                    } else {
                      widget.onNavigateTab(2); // Chapters Tab
                    }
                  },
                  borderRadius: BorderRadius.circular(16),
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: isUnlocked ? Colors.white : AppColors.ivoryCard,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: (isUnlocked && !isCompleted)
                            ? AppColors.emeraldDark
                            : AppColors.borderIvory,
                        width: (isUnlocked && !isCompleted) ? 1.5 : 1,
                      ),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 40,
                          height: 40,
                          decoration: BoxDecoration(
                            color: !isUnlocked
                                ? AppColors.borderIvory
                                : (isCompleted
                                    ? AppColors.stockGreen
                                    : AppColors.emeraldDark),
                            shape: BoxShape.circle,
                          ),
                          child: Center(
                            child: !isUnlocked
                                ? const Icon(Icons.lock_outline,
                                    size: 18, color: AppColors.textMuted)
                                : (isCompleted
                                    ? const Icon(Icons.check,
                                        color: Colors.white, size: 18)
                                    : Text(
                                        '$chNum',
                                        style: const TextStyle(
                                          fontWeight: FontWeight.bold,
                                          color: Colors.white,
                                        ),
                                      )),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      'Ch $chNum: ${ch['name']}',
                                      style: TextStyle(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 13,
                                        color: isUnlocked
                                            ? AppColors.charcoal
                                            : AppColors.textMuted,
                                      ),
                                    ),
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: isUnlocked
                                          ? AppColors.goldLight
                                          : Colors.white.withValues(alpha: 0.6),
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Text(
                                      'Day $startDay–$endDay',
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.bold,
                                        color: isUnlocked
                                            ? AppColors.goldDark
                                            : AppColors.textMuted,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 3),
                              Text(
                                isUnlocked
                                    ? '$totalVerses Shlokas • ${isCompleted ? 'Completed' : 'In Progress'}'
                                    : 'Locked • Unlocks on Day $startDay',
                                style: const TextStyle(
                                  fontSize: 11.5,
                                  color: AppColors.textMuted,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
            const SizedBox(height: 20),
          ],
        ),
      ),
    );
  }
}

class _EveningMoodBtn extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _EveningMoodBtn({
    required this.icon,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            color: selected ? AppColors.emeraldLight : AppColors.ivory,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: selected ? AppColors.emeraldDark : AppColors.borderIvory,
              width: selected ? 1.5 : 1,
            ),
          ),
          child: Column(
            children: [
              Icon(
                icon,
                size: 22,
                color: selected ? AppColors.emeraldDark : AppColors.textMuted,
              ),
              const SizedBox(height: 3),
              Text(
                label,
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                  color: selected ? AppColors.emeraldDark : AppColors.charcoal,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
