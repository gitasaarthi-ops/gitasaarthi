import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_colors.dart';
import '../../models/shloka_model.dart';
import '../../providers/shloka_provider.dart';
import '../../services/audio_service.dart';
import '../../widgets/share_poster_card.dart';

class ShlokaDetailScreen extends ConsumerStatefulWidget {
  final Shloka shloka;

  const ShlokaDetailScreen({super.key, required this.shloka});

  @override
  ConsumerState<ShlokaDetailScreen> createState() => _ShlokaDetailScreenState();
}

class _ShlokaDetailScreenState extends ConsumerState<ShlokaDetailScreen> {
  int _activeTab = 0; // 0: Verse & Meaning, 1: Word-by-Word, 2: 60s Practice
  bool _showFullExplanation = false;

  // Interactive 60-second practice timer
  Timer? _practiceTimer;
  int _secondsLeft = 60;
  bool _timerRunning = false;
  bool _practiceDone = false;

  void _toggleAudio() {
    HapticFeedback.selectionClick();
    final lang = ref.read(journeyProvider).language;
    GitaAudioService.instance.playOrPause(
      widget.shloka,
      language: lang,
      onStateChanged: () {
        if (mounted) setState(() {});
      },
    );
  }

  void _sharePoster(AppLanguage lang) {
    HapticFeedback.lightImpact();
    showSharePosterSheet(context, widget.shloka, lang);
  }

