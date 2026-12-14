import { NextRequest, NextResponse } from 'next/server';
import { FEATURED_SHLOKAS } from '../../../data/shlokas';
import { GITA_CHAPTERS } from '../../../data/chapters';

interface HistoryTurn {
  role: 'user' | 'ai';
  text: string;
}

interface AskGitaRequest {
  query: string;
  language?: 'English' | 'తెలుగు' | 'हिंदी';
  userName?: string;
  history?: HistoryTurn[];
}

interface GitaMatch {
  chapter: number;
  verse: number;
  sanskrit: string;
  answerEn: string;
  answerTe: string;
  answerHi: string;
  meaningEn: string;
  meaningTe: string;
  meaningHi: string;
  practicalActionEn: string;
  practicalActionTe: string;
  practicalActionHi: string;
}

const KNOWLEDGE_BASE: Record<string, GitaMatch> = {
  anxiety: {
    chapter: 2,
    verse: 47,
    sanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥",
    answerEn: "Sri Krishna reminds us that anxiety is born when the mind leaps into an imaginary future. You have control over your effort in this moment, but results belong to the cosmic order. Release the burden of outcomes.",
    answerTe: "శ్రీకృష్ణ భగవానుడు ప్రబోధించినట్లుగా, ఫలితములపై మితిమీరిన ఆందోళన చెందక, ప్రస్తుత క్షణంలో నీ కర్తవ్యమును శ్రద్ధతో నిర్వర్తించుము. ఫలితము ఈశ్వరాధీనము.",
    answerHi: "श्रीकृष्ण कहते हैं कि चिंता तब उत्पन्न होती है जब मन भविष्य के फल में उलझता है। तुम्हारा अधिकार केवल कर्म पर है, फल पर नहीं। परिणाम की चिंता छोड़कर कर्म करो।",
    meaningEn: "You have a right to perform your prescribed duty, but you are not entitled to the fruits of action.",
    meaningTe: "కర్మల యందు మాత్రమే నీకు అధికారము కలదు, వాటి ఫలితముల యందు ఎన్నడూ లేదు.",
    meaningHi: "तुम्हारा अधिकार केवल कर्म करने में है, उसके फलों में कभी नहीं।",
    practicalActionEn: "Before any task, take a slow deep breath and say: 'I dedicate this action completely, without anxiety for the prize.'",
    practicalActionTe: "ఏ పని ప్రారంభించే ముందైనా 'ఇది నా కర్తవ్యం' అని ప్రశాంతంగా మొదలుపెట్టుము.",
    practicalActionHi: "कार्य प्रारंभ करते समय मन में कहें: 'मैं अपना सर्वश्रेष्ठ प्रयास करूंगा, फल ईश्वर पर छोड़ता हूं।'"
  },
  fear: {
    chapter: 2,
    verse: 20,
    sanskrit: "न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः ।\nअजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे ॥",
    answerEn: "Fear arises from the illusion of vulnerability. Sri Krishna reveals that your core essence is eternal, immortal consciousness. External circumstances can touch your circumstances or body, but never your inner Self.",
    answerTe: "భయము కేవలం శరీర-పరిస్థితుల భ్రమ వల్ల కలుగుతుంది. నీలోని ఆత్మ నిత్యమైనది, అజరమైనది, అమరమైనది. ఏ కష్టమూ నీ నిజ తత్త్వాన్ని నాశనం చేయలేదు.",
    answerHi: "भय का मूल नश्वरता का भ्रम है। श्रीकृष्ण समझाते हैं कि आत्मा कभी जन्म नहीं लेती और न ही कभी मरती है। यह शाश्वत है, इसलिए भयमुक्त होकर जीवन जिएं।",
    meaningEn: "The soul is never born, nor does it die. Unborn, eternal, ever-existing and primeval, it is not slain when the body is slain.",
    meaningTe: "ఆత్మకు పుట్టుక లేదు, మరణము లేదు. ఇది శాశ్వతమైనది, పురాతనమైనది.",
    meaningHi: "आत्मा न कभी जन्मती है और न कभी मरती है। यह अजन्मी, नित्य और शाश्वत है।",
    practicalActionEn: "Whenever fear grips you, remind yourself: 'I am not merely this fragile body or circumstance; I am the unchanging witness.'",
    practicalActionTe: "భయం కలిగినప్పుడు 'నేను ఆత్మస్వరూపుడను' అని ధైర్యము తెచ్చుకొనుము.",
    practicalActionHi: "जब भी भय लगे, गहरी सांस लें और स्मरण करें कि आत्मा अजर-अमर है।"
  },
  anger: {
    chapter: 2,
    verse: 63,
    sanskrit: "क्रोधाद्भवति संमोहः संमोहात्स्मृतिविभ्रमः ।\nस्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति ॥",
    answerEn: "Anger is the fever of unmet desires. Sri Krishna shows how anger destroys discrimination, clouds memory, and ruins wisdom. Pause before you react, for anger only punishes yourself.",
    answerTe: "కోపము వలన సమ్మోహము, దానివల్ల వివేకనాశనము కలుగును. వివేకము నశించిన మానవుడు సర్వనాశనమగును. ఆగ్రహం వచ్చినప్పుడు మౌనం వహించి ఆత్మపరిశీలన చేసుకొనుము.",
    answerHi: "क्रोध से सम्मोहन (भ्रम), भ्रम से स्मृति-भ्रंश और स्मृति-भ्रंश से बुद्धि का नाश होता है। बुद्धि के नाश से मनुष्य का पतन हो जाता है। क्रोध को शांत विवेक से जीतें।",
    meaningEn: "From anger arises delusion; from delusion confusion of memory; from confusion of memory destruction of intellect; and from destruction of intellect, a person is ruined.",
    meaningTe: "కోపము వలన వివేకనాశనము, దానివల్ల సర్వనాశనము కలుగును.",
    meaningHi: "क्रोध से भ्रम, भ्रम से बुद्धिनाश और बुद्धिनाश से मनुष्य नष्ट हो जाता है।",
    practicalActionEn: "When feeling triggered, impose a 60-second silence rule before speaking a single word.",
    practicalActionTe: "కోపం వచ్చినప్పుడు ఒక నిమిషం మౌనంగా ఉండి గట్టిగా శ్వాస పీల్చుము.",
    practicalActionHi: "क्रोध आते ही तुरंत प्रतिक्रिया देने से बचें और 1 मिनट का मौन रखें।"
  },
  mind: {
    chapter: 6,
    verse: 35,
    sanskrit: "असंशयं महाबाहो मनो दुर्निग्रहं चलम् ।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते ॥",
    answerEn: "Arjuna himself admitted the mind is as restless as the storm. Sri Krishna assures that through consistent practice (Abhyasa) and detachment from useless mental chatter (Vairagya), the mind can be gently tamed.",
    answerTe: "మనస్సు చంచలమైనది, నిగ్రహించుట కష్టమైనదే. కానీ క్రమశిక్షణతో కూడిన నిరంతర సాధన (అభ్యాసము) మరియు నిస్సంగత్వము (వైరాగ్యము) ద్వారా దీనిని వశపరచుకోవచ్చు.",
    answerHi: "मन चंचल और कठिनता से वश में होने वाला है, किंतु हे कौन्तेय! अभ्यास और वैराग्य से इसे निश्चित रूप से वश में किया जा सकता है।",
    meaningEn: "Without doubt, the mind is restless and difficult to curb, but by practice and dispassion it can be mastered.",
    meaningTe: "మనస్సు నిశ్చయముగా చంచలమైనదే; కానీ అభ్యాస-వైరాగ్యములచే దీనిని జయించవచ్చును.",
    meaningHi: "मन अत्यंत चंचल है, किंतु अभ्यास और वैराग्य द्वारा इसे वश में किया जा सकता है।",
    practicalActionEn: "Practice 5 minutes of focused stillness morning and night, watching your breath without judgment.",
    practicalActionTe: "రోజూ ఉదయం 5 నిమిషాలు ప్రశాంతంగా ధ్యానం చేయుట అలవాటు చేసుకొనుము.",
    practicalActionHi: "नित्य 5-10 मिनट शांत बैठकर श्वास पर ध्यान केंद्रित करने का अभ्यास करें।"
  },
  duty: {
    chapter: 3,
    verse: 35,
    sanskrit: "श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात् ।\nस्वधर्मे निधनं श्रेयः परधर्मो भयावहः ॥",
    answerEn: "Sri Krishna warns against comparing your life journey with others. Even an imperfect execution of your own natural duty is far superior to imitating someone else's path. Honor your authentic purpose.",
    answerTe: "ఇతరులతో పోల్చుకొని అశాంతి చెందకుము. బాగుగా ఆచరింపబడిన పరధర్మము కంటె లోపములతో కూడినదైననూ స్వధర్మమే శ్రేయస్కరము. నీ సహజ ప్రతిభను నమ్ముము.",
    answerHi: "दूसरों की नकल करने के बजाय अपना स्वाभाविक कर्तव्य निभाना अधिक श्रेयस्कर है। अपने स्वधर्म का पालन करते हुए जीना ही सच्चा मार्ग है।",
    meaningEn: "Better is one's own natural duty, though imperfect, than the duty of another well performed.",
    meaningTe: "ఇతరుల ధర్మము కంటె తన సహజ ధర్మమే ఎంతో శ్రేష్ఠమైనది.",
    meaningHi: "अच्छी प्रकार आचरण में लाए हुए दूसरे के धर्म से अपना धर्म अधिक कल्याणकारी है।",
    practicalActionEn: "Stop measuring your progress by social media standards. Write down your top 2 authentic responsibilities and focus fully on them.",
    practicalActionTe: "ఇతరుల వైభవముతో పోల్చుకొనక, నీ సహజ ప్రతిభపై దృష్టి సారించుము.",
    practicalActionHi: "दूसरों से तुलना बंद करें और अपनी आंतरिक क्षमताओं के अनुसार कर्म करें।"
  },
  devotion: {
    chapter: 9,
    verse: 22,
    sanskrit: "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते ।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम् ॥",
    answerEn: "To those who fix their consciousness upon the Divine with single-minded devotion, Sri Krishna promises: 'I personally carry what they lack, and preserve what they have.' You are never alone.",
    answerTe: "అనన్య భక్తితో భగవంతుని శరణువేడిన భక్తుల యోగక్షేమములను నేనే స్వయముగా వహింతునని శ్రీకృష్ణ పరమాత్మ అభయమిచ్చెను. నీవు ఎన్నడూ ఒంటరివి కావు.",
    answerHi: "जो अनन्य भाव से मेरा चिंतन करते हुए मेरी उपासना करते हैं, उन नित्य-युक्त पुरुषों का योग-क्षेम मैं स्वयं वहन करता हूँ। ईश्वर पर पूर्ण विश्वास रखें।",
    meaningEn: "To those who always remember Me with exclusive devotion, I carry what they lack and preserve what they have.",
    meaningTe: "నిరంతరము నన్ను స్మరించు భక్తుల యోగక్షేమములను నేనే స్వయంగా చూసుకొందును.",
    meaningHi: "जो अनन्य भाव से मेरा स्मरण करते हैं, उनके योगक्षेम की रक्षा मैं स्वयं करता हूं।",
    practicalActionEn: "Surrender your unmanageable burdens to the Divine each morning: 'I do my best, and leave the rest in Your hands.'",
    practicalActionTe: "ప్రతి ఉదయం 'నా యోగక్షేమాలు నీవే చూసుకోవాలి పరమాత్మా' అని సమర్పణ భావంతో ప్రార్థించుము.",
    practicalActionHi: "प्रतिदिन अपने समस्त कर्म और चिंताएं ईश्वर के चरणों में समर्पित करें।"
  },
  crisis: {
    chapter: 18,
    verse: 66,
    sanskrit: "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज ।\nअहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ॥",
    answerEn: "In the ultimate verse of grace, Sri Krishna tells Arjuna: 'Surrender all mental dogmas, anxieties, and fears unto Me alone. I shall liberate you from all darkness; do not grieve.' Let go and trust.",
    answerTe: "భగవద్గీత చరమ శ్లోకములో పరమాత్మ 'సమస్త భయములను విడిచి నన్ను ఒక్కడినే శరణువేడుము, నిన్ను సర్వ క్లేశముల నుండి విముక్తుడిని చేసెదను, శోకించకుము' అని దివ్య అభయమిచ్చెను.",
    answerHi: "समस्त धर्मों और चिंताओं को छोड़कर केवल मेरी शरण में आओ। मैं तुम्हें समस्त पापों और कष्टों से मुक्त कर दूंगा, शोक मत करो। यह कृष्ण का परम आश्वासन है।",
    meaningEn: "Abandon all varieties of duties and surrender unto Me alone. I shall liberate you from all sins; do not grieve.",
    meaningTe: "సమస్త ధర్మములను త్యజించి నన్నే శరణువేడుము; నేను నిన్ను మోక్షవంతుడిని చేసెదను, దుఃఖించకుము.",
    meaningHi: "सब चिंताओं को त्यागकर मेरी शरण में आओ, मैं तुम्हें समस्त दुःखों से मुक्त कर दूंगा।",
    practicalActionEn: "When completely helpless, recite 'Ma Shucha' (Do not grieve) and rest your mind in divine grace.",
    practicalActionTe: "'మా శుచః' (శోకించకుము) అను కృష్ణుని మాటను స్మరిస్తూ మనస్సును శాంతపరచుకొనుము.",
    practicalActionHi: "'मा शुचः' (शोक मत करो) के भाव को हृदय में धारण करें और आगे बढ़ें।"
  },
  peace: {
    chapter: 2,
    verse: 70,
    sanskrit: "आपूर्यमाणमचलप्रतिष्ठं समुद्रमापः प्रविशन्ति यद्वत् ।\nतद्वत्कामा यं प्रविशन्ति सर्वे स शान्तिमाप्नोति न कामकामी ॥",
    answerEn: "True peace is becoming like the unshakeable ocean. Just as countless rivers flow into the vast ocean without overflowing its banks, let worldly events and emotions pass through you without shaking your inner stability.",
    answerTe: "సముద్రములోనికి నదులు ఎంత ప్రవేశించిననూ అది హద్దు దాటక నిశ్చలంగా ఉన్నట్లు, బాహ్య సుఖదుఃఖాలు వచ్చిననూ మనస్సును ప్రశాంతంగా ఉంచుకొనువాడే నిజమైన శాంతిని పొందును.",
    answerHi: "सच्ची शांति समुद्र के समान अचल होने में है। जैसे नदियां समुद्र में मिलकर भी उसे विचलित नहीं करतीं, वैसे ही समस्त परिस्थितियां जिसके मन को डिगा नहीं पातीं, वही परम शांति को प्राप्त करता है।",
    meaningEn: "One into whom all desires enter as waters enter into the full, motionless ocean achieves peace, not he who strives to fulfill desires.",
    meaningTe: "సమస్త కోరికలు వికారమును కలిగించక ఎవరియందు లీనమగునో, ఆ స్థితప్రజ్ఞుడే పరమ శాంతిని పొందును.",
    meaningHi: "जैसे नदियों के जल से परिपूर्ण समुद्र विचलित नहीं होता, वैसे ही जो पुरुष सुख-दुःख में शांत रहता है, वही शांति पाता है।",
    practicalActionEn: "Whenever noise or chaos surrounds you, visualize your consciousness as the deep, silent bottom of the ocean.",
    practicalActionTe: "గందరగోళం ఎదురైనప్పుడు నీ హృదయాన్ని నిశ్చల సముద్రముతో పోల్చుకుని శాంతము వహించుము.",
    practicalActionHi: "अशांति के क्षणों में स्वयं को एक शांत महासागर के रूप में अनुभव करें।"
  },
  who_is_krishna: {
    chapter: 4,
    verse: 7,
    sanskrit: "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम్యహమ్ ॥",
    answerEn: "Sri Krishna is the Supreme Consciousness, the eternal Friend and Guide of every striving soul. Whenever righteousness declines and darkness rises in your heart or the world, Divine wisdom manifests to guide you home.",
    answerTe: "శ్రీకృష్ణుడు కేవలం ఒక చారిత్రక పురుషుడు మాత్రమే కాదు; ప్రతి జీవుని హృదయాంతర్గతమైన సాక్షి చైతన్యము. ధర్మమునకు హాని కలిగినప్పుడు భగవంతుడు సాధుజనులను రక్షించుటకు అవతరించును.",
    answerHi: "श्रीकृष्ण परम चेतना और प्रत्येक जीव के अंतर्यामी सखा हैं। जब-जब धर्म की हानि होती है, तब-तब वे जीवों के मार्गदर्शन और रक्षा हेतु अवतरित होते हैं।",
    meaningEn: "Whenever there is a decline in righteousness and an increase in unrighteousness, at that time I manifest Myself.",
    meaningTe: "ధర్మమునకు గ్లాని కలిగినప్పుడు, అధర్మము పెరిగినప్పుడు నన్ను నేను సృష్టించుకొందును.",
    meaningHi: "जब-जब धर्म की हानि और अधर्म की वृद्धि होती है, तब-तब मैं साकार रूप में प्रकट होता हूँ।",
    practicalActionEn: "Treat Sri Krishna not as a distant deity, but as your inner conscience sitting with you right now.",
    practicalActionTe: "శ్రీకృష్ణుని నీ ప్రాణసఖునిగా భావించి నీ ప్రతి సమస్యను నివేదించుము.",
    practicalActionHi: "श्रीकृष्ण को अपने हृदय में स्थित मार्गदर्शक सखा मानकर स्मरण करें।"
  },
  relationships: {
    chapter: 12,
    verse: 15,
    sanskrit: "यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः ।\nहर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः ॥",
    answerEn: "Healthy relationships require boundaries and compassion. Sri Krishna loves the one who neither causes agitation to others nor allows others to agitate them. Love with detachment, free from envy and fear.",
    answerTe: "ఎవరివలన లోకమునకు క్లేశము కలగదో, లోకమువలన ఎవరూ కలత చెందరో, ఆనందము, అసూయ, భయములను జయించినవాడే పరమాత్మకు ప్రియమైనవాడు.",
    answerHi: "संबंधों का मूल संतुलन और समत्व है। जिससे किसी को कष्ट न हो और जो दूसरों के आचरण से उद्विग्न न हो, वही कृष्ण को अति प्रिय है।",
    meaningEn: "He by whom no one is agitated, and who is not agitated by the world, who is free from excessive excitement, envy, fear and anxiety—he is dear to Me.",
    meaningTe: "ఎవరివలన ఎవరికీ ఆందోళన కలుగదో, లోకముచేత తను ఆందోళన చెందడో, అతడే భగవంతునికి ప్రీతిపాత్రుడు.",
    meaningHi: "जिससे किसी को उद्वेग नहीं होता और जो स्वयं उद्विग्न नहीं होता, वह मुझे अत्यंत प्रिय है।",
    practicalActionEn: "In conflicts, give 100% respect without absorbing their negative emotional charge.",
    practicalActionTe: "ఇతరుల కోపమునకు కోపముతో సమాధానం ఇవ్వక, శాంతముతో సంబంధాలను కాపాడుము.",
    practicalActionHi: "कठिन संबंधों में अपनी शांति न खोएं और आदरपूर्वक मर्यादा बनाए रखें।"
  },
  focus_study: {
    chapter: 6,
    verse: 26,
    sanskrit: "यतो यतो निश्चरति मनश्चञ्चलमस्थिरम् ।\nततस्ततो नियम्यैतदात्मन्येव वशं नयेत् ॥",
    answerEn: "Distraction is natural for the untrained mind. Sri Krishna’s golden advice for students and seekers is simple: 'From whatever reason the restless mind wanders away, gently bring it back to your task without guilt.'",
    answerTe: "చంచలమైన మనస్సు ఎటువైపు పరుగులెత్తునో, అటునుండి దానిని నెమ్మదిగా వెనక్కు పిలిచి లక్ష్యంపై నిలపవలెను. విచారించక మళ్ళీ మళ్ళీ ప్రయత్నించడమే అభ్యాసం.",
    answerHi: "चंचल मन जहाँ-जहाँ भटके, वहाँ-वहाँ से इसे धीरे-धीरे रोककर लक्ष्य पर पुनः एकाग्र करें। बिना आत्म-ग्लानि के निरंतर अभ्यास करें।",
    meaningEn: "From wherever the restless and unsteady mind wanders, one must bring it back under the control of the Self.",
    meaningTe: "మనస్సు ఎక్కడికి పరిగెత్తిననూ, దానిని నిగ్రహించి పరమాత్మయందే స్థిరపరచవలెను.",
    meaningHi: "मन जहाँ-जहाँ भी भटके, उसे रोककर अपने कर्तव्य में ही लगाएं।",
    practicalActionEn: "Whenever you catch yourself distracted during study or work, smile and gently say: 'Back to the page now.'",
    practicalActionTe: "చదువులో ఏకాగ్రత తగ్గినప్పుడు వెంటనే నిరాశపడక మళ్ళీ పుస్తకముపై దృష్టి నిలుపుము.",
    practicalActionHi: "पढ़ाई के समय भटकाव होते ही शांत होकर पुनः विषय पर ध्यान लगाएं।"
  },
  greeting: {
    chapter: 18,
    verse: 78,
    sanskrit: "यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः ।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम ॥",
    answerEn: "Namaste, dear Seeker! Sri Krishna assures that wherever there is steady wisdom (Krishna) and sincere, focused effort (Arjuna), victory, prosperity, and joy are guaranteed. How can I guide you today?",
    answerTe: "నమస్కారం ప్రియ సాధకా! ఎక్కడ యోగేశ్వరుడైన శ్రీకృష్ణుని దివ్య వివేకము, గాండీవధారియైన అర్జునుని నిరంతర శ్రమ ఉండునో, అక్కడ విజయము నిశ్చయము. నేడు నీకు ఏ విషయంలో మార్గదర్శనం కావాలి?",
    answerHi: "नमस्ते प्रिय साधक! जहाँ योगेश्वर श्रीकृष्ण और कर्मठ अर्जुन होते हैं, वहाँ विजय, ऐश्वर्य और शांति निश्चित होती है। आज मैं आपके किस प्रश्न का समाधान करूँ?",
    meaningEn: "Wherever there is Krishna, the Lord of Yoga, and Arjuna, the supreme archer, there will certainly be opulence, victory, extraordinary power, and eternal righteousness.",
    meaningTe: "శ్రీకృష్ణుడు మరియు అర్జునుడు ఉన్నచోట నిశ్చయముగా విజయము, సంపద మరియు నీతి ఉండును.",
    meaningHi: "जहाँ योगेश्वर कृष्ण और धनुर्धर अर्जुन हैं, वहाँ विजय और ऐश्वर्य ध्रुव सत्य हैं।",
    practicalActionEn: "Take a calm breath and ask any genuine question about your career, emotions, or daily dilemmas.",
    practicalActionTe: "ప్రశాంతంగా శ్వాస పీల్చుకొని నీ మనస్సులోని సందేహాన్ని నాతో పంచుకొనుము.",
    practicalActionHi: "शांत मन से अपनी किसी भी दुविधा या प्रश्न को श्रीकृष्ण के समक्ष रखें।"
  }
};

