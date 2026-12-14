import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/theme/app_colors.dart';
import '../../providers/shloka_provider.dart';
import '../../services/notification_service.dart';
import '../main_shell.dart';

class OnboardingScreen extends ConsumerStatefulWidget {
  const OnboardingScreen({super.key});

  static const String kOnboardingDoneKey = 'gs_onboarding_done_v1';

  @override
  ConsumerState<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends ConsumerState<OnboardingScreen> {
  final PageController _pageController = PageController();
  final TextEditingController _nameController = TextEditingController();
  int _currentPage = 0;
  AppLanguage _selectedLanguage = AppLanguage.telugu;
  String? _selectedMoodId;
  bool _morningReminderOn = true;

  static const Color _saffron = Color(0xFFD97706);

  final List<Map<String, dynamic>> _moods = const [
    {
      'id': 'sad',
      'icon': Icons.water_drop_outlined,
      'label': 'Sad / Low',
    },
    {
      'id': 'anxious',
      'icon': Icons.psychology_outlined,
      'label': 'Anxious / Overthinking',
    },
    {
      'id': 'angry',
      'icon': Icons.local_fire_department_outlined,
      'label': 'Angry / Frustrated',
    },
    {
      'id': 'motivated',
      'icon': Icons.bolt_outlined,
      'label': 'Tired / No Motivation',
    },
    {
      'id': 'peace',
      'icon': Icons.spa_outlined,
      'label': 'Calm / Peaceful',
    },
    {
      'id': 'peace',
      'icon': Icons.volunteer_activism_outlined,
      'label': 'Grateful / Devotional',
    },
  ];

  @override
  void dispose() {
    _pageController.dispose();
    _nameController.dispose();
    super.dispose();
  }

  Future<void> _completeAndStart({bool skipped = false}) async {
    final prefs = await SharedPreferences.getInstance();
    final now = DateTime.now();
    final todayMidnight = DateTime(now.year, now.month, now.day);

    await prefs.setBool(OnboardingScreen.kOnboardingDoneKey, true);
    if (!prefs.containsKey('gs_first_open_date')) {
      await prefs.setString(
          'gs_first_open_date', todayMidnight.toIso8601String());
    }

    final notifier = ref.read(journeyProvider.notifier);
    await notifier.setUserName(_nameController.text);
    await notifier.setLanguage(skipped ? AppLanguage.telugu : _selectedLanguage);

    if (!skipped && _selectedMoodId != null) {
      notifier.selectMood(_selectedMoodId);
    }

    if (_morningReminderOn) {
      NotificationService.setupAutoNotifications();
    }

    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => const MainShellScreen()),
    );
  }

  void _nextPage() {
    if (_currentPage < 3) {
      _pageController.nextPage(
        duration: const Duration(milliseconds: 280),
        curve: Curves.easeOutCubic,
      );
    } else {
      _completeAndStart();
    }
  }

  String _buttonLabel() {
    switch (_currentPage) {
      case 0:
        return 'Begin Journey →';
      case 1:
        return 'Continue →';
      case 2:
        return 'Show My First Shloka →';
      default:
        return 'Start Day 1 — Chapter 1 →';
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.ivory,
      body: SafeArea(
        child: Column(
          children: [
            // Top Progress Dots (4 dots) + Skip on Screens 2 & 3
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 16, 4),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: Image.asset(
                          'assets/images/app_logo.png',
                          width: 28,
                          height: 28,
                          fit: BoxFit.contain,
                        ),
                      ),
                      const SizedBox(width: 10),
                      ...List.generate(4, (i) {
                        final active = _currentPage == i;
                        return AnimatedContainer(
                          duration: const Duration(milliseconds: 200),
                          margin: const EdgeInsets.only(right: 6),
                          width: active ? 22 : 8,
                          height: 8,
                          decoration: BoxDecoration(
                            color: active ? _saffron : AppColors.borderIvory,
                            borderRadius: BorderRadius.circular(4),
                          ),
                        );
                      }),
                    ],
                  ),
                  if (_currentPage == 1 || _currentPage == 2)
                    TextButton(
                      onPressed: () => _completeAndStart(skipped: true),
                      child: const Text(
                        'Skip →',
                        style: TextStyle(
                          color: AppColors.textMuted,
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                        ),
                      ),
                    )
                  else
                    const SizedBox(height: 40),
                ],
              ),
            ),

            // 4 Onboarding Screens
            Expanded(
              child: PageView(
                controller: _pageController,
                onPageChanged: (index) => setState(() => _currentPage = index),
                children: [
                  // Screen 1: Welcome — "Gita Saarthi"
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 24),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          width: 184,
                          height: 184,
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(38),
                            boxShadow: [
                              BoxShadow(
                                color: AppColors.gold.withValues(alpha: 0.25),
                                blurRadius: 28,
                                offset: const Offset(0, 10),
                              ),
                            ],
                          ),
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(38),
                            child: Image.asset(
                              'assets/images/app_logo.png',
                              fit: BoxFit.contain,
                              errorBuilder: (_, __, ___) => Container(
                                color: AppColors.emeraldDark,
                                child: const Icon(
                                  Icons.auto_awesome,
                                  color: AppColors.gold,
                                  size: 64,
                                ),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 24),
                        const Text(
                          'Gita Saarthi',
                          style: TextStyle(
                            fontFamily: 'serif',
                            fontSize: 30,
                            fontWeight: FontWeight.w800,
                            color: AppColors.emeraldDark,
                          ),
                        ),
                        const SizedBox(height: 8),
                        const Text(
                          'One Shloka a Day.\nOne Step Closer to Peace.',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                            color: AppColors.charcoal,
                            height: 1.3,
                          ),
                        ),
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 14, vertical: 6),
                          decoration: BoxDecoration(
                            color: AppColors.goldLight,
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: const Text(
                            '700 Shlokas • 18 Chapters • 234 Days • Offline',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              color: AppColors.goldDark,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Screen 2: Name + Choose Your Language
                  SingleChildScrollView(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 24, vertical: 16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Text(
                          'What is your name?',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w800,
                            color: AppColors.charcoal,
                          ),
                        ),
                        const SizedBox(height: 10),
                        TextField(
                          controller: _nameController,
                          textCapitalization: TextCapitalization.words,
                          decoration: InputDecoration(
                            hintText: 'Enter your name (e.g. Arjun)',
                            prefixIcon: const Icon(
                              Icons.person_outline,
                              color: AppColors.emeraldDark,
                            ),
                            filled: true,
                            fillColor: Colors.white,
                            contentPadding: const EdgeInsets.symmetric(
                                horizontal: 16, vertical: 14),
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(14),
                              borderSide: const BorderSide(
                                  color: AppColors.borderIvory),
                            ),
                            enabledBorder: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(14),
                              borderSide: const BorderSide(
                                  color: AppColors.borderIvory),
                            ),
                            focusedBorder: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(14),
                              borderSide: const BorderSide(
                                  color: AppColors.emeraldDark, width: 1.5),
                            ),
                          ),
                        ),
                        const SizedBox(height: 22),
                        const Text(
                          'In which language do you want to hear Krishna?',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w800,
                            color: AppColors.charcoal,
                            height: 1.25,
                          ),
                        ),
                        const SizedBox(height: 16),
                        _LanguageCard(
                          title: 'తెలుగు — Telugu',
                          subtitle: 'Recommended default',
                          selected: _selectedLanguage == AppLanguage.telugu,
                          onTap: () => setState(
                              () => _selectedLanguage = AppLanguage.telugu),
                        ),
                        const SizedBox(height: 12),
                        _LanguageCard(
                          title: 'English',
                          subtitle: 'Clear modern cognitive wisdom',
                          selected: _selectedLanguage == AppLanguage.english,
                          onTap: () => setState(
                              () => _selectedLanguage = AppLanguage.english),
                        ),
                        const SizedBox(height: 12),
                        _LanguageCard(
                          title: 'हिन्दी — Hindi',
                          subtitle: 'Simple Hindi & Sanskrit',
                          selected: _selectedLanguage == AppLanguage.hindi,
                          onTap: () => setState(
                              () => _selectedLanguage = AppLanguage.hindi),
                        ),
                        const SizedBox(height: 16),
                        const Center(
                          child: Text(
                            'You can change anytime in settings',
                            style: TextStyle(
                              fontSize: 12,
                              color: AppColors.textMuted,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Screen 3: Mood Picker (6 Big Emoji Cards)
                  Padding(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 24, vertical: 12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SizedBox(height: 8),
                        const Text(
                          'How are you feeling right now?',
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w800,
                            color: AppColors.charcoal,
                          ),
                        ),
                        const SizedBox(height: 6),
                        const Text(
                          'We’ll highlight a Day 1 Life Lesson tailored to your mind.',
                          style: TextStyle(
                            fontSize: 13,
                            color: AppColors.textMuted,
                          ),
                        ),
                        const SizedBox(height: 18),
                        Expanded(
                          child: GridView.builder(
                            itemCount: _moods.length,
                            gridDelegate:
                                const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 2,
                              mainAxisSpacing: 12,
                              crossAxisSpacing: 12,
                              childAspectRatio: 1.35,
                            ),
                            itemBuilder: (ctx, i) {
                              final m = _moods[i];
                              final isSelected = _selectedMoodId == m['id'] &&
                                  (i < 4 ||
                                      (_selectedMoodId == 'peace' &&
                                          ((i == 4 &&
                                                  m['label'] ==
                                                      'Calm / Peaceful') ||
                                              i == 5)));
                              return InkWell(
                                onTap: () => setState(() =>
                                    _selectedMoodId = m['id'] as String),
                                borderRadius: BorderRadius.circular(18),
                                child: Container(
                                  padding: const EdgeInsets.all(12),
                                  decoration: BoxDecoration(
                                    color: isSelected
                                        ? AppColors.emeraldLight
                                        : Colors.white,
                                    borderRadius: BorderRadius.circular(18),
                                    border: Border.all(
                                      color: isSelected
                                          ? AppColors.emeraldDark
                                          : AppColors.borderIvory,
                                      width: isSelected ? 2 : 1,
                                    ),
                                  ),
                                  child: Column(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Icon(
                                        m['icon'] as IconData,
                                        size: 28,
                                        color: isSelected
                                            ? AppColors.emeraldDark
                                            : AppColors.goldDark,
                                      ),
                                      const SizedBox(height: 8),
                                      Text(
                                        m['label'] as String,
                                        textAlign: TextAlign.center,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.bold,
                                          fontSize: 12.5,
                                          color: AppColors.charcoal,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Screen 4: Journey Promise + Notifications
                  Padding(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 24, vertical: 12),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Your 234-Day Journey\nStarts Today',
                          style: TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.w800,
                            color: AppColors.charcoal,
                            height: 1.2,
                          ),
                        ),
                        const SizedBox(height: 14),
                        // Timeline Visual
                        Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: AppColors.goldLight,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: AppColors.borderIvory),
                          ),
                          child: const Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Day 1 → Ch 1',
                                style: TextStyle(
                                  fontWeight: FontWeight.bold,
                                  fontSize: 12.5,
                                  color: AppColors.goldDark,
                                ),
                              ),
                              Icon(Icons.trending_flat,
                                  color: AppColors.goldDark),
                              Text(
                                'Day 234 → Ch 18',
                                style: TextStyle(
                                  fontWeight: FontWeight.bold,
                                  fontSize: 12.5,
                                  color: AppColors.emeraldDark,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 18),
                        const _PromiseRow(
                          icon: Icons.lock_open_outlined,
                          title: 'One by One',
                          subtitle: 'Shlokas unlock daily — no overload',
                        ),
                        const SizedBox(height: 10),
                        const _PromiseRow(
                          icon: Icons.wifi_off_outlined,
                          title: '100% Offline',
                          subtitle: 'Works anytime without internet',
                        ),
                        const SizedBox(height: 10),
                        const _PromiseRow(
                          icon: Icons.notifications_active_outlined,
                          title: 'Daily Reminder',
                          subtitle: 'Morning shloka & evening reflection',
                        ),
                        const SizedBox(height: 16),
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 14, vertical: 4),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: AppColors.borderIvory),
                          ),
                          child: SwitchListTile(
                            contentPadding: EdgeInsets.zero,
                            activeTrackColor: AppColors.emeraldDark,
                            title: const Text(
                              'Send me Morning Shloka at 7 AM',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.bold,
                                color: AppColors.charcoal,
                              ),
                            ),
                            value: _morningReminderOn,
                            onChanged: (val) =>
                                setState(() => _morningReminderOn = val),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            // Bottom Full-Width Saffron CTA + Footer Note
            Padding(
              padding: const EdgeInsets.fromLTRB(24, 8, 24, 20),
              child: Column(
                children: [
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      style: FilledButton.styleFrom(
                        backgroundColor: _saffron,
                        padding: const EdgeInsets.symmetric(vertical: 15),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                        ),
                      ),
                      onPressed: _nextPage,
                      child: Text(
                        _buttonLabel(),
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.bold,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ),
                  if (_currentPage == 0) ...[
                    const SizedBox(height: 10),
                    const Text(
                      'No login needed • By continuing, you agree to Privacy Policy',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 11,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _LanguageCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final bool selected;
  final VoidCallback onTap;

  const _LanguageCard({
    required this.title,
    required this.subtitle,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: selected ? AppColors.emeraldLight : Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: selected ? AppColors.emeraldDark : AppColors.borderIvory,
            width: selected ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                      color: AppColors.charcoal,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textMuted,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              selected ? Icons.check_circle : Icons.circle_outlined,
              color: selected ? AppColors.emeraldDark : AppColors.borderIvory,
            ),
          ],
        ),
      ),
    );
  }
}

class _PromiseRow extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;

  const _PromiseRow({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.borderIvory),
      ),
      child: Row(
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              color: AppColors.emeraldLight,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: AppColors.emeraldDark, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 13.5,
                    color: AppColors.charcoal,
                  ),
                ),
                Text(
                  subtitle,
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.textMuted,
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
