import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:share_plus/share_plus.dart';
import '../../core/theme/app_colors.dart';
import '../../models/shloka_model.dart';
import '../../providers/shloka_provider.dart';
import '../../services/audio_service.dart';
import '../../widgets/admob_banner_widget.dart';
import '../../widgets/promotional_banner_widget.dart';
import '../../widgets/skeleton_loader.dart';
import '../saves/saves_screen.dart';
import '../shloka/shloka_detail_screen.dart';

class TodayTab extends ConsumerStatefulWidget {
  final Function(int) onNavigateTab;

  const TodayTab({super.key, required this.onNavigateTab});

  @override
  ConsumerState<TodayTab> createState() => _TodayTabState();
}

class _TodayTabState extends ConsumerState<TodayTab>
    with WidgetsBindingObserver {
  // 'meaning' | 'lesson' | null (collapsed by default so quick tiles stay visible)
  String? _expandedPanel;
  int? _manualMeaningTabIndex;
  Timer? _greetingTimer;
  DateTime _now = DateTime.now();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _greetingTimer = Timer.periodic(const Duration(minutes: 1), (_) {
      if (mounted) setState(() => _now = DateTime.now());
    });
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && mounted) {
      setState(() => _now = DateTime.now());
    }
  }

  @override
  void dispose() {
    _greetingTimer?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  String _greeting(AppLanguage lang) {
    final hour = _now.hour;
    if (hour >= 5 && hour < 12) {
      return switch (lang) {
        AppLanguage.telugu => 'శుభోదయం',
        AppLanguage.hindi => 'सुप्रभात',
        AppLanguage.english => 'Good Morning',
      };
    }
    if (hour >= 12 && hour < 17) {
      return switch (lang) {
        AppLanguage.telugu => 'శుభ మధ్యాహ్నం',
        AppLanguage.hindi => 'शुभ दोपहर',
        AppLanguage.english => 'Good Afternoon',
      };
    }
    if (hour >= 17 && hour < 21) {
      return switch (lang) {
        AppLanguage.telugu => 'శుభ సాయంత్రం',
        AppLanguage.hindi => 'शुभ संध्या',
        AppLanguage.english => 'Good Evening',
      };
    }
    return switch (lang) {
      AppLanguage.telugu => 'శుభ రాత్రి',
      AppLanguage.hindi => 'शुभ रात्रि',
      AppLanguage.english => 'Good Night',
    };
  }

  void _editGreetingName(String currentName) {
    final controller = TextEditingController(
        text: currentName == 'Seeker' ? '' : currentName);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.ivory,
        title: const Text('Your Name'),
        content: TextField(
          controller: controller,
          textCapitalization: TextCapitalization.words,
          autofocus: true,
          decoration: const InputDecoration(
            hintText: 'Enter your name',
            border: OutlineInputBorder(),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Cancel'),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.emeraldDark,
            ),
            onPressed: () {
              ref.read(journeyProvider.notifier).setUserName(controller.text);
              Navigator.of(ctx).pop();
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  IconData _moodIcon(String moodId) {
    switch (moodId) {
      case 'sad':
        return Icons.water_drop_outlined;
      case 'low':
        return Icons.battery_2_bar_outlined;
      case 'motivated':
        return Icons.bolt_outlined;
      case 'anxious':
        return Icons.psychology_outlined;
      case 'angry':
        return Icons.local_fire_department_outlined;
      case 'peace':
        return Icons.spa_outlined;
      default:
        return Icons.auto_awesome;
    }
  }

  void _shareShloka(Shloka s) {
    final text = '''
Bhagavad Gita ${s.chapter}.${s.verse} — ${s.title}

${s.sanskrit}

Life Lesson: ${s.shortLesson}

— Shared via Gita Saarthi
''';
    Share.share(text.trim(), subject: 'BG ${s.chapter}.${s.verse} • ${s.title}');
  }

  void _showRemindersDialog() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.ivory,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.notifications_active_outlined,
                color: AppColors.emeraldDark),
            SizedBox(width: 8),
            Text(
              'Daily Reminders',
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.bold,
                color: AppColors.emeraldDark,
              ),
            ),
          ],
        ),
        content: const Text(
          'Your Zero-Touch daily reminders are automatically scheduled:\n\n'
          '• 7:00 AM — Morning Shloka\n'
          '• 8:00 PM — Evening Release\n\n'
          'No login or manual setup required.',
          style: TextStyle(fontSize: 13, height: 1.5, color: AppColors.charcoal),
        ),
        actions: [
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.emeraldDark,
            ),
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Got it'),
          ),
        ],
      ),
    );
  }

  int _effectiveMeaningTab(AppLanguage lang) {
    if (_manualMeaningTabIndex != null) return _manualMeaningTabIndex!;
    return lang == AppLanguage.telugu ? 1 : 0;
  }

  String _selectedMeaningText(Shloka s, int tabIndex) {
    switch (tabIndex) {
      case 1:
        return s.teluguMeaning;
      case 2:
        return s.englishMeaning;
      case 3:
        return s.wordByWord;
      default:
        return s.simpleExplanation;
    }
  }

  @override
  Widget build(BuildContext context) {
    final journey = ref.watch(journeyProvider);
    final shloka = ref.watch(dailyShlokaProvider);
    final moods = ref.watch(moodGuidancesProvider);
    final activeMood = ref.watch(activeMoodGuidanceProvider);
    final totalShlokas = ref.watch(allShlokasProvider).length;
    final isSaved = journey.savedShlokaIds.contains(shloka.id);
    final isRead = journey.readShlokaIds.contains(shloka.id);
    final isPlaying = GitaAudioService.instance.isPlaying &&
        GitaAudioService.instance.activeShlokaId == shloka.id;
    final activeMeaningTab = _effectiveMeaningTab(journey.language);

    return Scaffold(
      backgroundColor: AppColors.ivory,
      body: CustomScrollView(
        slivers: [
          // 1. Collapsing Sticky Krishna Sunrise Hero (Option B)
          SliverAppBar(
            pinned: true,
            automaticallyImplyLeading: false,
            expandedHeight: 245,
            toolbarHeight: 60,
            backgroundColor: AppColors.emeraldDark,
            elevation: 0,
            titleSpacing: 16,
            title: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.92),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Text(
                        'GitaSaarthi',
                        style: TextStyle(
                          fontFamily: 'serif',
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: AppColors.emeraldDark,
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    InkWell(
                      onTap: () {
                        final next = journey.language == AppLanguage.telugu
                            ? AppLanguage.english
                            : (journey.language == AppLanguage.english
                                ? AppLanguage.hindi
                                : AppLanguage.telugu);
                        setState(() => _manualMeaningTabIndex = null);
                        ref.read(journeyProvider.notifier).setLanguage(next);
                      },
                      borderRadius: BorderRadius.circular(20),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 9, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.9),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.borderIvory),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.translate,
                                size: 13, color: AppColors.emeraldDark),
                            const SizedBox(width: 4),
                            Text(
                              journey.language == AppLanguage.telugu
                                  ? 'తెలుగు'
                                  : (journey.language == AppLanguage.hindi
                                      ? 'हिन्दी'
                                      : 'EN'),
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                                color: AppColors.emeraldDark,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                InkWell(
                  onTap: _showRemindersDialog,
                  borderRadius: BorderRadius.circular(22),
                  child: Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.92),
                      shape: BoxShape.circle,
                      border: Border.all(color: AppColors.borderIvory),
                    ),
                    child: Stack(
                      alignment: Alignment.center,
                      children: [
                        const Icon(
                          Icons.notifications_none_rounded,
                          color: AppColors.charcoal,
                          size: 19,
                        ),
                        Positioned(
                          top: 7,
                          right: 8,
                          child: Container(
                            width: 6,
                            height: 6,
                            decoration: const BoxDecoration(
                              color: AppColors.gold,
                              shape: BoxShape.circle,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            flexibleSpace: FlexibleSpaceBar(
              collapseMode: CollapseMode.parallax,
              background: Stack(
                fit: StackFit.expand,
                children: [
                  Image.asset(
                    'assets/images/krishna_hero.jpg',
                    fit: BoxFit.cover,
                    alignment: Alignment.topRight,
                    errorBuilder: (_, __, ___) => Container(
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          colors: [
                            AppColors.emeraldDark,
                            AppColors.emeraldMedium,
                          ],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                      ),
                    ),
                  ),
                  Container(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        colors: [
                          Colors.white.withValues(alpha: 0.65),
                          Colors.transparent,
                          AppColors.emeraldDark.withValues(alpha: 0.85),
                          AppColors.ivory,
                        ],
                        stops: const [0.0, 0.32, 0.82, 1.0],
                      ),
                    ),
                  ),
                  Positioned(
                    left: 16,
                    right: 16,
                    bottom: 22,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        InkWell(
                          onTap: () => _editGreetingName(journey.userName),
                          borderRadius: BorderRadius.circular(8),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Flexible(
                                child: Text(
                                  '${_greeting(journey.language)}, ${journey.userName}',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.w800,
                                    color: Colors.white,
                                    shadows: [
                                      Shadow(
                                          blurRadius: 8, color: Colors.black45),
                                    ],
                                  ),
                                ),
                              ),
                              if (journey.userName == 'Seeker') ...[
                                const SizedBox(width: 6),
                                Icon(
                                  Icons.edit_outlined,
                                  size: 16,
                                  color: Colors.white.withValues(alpha: 0.85),
                                ),
                              ],
                            ],
                          ),
                        ),
                        const SizedBox(height: 3),
                        const Text(
                          'One Shloka. One Insight. A Better You.',
                          style: TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w500,
                            color: Colors.white,
                            shadows: [
                              Shadow(blurRadius: 6, color: Colors.black45),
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

          // 2. Scrollable Lower Content (or Skeleton while hydrating)
          SliverToBoxAdapter(
            child: !journey.isLoaded
                ? const HomeSkeletonView()
                : Padding(
                    padding: const EdgeInsets.only(top: 10, bottom: 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Today's Gita Shloka Card
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          child: Container(
                            padding: const EdgeInsets.all(20),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(24),
                              border: Border.all(color: AppColors.borderIvory),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withValues(alpha: 0.04),
                                  blurRadius: 20,
                                  offset: const Offset(0, 8),
                                ),
                              ],
                            ),
                            child: Column(
                              children: [
                        // Card Header Row
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Row(
                                children: [
                                  const Icon(Icons.calendar_today_outlined,
                                      size: 16, color: AppColors.goldDark),
                                  const SizedBox(width: 6),
                                  Flexible(
                                    child: Text(
                                      activeMood != null
                                          ? activeMood.label
                                          : "Today's Gita Shloka",
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w800,
                                        color: AppColors.emeraldDark,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 4),
                            Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                if (activeMood == null) ...[
                                  InkWell(
                                    onTap: journey.viewingDay > 1
                                        ? () => ref
                                            .read(journeyProvider.notifier)
                                            .selectDay(journey.viewingDay - 1)
                                        : null,
                                    child: Icon(
                                      Icons.chevron_left,
                                      size: 18,
                                      color: journey.viewingDay > 1
                                          ? AppColors.emeraldDark
                                          : AppColors.borderIvory,
                                    ),
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 8, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: AppColors.goldLight,
                                      borderRadius: BorderRadius.circular(14),
                                    ),
                                    child: Text(
                                      'Day ${journey.viewingDay} / $kTotalJourneyDays',
                                      style: const TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.bold,
                                        color: AppColors.goldDark,
                                      ),
                                    ),
                                  ),
                                  InkWell(
                                    onTap: journey.viewingDay <
                                            journey.journeyDay
                                        ? () => ref
                                            .read(journeyProvider.notifier)
                                            .selectDay(journey.viewingDay + 1)
                                        : null,
                                    child: Icon(
                                      Icons.chevron_right,
                                      size: 18,
                                      color: journey.viewingDay <
                                              journey.journeyDay
                                          ? AppColors.emeraldDark
                                          : AppColors.borderIvory,
                                    ),
                                  ),
                                ],
                                IconButton(
                                  padding: EdgeInsets.zero,
                                  constraints: const BoxConstraints(),
                                  visualDensity: VisualDensity.compact,
                                  icon: Icon(
                                    isSaved
                                        ? Icons.bookmark
                                        : Icons.bookmark_outline,
                                    size: 20,
                                    color: AppColors.goldDark,
                                  ),
                                  onPressed: () => ref
                                      .read(journeyProvider.notifier)
                                      .toggleSaveShloka(shloka.id),
                                ),
                              ],
                            ),
                          ],
                        ),
                        if (activeMood == null) ...[
                          const SizedBox(height: 12),
                          Row(
                            children: List.generate(kShlokasPerDay, (slot) {
                              const slotLabels = [
                                'Morning',
                                'Afternoon',
                                'Evening',
                              ];
                              const unlockHints = [
                                '5:00 AM',
                                '12:00 PM',
                                '5:00 PM',
                              ];
                              final unlocked =
                                  journey.isSlotUnlockedOnViewingDay(slot);
                              final selected = journey.selectedSlot == slot;
                              final slotIdx =
                                  (journey.viewingDay - 1) * kShlokasPerDay +
                                      slot;
                              if (slotIdx >= totalShlokas) {
                                return const SizedBox.shrink();
                              }

                              return Expanded(
                                child: Padding(
                                  padding: EdgeInsets.only(
                                      right: slot < 2 ? 6 : 0),
                                  child: InkWell(
                                    onTap: () {
                                      if (!unlocked) {
                                        ScaffoldMessenger.of(context)
                                            .showSnackBar(
                                          SnackBar(
                                            content: Text(
                                              '${slotLabels[slot]} shloka unlocks at ${unlockHints[slot]}.',
                                            ),
                                            duration:
                                                const Duration(seconds: 2),
                                          ),
                                        );
                                        return;
                                      }
                                      ref
                                          .read(journeyProvider.notifier)
                                          .selectSlot(slot);
                                    },
                                    borderRadius: BorderRadius.circular(10),
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(
                                          vertical: 6),
                                      decoration: BoxDecoration(
                                        color: !unlocked
                                            ? AppColors.ivoryCard
                                            : (selected
                                                ? AppColors.emeraldDark
                                                : AppColors.emeraldLight),
                                        borderRadius: BorderRadius.circular(10),
                                      ),
                                      child: Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.center,
                                        children: [
                                          if (!unlocked) ...[
                                            const Icon(Icons.lock_outline,
                                                size: 11,
                                                color: AppColors.textMuted),
                                            const SizedBox(width: 3),
                                          ],
                                          Text(
                                            slotLabels[slot],
                                            style: TextStyle(
                                              fontSize: 10.5,
                                              fontWeight: FontWeight.bold,
                                              color: !unlocked
                                                  ? AppColors.textMuted
                                                  : (selected
                                                      ? Colors.white
                                                      : AppColors.emeraldDark),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                ),
                              );
                            }),
                          ),
                        ],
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
                        const SizedBox(height: 10),

                        // Lotus Divider + Chapter Verse Pill
                        Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Container(
                                width: 32,
                                height: 1,
                                color: AppColors.borderIvory),
                            const Padding(
                              padding: EdgeInsets.symmetric(horizontal: 8),
                              child: Icon(Icons.spa_outlined,
                                  size: 14, color: AppColors.gold),
                            ),
                            Container(
                                width: 32,
                                height: 1,
                                color: AppColors.borderIvory),
                          ],
                        ),
                        const SizedBox(height: 8),
                        InkWell(
                          onTap: () {
                            Navigator.of(context).push(
                              MaterialPageRoute(
                                builder: (_) =>
                                    ShlokaDetailScreen(shloka: shloka),
                              ),
                            );
                          },
                          borderRadius: BorderRadius.circular(16),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 14, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppColors.ivoryCard,
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(color: AppColors.borderIvory),
                            ),
                            child: Text(
                              'Chapter ${shloka.chapter} • Verse ${shloka.verse}',
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                                color: AppColors.goldDark,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),

                        // Concise Quote Meaning
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              '“',
                              style: TextStyle(
                                fontFamily: 'serif',
                                fontSize: 28,
                                height: 0.9,
                                color: AppColors.gold,
                              ),
                            ),
                            const SizedBox(width: 6),
                            Expanded(
                              child: Text(
                                journey.language == AppLanguage.telugu
                                    ? shloka.teluguMeaning
                                    : shloka.englishMeaning,
                                style: const TextStyle(
                                  fontSize: 12.5,
                                  height: 1.45,
                                  color: AppColors.charcoal,
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),

                        // Listen + Meaning + Lesson + Share Action Row
                        Row(
                          children: [
                            Expanded(
                              flex: 3,
                              child: InkWell(
                                onTap: () {
                                  GitaAudioService.instance.playOrPause(
                                    shloka,
                                    language: journey.language,
                                    onStateChanged: () {
                                      if (mounted) setState(() {});
                                    },
                                  );
                                },
                                borderRadius: BorderRadius.circular(24),
                                child: Container(
                                  height: 44,
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 8),
                                  decoration: BoxDecoration(
                                    color: AppColors.emeraldDark,
                                    borderRadius: BorderRadius.circular(24),
                                  ),
                                  child: FittedBox(
                                    fit: BoxFit.scaleDown,
                                    child: Row(
                                      mainAxisAlignment:
                                          MainAxisAlignment.center,
                                      children: [
                                        CircleAvatar(
                                          radius: 11,
                                          backgroundColor: AppColors.gold,
                                          child: Icon(
                                            isPlaying
                                                ? Icons.pause
                                                : Icons.play_arrow,
                                            size: 15,
                                            color: AppColors.emeraldDark,
                                          ),
                                        ),
                                        const SizedBox(width: 5),
                                        Text(
                                          isPlaying ? 'Pause' : 'Listen',
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontWeight: FontWeight.bold,
                                            fontSize: 12,
                                          ),
                                        ),
                                        const SizedBox(width: 4),
                                        const Icon(Icons.graphic_eq,
                                            color: Colors.white70, size: 14),
                                      ],
                                    ),
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(width: 6),
                            _MiniActionBtn(
                              icon: Icons.menu_book_outlined,
                              label: 'Meaning',
                              active: _expandedPanel == 'meaning',
                              onTap: () => setState(() {
                                _expandedPanel =
                                    _expandedPanel == 'meaning' ? null : 'meaning';
                              }),
                            ),
                            const SizedBox(width: 6),
                            _MiniActionBtn(
                              icon: Icons.eco_outlined,
                              label: 'Lesson',
                              active: _expandedPanel == 'lesson',
                              onTap: () => setState(() {
                                _expandedPanel =
                                    _expandedPanel == 'lesson' ? null : 'lesson';
                              }),
                            ),
                            const SizedBox(width: 6),
                            _MiniActionBtn(
                              icon: Icons.share_outlined,
                              label: 'Share',
                              active: false,
                              onTap: () => _shareShloka(shloka),
                            ),
                          ],
                        ),

                        if (_expandedPanel == 'meaning') ...[
                          const Divider(height: 24),
                          Container(
                            padding: const EdgeInsets.all(4),
                            decoration: BoxDecoration(
                              color: AppColors.ivory,
                              borderRadius: BorderRadius.circular(12),
                              border:
                                  Border.all(color: AppColors.borderIvory),
                            ),
                            child: Row(
                              children: [
                                _MeaningTabBtn(
                                  label: 'Simple',
                                  selected: activeMeaningTab == 0,
                                  onTap: () => setState(
                                      () => _manualMeaningTabIndex = 0),
                                ),
                                _MeaningTabBtn(
                                  label: 'తెలుగు',
                                  selected: activeMeaningTab == 1,
                                  onTap: () => setState(
                                      () => _manualMeaningTabIndex = 1),
                                ),
                                _MeaningTabBtn(
                                  label: 'English',
                                  selected: activeMeaningTab == 2,
                                  onTap: () => setState(
                                      () => _manualMeaningTabIndex = 2),
                                ),
                                _MeaningTabBtn(
                                  label: 'Anvaya',
                                  selected: activeMeaningTab == 3,
                                  onTap: () => setState(
                                      () => _manualMeaningTabIndex = 3),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 10),
                          Align(
                            alignment: Alignment.centerLeft,
                            child: Text(
                              _selectedMeaningText(shloka, activeMeaningTab),
                              style: const TextStyle(
                                fontSize: 12.5,
                                height: 1.5,
                                color: AppColors.charcoal,
                              ),
                            ),
                          ),
                        ],

                        if (_expandedPanel == 'lesson') ...[
                          const Divider(height: 24),
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: AppColors.emeraldLight,
                              borderRadius: BorderRadius.circular(14),
                              border:
                                  Border.all(color: AppColors.borderIvory),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Row(
                                  children: [
                                    Icon(Icons.lightbulb_outline,
                                        size: 15, color: AppColors.emeraldDark),
                                    SizedBox(width: 5),
                                    Text(
                                      'Life Lesson',
                                      style: TextStyle(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 12,
                                        color: AppColors.emeraldDark,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  shloka.lifeLesson,
                                  style: const TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w600,
                                    height: 1.4,
                                    color: AppColors.charcoal,
                                  ),
                                ),
                                const SizedBox(height: 8),
                                const Row(
                                  children: [
                                    Icon(Icons.task_alt,
                                        size: 15, color: AppColors.emeraldDark),
                                    SizedBox(width: 5),
                                    Text(
                                      'Today’s 1-Minute Action',
                                      style: TextStyle(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 12,
                                        color: AppColors.emeraldDark,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  shloka.dailyAction,
                                  style: const TextStyle(
                                    fontSize: 12,
                                    height: 1.4,
                                    color: AppColors.charcoal,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          if (activeMood == null) ...[
                            const SizedBox(height: 10),
                            SizedBox(
                              width: double.infinity,
                              child: OutlinedButton.icon(
                                style: OutlinedButton.styleFrom(
                                  foregroundColor: isRead
                                      ? Colors.white
                                      : AppColors.emeraldDark,
                                  backgroundColor: isRead
                                      ? AppColors.stockGreen
                                      : Colors.transparent,
                                  side: BorderSide(
                                    color: isRead
                                        ? AppColors.stockGreen
                                        : AppColors.emeraldDark,
                                  ),
                                  padding:
                                      const EdgeInsets.symmetric(vertical: 10),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                ),
                                onPressed: () => ref
                                    .read(journeyProvider.notifier)
                                    .toggleReadShloka(shloka.id),
                                icon: Icon(
                                  isRead
                                      ? Icons.check_circle
                                      : Icons.check_circle_outline,
                                  size: 18,
                                ),
                                label: Text(
                                  isRead
                                      ? 'Marked as Read'
                                      : 'Mark as Read (Optional)',
                                  style: const TextStyle(fontSize: 12),
                                ),
                              ),
                            ),
                          ],
                        ],
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 16),

            // 2. Unified Minimal Quick Action Grid
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                children: [
                  Expanded(
                    child: _QuickTile(
                      color: Colors.white,
                      iconColor: AppColors.emeraldDark,
                      icon: Icons.menu_book_outlined,
                      title: 'Read Gita',
                      subtitle: '18 Chapters',
                      onTap: () => widget.onNavigateTab(2),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _QuickTile(
                      color: Colors.white,
                      iconColor: AppColors.emeraldDark,
                      icon: Icons.auto_awesome_outlined,
                      title: 'Ask Gita',
                      subtitle: 'Counselor',
                      onTap: () => widget.onNavigateTab(3),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _QuickTile(
                      color: Colors.white,
                      iconColor: AppColors.goldDark,
                      icon: Icons.bookmark_border,
                      title: 'My Saves',
                      subtitle: '${journey.savedShlokaIds.length} Saved',
                      onTap: () {
                        Navigator.of(context).push(
                          MaterialPageRoute(
                              builder: (_) => const SavesScreen()),
                        );
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _QuickTile(
                      color: Colors.white,
                      iconColor: AppColors.goldDark,
                      icon: Icons.notifications_none_outlined,
                      title: 'Reminders',
                      subtitle: '7 AM • 8 PM',
                      onTap: _showRemindersDialog,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // 3. Mood Check-In Strip
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'How are you feeling right now?',
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.bold,
                      color: AppColors.charcoal,
                    ),
                  ),
                  const SizedBox(height: 8),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        Padding(
                          padding: const EdgeInsets.only(right: 8),
                          child: ChoiceChip(
                            avatar: Icon(
                              Icons.wb_sunny_outlined,
                              size: 14,
                              color: journey.selectedMoodId == null
                                  ? Colors.white
                                  : AppColors.goldDark,
                            ),
                            label: Text('Day ${journey.viewingDay}'),
                            showCheckmark: false,
                            selected: journey.selectedMoodId == null,
                            selectedColor: AppColors.emeraldDark,
                            backgroundColor: Colors.white,
                            side:
                                const BorderSide(color: AppColors.borderIvory),
                            labelStyle: TextStyle(
                              color: journey.selectedMoodId == null
                                  ? Colors.white
                                  : AppColors.charcoal,
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                            ),
                            onSelected: (_) => ref
                                .read(journeyProvider.notifier)
                                .selectMood(null),
                          ),
                        ),
                        ...moods.map((m) {
                          final isSelected = journey.selectedMoodId == m.id;
                          return Padding(
                            padding: const EdgeInsets.only(right: 8),
                            child: ChoiceChip(
                              avatar: Icon(
                                _moodIcon(m.id),
                                size: 14,
                                color: isSelected
                                    ? Colors.white
                                    : AppColors.goldDark,
                              ),
                              label: Text(m.label),
                              showCheckmark: false,
                              selected: isSelected,
                              selectedColor: AppColors.emeraldDark,
                              backgroundColor: Colors.white,
                              side: const BorderSide(
                                  color: AppColors.borderIvory),
                              labelStyle: TextStyle(
                                color: isSelected
                                    ? Colors.white
                                    : AppColors.charcoal,
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                              ),
                              onSelected: (_) => ref
                                  .read(journeyProvider.notifier)
                                  .selectMood(m.id),
                            ),
                          );
                        }),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            if (activeMood != null) ...[
              const SizedBox(height: 12),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.goldLight,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: AppColors.gold),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${activeMood.label} • ${activeMood.subtitle}',
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 13,
                          color: AppColors.goldDark,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        activeMood.krishnaDiagnosis,
                        style: const TextStyle(
                          fontSize: 12,
                          height: 1.45,
                          color: AppColors.charcoal,
                        ),
                      ),
                      const SizedBox(height: 8),
                      ...activeMood.threeStepActionPlan.asMap().entries.map(
                            (entry) => Padding(
                              padding: const EdgeInsets.only(bottom: 3),
                              child: Text(
                                '${entry.key + 1}. ${entry.value}',
                                style: const TextStyle(
                                  fontSize: 12,
                                  height: 1.4,
                                  color: AppColors.charcoal,
                                ),
                              ),
                            ),
                          ),
                    ],
                  ),
                ),
              ),
            ],
            const SizedBox(height: 16),

            // 4. Continue Your Journey Card
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: InkWell(
                onTap: () => widget.onNavigateTab(1),
                borderRadius: BorderRadius.circular(18),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.ivoryCard,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: AppColors.borderIvory),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: AppColors.goldLight,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(
                          Icons.route_outlined,
                          color: AppColors.goldDark,
                          size: 22,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Continue Your Journey',
                              style: TextStyle(
                                fontWeight: FontWeight.w700,
                                fontSize: 14.5,
                                color: AppColors.charcoal,
                              ),
                            ),
                            Text(
                              'Day ${journey.journeyDay} of $kTotalJourneyDays • ${journey.unlockedCount}/$totalShlokas unlocked',
                              style: const TextStyle(
                                fontSize: 11.5,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const CircleAvatar(
                        radius: 15,
                        backgroundColor: AppColors.emeraldDark,
                        child: Icon(Icons.arrow_forward,
                            color: Colors.white, size: 16),
                      ),
                    ],
                  ),
                ),
              ),
            ),
            const SizedBox(height: 12),

            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 16),
              child: PromotionalBannerWidget(placement: 'home_top'),
            ),
            const SizedBox(height: 4),
            const AdMobBannerWidget(),
          ],
        ),
      ),
    ),
        ],
      ),
    );
  }
}

class _MiniActionBtn extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool active;
  final VoidCallback onTap;

  const _MiniActionBtn({
    required this.icon,
    required this.label,
    required this.active,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      flex: 2,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          height: 44,
          decoration: BoxDecoration(
            color: active ? AppColors.emeraldLight : AppColors.ivory,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: active ? AppColors.emeraldDark : AppColors.borderIvory,
            ),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon,
                  size: 16,
                  color: active ? AppColors.emeraldDark : AppColors.charcoal),
              const SizedBox(height: 2),
              Text(
                label,
                style: TextStyle(
                  fontSize: 9.5,
                  fontWeight: FontWeight.bold,
                  color: active ? AppColors.emeraldDark : AppColors.charcoal,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _QuickTile extends StatelessWidget {
  final Color color;
  final Color iconColor;
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _QuickTile({
    required this.color,
    required this.iconColor,
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 12),
        decoration: BoxDecoration(
          color: color,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.borderIvory),
        ),
        child: Column(
          children: [
            Icon(icon, color: iconColor, size: 22),
            const SizedBox(height: 6),
            Text(
              title,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 11,
                color: AppColors.charcoal,
              ),
            ),
            const SizedBox(height: 1),
            Text(
              subtitle,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 9.5,
                color: AppColors.textMuted,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MeaningTabBtn extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _MeaningTabBtn({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 7),
          decoration: BoxDecoration(
            color: selected ? AppColors.emeraldDark : Colors.transparent,
            borderRadius: BorderRadius.circular(9),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.bold,
              color: selected ? Colors.white : AppColors.textMuted,
            ),
          ),
        ),
      ),
    );
  }
}