interface GeminiGitaPayload {
  chapter: number;
  verse: number;
  sanskrit: string;
  answer: string;
  meaning: string;
  practicalStep: string;
}

const GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
];

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

async function callGeminiModel(
  model: string,
  apiKey: string,
  prompt: string
): Promise<{ payload: GeminiGitaPayload | null; retryable: boolean }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.6,
          },
        }),
      }
    );

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      console.warn(
        `[API/AskGita] Gemini ${model} returned ${res.status}:`,
        errBody.slice(0, 300)
      );
      const retryable = res.status === 404 || res.status === 429 || res.status >= 500;
      return { payload: null, retryable };
    }

    const json = await res.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      console.warn(`[API/AskGita] Gemini ${model} returned empty candidate text`);
      return { payload: null, retryable: true };
    }

    const rawParsed = JSON.parse(stripMarkdownFences(rawText));
    const parsed = (
      Array.isArray(rawParsed) ? rawParsed[0] : rawParsed
    ) as Partial<GeminiGitaPayload> | undefined;
    if (!parsed?.answer || !parsed?.chapter || !parsed?.verse) {
      console.warn(`[API/AskGita] Gemini ${model} returned incomplete JSON`);
      return { payload: null, retryable: true };
    }

    return {
      payload: {
        chapter: Number(parsed.chapter) || 2,
        verse: Number(parsed.verse) || 47,
        sanskrit: parsed.sanskrit || '',
        answer: parsed.answer,
        meaning: parsed.meaning || '',
        practicalStep: parsed.practicalStep || '',
      },
      retryable: false,
    };
  } catch (err) {
    console.warn(`[API/AskGita] Gemini ${model} request error:`, err);
    return { payload: null, retryable: true };
  } finally {
    clearTimeout(timeout);
  }
}

