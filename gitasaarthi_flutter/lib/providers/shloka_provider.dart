import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../data/gita_700_data.dart';
import '../data/gita_shlokas_data.dart';
import '../models/mood_guidance_model.dart';
import '../models/shloka_model.dart';

enum AppLanguage { telugu, english, hindi }

const int kShlokasPerDay = 3; // Morning, Afternoon, Evening
const int kTotalJourneyDays = 234; // (700 / 3).ceil()

class JourneyState {
  final int journeyDay; // Current calendar day 1..234 since firstOpenDate
  final int viewingDay; // Day currently viewed on Home (1..journeyDay)
  final int todayUnlockedSlots; // 1 (Morning), 2 (Afternoon), or 3 (Evening)
  final int selectedSlot; // 0, 1, or 2 within viewingDay
  final int unlockedUpToIndex; // 0..699 max unlocked index in kGita700Shlokas
  final Set<String> readShlokaIds; // Optional "Mark as Read ✓" tracking
  final Set<String> savedShlokaIds;
  final List<Map<String, String>> reflections;
  final String? selectedMoodId;
  final AppLanguage language;
  final String userName;
  final bool isLoaded;

  const JourneyState({
    this.journeyDay = 1,
    this.viewingDay = 1,
    this.todayUnlockedSlots = 1,
    this.selectedSlot = 0,
    this.unlockedUpToIndex = 0,
    this.readShlokaIds = const {},
    this.savedShlokaIds = const {},
    this.reflections = const [],
    this.selectedMoodId,
    this.language = AppLanguage.telugu,
    this.userName = 'Seeker',
    this.isLoaded = false,
  });

  int get unlockedCount => (unlockedUpToIndex + 1).clamp(1, kGita700Shlokas.length);

  int get activeShlokaIndex {
    final idx = (viewingDay - 1) * kShlokasPerDay + selectedSlot;
    return idx.clamp(0, unlockedUpToIndex);
  }

  bool isSlotUnlockedOnViewingDay(int slot) {
    final idx = (viewingDay - 1) * kShlokasPerDay + slot;
    return idx < kGita700Shlokas.length && idx <= unlockedUpToIndex;
  }

  JourneyState copyWith({
    int? journeyDay,
    int? viewingDay,
    int? todayUnlockedSlots,
    int? selectedSlot,
    int? unlockedUpToIndex,
    Set<String>? readShlokaIds,
    Set<String>? savedShlokaIds,
    List<Map<String, String>>? reflections,
    String? selectedMoodId,
    bool clearMood = false,
    AppLanguage? language,
    String? userName,
    bool? isLoaded,
  }) {
    return JourneyState(
      journeyDay: journeyDay ?? this.journeyDay,
      viewingDay: viewingDay ?? this.viewingDay,
      todayUnlockedSlots: todayUnlockedSlots ?? this.todayUnlockedSlots,
      selectedSlot: selectedSlot ?? this.selectedSlot,
      unlockedUpToIndex: unlockedUpToIndex ?? this.unlockedUpToIndex,
      readShlokaIds: readShlokaIds ?? this.readShlokaIds,
      savedShlokaIds: savedShlokaIds ?? this.savedShlokaIds,
      reflections: reflections ?? this.reflections,
      selectedMoodId:
          clearMood ? null : (selectedMoodId ?? this.selectedMoodId),
      language: language ?? this.language,
      userName: userName ?? this.userName,
      isLoaded: isLoaded ?? this.isLoaded,
    );
  }
}

class JourneyNotifier extends StateNotifier<JourneyState> {
  JourneyNotifier() : super(_initialTimeBasedState()) {
    _initJourney();
  }

  static const _kFirstOpenDateKey = 'gs_first_open_date';
  static const _kReadShlokasKey = 'gs_read_shlokas';
  static const _kSavedShlokasKey = 'gs_saved_shlokas';
  static const _kReflectionsKey = 'gs_reflections';
  static const _kLanguageKey = 'gs_app_language';
  static const _kUserNameKey = 'gs_user_name';

  static int _slotsForHour(int hour) {
    if (hour >= 17) return 3; // Evening: all 3 slots unlocked
    if (hour >= 12) return 2; // Afternoon: Morning + Afternoon
    return 1; // Morning: Slot 1
  }

  static JourneyState _initialTimeBasedState() {
    final slots = _slotsForHour(DateTime.now().hour);
    return JourneyState(
      journeyDay: 1,
      viewingDay: 1,
      todayUnlockedSlots: slots,
      selectedSlot: slots - 1,
      unlockedUpToIndex: slots - 1,
    );
  }

