import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/shloka_model.dart';

final dailyShlokaProvider = Provider<Shloka>((ref) {
  return const Shloka(
    id: 'bg-2-47',
    chapter: 2,
    verse: 47,
    sanskrit: 'कर्मण्येवाधिकारस्ते मा फలేషు కదాచన |\nమా కర్మఫలహేతుర్భూర్మా తే సఙ్గోऽస్త్వకర్మణి ||',
    transliteration: 'karmaṇy-evādhikāras te mā phaleṣu kadācana |\nmā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi ||',
    teluguMeaning: 'నీకు కర్మ చేయుట యందే అధికారము కలదు, ఫలముల యందు ఎన్నడూ లేదు. నీవు కర్మఫలమునకు కారణభూతుడవు కావద్దు, అట్లే కర్మలను చేయకుండా విడిచిపెట్టడమూ తగదు.',
    englishMeaning: 'You have a right to perform your prescribed duty, but you are not entitled to the fruits of action. Never consider yourself the cause of the results of your activities, and never be attached to not doing your duty.',
    wordByWord: 'కర్మణి-ఏవ (కర్మ యందే) | అధికారః (హక్కు/బాధ్యత) | తే (నీకు) | మా ఫలేషు (ఫలముల యందు కాదు) | కదాచన (ఎన్నడూ)',
    application: 'Freedom from outcome anxiety. When faced with high-stress deadlines or exams, focus 100% of cognitive energy on the action itself rather than obsessing over success or failure.',
  );
});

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
