import '../models/shloka_model.dart';
import 'gita_700_entries.dart';
import 'gita_shlokas_data.dart';

/// Official Bhagavad Gita chapter verse counts.
const List<int> kChapterVerseCounts = [
  47, // Ch 1
  72, // Ch 2
  43, // Ch 3
  42, // Ch 4
  29, // Ch 5
  47, // Ch 6
  30, // Ch 7
  28, // Ch 8
  34, // Ch 9
  42, // Ch 10
  55, // Ch 11
  20, // Ch 12
  35, // Ch 13
  27, // Ch 14
  20, // Ch 15
  24, // Ch 16
  28, // Ch 17
  78, // Ch 18
];

const List<String> _kChapterNamesEn = [
  'Arjuna Vishada Yoga',
  'Sankhya Yoga',
  'Karma Yoga',
  'Jnana Karma Sanyasa Yoga',
  'Karma Sanyasa Yoga',
  'Dhyana Yoga',
  'Jnana Vijnana Yoga',
  'Akshara Brahma Yoga',
  'Raja Vidya Raja Guhya Yoga',
  'Vibhuti Yoga',
  'Vishwarupa Sandarshana Yoga',
  'Bhakti Yoga',
  'Kshetra Kshetrajna Vibhaga Yoga',
  'Gunatraya Vibhaga Yoga',
  'Purushottama Yoga',
  'Daivasura Sampad Vibhaga Yoga',
  'Shraddhatraya Vibhaga Yoga',
  'Moksha Sanyasa Yoga',
];

/// Opening Day 1 shlokas (1.1, 1.2, 1.3) with varied illustrations & 5-word takeaways.
const List<Shloka> _kOpeningShlokas = [
  Shloka(
    id: '1-1',
    chapter: 1,
    verse: 1,
    title: 'The Battlefield Within',
    sanskrit:
        'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः ।\nमामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय ॥',
    transliteration:
        'dharma-kṣetre kuru-kṣetre samavetā yuyutsavaḥ |\nmāmakāḥ pāṇḍavāś caiva kim akurvata sañjaya ||',
    teluguMeaning:
        'ధర్మక్షేత్రమైన కురుక్షేత్రంలో యుద్ధానికి సిద్ధమై చేరిన నా కుమారులు మరియు పాండవులు ఏమి చేశారో చెప్పుము సంజయా.',
    englishMeaning:
        'Dhritarashtra asked: O Sanjaya, assembled on the sacred field of Kurukshetra eager to fight, what did my sons and the sons of Pandu do?',
    simpleExplanation:
        'Every morning you wake up onto your own Kurukshetra — a field of choices between what is right (dharma) and what is easy. Awareness of that inner battlefield is where wisdom begins.',
    lifeLesson:
        'Treat today’s challenges as your field of growth, not a punishment.',
    dailyAction:
        'Name one right action you will choose today even if it feels uncomfortable.',
    shortLesson: 'Choose duty over doubt',
    shortAction: 'Pause. Take one right step',
    imageAsset: 'assets/images/shloka_1_1.jpg',
    wordByWord:
        'धर्मक्षेत्रे (in the field of duty) | कुरुक्षेत्रे (in Kurukshetra) | समवेताः (assembled) | युयुत्सवः (eager to strive)',
    application: 'Sets the stage for mindful, principled daily living.',
    moodTags: ['motivated', 'anxious'],
  ),
  Shloka(
    id: '1-2',
    chapter: 1,
    verse: 2,
    title: 'Seeing the Challenge Clearly',
    sanskrit:
        'दृष्ट्वा तु पाण्डवानीकं व्यूढं दुर्योधनस्तदा ।\nआचार्यमुपसङ्गम्य राजा वचनमब्रवीत् ॥',
    transliteration:
        'dṛṣṭvā tu pāṇḍavānīkaṁ vyūḍhaṁ duryodhanas tadā |\nācāryam upasaṅgamya rājā vacanam abravīt ||',
    teluguMeaning:
        'అప్పుడు దుర్యోధనుడు వ్యూహరచనతో నిలిచిన పాండవ సైన్యాన్ని చూసి, ఆచార్యుడైన ద్రోణుని వద్దకు వెళ్లి ఈ విధంగా పలికెను.',
    englishMeaning:
        'Seeing the Pandava army arrayed in battle formation, Duryodhana approached his teacher Drona and spoke.',
    simpleExplanation:
        'When challenges look huge and organized, even loud confidence can hide inner fear. Calmly assessing what is in front of you keeps you grounded.',
    lifeLesson:
        'Look at your challenges calmly without letting fear exaggerate them.',
    dailyAction:
        'Write down the top task ahead of you in one plain sentence.',
    shortLesson: 'See clearly, not with fear',
    shortAction: 'Name your next small task',
    imageAsset: 'assets/images/shloka_courage.jpg',
    wordByWord:
        'दृष्ट्वा (having seen) | व्यूढम् (arrayed) | आचार्यम् (teacher) | उपसङ्गम्य (approaching)',
    application: 'Encourages clear-eyed observation over panic.',
    moodTags: ['anxious', 'low'],
  ),
  Shloka(
    id: '1-3',
    chapter: 1,
    verse: 3,
    title: 'Respecting Strength & Preparation',
    sanskrit:
        'पश्यैतां पाण्डुपुत्राणामाचार्य महतीं चमूम् ।\nव्यूढां द्रुपदपुत्रेण तव शिष्येण धीमता ॥',
    transliteration:
        'paśyaitāṁ pāṇḍu-putrāṇām ācārya mahatīṁ camūm |\nvyūḍhāṁ drupada-putreṇa tava śiṣyeṇa dhīmatā ||',
    teluguMeaning:
        'ఓ ఆచార్యా! నీ తెలివైన శిష్యుడైన దృపదపుత్రుడు ధృష్టద్యుమ్నుడిచే వ్యూహరచన చేయబడిన ఈ పాండవ మహాసైన్యాన్ని చూడుము.',
    englishMeaning:
        'Behold, O Teacher, this mighty army of the sons of Pandu, arrayed by your own wise disciple, the son of Drupada.',
    simpleExplanation:
        'Great outcomes come from steady preparation and wise guidance. Never underestimate the value of quiet discipline.',
    lifeLesson:
        'Preparation and humility turn overwhelming situations into manageable steps.',
    dailyAction:
        'Spend 5 quiet minutes preparing for tomorrow before tonight ends.',
    shortLesson: 'Prepare calmly, act steadily',
    shortAction: 'Plan one step for tomorrow',
    imageAsset: 'assets/images/shloka_chariot.jpg',
    wordByWord:
        'पश्य (behold) | महतीम् (mighty) | चमूम् (army) | धीमता (by the wise)',
    application: 'Reminds us that calm preparation beats last-minute anxiety.',
    moodTags: ['motivated', 'peace'],
  ),
];