  Future<void> _initJourney() async {
    final prefs = await SharedPreferences.getInstance();

    final now = DateTime.now();
    final todayMidnight = DateTime(now.year, now.month, now.day);
    var firstOpenStr = prefs.getString(_kFirstOpenDateKey);
    if (firstOpenStr == null) {
      firstOpenStr = todayMidnight.toIso8601String();
      await prefs.setString(_kFirstOpenDateKey, firstOpenStr);
    }

    final parsedStart = DateTime.tryParse(firstOpenStr) ?? todayMidnight;
    final startMidnight =
        DateTime(parsedStart.year, parsedStart.month, parsedStart.day);
    final diff = todayMidnight.difference(startMidnight).inDays;
    final safeDiff = diff < 0 ? 0 : diff;

    final day = (safeDiff + 1).clamp(1, kTotalJourneyDays);
    final slots = _slotsForHour(now.hour);
    final maxIdx =
        ((day - 1) * kShlokasPerDay + slots - 1).clamp(0, kGita700Shlokas.length - 1);

    final read = (prefs.getStringList(_kReadShlokasKey) ?? []).toSet();
    final saved = (prefs.getStringList(_kSavedShlokasKey) ?? []).toSet();
    final rawReflections = prefs.getStringList(_kReflectionsKey) ?? [];
    final reflections = rawReflections
        .map((e) => Map<String, String>.from(jsonDecode(e) as Map))
        .toList();
    final langCode = prefs.getString(_kLanguageKey);
    final language = langCode == 'en'
        ? AppLanguage.english
        : (langCode == 'hi' ? AppLanguage.hindi : AppLanguage.telugu);
    final savedName = (prefs.getString(_kUserNameKey) ?? '').trim();
    final userName = savedName.isEmpty ? 'Seeker' : savedName;

    if (!mounted) return;
    state = state.copyWith(
      journeyDay: day,
      viewingDay: day,
      todayUnlockedSlots: slots,
      selectedSlot: slots - 1,
      unlockedUpToIndex: maxIdx,
      readShlokaIds: read,
      savedShlokaIds: saved,
      reflections: reflections,
      language: language,
      userName: userName,
      isLoaded: true,
    );
  }

  void selectDay(int day) {
    final clamped = day.clamp(1, state.journeyDay);
    final maxSlot = clamped < state.journeyDay ? 2 : state.todayUnlockedSlots - 1;
    state = state.copyWith(
      viewingDay: clamped,
      selectedSlot: state.selectedSlot.clamp(0, maxSlot),
      clearMood: true,
    );
  }

  void selectSlot(int slot) {
    if (!state.isSlotUnlockedOnViewingDay(slot)) return;
    state = state.copyWith(selectedSlot: slot, clearMood: true);
  }

  Future<void> toggleReadShloka(String shlokaId) async {
    final updated = {...state.readShlokaIds};
    if (updated.contains(shlokaId)) {
      updated.remove(shlokaId);
    } else {
      updated.add(shlokaId);
    }
    state = state.copyWith(readShlokaIds: updated);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_kReadShlokasKey, updated.toList());
  }

  Future<void> setLanguage(AppLanguage language) async {
    state = state.copyWith(language: language);
    final prefs = await SharedPreferences.getInstance();
    final code = language == AppLanguage.english
        ? 'en'
        : (language == AppLanguage.hindi ? 'hi' : 'te');
    await prefs.setString(_kLanguageKey, code);
  }

  Future<void> setUserName(String name) async {
    final cleaned = name.trim();
    final display = cleaned.isEmpty ? 'Seeker' : cleaned;
    state = state.copyWith(userName: display);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kUserNameKey, display);
  }

  Future<void> toggleSaveShloka(String shlokaId) async {
    final updated = {...state.savedShlokaIds};
    if (updated.contains(shlokaId)) {
      updated.remove(shlokaId);
    } else {
      updated.add(shlokaId);
    }
    state = state.copyWith(savedShlokaIds: updated);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_kSavedShlokasKey, updated.toList());
  }

  Future<void> addReflection(String note) async {
    final trimmed = note.trim();
    if (trimmed.isEmpty) return;
    final entry = <String, String>{
      'day': state.journeyDay.toString(),
      'note': trimmed,
      'timestamp': DateTime.now().toIso8601String(),
    };
    final updated = [entry, ...state.reflections];
    state = state.copyWith(reflections: updated);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(
      _kReflectionsKey,
      updated.map((e) => jsonEncode(e)).toList(),
    );
  }

  void selectMood(String? moodId) {
    if (moodId == null || moodId == state.selectedMoodId) {
      state = state.copyWith(clearMood: true);
    } else {
      state = state.copyWith(selectedMoodId: moodId);
    }
  }
}

final journeyProvider =
    StateNotifierProvider<JourneyNotifier, JourneyState>((ref) {
  return JourneyNotifier();
});

final allShlokasProvider = Provider<List<Shloka>>((ref) => kGita700Shlokas);

