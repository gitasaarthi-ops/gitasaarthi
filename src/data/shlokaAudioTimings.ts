export interface ShlokaLineTiming {
  lineIndex: number;
  sanskrit: string;
  telugu: string;
  transliteration: string;
  startTime: number; // in seconds
  endTime: number;   // in seconds
}

export interface ShlokaTimingData {
  shlokaId: string;
  duration: number;
  chanterName: string;
  audioUrl: string;
  lines: ShlokaLineTiming[];
}

export const SHLOKA_AUDIO_REGISTRY: Record<string, ShlokaTimingData> = {
  "2-47": {
    shlokaId: "2-47",
    duration: 18.0,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: "/audio/shlokas/bg-2-47.mp3",
    lines: [
      {
        lineIndex: 0,
        sanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।",
        telugu: "కర్మణ్యేవాధికారస్తే మా ఫలేషు కదాచన ।",
        transliteration: "karmaṇy evādhikāras te mā phaleṣu kadācana |",
        startTime: 0.0,
        endTime: 7.2
      },
      {
        lineIndex: 1,
        sanskrit: "मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥",
        telugu: "మా కర్మఫలహేతుర్భూర్మా తే సఙ్గోఽస్త్వకర్మణి ॥",
        transliteration: "mā karma-phala-hetur bhūr mā te saṅgo 'stv akarmaṇi ||",
        startTime: 7.2,
        endTime: 15.0
      }
    ]
  },
  "2-56": {
    shlokaId: "2-56",
    duration: 18.5,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: "/audio/shlokas/bg-2-56.mp3",
    lines: [
      {
        lineIndex: 0,
        sanskrit: "दुःखेष्वनुद्विग्नमनाः सुखेषु विगतस्पृहः ।",
        telugu: "దుఃఖేష్వనుద్విగ్నమనాః సుఖేషు విగతస్పృహః ।",
        transliteration: "duḥkheṣv anudvigna-manāḥ sukheṣu vigata-spṛhaḥ |",
        startTime: 0.0,
        endTime: 7.5
      },
      {
        lineIndex: 1,
        sanskrit: "वीतरागभयक्रोधः स्थितधीर्मुनिरुच्यते ॥",
        telugu: "వీతరాగభయక్రోధః స్థితధీర్మునిరుచ్యతే ॥",
        transliteration: "vīta-rāga-bhaya-krodhaḥ sthita-dhīr munir ucyate ||",
        startTime: 7.5,
        endTime: 15.2
      }
    ]
  },
  "2-20": {
    shlokaId: "2-20",
    duration: 17.5,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: "/audio/shlokas/bg-2-20.mp3",
    lines: [
      {
        lineIndex: 0,
        sanskrit: "न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः ।",
        telugu: "న జాయతే మ్రియతే వా కదాచిన్నాయం భూత్వా భవితా వా న భూయః ।",
        transliteration: "na jāyate mriyate vā kadācin nāyaṁ bhūtvā bhavitā vā na bhūyaḥ |",
        startTime: 0.0,
        endTime: 7.8
      },
      {
        lineIndex: 1,
        sanskrit: "अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे ॥",
        telugu: "అజో నిత్యః శాశ్వతోఽయం పురాణో న హన్యతే హన్యమానే శరీరే ॥",
        transliteration: "ajo nityaḥ śāśvato 'yaṁ purāṇo na hanyate hanyamāne śarīre ||",
        startTime: 7.8,
        endTime: 15.0
      }
    ]
  },
  "6-35": {
    shlokaId: "6-35",
    duration: 16.0,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: "/audio/shlokas/bg-6-35.mp3",
    lines: [
      {
        lineIndex: 0,
        sanskrit: "असंशयं महाबाहो मनो दुर्निग्रहं चलम् ।",
        telugu: "అసంశయం మహాబాహో మనో దుర్నిగ్రహం చలమ్ ।",
        transliteration: "asaṁśayaṁ mahā-bāho mano durnigrahaṁ calam |",
        startTime: 0.0,
        endTime: 7.0
      },
      {
        lineIndex: 1,
        sanskrit: "अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते ॥",
        telugu: "అభ్యాసేన తు కౌన్తేయ వైరాగ్యేణ చ గృహ్యతే ॥",
        transliteration: "abhyāsena tu kaunteya vairāgyeṇa ca gṛhyate ||",
        startTime: 7.0,
        endTime: 14.2
      }
    ]
  },
  "1-47": {
    shlokaId: "1-47",
    duration: 18.0,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: "/audio/shlokas/bg-1-47.mp3",
    lines: [
      {
        lineIndex: 0,
        sanskrit: "सञ्जय उवाच । एवमुक्त्वार्जुनः सङ्ख्ये रथोपस्थ उपाविशत् ।",
        telugu: "సఞ్జయ ఉవాచ । ఏవముక్త్వార్జునః సఙ్ఖ్యే రథోపస్థ ఉపావిశత్ ।",
        transliteration: "sañjaya uvāca | evam uktvārjunaḥ saṅkhye rathopastha upāviśat |",
        startTime: 0.0,
        endTime: 7.8
      },
      {
        lineIndex: 1,
        sanskrit: "विसृज्य सशरं चापं शोकसंविग्नमानसः ॥",
        telugu: "విసృజ్య సశరం చాపం శోకసంవిగ్నమానసః ॥",
        transliteration: "visṛjya sa-śaraṁ cāpaṁ śoka-saṁvigna-mānasaḥ ||",
        startTime: 7.8,
        endTime: 15.6
      }
    ]
  },
  "4-7": {
    shlokaId: "4-7",
    duration: 17.0,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: "/audio/shlokas/bg-4-7.mp3",
    lines: [
      {
        lineIndex: 0,
        sanskrit: "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।",
        telugu: "యదా యదా హి ధర్మస్య గ్లానిర్భవతి భారత ।",
        transliteration: "yadā yadā hi dharmasya glānir bhavati bhārata |",
        startTime: 0.0,
        endTime: 7.4
      },
      {
        lineIndex: 1,
        sanskrit: "अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥",
        telugu: "అభ్యుత్థానమధర్మస్య తదాత్మానం సృజామ్యహమ్ ॥",
        transliteration: "abhyutthānam adharmasya tadātmānaṁ sṛjāmy aham ||",
        startTime: 7.4,
        endTime: 15.0
      }
    ]
  },
  "9-22": {
    shlokaId: "9-22",
    duration: 17.5,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: "/audio/shlokas/bg-9-22.mp3",
    lines: [
      {
        lineIndex: 0,
        sanskrit: "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते ।",
        telugu: "అనన్యాశ్చిన్తయన్తో మాం యే జనాః పర్యుపాసతే ।",
        transliteration: "ananyāś cintayanto māṁ ye janāḥ paryupāsate |",
        startTime: 0.0,
        endTime: 7.6
      },
      {
        lineIndex: 1,
        sanskrit: "तेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम् ॥",
        telugu: "తేషాం నిత్యాభియుక్తానాం యోగక్షేమం వహామ్యహమ్ ॥",
        transliteration: "teṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham ||",
        startTime: 7.6,
        endTime: 15.4
      }
    ]
  },
  "18-66": {
    shlokaId: "18-66",
    duration: 19.0,
    chanterName: "Traditional Vedic Acharya",
    audioUrl: "/audio/shlokas/bg-18-66.mp3",
    lines: [
      {
        lineIndex: 0,
        sanskrit: "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज ।",
        telugu: "సర్వధర్మాన్పరిత్యజ్య మామేకం శరణం వ్రజ ।",
        transliteration: "sarva-dharmān parityajya mām ekaṁ śaraṇaṁ vraja |",
        startTime: 0.0,
        endTime: 8.2
      },
      {
        lineIndex: 1,
        sanskrit: "अहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ॥",
        telugu: "అహం త్వాం సర్వపాపేభ్యో మోక్షయిష్యామి మా శుచః ॥",
        transliteration: "ahaṁ tvāṁ sarva-pāpebhyo mokṣayiṣyāmi mā śucaḥ ||",
        startTime: 8.2,
        endTime: 16.5
      }
    ]
  }
};