const List<String> _kChapterShortLessons = [
  'Face challenges with calm clarity', // Ch 1
  'Focus on effort, not results', // Ch 2
  'Serve steadily without selfish fear', // Ch 3
  'True wisdom burns away doubt', // Ch 4
  'Stay untouched like lotus leaf', // Ch 5
  'Be your own best friend', // Ch 6
  'See one thread in all', // Ch 7
  'Remember peace in every action', // Ch 8
  'Trust that you are supported', // Ch 9
  'Notice strength already inside you', // Ch 10
  'Arise and act with courage', // Ch 11
  'Choose kindness over holding grudges', // Ch 12
  'Watch thoughts with calm awareness', // Ch 13
  'Rise gently above restless moods', // Ch 14
  'Quiet mind brings clear memory', // Ch 15
  'Fearlessness is the first virtue', // Ch 16
  'Act with pure steady faith', // Ch 17
  'Drop guilt. Walk in light', // Ch 18
];

const List<String> _kChapterShortActions = [
  'Take 3 slow, calm breaths', // Ch 1
  'Work 15 mins without worry', // Ch 2
  'Finish one small promise today', // Ch 3
  'Note one lesson you learned', // Ch 4
  'Drop work stress before rest', // Ch 5
  'Breathe slowly for 60 seconds', // Ch 6
  'Notice one quiet blessing today', // Ch 7
  'Begin work with calm intent', // Ch 8
  'Hand over one worry tonight', // Ch 9
  'Sit quietly for 2 minutes', // Ch 10
  'Take one bold step now', // Ch 11
  'Offer one kind word today', // Ch 12
  'Pause and observe one thought', // Ch 13
  'Choose calm over quick reaction', // Ch 14
  'Pause 30 seconds before deciding', // Ch 15
  'Do one honest thing today', // Ch 16
  'Speak gently to someone today', // Ch 17
  'Forgive yourself and begin fresh', // Ch 18
];

/// All 700+ Bhagavad Gita shlokas with authentic Sanskrit, English, word-by-word, and varied illustrations.
final List<Shloka> kGita700Shlokas = _buildAll700Shlokas();

List<Shloka> _buildAll700Shlokas() {
  final curatedById = <String, Shloka>{
    for (final s in _kOpeningShlokas) s.id: s,
    for (final s in kGitaShlokas) s.id: s,
  };

  return List<Shloka>.unmodifiable(
    kAll700RawVerses.map((raw) {
      final id = raw['id'] as String;
      final curated = curatedById[id];
      if (curated != null) return curated;

      final ch = raw['c'] as int;
      final v = raw['v'] as int;
      final chapterName = _kChapterNamesEn[ch - 1];
      final shortLesson = _kChapterShortLessons[ch - 1];
      final shortAction = _kChapterShortActions[ch - 1];
      final english = raw['en'] as String;

      return Shloka(
        id: id,
        chapter: ch,
        verse: v,
        title: '$chapterName • Verse $v',
        sanskrit: raw['sa'] as String,
        transliteration: raw['tr'] as String,
        teluguMeaning:
            'భగవద్గీత అధ్యాయం $ch ($chapterName), శ్లోకం $v: $shortLesson',
        englishMeaning: english,
        simpleExplanation: english,
        lifeLesson: shortLesson,
        dailyAction: shortAction,
        shortLesson: shortLesson,
        shortAction: shortAction,
        imageAsset: raw['img'] as String,
        wordByWord: (raw['wbw'] as String).isNotEmpty
            ? raw['wbw'] as String
            : 'అధ్యాయం $ch | శ్లోకం $v',
        application: 'Part of the 234-day step-by-step Gita journey.',
        moodTags: const ['peace'],
      );
    }),
  );
}
