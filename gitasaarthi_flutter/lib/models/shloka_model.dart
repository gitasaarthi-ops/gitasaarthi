class Shloka {
  final String id;
  final int chapter;
  final int verse;
  final String title;
  final String sanskrit;
  final String transliteration;
  final String teluguMeaning;
  final String englishMeaning;
  final String simpleExplanation;
  final String lifeLesson;
  final String dailyAction;
  final String shortLesson; // Max 5 words for Picture-First Home
  final String shortAction; // Max 5 words for Picture-First Home
  final String imageAsset; // Bundled storybook illustration
  final String wordByWord; // Anvaya
  final String application; // Practical life psychology
  final List<String> moodTags;
  final String? audioPath;
  final int contentVersion;

  const Shloka({
    required this.id,
    required this.chapter,
    required this.verse,
    required this.title,
    required this.sanskrit,
    required this.transliteration,
    required this.teluguMeaning,
    required this.englishMeaning,
    required this.simpleExplanation,
    required this.lifeLesson,
    required this.dailyAction,
    this.shortLesson = 'Choose duty over doubt',
    this.shortAction = 'Pause. Take one right step',
    this.imageAsset = 'assets/images/krishna_hero.jpg',
    required this.wordByWord,
    required this.application,
    this.moodTags = const [],
    this.audioPath,
    this.contentVersion = 1,
  });
}
