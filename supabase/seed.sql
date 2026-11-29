-- ============================================================================
-- GITA COMPANION (గీత సారథి) - SEED DATA DEMONSTRATION
-- Demonstrating 3-Layer Knowledge Architecture + Two Telugu Fields + Explainability
-- ============================================================================

-- Ensure column size is sufficient for checksum
ALTER TABLE IF EXISTS content_manifest ALTER COLUMN checksum TYPE VARCHAR(128);

-- 0. MANIFEST & SOURCES
INSERT INTO content_manifest (version, verse_count, languages, checksum, changelog)
VALUES (
    '1.0.0', 
    700, 
    '{"sa", "en", "te"}', 
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 
    'Initial canonical scripture + modern application layer seed'
) ON CONFLICT (version) DO NOTHING;

INSERT INTO sources (id, name, author, content_type, language, license, commercial_use, attribution_required, notes)
VALUES 
(
    'canonical_sanskrit', 
    'Bhagavad Gita Canonical Recension', 
    'Vyasa / Traditional', 
    'SCRIPTURE', 
    'sa', 
    'Public Domain', 
    TRUE, 
    FALSE, 
    'Ancient Sanskrit canonical text.'
),
(
    'saarthi_english_direct', 
    'Gita Companion Direct English', 
    'Gita Companion Editorial Board', 
    'TRANSLATION', 
    'en', 
    'Proprietary / In-House', 
    TRUE, 
    FALSE, 
    'Clear, modern English focused on psychological clarity.'
),
(
    'saarthi_telugu_canonical', 
    'గీత సారథి తెలుగు అనువాదం', 
    'శ్రీ వ్యాస సంప్రదాయం & గీత సారథి మండలి', 
    'TRANSLATION', 
    'te', 
    'Proprietary / In-House', 
    TRUE, 
    FALSE, 
    'ప్రామాణికమైన, గౌరవప్రదమైన తెలుగు శ్లోక తాత్పర్యం.'
) ON CONFLICT (id) DO NOTHING;

-- 1. CHAPTERS (Chapter 2: Sankhya Yoga)
INSERT INTO chapters (id, chapter_number, name_sanskrit, name_iast, name_english, name_telugu, yoga_name_telugu, verses_count, summary_en, summary_te)
VALUES (
    2, 
    2, 
    'साङ्ख्ययोग', 
    'Sāṅkhya Yoga', 
    'The Yoga of Knowledge & Self-Realization', 
    'సాంఖ్య యోగము', 
    'జ్ఞాన యోగము & కర్మయోగాచరణ', 
    72, 
    'Krishna delivers the core philosophy of immortality of the Self, steadfast intellect (Sthitaprajna), and self-less action without obsession over fruits (Nishkama Karma).', 
    'శ్రీకృష్ణుడు ఆత్మ యొక్క శాశ్వతత్వాన్ని, స్థితప్రజ్ఞుని లక్షణాలను మరియు ఫలితాన్ని ఆశించక కర్తవ్యాన్ని నిర్వహించే నిష్కామ కర్మ సిద్ధాంతాన్ని వివరిస్తాడు.'
) ON CONFLICT (id) DO NOTHING;

-- 2. LAYER 1: VERSES (BG_02_47)
INSERT INTO verses (id, chapter_id, verse_number, sanskrit, iast, meter)
VALUES (
    'BG_02_47', 
    2, 
    47, 
    'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।
मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥', 
    'karmaṇy evādhikāras te mā phaleṣu kadācana |
mā karma-phala-hetur bhūr mā te saṅgo ''stv akarmaṇi ||', 
    'Anushtup'
) ON CONFLICT (id) DO NOTHING;