final unlockedShlokasProvider = Provider<List<Shloka>>((ref) {
  final maxIdx = ref.watch(journeyProvider).unlockedUpToIndex;
  return kGita700Shlokas.sublist(0, (maxIdx + 1).clamp(1, kGita700Shlokas.length));
});

final moodGuidancesProvider =
    Provider<List<MoodGuidance>>((ref) => kMoodGuidances);

/// Returns today's active shloka, or a mood-matched shloka ONLY from unlocked shlokas.
final dailyShlokaProvider = Provider<Shloka>((ref) {
  final journey = ref.watch(journeyProvider);
  final unlocked = ref.watch(unlockedShlokasProvider);
  final moodId = journey.selectedMoodId;

  if (moodId != null) {
    final mood = kMoodGuidances.where((m) => m.id == moodId).firstOrNull;
    if (mood != null) {
      final exact = unlocked.where((s) => s.id == mood.shlokaId).firstOrNull;
      if (exact != null) return exact;
    }
    final byTag = unlocked.where((s) => s.moodTags.contains(moodId)).lastOrNull;
    if (byTag != null) return byTag;
    return unlocked.last;
  }

  return kGita700Shlokas[journey.activeShlokaIndex];
});

final activeMoodGuidanceProvider = Provider<MoodGuidance?>((ref) {
  final moodId = ref.watch(journeyProvider).selectedMoodId;
  if (moodId == null) return null;
  return kMoodGuidances.where((m) => m.id == moodId).firstOrNull;
});

int chapterStartGlobalIndex(int chapterNumber) {
  var start = 0;
  for (var i = 0; i < chapterNumber - 1 && i < kChapterVerseCounts.length; i++) {
    start += kChapterVerseCounts[i];
  }
  return start;
}

final allChaptersProvider = Provider<List<Map<String, dynamic>>>((ref) {
  return [
    {'number': 1, 'name': 'Arjuna Vishada Yoga', 'nameTe': 'అర్జున విషాద యోగము', 'verses': 47},
    {'number': 2, 'name': 'Sankhya Yoga', 'nameTe': 'సాంఖ్య యోగము', 'verses': 72},
    {'number': 3, 'name': 'Karma Yoga', 'nameTe': 'కర్మ యోగము', 'verses': 43},
    {'number': 4, 'name': 'Jnana Karma Sanyasa Yoga', 'nameTe': 'జ్ఞాన కర్మ సన్న్యాస యోగము', 'verses': 42},
    {'number': 5, 'name': 'Karma Sanyasa Yoga', 'nameTe': 'కర్మ సన్న్యాస యోగము', 'verses': 29},
    {'number': 6, 'name': 'Dhyana Yoga', 'nameTe': 'ధ్యాన యోగము', 'verses': 47},
    {'number': 7, 'name': 'Jnana Vijnana Yoga', 'nameTe': 'జ్ఞాన విజ్ఞాన యోగము', 'verses': 30},
    {'number': 8, 'name': 'Akshara Brahma Yoga', 'nameTe': 'అక్షర పరబ్రహ్మ యోగము', 'verses': 28},
    {'number': 9, 'name': 'Raja Vidya Raja Guhya Yoga', 'nameTe': 'రాజవిద్య రాజగుహ్య యోగము', 'verses': 34},
    {'number': 10, 'name': 'Vibhuti Yoga', 'nameTe': 'విభూతి యోగము', 'verses': 42},
    {'number': 11, 'name': 'Vishwarupa Sandarshana Yoga', 'nameTe': 'విశ్వరూప సందర్శన యోగము', 'verses': 55},
    {'number': 12, 'name': 'Bhakti Yoga', 'nameTe': 'భక్తి యోగము', 'verses': 20},
    {'number': 13, 'name': 'Kshetra Kshetrajna Vibhaga Yoga', 'nameTe': 'క్షేత్ర క్షేత్రజ్ఞ విభాగ యోగము', 'verses': 35},
    {'number': 14, 'name': 'Gunatraya Vibhaga Yoga', 'nameTe': 'గుణత్రయ విభాగ యోగము', 'verses': 27},
    {'number': 15, 'name': 'Purushottama Yoga', 'nameTe': 'పురుషోత్తమ ప్రాప్తి యోగము', 'verses': 20},
    {'number': 16, 'name': 'Daivasura Sampad Vibhaga Yoga', 'nameTe': 'దైవాసుర సంపద్విభాగ యోగము', 'verses': 24},
    {'number': 17, 'name': 'Shraddhatraya Vibhaga Yoga', 'nameTe': 'శ్రద్ధాత్రయ విభాగ యోగము', 'verses': 28},
    {'number': 18, 'name': 'Moksha Sanyasa Yoga', 'nameTe': 'మోక్ష సన్న్యాస యోగము', 'verses': 78},
  ];
});
