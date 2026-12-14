import '../models/shloka_model.dart';

class CounselorEntry {
  final List<String> keywords;
  final String moodTag;
  final String title;
  final List<String> guidanceVariations;
  final List<String> actionVariations;

  const CounselorEntry({
    required this.keywords,
    required this.moodTag,
    required this.title,
    required this.guidanceVariations,
    required this.actionVariations,
  });
}

class OfflineCounselorResult {
  final Shloka shloka;
  final String guidance;
  final String action;
  final bool highConfidence;

  const OfflineCounselorResult({
    required this.shloka,
    required this.guidance,
    required this.action,
    required this.highConfidence,
  });
}

/// 30 emotion/life-situation mappings x 2 variations = 60 offline responses.
class OfflineCounselor {
  static int _turnCounter = 0;

  static const List<CounselorEntry> _entries = [
    CounselorEntry(
      keywords: ['sad', 'sorrow', 'cry', 'tears'],
      moodTag: 'sad',
      title: 'When Sorrow Feels Heavy',
      guidanceVariations: [
        'Krishna reminds Arjuna that grief comes from forgetting what is steady inside you. Pain is a passing cloud, not your identity.',
        'Even the strongest warrior felt overwhelmed in Chapter 1. You do not need to hide your tears to begin moving forward.',
      ],
      actionVariations: [
        'Sit quietly for 60 seconds and name one steady thing in your life.',
        'Drink a glass of water slowly and take three unhurried breaths.',
      ],
    ),
    CounselorEntry(
      keywords: ['grief', 'loss', 'died', 'miss'],
      moodTag: 'sad',
      title: 'Holding Loss With Grace',
      guidanceVariations: [
        'The Gita teaches that the essence of those we love is never destroyed—only forms change like old clothes for new.',
        'Grief honors love, yet Krishna gently asks us to remember the eternal thread connecting all beings.',
      ],
      actionVariations: [
        'Light a small diya or candle in gratitude for one good memory.',
        'Write one sentence thanking someone who shaped your life.',
      ],
    ),
    CounselorEntry(
      keywords: ['lonely', 'alone', 'isolated', 'nobody'],
      moodTag: 'sad',
      title: 'When You Feel Alone',
      guidanceVariations: [
        'Krishna declares He dwells inside the heart of every being. Even in a quiet room, you are accompanied by the Witness within.',
        'Loneliness shrinks when you shift from waiting to be seen to offering one small act of kindness.',
      ],
      actionVariations: [
        'Send a simple warm message to one friend or family member.',
        'Place a hand over your heart and breathe slowly for 5 counts.',
      ],
    ),
    CounselorEntry(
      keywords: ['anxious', 'anxiety', 'panic', 'nervous'],
      moodTag: 'anxious',
      title: 'Calming Anxious Thoughts',
      guidanceVariations: [
        'Anxiety lives in future outcomes you cannot control. Return to the one duty right in front of your hands.',
        'The restless mind settles through steady practice and gentle detachment, never through force.',
      ],
      actionVariations: [
        'Exhale longer than you inhale (4s in, 6s out) five times.',
        'Write down the one next physical step you can do in 5 minutes.',
      ],
    ),
    CounselorEntry(
      keywords: ['overthink', 'rumination', 'racing', 'mind'],
      moodTag: 'anxious',
      title: 'Stepping Out of Overthinking',
      guidanceVariations: [
        'Krishna calls the disciplined mind a friend and the scattered mind an enemy. Direct your mind to one simple task now.',
        'Overthinking tries to solve tomorrow with today’s tired energy. Anchor yourself in present action.',
      ],
      actionVariations: [
        'Close extra tabs or put your phone down for 10 minutes.',
        'Name 3 things you can see and 2 things you can hear right now.',
      ],
    ),
    CounselorEntry(
      keywords: ['career', 'job', 'work', 'promotion', 'salary'],
      moodTag: 'anxious',
      title: 'Duty Over Outcome at Work',
      guidanceVariations: [
        'BG 2.47 is clear: you own your effort and integrity, never the timing of the reward. Give clean effort without fear.',
        'When work feels uncertain, excellence in today’s small task is the highest form of Yoga.',
      ],
      actionVariations: [
        'Finish one important 15-minute work task without checking notifications.',
        'List 2 things within your control at work today and act on the first.',
      ],
    ),
    CounselorEntry(
      keywords: ['exam', 'study', 'test', 'grades', 'interview'],
      moodTag: 'motivated',
      title: 'Steady Focus Before Exams',
      guidanceVariations: [
        'Skill in action is Yoga. Study with calm attention rather than worrying about the rank or result.',
        'A steady lamp does not flicker in the wind; protect your focus for one clean study block.',
      ],
      actionVariations: [
        'Review one single topic for 20 minutes with full attention.',
        'Close your eyes for 30 seconds before opening your notes.',
      ],
    ),
    CounselorEntry(
      keywords: ['angry', 'anger', 'furious', 'rage'],
      moodTag: 'angry',
      title: 'Cooling the Fire of Anger',
      guidanceVariations: [
        'In BG 2.63, Krishna traces how anger clouds memory and reason. Pausing for ten seconds breaks that chain.',
        'True strength is not reacting first; it is staying clear-headed when provoked.',
      ],
      actionVariations: [
        'Delay any reply for 10 minutes and step away from the screen.',
        'Relax your jaw and shoulders while taking 4 slow breaths.',
      ],
    ),
    CounselorEntry(
      keywords: ['frustrat', 'irritat', 'annoy', 'impatient'],
      moodTag: 'angry',
      title: 'Patience Under Friction',
      guidanceVariations: [
        'Friction arises when we expect the world to move at our speed. Meet delays with equanimity (samatvam).',
        'Every interruption is a quiet test of balance. Respond with steadiness rather than sharp words.',
      ],
      actionVariations: [
        'Lower your voice on purpose in your next conversation.',
        'Take a 2-minute walk before returning to the problem.',
      ],
    ),
    CounselorEntry(
      keywords: ['jealous', 'envy', 'compare', 'comparison'],
      moodTag: 'peace',
      title: 'Freeing Yourself From Comparison',
      guidanceVariations: [
        'Krishna teaches in Chapter 3 that your own imperfect duty (swadharma) is far better than imitating another’s path.',
        'Comparison steals joy from your own seed. Water your own garden patiently.',
      ],
      actionVariations: [
        'Mute or step away from social feeds for the next hour.',
        'Write down one skill you improved in over the last 6 months.',
      ],
    ),
    CounselorEntry(
      keywords: ['guilt', 'regret', 'mistake', 'ashamed', 'sin'],
      moodTag: 'peace',
      title: 'Moving Beyond Guilt',
      guidanceVariations: [
        'Krishna promises in Chapter 9 that even one who stumbled turns righteous the moment they resolve to walk rightly now.',
        'Do not carry yesterday’s error as today’s prison. Learn the lesson and start fresh.',
      ],
      actionVariations: [
        'Apologize or make one small repair if needed, then release self-blame.',
        'Choose one honest, constructive action for the next hour.',
      ],
    ),
    CounselorEntry(
      keywords: ['low', 'tired', 'exhaust', 'drained', 'fatigue'],
      moodTag: 'low',
      title: 'Restoring Low Energy',
      guidanceVariations: [
        'The Gita honors balance in food, sleep, work, and rest (BG 6.17). Exhaustion is a signal to restore rhythm, not push blindly.',
        'When energy is low, shrink the goal to one gentle, doable step.',
      ],
      actionVariations: [
        'Step into natural light or stretch your spine for 60 seconds.',
        'Rest your eyes for 5 minutes without scrolling.',
      ],
    ),
    CounselorEntry(
      keywords: ['procrastinat', 'lazy', 'delay', 'stuck'],
      moodTag: 'motivated',
      title: 'Breaking Inertia With Action',
      guidanceVariations: [
        'Tamas (inertia) breaks the moment you begin—even imperfectly. Action creates clarity, not the other way around.',
        'Krishna reminds Arjuna: no one can remain without action even for a moment; choose one purposeful move.',
      ],
      actionVariations: [
        'Set a 5-minute timer and start only the easiest first line.',
        'Clear one small item on your desk to build momentum.',
      ],
    ),
    CounselorEntry(
      keywords: ['doubt', 'insecure', 'worthless', 'confidence'],
      moodTag: 'motivated',
      title: 'Rising Above Self-Doubt',
      guidanceVariations: [
        'BG 6.5 calls you to lift yourself by your own self, never degrade yourself. You carry far more steadiness than fear admits.',
        'Arjuna doubted his ability to stand; Krishna reminded him of his inner training and clarity.',
      ],
      actionVariations: [
        'Recall one difficult day you already survived and handled.',
        'Stand tall and take one decisive step you have been postponing.',
      ],
    ),
    CounselorEntry(
      keywords: ['heartbreak', 'breakup', 'betray', 'cheat'],
      moodTag: 'sad',
      title: 'Healing After Heartbreak',
      guidanceVariations: [
        'Attachment expects permanence from changing relationships. Protect your dignity and let time soften the wound.',
        'Krishna’s steadiness does not abandon you when people change. Turn your care back toward your own peace.',
      ],
      actionVariations: [
        'Avoid re-reading old messages today; protect your calm.',
        'Do one nurturing thing for your body—warm food or a quiet walk.',
      ],
    ),
    CounselorEntry(
      keywords: ['family', 'parents', 'marriage', 'partner', 'fight'],
      moodTag: 'peace',
      title: 'Harmony in Family Tension',
      guidanceVariations: [
        'The Gita praises speech that is truthful, gentle, and non-hurting (BG 17.15). Speak to heal, not to win.',
        'See the shared humanity in those at home even when views clash.',
      ],
      actionVariations: [
        'Listen for 60 seconds without preparing a defense.',
        'Offer one small practical help at home without announcing it.',
      ],
    ),
    CounselorEntry(
      keywords: ['money', 'debt', 'financial', 'poor', 'bills'],
      moodTag: 'anxious',
      title: 'Steadiness Around Money',
      guidanceVariations: [
        'Worry cannot pay a bill, but calm planning and steady duty can. Separate your self-worth from your bank balance.',
        'The Gita teaches contentment with effort and clarity in planning—one honest step at a time.',
      ],
      actionVariations: [
        'Write down one concrete financial step for this week.',
        'Take 3 calm breaths before reviewing numbers.',
      ],
    ),
    CounselorEntry(
      keywords: ['sleep', 'insomnia', 'night', 'bed'],
      moodTag: 'peace',
      title: 'Releasing the Day at Night',
      guidanceVariations: [
        'Evening is for laying down the bow, not fighting tomorrow’s battle in bed. Offer the unfinished day to Krishna.',
        'A quiet mind sleeps deeply when it stops rehearsing tomorrow.',
      ],
      actionVariations: [
        'Put your phone away and take 6 slow belly breaths.',
        'Mentally say: "I did what I could today; tomorrow will unfold."',
      ],
    ),
    CounselorEntry(
      keywords: ['focus', 'distract', 'concentrat', 'scattered'],
      moodTag: 'motivated',
      title: 'Training One-Pointed Focus',
      guidanceVariations: [
        'Whenever the restless mind wanders, Krishna says gently bring it back—again and again, without scolding yourself.',
        'Concentration is built one gentle return at a time.',
      ],
      actionVariations: [
        'Work on a single task for 10 minutes with notifications off.',
        'Notice one distraction, smile, and return to your breath.',
      ],
    ),
    CounselorEntry(
      keywords: ['burnout', 'overwork', 'stress', 'pressure'],
      moodTag: 'low',
      title: 'Stepping Back From Burnout',
      guidanceVariations: [
        'Yoga is balance, not endless strain. Even a bow breaks if kept strung all night.',
        'Detach your identity from constant productivity. Rest is part of right action.',
      ],
      actionVariations: [
        'Say no to one non-essential demand today.',
        'Step outside for 5 minutes with no screen.',
      ],
    ),
    CounselorEntry(
      keywords: ['fail', 'failure', 'rejected', 'loss'],
      moodTag: 'low',
      title: 'Meeting Failure Without Defeat',
      guidanceVariations: [
        'In Karma Yoga, no sincere effort is ever wasted (BG 2.40). Even a setback trains resilience and skill.',
        'Failure is feedback on an outcome, never a verdict on your soul.',
      ],
      actionVariations: [
        'Note one clear lesson from what happened, then close the chapter.',
        'Take one small fresh step forward today.',
      ],
    ),
    CounselorEntry(
      keywords: ['fear', 'scared', 'afraid', 'future'],
      moodTag: 'anxious',
      title: 'Courage in Uncertainty',
      guidanceVariations: [
        'Fearlessness (abhayam) is the very first virtue Krishna names in Chapter 16. Courage grows when you act rightly despite fear.',
        'You do not need to see the whole staircase—only today’s honest step.',
      ],
      actionVariations: [
        'Name the worst-case worry, then list one calm response to it.',
        'Breathe deeply and take the smallest brave step available.',
      ],
    ),
    CounselorEntry(
      keywords: ['ego', 'pride', 'arrogant', 'respect'],
      moodTag: 'peace',
      title: 'Softening Ego Into Strength',
      guidanceVariations: [
        'True wisdom is humble. When we stop defending an image, peace enters immediately.',
        'Let your work speak quietly; dignity needs no loud defense.',
      ],
      actionVariations: [
        'Give genuine credit to someone else today.',
        'Practice listening first in your next meeting or call.',
      ],
    ),
    CounselorEntry(
      keywords: ['confus', 'decision', 'choice', 'dilemma', 'lost'],
      moodTag: 'anxious',
      title: 'Clarity at a Crossroads',
      guidanceVariations: [
        'Arjuna’s confusion began the entire Gita. Ask: which choice serves duty and peace rather than fear or impulse?',
        'Clarity arrives when you quiet noise and choose what aligns with your deeper values.',
      ],
      actionVariations: [
        'Write both options on paper and circle the one aligned with integrity.',
        'Sleep on impulsive choices when possible; decide with a calm morning mind.',
      ],
    ),
    CounselorEntry(
      keywords: ['health', 'sick', 'pain', 'ill'],
      moodTag: 'low',
      title: 'Patience With the Body',
      guidanceVariations: [
        'The body is the field (kshetra); care for it patiently while remembering you are deeper than temporary discomfort.',
        'Steady endurance and gentle self-care walk hand in hand.',
      ],
      actionVariations: [
        'Drink warm water and honor your body’s need for rest today.',
        'Take 3 slow breaths without fighting the moment.',
      ],
    ),
    CounselorEntry(
      keywords: ['hopeless', 'meaningless', 'empty', 'give up'],
      moodTag: 'low',
      title: 'A Light in Dark Moments',
      guidanceVariations: [
        'Even in the darkest moment on Kurukshetra, Krishna did not leave Arjuna alone. Hold on for today—light returns step by step.',
        'You do not have to solve your whole life today; only care for the next hour.',
      ],
      actionVariations: [
        'Reach out to someone you trust and share how you feel.',
        'Step into fresh air and drink water right now.',
      ],
    ),
    CounselorEntry(
      keywords: ['grateful', 'thankful', 'blessed', 'happy'],
      moodTag: 'peace',
      title: 'Deepening Gratitude',
      guidanceVariations: [
        'Offering your joy and daily gifts back in gratitude turns ordinary life into devotion.',
        'A grateful heart stays anchored in abundance even when life changes.',
      ],
      actionVariations: [
        'Thank one person today for something specific they did.',
        'Pause and savor one quiet blessing right now.',
      ],
    ),
    CounselorEntry(
      keywords: ['peace', 'calm', 'meditat', 'silence'],
      moodTag: 'peace',
      title: 'Abiding in Inner Peace',
      guidanceVariations: [
        'Like an ocean fed by many rivers yet remaining still, a steady mind stays peaceful amidst outer noise (BG 2.70).',
        'Peace is not the absence of duties—it is performing them with an unshaken center.',
      ],
      actionVariations: [
        'Sit in silence for 60 seconds and watch your breath without changing it.',
        'Carry this quietness into your next conversation.',
      ],
    ),
    CounselorEntry(
      keywords: ['morning', 'purpose', 'start', 'day'],
      moodTag: 'motivated',
      title: 'Setting Morning Intention',
      guidanceVariations: [
        'Begin the day as Krishna’s charioteer would: clear direction, steady reins, and devotion in every ordinary task.',
        'Dedicate today’s effort to growth and service rather than anxiety.',
      ],
      actionVariations: [
        'Choose your single most important duty for today before checking messages.',
        'Take 3 mindful breaths to begin cleanly.',
      ],
    ),
    CounselorEntry(
      keywords: ['motivat', 'inspire', 'strength', 'courage'],
      moodTag: 'motivated',
      title: 'Rising With Inner Strength',
      guidanceVariations: [
        'Stand up, Arjuna! Shake off faintness of heart and arise (BG 2.3). Your strength wakes up the moment you move.',
        'Purposeful action dissolves hesitation faster than any pep talk.',
      ],
      actionVariations: [
        'Do the hardest 5-minute step first right now.',
        'Read today’s shloka aloud once with steady posture.',
      ],
    ),
  ];

  static OfflineCounselorResult match(String query, List<Shloka> unlocked) {
    final q = query.toLowerCase();
    final turn = _turnCounter++;

    for (final entry in _entries) {
      if (entry.keywords.any((k) => q.contains(k))) {
        final shloka =
            unlocked.where((s) => s.moodTags.contains(entry.moodTag)).lastOrNull ??
                unlocked.last;
        final gIdx = turn % entry.guidanceVariations.length;
        final aIdx = turn % entry.actionVariations.length;
        return OfflineCounselorResult(
          shloka: shloka,
          guidance: entry.guidanceVariations[gIdx],
          action: entry.actionVariations[aIdx],
          highConfidence: true,
        );
      }
    }

    final fallback = unlocked.last;
    return OfflineCounselorResult(
      shloka: fallback,
      guidance: fallback.simpleExplanation,
      action: fallback.dailyAction,
      highConfidence: false,
    );
  }
}