-- 3. LAYER 2: TRANSLATIONS (Two Telugu Fields Demonstrated: Formal Translation + Simple Explanation)
INSERT INTO translations (verse_id, source_id, language, translation, simple_explanation)
VALUES 
(
    'BG_02_47',
    'saarthi_english_direct',
    'en',
    'You have an absolute right to your actions, but never to the fruits of your actions. Let not the fruits of action be your motive, nor let yourself be attached to inaction.',
    'Your power is strictly 100% inside your current effort. The outcome depends on a thousand external variables outside your control. When you obsess over the outcome, you drain the very energy required to do the work right now.'
),
(
    'BG_02_47',
    'saarthi_telugu_canonical',
    'te',
    'కర్మలయందే నీకు అధికారము కలదు, కాని వాటి ఫలితాల యందు ఎన్నడూ లేదు. కర్మఫలమునకు నీవు కారణము కాకూడదు; అలాగని కర్మలను విడిచిపెట్టుట యందును నీకు ఆసక్తి ఉండరాదు.',
    'నీ చేతిలో ఉన్నది నీ సంపూర్ణ ప్రయత్నం మాత్రమే. ఫలితం పూర్తిగా నీ ఒక్కడి నియంత్రణలో ఉండదు. రేపటి రిజల్ట్ గురించి ఆలోచించి భయపడటం ఆపి, ఈ క్షణంలో నీ ముందున్న పనిని మనస్ఫూర్తిగా పూర్తి చేయి.'
) ON CONFLICT (verse_id, source_id, language) DO UPDATE 
SET translation = EXCLUDED.translation, simple_explanation = EXCLUDED.simple_explanation;

-- 4. LAYER 2: WORD-BY-WORD ANVAYA (Sanskrit -> Telugu -> English)
INSERT INTO verse_words (verse_id, word_order, word_sanskrit, word_iast, meaning_en, meaning_te, grammar_role, root)
VALUES 
('BG_02_47', 1, 'कर्मणि', 'karmaṇi', 'in action / prescribed duty', 'చేసే కర్మ యందే', 'locative singular', 'kṛ'),
('BG_02_47', 2, 'एव', 'eva', 'certainly / only', 'మాత్రమే', 'indeclinable particle', NULL),
('BG_02_47', 3, 'अधिकारः', 'adhikāraḥ', 'right / jurisdiction', 'అధికారము / హక్కు', 'nominative singular', 'adhikṛ'),
('BG_02_47', 4, 'ते', 'te', 'your / of you', 'నీకు', 'genitive singular pronoun', NULL),
('BG_02_47', 5, 'मा', 'mā', 'never / not', 'ఎన్నడూ వద్దు', 'negative particle', NULL),
('BG_02_47', 6, 'फलेषु', 'phaleṣu', 'in the fruits / results', 'ఫలితముల యందు', 'locative plural', 'phala'),
('BG_02_47', 7, 'कदाचन', 'kadācana', 'at any time', 'ఎప్పుడూ కూడా', 'indeclinable adverb', NULL),
('BG_02_47', 8, 'मा', 'mā', 'not', 'వద్దు', 'negative particle', NULL),
('BG_02_47', 9, 'कर्म-फल-हेतुः', 'karma-phala-hetuḥ', 'motivated by the fruit of action', 'ఫలితమే లక్ష్యముగా కలవాడవు', 'compound nominative', 'hetu'),
('BG_02_47', 10, 'भूः', 'bhūḥ', 'become / be', 'కావద్దు', 'aorist optative', 'bhū'),
('BG_02_47', 11, 'मा', 'mā', 'nor', 'అలాగని', 'negative particle', NULL),
('BG_02_47', 12, 'ते', 'te', 'your', 'నీకు', 'genitive singular', NULL),
('BG_02_47', 13, 'सङ्गः', 'saṅgaḥ', 'attachment / clinging', 'ఆసక్తి / బంధం', 'nominative singular', 'sañj'),
('BG_02_47', 14, 'अस्तु', 'astu', 'let there be', 'ఉండవలదు', 'imperative verb', 'as'),
('BG_02_47', 15, 'अकर्मणि', 'akarmaṇi', 'in inaction / sitting idle', 'పని మానేయడం యందు', 'locative singular', 'kṛ')
ON CONFLICT (verse_id, word_order) DO NOTHING;

