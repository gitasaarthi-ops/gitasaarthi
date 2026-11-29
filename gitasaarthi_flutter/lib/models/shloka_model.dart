class Shloka {
  final String id;
  final int chapter;
  final int verse;
  final String sanskrit;
  final String transliteration;
  final String teluguMeaning;
  final String englishMeaning;
  final String wordByWord; // Anvaya
  final String application; // Practical life psychology
  final String? audioPath;

  const Shloka({
    required this.id,
    required this.chapter,
    required this.verse,
    required this.sanskrit,
    required this.transliteration,
    required this.teluguMeaning,
    required this.englishMeaning,
    required this.wordByWord,
    required this.application,
    this.audioPath,
  });
}