async function askGeminiGita(
  query: string,
  lang: string,
  userName?: string,
  history?: HistoryTurn[]
): Promise<GeminiGitaPayload | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[API/AskGita] GEMINI_API_KEY is not configured');
    return null;
  }

  const targetLanguage =
    lang === 'తెలుగు' || lang.toLowerCase().includes('te')
      ? 'Telugu (తెలుగు)'
      : lang === 'हिंदी' || lang.toLowerCase().includes('hi')
      ? 'Hindi (हिंदी)'
      : 'English';

  const cleanName = (userName || '').trim();
  const addressLine =
    cleanName && cleanName !== 'Seeker'
      ? `Address the user affectionately as "${cleanName}" (like Krishna fondly calling Arjuna).`
      : 'Address the user affectionately like a dear friend ("My dear friend" / "Sakha").';

  const recentHistory = (history || [])
    .slice(-6)
    .filter((h) => h && typeof h.text === 'string' && h.text.trim().length > 0)
    .map((h) => `${h.role === 'user' ? 'Seeker' : 'Krishna'}: ${h.text.trim().slice(0, 400)}`)
    .join('\n');

  const historyBlock = recentHistory
    ? `\nRecent conversation context:\n${recentHistory}\n`
    : '';

  const prompt = `You are Sri Krishna speaking directly as a warm, loving, compassionate friend and guide (Sakha), just like in the Bhagavad Gita.
${addressLine}
Speak in first person with gentle warmth, reassurance, and practical wisdom—never stiff or textbook-like.
Answer in ${targetLanguage}.
Return ONLY a valid JSON object with these exact keys:
- "chapter": integer (1-18)
- "verse": integer
- "sanskrit": string (authentic Sanskrit shloka in Devanagari)
- "answer": string (2-3 warm, friendly, comforting sentences as Krishna in ${targetLanguage})
- "meaning": string (concise translation of the shloka in ${targetLanguage})
- "practicalStep": string (1 gentle, actionable daily step in ${targetLanguage})
${historyBlock}
User message: ${query}`;

  for (const model of GEMINI_MODELS) {
    const { payload, retryable } = await callGeminiModel(model, apiKey, prompt);
    if (payload) return payload;
    if (!retryable) break;
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body: AskGitaRequest = await req.json();
    const query = (body.query || '').trim();
    const lang = body.language || 'English';

    if (!query) {
      return NextResponse.json({ error: 'Please provide a question' }, { status: 400 });
    }

    // 1. Try Gemini AI when GEMINI_API_KEY is configured, with automatic fallback to local KB
    const aiResult = await askGeminiGita(query, lang, body.userName, body.history);
    if (aiResult) {
      const spokenText = `${aiResult.answer} Chapter ${aiResult.chapter}, Verse ${aiResult.verse}: ${aiResult.meaning}`;
      return NextResponse.json({
        success: true,
        source: 'gemini',
        query,
        language: lang,
        answer: aiResult.answer,
        reference: {
          chapter: aiResult.chapter,
          verse: aiResult.verse,
          sanskrit: aiResult.sanskrit,
          translation: aiResult.meaning,
        },
        meaning: aiResult.meaning,
        practicalStep: aiResult.practicalStep,
        spokenText,
      });
    }

    const qLower = query.toLowerCase();

    // 1. Semantic keyword matching with prioritized intent detection
    let matchedKey = 'peace';

    if (
      qLower.startsWith('hi') || qLower.startsWith('hello') || qLower.startsWith('hey') ||
      qLower.includes('namaste') || qLower.includes('greetings') || qLower.includes('how are you') ||
      qLower.includes('నమస్కారం') || qLower.includes('హలో') || qLower.includes('బాగున్నారా') ||
      qLower.includes('नमस्ते') || qLower.includes('प्रणाम') || qLower.includes('नमस्कार')
    ) {
      matchedKey = 'greeting';
    } else if (
      qLower.includes('who is krishna') || qLower.includes('who are you') || qLower.includes('krishna') ||
      qLower.includes('avatar') || qLower.includes('lord') || qLower.includes('కృష్ణుడు') ||
      qLower.includes('భగవానుడు') || qLower.includes('కృష్ణ') || qLower.includes('कृष्ण') || qLower.includes('भगवान')
    ) {
      matchedKey = 'who_is_krishna';
    } else if (
      qLower.includes('peace') || qLower.includes('calm') || qLower.includes('shanti') ||
      qLower.includes('శాంతి') || qLower.includes('ప్రశాంతత') || qLower.includes('సుఖం') ||
      qLower.includes('शांति') || qLower.includes('सुकून') || qLower.includes('अमन')
    ) {
      matchedKey = 'peace';
    } else if (
      qLower.includes('study') || qLower.includes('exam') || qLower.includes('student') ||
      qLower.includes('learn') || qLower.includes('concentrat') || qLower.includes('marks') ||
      qLower.includes('చదువు') || qLower.includes('పరీక్ష') || qLower.includes('విద్యార్థి') || qLower.includes('ఏకాగ్రత') ||
      qLower.includes('पढ़ाई') || qLower.includes('परीक्षा') || qLower.includes('छात्र') || qLower.includes('एकाग्रता')
    ) {
      matchedKey = 'focus_study';
    } else if (
      qLower.includes('relationship') || qLower.includes('family') || qLower.includes('friend') ||
      qLower.includes('marriage') || qLower.includes('wife') || qLower.includes('husband') ||
      qLower.includes('love') || qLower.includes('breakup') ||
      qLower.includes('బంధాలు') || qLower.includes('కుటుంబం') || qLower.includes('ప్రేమ') || qLower.includes('స్నేహం') ||
      qLower.includes('రిష్ते') || qLower.includes('परिवार') || qLower.includes('प्रेम') || qLower.includes('मित्र')
    ) {
      matchedKey = 'relationships';
    } else if (
      qLower.includes('fear') || qLower.includes('death') || qLower.includes('scared') ||
      qLower.includes('phobia') || qLower.includes('భయం') || qLower.includes('చావు') || qLower.includes('మరణం') ||
      qLower.includes('डर') || qLower.includes('मृत्यु') || qLower.includes('भय')
    ) {
      matchedKey = 'fear';
    } else if (
      qLower.includes('anger') || qLower.includes('angry') || qLower.includes('rage') ||
      qLower.includes('irritat') || qLower.includes('frustrat') ||
      qLower.includes('కోపం') || qLower.includes('క్రోధం') || qLower.includes('ఆవేశం') ||
      qLower.includes('गुस्सा') || qLower.includes('क्रोध')
    ) {
      matchedKey = 'anger';
    } else if (
      qLower.includes('mind') || qLower.includes('overthink') || qLower.includes('distract') ||
      qLower.includes('wander') || qLower.includes('meditat') ||
      qLower.includes('మనస్సు') || qLower.includes('ధ్యానం') || qLower.includes('ఆలోచన') ||
      qLower.includes('मन') || qLower.includes('ध्यान')
    ) {
      matchedKey = 'mind';
    } else if (
      qLower.includes('duty') || qLower.includes('career') || qLower.includes('job') ||
      qLower.includes('work') || qLower.includes('compare') || qLower.includes('success') ||
      qLower.includes('కర్తవ్యం') || qLower.includes('ఉద్యోగం') || qLower.includes('లక్ష్యం') ||
      qLower.includes('कर्म') || qLower.includes('कर्तव्य') || qLower.includes('नौकरी')
    ) {
      matchedKey = 'duty';
    } else if (
      qLower.includes('faith') || qLower.includes('god') || qLower.includes('pray') ||
      qLower.includes('devotion') || qLower.includes('bhakti') ||
      qLower.includes('భక్తి') || qLower.includes('దేవుడు') || qLower.includes('పూజ') ||
      qLower.includes('पूजा') || qLower.includes('भक्ति') || qLower.includes('ईश्वर')
    ) {
      matchedKey = 'devotion';
    } else if (
      qLower.includes('crisis') || qLower.includes('surrender') || qLower.includes('depress') ||
      qLower.includes('hopeless') || qLower.includes('suicid') || qLower.includes('pain') ||
      qLower.includes('విషాదం') || qLower.includes('శరణాగతి') || qLower.includes('బాధ') ||
      qLower.includes('దుఃఖం') || qLower.includes('दुख') || qLower.includes('कष्ट') || qLower.includes('निराशा')
    ) {
      matchedKey = 'crisis';
    } else if (
      qLower.includes('anxiety') || qLower.includes('stress') || qLower.includes('worry') ||
      qLower.includes('tension') || qLower.includes('panic') || qLower.includes('future') ||
      qLower.includes('ఆందోళన') || qLower.includes('ఒత్తిడి') || qLower.includes('ఫలితం') ||
      qLower.includes('चिंता') || qLower.includes('तनाव')
    ) {
      matchedKey = 'anxiety';
    }

    const data = KNOWLEDGE_BASE[matchedKey] || KNOWLEDGE_BASE.anxiety;

    // Build language-specific payload
    let answerText = data.answerEn;
    let meaningText = data.meaningEn;
    let practicalText = data.practicalActionEn;
    let spokenText = `${data.answerEn} As Sri Krishna reveals in Chapter ${data.chapter}, Verse ${data.verse}: ${data.meaningEn}`;

    const isTelugu = lang === 'తెలుగు' || lang.toLowerCase().includes('te') || lang.toLowerCase().includes('telugu');
    const isHindi = lang === 'हिंदी' || lang.toLowerCase().includes('hi') || lang.toLowerCase().includes('hindi');

    if (isTelugu) {
      answerText = data.answerTe;
      meaningText = data.meaningTe;
      practicalText = data.practicalActionTe;
      spokenText = `${data.answerTe} భగవద్గీత అధ్యాయం ${data.chapter}, శ్లోకం ${data.verse}: ${data.meaningTe}`;
    } else if (isHindi) {
      answerText = data.answerHi;
      meaningText = data.meaningHi;
      practicalText = data.practicalActionHi;
      spokenText = `${data.answerHi} श्रीमद्भगवद्गीता अध्याय ${data.chapter}, श्लोक ${data.verse}: ${data.meaningHi}`;
    }

    return NextResponse.json({
      success: true,
      source: 'fallback',
      query,
      language: lang,
      answer: answerText,
      reference: {
        chapter: data.chapter,
        verse: data.verse,
        sanskrit: data.sanskrit,
        translation: meaningText
      },
      meaning: meaningText,
      practicalStep: practicalText,
      spokenText: spokenText
    });
  } catch (error) {
    console.error('[API/AskGita] Error processing query:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