-- 5. LAYER 3: THEMES
INSERT INTO themes (id, name_en, name_te, category, description_en, description_te)
VALUES 
(
    'karma_yoga', 
    'Karma Yoga (Selfless Action)', 
    'కర్మ యోగము', 
    'ACTION', 
    'The science of action executed with complete focus and zero anxiety over personal reward.', 
    'ఫలితాలపై వ్యామోహం లేకుండా కర్తవ్యాన్ని ఈశ్వరార్పణ భావంతో నిర్వహించే శాస్త్రం.'
),
(
    'outcome_detachment', 
    'Detachment from Fruits', 
    'ఫలాసక్తిని వదలడం', 
    'MIND', 
    'Freeing the conscious mind from future projection and result fixation.', 
    'భవిష్యత్తు ఫలితాల భయం నుండి మనస్సును విముక్తం చేసి ప్రస్తుత పనిపై నిలపడం.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO verse_themes (verse_id, theme_id, weight)
VALUES 
('BG_02_47', 'karma_yoga', 1.00),
('BG_02_47', 'outcome_detachment', 1.00)
ON CONFLICT (verse_id, theme_id) DO NOTHING;

-- 6. LAYER 3: SITUATIONS & EXPLAINABILITY GRAPH
INSERT INTO situations (id, title_en, title_te, category, symptom_modern_en, symptom_modern_te, krishna_diagnosis_en, krishna_diagnosis_te)
VALUES 
(
    'career_pressure',
    'Career Burnout & Outcome Anxiety',
    'ఉద్యోగ ఒత్తిడి & భవిష్యత్తు ఆందోళన',
    'WORK',
    'You are constantly refreshing your email, worrying about performance reviews, and paralyzed by whether your project will succeed.',
    'ఆఫీస్ ఈమెయిల్స్ పదే పదే చూస్తూ, ప్రమోషన్ లేదా రేటింగ్ ఏమవుతుందోనన్న భయంతో పనిపై ఏకాగ్రత కోల్పోవడం.',
    'Arjuna Syndrome: Projecting fear into future events outside your control drains cognitive stamina from the present duty.',
    'అర్జున విషాదం: మన చేతిలో లేని భవిష్యత్తు ఫలితాల గురించి అతిగా ఊహించుకోవడం వల్ల ప్రస్తుత కర్తవ్యాన్ని సరిగ్గా చేయలేకపోవడం.'
),
(
    'exam_stress',
    'Exam & Competitive Performance Dread',
    'పరీక్షల భయం & ఫలితాల దిగులు',
    'INNER_CONFLICT',
    'You cannot study because thoughts of failing the exam or letting your parents down keep flooding your mind.',
    'పరీక్ష ఫెయిల్ అయితే ఏమవుతుందో, అందరూ ఏమనుకుంటారో అనే భయంతో పుస్తకం ముందు పెట్టుకుని కూడా చదవలేకపోవడం.',
    'The mind is attached to the fruit (the marks/rank) rather than the process (the concept/study hour).',
    'మనస్సు చదువుకునే క్షణం మీద కాకుండా, భవిష్యత్తులో వచ్చే ర్యాంకు లేదా మార్కుల మీద చిక్కుకుపోవడం.'
) ON CONFLICT (id) DO NOTHING;

-- Explicit Explainability Linkage (Why this shloka is recommended)
INSERT INTO verse_situations (verse_id, situation_id, relevance_score, is_primary_anchor, why_this_shloka_en, why_this_shloka_te)
VALUES 
(
    'BG_02_47',
    'career_pressure',
    0.98,
    TRUE,
    'This verse directly addresses the root cause of burnout: separating your labor from psychological attachment to validation, ensuring 100% focused energy on the task.',
    'ఈ శ్లోకం ఉద్యోగ ఒత్తిడి యొక్క అసలు మూలాన్ని పరిష్కరిస్తుంది: మన కర్తవ్యాన్ని, బాహ్య ఫలితాల అంచనాల నుండి వేరు చేసి, పూర్తి శక్తిని ప్రస్తుత పనిపైనే కేంద్రీకరింపజేస్తుంది.'
),
(
    'BG_02_47',
    'exam_stress',
    0.95,
    TRUE,
    'Krishna reminds the student that worry cannot alter the exam result; only dedicated, unhurried study in this singular hour influences the outcome.',
    'శ్రీకృష్ణుడు విద్యార్థికి గుర్తుచేస్తాడు: ఆందోళన ఫలితాన్ని మార్చలేదు; ఈ గంటలో శ్రద్ధగా నేర్చుకునే ఏకాగ్రత మాత్రమే విజయానికి దారితీస్తుంది.'
) ON CONFLICT (verse_id, situation_id) DO UPDATE 
SET why_this_shloka_en = EXCLUDED.why_this_shloka_en, why_this_shloka_te = EXCLUDED.why_this_shloka_te;

-- 7. LAYER 3: PRACTICAL MICRO-PROTOCOLS
INSERT INTO practices (id, title_en, title_te, duration_seconds, category, difficulty, anchor_verse_id, why_recommended_en, why_recommended_te, steps)
VALUES 
(
    'practice_control_the_controllable',
    'Control the Controllable (Nishkama Reset)',
    'నీ చేతిలో ఉన్నది మాత్రమే చెయ్యి (3 నిమిషాల రీసెట్)',
    180,
    'COGNITIVE_REFRAME',
    'BEGINNER',
    'BG_02_47',
    'Immediately releases the neurological fight-or-flight response triggered by obsessing over external events.',
    'మన నియంత్రణలో లేని విషయాల గురించి ఆలోచించి మెదడుకు కలిగే తీవ్రమైన ఆందోళనను తక్షణమే తగ్గించి ప్రశాంతతను ఇస్తుంది.',
    '[
        {
            "step": 1,
            "title_en": "Name the Phantom Fear",
            "title_te": "నీ భయాన్ని స్పష్టంగా గుర్తించు",
            "instruction_en": "Take a deep breath. Write down the 1 future outcome terrifying you right now (e.g. \"Getting a bad review\").",
            "instruction_te": "ఒక్కసారి దీర్ఘంగా శ్వాస తీసుకో. నిన్ను భయపెడుతున్న భవిష్యత్తు ఫలితాన్ని మనసులో అనుకో."
        },
        {
            "step": 2,
            "title_en": "Draw the Kurukshetra Circle",
            "title_te": "పరిధిని గీయి",
            "instruction_en": "Ask: Is that outcome 100% in your hands right now? No. What IS in your hands? (e.g. \"Refining section 2 of this presentation\").",
            "instruction_te": "ప్రశ్నించుకో: ఆ ఫలితం పూర్తిగా నీ చేతుల్లో ఉందా? లేదు. ఈ నిమిషంలో నీ చేతుల్లో ఉన్న పని ఏది?"
        },
        {
            "step": 3,
            "title_en": "Execute 1 Single Action",
            "title_te": "ఒక్క చిన్న అడుగు వేయి",
            "instruction_en": "Set a timer for 10 minutes. Work only on that controllable piece with zero care for the applause or outcome.",
            "instruction_te": "10 నిమిషాల టైమర్ పెట్టుకో. ఫలితం ఎలా ఉంటుందనే ఆలోచన పక్కనపెట్టి, ఆ ఒక్క పనిని శ్రద్ధగా పూర్తి చెయ్యి."
        }
    ]'::jsonb
) ON CONFLICT (id) DO NOTHING;