  void _togglePracticeTimer() {
    HapticFeedback.lightImpact();
    if (_timerRunning) {
      _practiceTimer?.cancel();
      setState(() => _timerRunning = false);
      return;
    }
    if (_practiceDone) {
      setState(() {
        _secondsLeft = 60;
        _practiceDone = false;
      });
    }
    setState(() => _timerRunning = true);
    _practiceTimer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted) {
        t.cancel();
        return;
      }
      if (_secondsLeft <= 1) {
        t.cancel();
        HapticFeedback.mediumImpact();
        setState(() {
          _secondsLeft = 0;
          _timerRunning = false;
          _practiceDone = true;
        });
      } else {
        setState(() => _secondsLeft--);
      }
    });
  }

  @override
  void dispose() {
    _practiceTimer?.cancel();
    if (GitaAudioService.instance.activeShlokaId == widget.shloka.id) {
      GitaAudioService.instance.stop();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.shloka;
    final journey = ref.watch(journeyProvider);
    final isSaved = journey.savedShlokaIds.contains(s.id);
    final isRead = journey.readShlokaIds.contains(s.id);
    final isPlaying = GitaAudioService.instance.isPlaying &&
        GitaAudioService.instance.activeShlokaId == s.id;

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        iconTheme: const IconThemeData(color: AppColors.emeraldDark),
        title: Text(
          'Chapter ${s.chapter} • Verse ${s.verse}',
          style: const TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 16,
            color: AppColors.emeraldDark,
          ),
        ),
        actions: [
          TextButton(
            onPressed: () {
              final next = journey.language == AppLanguage.english
                  ? AppLanguage.telugu
                  : AppLanguage.english;
              ref.read(journeyProvider.notifier).setLanguage(next);
            },
            child: Text(
              journey.language == AppLanguage.telugu ? 'తెలుగు' : 'EN',
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                color: AppColors.emeraldDark,
              ),
            ),
          ),
          IconButton(
            icon: Icon(
              isSaved ? Icons.bookmark : Icons.bookmark_outline,
              color: AppColors.goldDark,
            ),
            tooltip: isSaved ? 'Saved' : 'Save Shloka',
            onPressed: () {
              HapticFeedback.selectionClick();
              ref.read(journeyProvider.notifier).toggleSaveShloka(s.id);
            },
          ),
          IconButton(
            icon: const Icon(Icons.share_outlined, color: AppColors.emeraldDark),
            tooltip: 'Share Poster',
            onPressed: () => _sharePoster(journey.language),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 1. Visual Hero + Audio Bar
            ClipRRect(
              borderRadius: BorderRadius.circular(18),
              child: SizedBox(
                height: 155,
                width: double.infinity,
                child: Image.asset(
                  s.imageAsset,
                  fit: BoxFit.cover,
                  errorBuilder: (_, __, ___) => Container(
                    color: AppColors.emeraldDark,
                    child: const Icon(Icons.auto_awesome,
                        color: AppColors.gold, size: 44),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                color: AppColors.ivoryCard,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.borderIvory),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'BG ${s.chapter}.${s.verse}',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                            color: AppColors.goldDark,
                          ),
                        ),
                        Text(
                          s.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.bold,
                            color: AppColors.charcoal,
                          ),
                        ),
                      ],
                    ),
                  ),
                  FilledButton.icon(
                    style: FilledButton.styleFrom(
                      backgroundColor: AppColors.emeraldDark,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 12, vertical: 8),
                    ),
                    onPressed: _toggleAudio,
                    icon: Icon(
                      isPlaying ? Icons.pause : Icons.volume_up,
                      size: 18,
                    ),
                    label: Text(
                      isPlaying ? 'Pause' : 'Listen',
                      style: const TextStyle(fontSize: 12),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),

            // 2. Low-Scroll Segmented Interactive Switch
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: AppColors.ivoryCard,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: AppColors.borderIvory),
              ),
              child: Row(
                children: [
                  _SegmentTab(
                    label: 'Verse',
                    selected: _activeTab == 0,
                    onTap: () => setState(() => _activeTab = 0),
                  ),
                  _SegmentTab(
                    label: 'Words',
                    selected: _activeTab == 1,
                    onTap: () => setState(() => _activeTab = 1),
                  ),
                  _SegmentTab(
                    label: '60s Practice',
                    selected: _activeTab == 2,
                    onTap: () => setState(() => _activeTab = 2),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),

            // 3. Active Tab Content (fits without long scrolling)
            if (_activeTab == 0) _buildVerseTab(s, journey.language),
            if (_activeTab == 1) _buildWordsTab(s),
            if (_activeTab == 2) _buildPracticeTab(s, isRead),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        top: false,
        child: Container(
          margin: const EdgeInsets.fromLTRB(16, 0, 16, 12),
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(28),
            border: Border.all(color: AppColors.borderIvory),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              TextButton.icon(
                onPressed: () {
                  final all = ref.read(allShlokasProvider);
                  final idx = all.indexWhere((e) => e.id == s.id);
                  if (idx > 0) {
                    Navigator.of(context).pushReplacement(
                      MaterialPageRoute(
                        builder: (_) => ShlokaDetailScreen(shloka: all[idx - 1]),
                      ),
                    );
                  }
                },
                icon: const Icon(Icons.chevron_left, size: 18),
                label: const Text('Previous', style: TextStyle(fontSize: 12)),
              ),
              FilledButton(
                style: FilledButton.styleFrom(
                  backgroundColor:
                      isRead ? AppColors.stockGreen : AppColors.gold,
                  foregroundColor: isRead ? Colors.white : AppColors.charcoal,
                  padding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                ),
                onPressed: () {
                  HapticFeedback.lightImpact();
                  ref.read(journeyProvider.notifier).toggleReadShloka(s.id);
                },
                child: Text(
                  isRead ? 'Read' : 'Mark as Read',
                  style: const TextStyle(
                      fontSize: 12, fontWeight: FontWeight.bold),
                ),
              ),
              TextButton(
                onPressed: () {
                  final all = ref.read(allShlokasProvider);
                  final idx = all.indexWhere((e) => e.id == s.id);
                  if (idx >= 0 && idx < journey.unlockedUpToIndex) {
                    Navigator.of(context).pushReplacement(
                      MaterialPageRoute(
                        builder: (_) => ShlokaDetailScreen(shloka: all[idx + 1]),
                      ),
                    );
                  } else {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Unlocks in the next scheduled slot.'),
                        duration: Duration(seconds: 2),
                      ),
                    );
                  }
                },
                child: const Row(
                  children: [
                    Text('Next', style: TextStyle(fontSize: 12)),
                    Icon(Icons.chevron_right, size: 18),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildVerseTab(Shloka s, AppLanguage lang) {
    final meaningTitle =
        lang == AppLanguage.telugu ? 'తెలుగు భావం' : 'Meaning';
    final meaningText =
        lang == AppLanguage.telugu ? s.teluguMeaning : s.englishMeaning;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Layer 1 & 2: Original Devanagari + Transliteration
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: AppColors.borderIvory),
          ),
          child: Column(
            children: [
              Text(
                s.sanskrit,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontFamily: 'serif',
                  fontSize: 16.5,
                  fontWeight: FontWeight.bold,
                  color: AppColors.charcoal,
                  height: 1.6,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                s.transliteration,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 11.5,
                  fontStyle: FontStyle.italic,
                  color: AppColors.textMuted,
                  height: 1.45,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 10),
        // Layer 3: Understand (Sticky language meaning + Short Lesson)
        _SectionCard(
          title: meaningTitle,
          body: meaningText,
        ),
        const SizedBox(height: 8),
        Center(
          child: TextButton.icon(
            onPressed: () =>
                setState(() => _showFullExplanation = !_showFullExplanation),
            icon: Icon(
              _showFullExplanation
                  ? Icons.keyboard_arrow_up
                  : Icons.keyboard_arrow_down,
              size: 18,
              color: AppColors.emeraldDark,
            ),
            label: Text(
              _showFullExplanation
                  ? 'Hide Full Explanation'
                  : 'Read Full Explanation',
              style: const TextStyle(
                color: AppColors.emeraldDark,
                fontWeight: FontWeight.w600,
                fontSize: 12.5,
              ),
            ),
          ),
        ),
        if (_showFullExplanation) ...[
          _SectionCard(
            title: 'Simple Explanation',
            body: s.simpleExplanation,
            backgroundColor: AppColors.ivoryCard,
          ),
          const SizedBox(height: 8),
        ],
      ],
    );
  }

  Widget _buildWordsTab(Shloka s) {
    return Column(
      children: [
        _SectionCard(
          title: 'Word-by-Word Anvaya',
          body: s.wordByWord,
          backgroundColor: Colors.white,
        ),
        const SizedBox(height: 10),
        _SectionCard(
          title: 'Life Application',
          body: s.application,
          backgroundColor: AppColors.ivoryCard,
        ),
      ],
    );
  }

  Widget _buildPracticeTab(Shloka s, bool isRead) {
    final progress = (60 - _secondsLeft) / 60.0;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: const Color(0xFFECFDF5),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: Colors.green.shade200),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.lightbulb_outline,
                  size: 16, color: AppColors.emeraldDark),
              SizedBox(width: 6),
              Text(
                'Life Lesson',
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 13,
                  color: AppColors.emeraldDark,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            s.lifeLesson,
            style: const TextStyle(
              fontSize: 13.5,
              fontWeight: FontWeight.w600,
              height: 1.45,
              color: AppColors.charcoal,
            ),
          ),
          const SizedBox(height: 14),
          const Row(
            children: [
              Icon(Icons.task_alt, size: 16, color: AppColors.emeraldDark),
              SizedBox(width: 6),
              Text(
                '1-Minute Action',
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 13,
                  color: AppColors.emeraldDark,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            s.dailyAction,
            style: const TextStyle(
              fontSize: 13,
              height: 1.45,
              color: AppColors.charcoal,
            ),
          ),
          const SizedBox(height: 16),
          // Interactive 60s Countdown Row
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: Colors.green.shade200),
            ),
            child: Row(
              children: [
                SizedBox(
                  width: 44,
                  height: 44,
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      CircularProgressIndicator(
                        value: _practiceDone ? 1.0 : progress,
                        strokeWidth: 4,
                        backgroundColor: AppColors.borderIvory,
                        color: _practiceDone
                            ? AppColors.stockGreen
                            : AppColors.emeraldDark,
                      ),
                      Text(
                        _practiceDone ? 'Done' : '${_secondsLeft}s',
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                          color: AppColors.emeraldDark,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _practiceDone
                            ? '1-Minute Practice Complete'
                            : (_timerRunning
                                ? 'Breathe & reflect on this verse...'
                                : 'Practice for 60 seconds'),
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 12.5,
                          color: AppColors.charcoal,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        _practiceDone
                            ? 'Tap Mark as Read below to log your reflection.'
                            : 'Guided pause to absorb today’s insight.',
                        style: const TextStyle(
                          fontSize: 11,
                          color: AppColors.textMuted,
                        ),
                      ),
                    ],
                  ),
                ),
                FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: _timerRunning
                        ? AppColors.goldDark
                        : AppColors.emeraldDark,
                    padding: const EdgeInsets.symmetric(
                        horizontal: 12, vertical: 8),
                  ),
                  onPressed: _togglePracticeTimer,
                  child: Text(
                    _timerRunning
                        ? 'Pause'
                        : (_practiceDone ? 'Again' : 'Start'),
                    style: const TextStyle(fontSize: 12),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _SegmentTab extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _SegmentTab({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: () {
          HapticFeedback.selectionClick();
          onTap();
        },
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 180),
          padding: const EdgeInsets.symmetric(vertical: 9),
          decoration: BoxDecoration(
            color: selected ? AppColors.emeraldDark : Colors.transparent,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              color: selected ? Colors.white : AppColors.textMuted,
            ),
          ),
        ),
      ),
    );
  }
}

class _SectionCard extends StatelessWidget {
  final String title;
  final String body;
  final Color? backgroundColor;

  const _SectionCard({
    required this.title,
    required this.body,
    this.backgroundColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: backgroundColor ?? Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.borderIvory),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontWeight: FontWeight.bold,
              fontSize: 13,
              color: AppColors.emeraldDark,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            body,
            style: const TextStyle(
              fontSize: 13,
              height: 1.5,
              color: AppColors.charcoal,
            ),
          ),
        ],
      ),
    );
  }
}