INSERT INTO situation_practices (situation_id, practice_id, display_order)
VALUES 
('career_pressure', 'practice_control_the_controllable', 1),
('exam_stress', 'practice_control_the_controllable', 1)
ON CONFLICT (situation_id, practice_id) DO NOTHING;

-- ============================================================================
-- 5. MULTI-PORTAL ADMIN USERS (Main Admin, Content Admin, Ads Admin)
-- ============================================================================
INSERT INTO admin_users (username, email, password_hash, role, full_name)
VALUES
(
    'superadmin',
    'admin@gitasaarthi.com',
    -- SHA-256 / bcrypt hash for "admin123"
    '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
    'super_admin',
    'Sri Krishna (Chief Administrator)'
),
(
    'contentadmin',
    'content@gitasaarthi.com',
    -- SHA-256 for "content123"
    'e6c279f127da57b85e194faac3763a300f82b2448376e193202e4e509e8f9c1b',
    'content_admin',
    'Vedavyasa Sharma (Content Lead)'
),
(
    'adsadmin',
    'ads@gitasaarthi.com',
    -- SHA-256 for "ads123"
    '1524383321586714a80fb48cbb39e240c5f2b80026e27ab2e205ec36e6e22f87',
    'ads_admin',
    'Kubera Rao (Ads & Monetization Lead)'
)
ON CONFLICT (username) DO NOTHING;

-- ============================================================================
-- 6. CANONICAL TEMPLES & PILGRIM DARSHAN
-- ============================================================================
INSERT INTO temples (id, name_en, name_te, name_hi, deity, location, state, darshan_timings, image_url, description_en, description_te, description_hi, is_featured)
VALUES
(
    'tirupati_balaji',
    'Sri Venkateswara Swamy Temple',
    'శ్రీ వేంకటేశ్వర స్వామి దేవస్థానం, తిరుమల',
    'श्री वेंकटेश्वर स्वामी मंदिर, तिरुमला',
    'Lord Venkateswara (Balaji)',
    'Tirumala, Tirupati',
    'Andhra Pradesh',
    '03:00 AM - 11:30 PM (Sarva Darshan & Special Entry)',
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
    'The sacred hill shrine of Kaliyuga Vaikuntam, fulfilling the earnest prayers of millions of devotees.',
    'కలియుగ ప్రత్యక్ష దైవమైన శ్రీ వేంకటేశ్వర స్వామి వెలసిన దివ్య పుణ్యక్షేత్రం.',
    'कलियुग के प्रत्यक्ष देव भगवान श्री वेंकटेश्वर बालाजी का परम पावन दिव्य धाम।',
    TRUE
),
(
    'varanasi_kashi_vishwanath',
    'Kashi Vishwanath Temple',
    'కాశీ విశ్వనాథ దేవాలయం, వారణాసి',
    'काशी विश्वनाथ मंदिर, वाराणसी',
    'Lord Shiva (Vishwanatha)',
    'Varanasi, Ghats of Holy Ganga',
    'Uttar Pradesh',
    '02:30 AM - 11:00 PM (Mangala Aarti to Shayan Aarti)',
    'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
    'The eternal golden abode of Lord Shiva along the sacred river Ganga in Varanasi, liberating souls from rebirth.',
    'గంగా తీరంలో మోక్షప్రదాతగా వెలసిన పరమశివుని జ్యోతిర్లింగ పుణ్యక్షేత్రం.',
    'द्वादश ज्योतिर्लिंगों में से एक, गंगा तट पर स्थित मोक्षदायिनी पावन काशी।',
    TRUE
),
(
    'dwarkadhish_temple',
    'Dwarkadhish Temple (Jagat Mandir)',
    'ద్వారకాధీశ మందిరం (జగత్ మందిర్)',
    'द्वारकाधीश मंदिर (जगत मंदिर)',
    'Lord Sri Krishna (King of Dwarka)',
    'Dwarka, Arabian Sea Shore',
    'Gujarat',
    '06:30 AM - 01:00 PM, 05:00 PM - 09:30 PM',
    'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&q=80',
    'The majestic ancient kingdom of Sri Krishna on the western coast, vibrant with divine grace and flags fluttering high.',
    'శ్రీకృష్ణ పరమాత్మ స్వయంగా పాలించిన పవిత్ర ద్వారకానగరిలోని జగత్ మందిరం.',
    'भगवान श्रीकृष्ण की पावन राजधानी द्वारका स्थित ५ मंजिला भव्य जगत मंदिर।',
    TRUE
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 7. SACRED POOJA SERVICES
-- ============================================================================
INSERT INTO pooja_services (id, temple_id, title_en, title_te, title_hi, duration, price_inr, significance_en, significance_te, image_url)
VALUES
(
    'tirupati_kalyanotsavam',
    'tirupati_balaji',
    'Sri Srinivasa Kalyanotsavam Seva',
    'శ్రీ శ్రీనివాస కళ్యాణోత్సవ సేవ',
    'श्री श्रीनिवास कल्याणोत्सव सेवा',
    '2 Hours',
    1001.00,
    'Divine wedding celebration of Lord Venkateswara and Goddess Padmavathi, bestowing marital harmony and boundless prosperity.',
    'స్వామివారి దివ్య కళ్యాణాన్ని దర్శించి కుటుంబ శాంతి, అష్టైశ్వర్యాలు పొందే పరమ పవిత్ర సేవ.',
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'
),
(
    'kashi_rudrabhishekam',
    'varanasi_kashi_vishwanath',
    'Maha Rudrabhishekam with Ganga Jal',
    'పవిత్ర గంగాజల మహారుద్రాభిషేకం',
    'पवित्र गंगाजल महारुद्राभिषेक',
    '1.5 Hours',
    501.00,
    'Chanting of Sri Rudram with holy Ganga water and bilva patra, removing karmic obstacles and fear of mortality.',
    'పరమశివునికి గంగాజలము, బిల్వపత్రాలతో జరిపించే మహారుద్రాభిషేకం వల్ల సమస్త గ్రహదోషాలు తొలగిపోతాయి.',
    'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=600&q=80'
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 8. PROMOTIONAL ADVERTISING CAMPAIGNS (Fetched by Flutter & Web)
-- ============================================================================
INSERT INTO promotional_ads (
    id, title, title_te, title_hi, banner_url, click_url, placement, campaign_type, sponsor_name, badge_label, priority, is_active
)
VALUES
(
    'c0011111-2222-3333-4444-555555555555',
    'Vaikunta Ekadashi Tirupati Special Darshan & Seva Package',
    'వైకుంఠ ఏకాదశి తిరుమల ప్రత్యేక దర్శనం & కళ్యాణోత్సవ సేవ బుకింగ్',
    'वैकुंठ एकादशी तिरुपति विशेष दर्शन और सेवा पैकेज बुकिंग',
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&h=400&q=80',
    'screen:pooja_details?id=tirupati_kalyanotsavam',
    'home_top',
    'temple_darshan',
    'TTD Pilgrim Facilitation Partner',
    'Featured Darshan',
    10,
    TRUE
),
(
    'c0022222-3333-4444-5555-666666666666',
    'Live Kashi Ganga Aarti & Personalized Rudrabhishekam',
    'కాశీ గంగా హారతి లైవ్ దర్శనం & సంకల్ప సహిత రుద్రాభిషేకం',
    'लाइव काशी गंगा आरती और संकल्प सहित रुद्राभिषेक',
    'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&h=400&q=80',
    'screen:pooja_details?id=kashi_rudrabhishekam',
    'pooja_banner',
    'pooja_booking',
    'Kashi Vedic Trust',
    'Holy Seva',
    8,
    TRUE
),
(
    'c0033333-4444-5555-6666-777777777777',
    'Sacred Bhagavad Gita Deluxe Gold Edition (Telugu & Sanskrit)',
    'శ్రీమద్భగవద్గీత బంగారు ముఖచిత్ర విశేష సంపుటి',
    'श्रीमद्भगवद्गीता डीलक्स स्वर्ण संस्करण',
    'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&h=400&q=80',
    'screen:store?product_id=gita_deluxe',
    'shloka_bottom',
    'partner_business',
    'Gita Press & Vedic Publications',
    'Sacred Book',
    5,
    TRUE
)
ON CONFLICT (id) DO NOTHING;

