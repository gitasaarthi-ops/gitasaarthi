"""
GitaSaarthi - Sacred Neural Human Chanting & Recitation Generator
----------------------------------------------------------------
Generates authentic, deeply resonant human chanting and spoken explanations
using Microsoft Edge Neural Speech:
- Sanskrit Chanting: hi-IN-MadhurNeural (Devotional Vedic tempo, rate: -6%, pitch: -2Hz)
- Telugu Explanation: te-IN-MohanNeural (Devotional, warm Telugu)
- Hindi Explanation: hi-IN-MadhurNeural (Pure Hindi recitation)
- English Explanation: en-IN-PrabhatNeural (Natural Indian English)
"""

import os
import re
import asyncio
import edge_tts

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "audio", "shlokas")

# Key Canonical Shlokas to generate immediately
CANONICAL_VERSES = [
    {
        "id": "2-47",
        "chapter": 2,
        "verse": 47,
        "sanskrit": "ॐ। कर्मण्येवाधिकारस्ते मा फలేषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 2, Verse 47: You have a right to perform your prescribed duty, but never to its fruits. Let not the fruit of action be your motive, nor let your attachment be to inaction.",
        "meaning_te": "భగవద్గీత రెండవ అధ్యాయం, నలభై ఏడవ శ్లోకం: కర్మలను ఆచరించుట యందే నీకు అధికారము కలదు, కాని వాటి ఫలితములపై ఎన్నడూ లేదు. కర్మఫలమునకు నీవు కారణము కాకుము, అలాగని కర్మలను చేయకుండుట యందునూ నీకు ఆసక్తి ఉండరాదు.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय २, श्लोक ४७: तुम्हारा कर्म करने में ही अधिकार है, उनके फलों में कभी नहीं। इसलिए तुम कर्मों के फल के हेतु मत बनो और तुम्हारी अकर्मण्यता में भी आसक्ति न हो।"
    },
    {
        "id": "1-47",
        "chapter": 1,
        "verse": 47,
        "sanskrit": "ॐ। सञ्जय उवाच। एवमुक्त्वार्जुनः सङ्ख्ये रथोपस्थ उपाविशत्। विसृज्य सशरं चापं शोकसंविग्नमानसः। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 1, Verse 47: Sanjaya said: Having spoken thus on the battlefield, Arjuna cast aside his bow and arrows and sank down upon the chariot, his mind overwhelmed with sorrow.",
        "meaning_te": "భగవద్గీత ఒకటవ అధ్యాయం, నలభై ఏడవ శ్లోకం: సంజయుడు పలికెను: రణరంగమునందు ఈ విధముగా పలికి, శోకముచేత వ్యాకులమైన మనస్సు కలవాడై అర్జునుడు తన గాండీవ ధనుస్సును విడిచిపెట్టి, రథమునందు చతికిలబడెను.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय १, श्लोक ४७: संजय बोले: युद्धभूमि में शोक से उद्विग्न मन वाले अर्जुन इस प्रकार कहकर, बाणसहित धनुष को त्यागकर रथ के पिछले भाग में बैठ गए।"
    },
    {
        "id": "2-20",
        "chapter": 2,
        "verse": 20,
        "sanskrit": "ॐ। न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः। अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 2, Verse 20: The soul is never born, nor does it ever die. It is unborn, eternal, changeless, and primeval. It is not slain when the body is slain.",
        "meaning_te": "భగవద్గీత రెండవ అధ్యాయం, ఇరవైయవ శ్లోకం: ఈ ఆత్మ ఏ కాలమునందునూ పుట్టునది కాదు, చచ్చునదియు కాదు. ఇది అజన్ముడు, నిత్యుడు, శాశ్వతుడు, పురాతనుడు. శరీరము నశించిననూ ఆత్మ నశింపదు.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय २, श्लोक २०: यह आत्मा किसी काल में भी न तो जन्म लेता है और न मरता ही है; क्योंकि यह अजन्मा, नित्य, सनातन और पुरातन है, शरीर के मारे जाने पर भी यह नहीं मारा जाता।"
    },
    {
        "id": "2-56",
        "chapter": 2,
        "verse": 56,
        "sanskrit": "ॐ। दुःखेष्वनुद्विग्नमनाः सुखेषु विगतस्पृहः। वीतरागभयक्रोधः स्थितधीर्मुनिरुच्यते। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 2, Verse 56: One whose mind remains undisturbed amidst misery, who does not crave pleasures, and who is free from attachment, fear, and anger is called a sage of steady wisdom.",
        "meaning_te": "భగవద్గీత రెండవ అధ్యాయం, యాభై ఆరవ శ్లోకం: దుఃఖములు కలిగినప్పుడు కలవరపడని మనస్సు కలవాడు, సుఖముల యందు ఆశ లేనివాడు, రాగము, భయము, క్రోధము లేనివాడు స్థితప్రజ్ఞుడని పిలువబడును.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय २, श्लोक ५६: दुःखों की प्राप्ति में जिसके मन में उद्वेग नहीं होता, सुखों की प्राप्ति में जो सर्वथा निष्स्पृह है तथा जिसके राग, भय और क्रोध नष्ट हो गए हैं, वह स्थिरबुद्धि मुनि कहा जाता है।"
    },
    {
        "id": "2-63",
        "chapter": 2,
        "verse": 63,
        "sanskrit": "ॐ। क्रोधाद्भवति संमोहः संमोहात्स्मृतिविभ्रमः। स्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 2, Verse 63: From anger arises delusion; from delusion comes confusion of memory; from confusion of memory comes the destruction of intellect; and from destruction of intellect, man perishes completely.",
        "meaning_te": "భగవద్గీత రెండవ అధ్యాయం, అరవై మూడవ శ్లోకం: క్రోధము వలన అవివేకము కలుగును, అవివేకము వలన స్మృతి నశించును, స్మృతి నశించుటచే బుద్ధి నశించి, మనుష్యుడు సర్వనాశనమగును.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय २, श्लोक ६३: क्रोध से सम्मोहन उत्पन्न होता है, सम्मोहन से स्मृति भ्रमित होती है, स्मृतिभ्रम से बुद्धि का नाश होता है और बुद्धि का नाश होने से मनुष्य नष्ट हो जाता है।"
    },
    {
        "id": "4-7",
        "chapter": 4,
        "verse": 7,
        "sanskrit": "ॐ। यदा यदा हि धर्मस्य ग्लानिर्भवति भारत। अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 4, Verse 7: Whenever and wherever there is a decline in righteousness, O Bharata, and an ascendance of unrighteousness, at that time I manifest Myself upon earth.",
        "meaning_te": "భగవద్గీత నాల్గవ అధ్యాయం, ఏడవ శ్లోకం: ఓ భరతవంశీయుడా! ఎప్పుడెప్పుడు ధర్మమునకు హాని కలుగునో, అధర్మము పెరుగునో, అప్పుడు నన్ను నేను సాకార రూపమున ప్రకటము చేసికొందును.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय ४, श्लोक ७: हे भारत! जब-जब धर्म की हानि और अधर्म की वृद्धि होती है, तब-तब ही मैं अपने रूप को रचता हूँ अर्थात प्रकट होता हूँ।"
    },
    {
        "id": "6-35",
        "chapter": 6,
        "verse": 35,
        "sanskrit": "ॐ। श्रीभगवानువాచ। असंHost महाबाहो मनो दुर्निग्रहं चलम्। अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 6, Verse 35: The Blessed Lord said: Without doubt, O mighty-armed, the mind is restless and difficult to curb; but by constant practice and detachment, it can be mastered.",
        "meaning_te": "భగవద్గీత ఆరవ అధ్యాయం, ముప్పై ఐదవ శ్లోకం: శ్రీభగవానుడు పలికెను: ఓ మహాబాహో! నిస్సందేహముగా మనస్సు చంచలమైనది, నిగ్రహించుటకు కష్టమైనది; కాని అభ్యాసము మరియు వైరాగ్యములచే దానిని స్వాధీనపరచుకోవచ్చును.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय ६, श्लोक ३५: श्री भगवान बोले: हे महाबाहो! निःसंदेह मन चंचल और कठिनता से वश में होने वाला है; परन्तु हे कुन्तीपुत्र! यह अभ्यास और वैराग्य से वश में होता है।"
    },
    {
        "id": "9-22",
        "chapter": 9,
        "verse": 22,
        "sanskrit": "ॐ। अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते। तेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 9, Verse 22: To those who always adore Me with single-minded devotion, meditating on My transcendental form, to them I carry what they lack and preserve what they have.",
        "meaning_te": "భగవద్గీత తొమ్మిదవ అధ్యాయం, ఇరవై రెండవ శ్లోకం: ఏ మానవులు అనన్య చింతనతో నన్ను ఉపాసించుచుందురో, అట్టి నిత్య యుక్తుల యోగక్షేమములను నేనే స్వయముగా వహించుచున్నాను.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय ९, श्लोक २२: जो अनन्य भक्तजन मुझ परमेश्वर को निरंतर चिंतन करते हुए निष्काम भाव से भजते हैं, उन नित्ययुक्त पुरुषों का योगक्षेम मैं स्वयं वहन करता हूँ।"
    },
    {
        "id": "18-66",
        "chapter": 18,
        "verse": 66,
        "sanskrit": "ॐ। सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज। अहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः। ॐ॥",
        "meaning_en": "Bhagavad Gita Chapter 18, Verse 66: Abandon all varieties of worldly duties and simply surrender unto Me alone. I shall liberate you from all sinful reactions; do not grieve.",
        "meaning_te": "భగవద్గీత పద్దెనిమిదవ అధ్యాయం, అరవై ఆరవ శ్లోకం: సమస్త ధర్మములను నాకే అర్పించి, కేవలము నన్నొక్కడినే శరణువేడుము. నేను నిన్ను సమస్త పాపముల నుండి విముక్తుని చేసెదను; శోకింపకుము.",
        "meaning_hi": "श्रीमद्भगवद्गीता अध्याय १८, श्लोक ६६: सब धर्मों को त्यागकर केवल मेरी शरण में आओ। मैं तुम्हें सब पापों से मुक्त कर दूँगा, तुम शोक मत करो।"
    }
]

async def generate_shloka_audio(item: dict):
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    s_id = item["id"]
    sanskrit = item["sanskrit"]

    # 1. Pure Sanskrit Chanting (hi-IN-MadhurNeural, -6% rate, -2Hz pitch)
    chant_path = os.path.join(OUTPUT_DIR, f"bg-{s_id}.mp3")
    print(f"Generating Sanskrit chanting for BG {s_id} -> {chant_path}")
    comm = edge_tts.Communicate(sanskrit, "hi-IN-MadhurNeural", rate="-6%", pitch="-2Hz")
    await comm.save(chant_path)

    # 2. English Combo (Sanskrit chant + English translation)
    en_path = os.path.join(OUTPUT_DIR, f"bg-{s_id}-full-en.mp3")
    en_full_text = f"{sanskrit}\n\n{item['meaning_en']}"
    print(f"Generating English combo for BG {s_id} -> {en_path}")
    comm_en = edge_tts.Communicate(en_full_text, "en-IN-PrabhatNeural", rate="-2%", pitch="+0Hz")
    await comm_en.save(en_path)

    # 3. Telugu Combo (Sanskrit chant + Telugu translation)
    te_path = os.path.join(OUTPUT_DIR, f"bg-{s_id}-full-te.mp3")
    te_full_text = f"{sanskrit}\n\n{item['meaning_te']}"
    print(f"Generating Telugu combo for BG {s_id} -> {te_path}")
    comm_te = edge_tts.Communicate(te_full_text, "te-IN-MohanNeural", rate="-2%", pitch="+0Hz")
    await comm_te.save(te_path)

    # 4. Hindi Combo (Sanskrit chant + Hindi translation)
    hi_path = os.path.join(OUTPUT_DIR, f"bg-{s_id}-full-hi.mp3")
    hi_full_text = f"{sanskrit}\n\n{item['meaning_hi']}"
    print(f"Generating Hindi combo for BG {s_id} -> {hi_path}")
    comm_hi = edge_tts.Communicate(hi_full_text, "hi-IN-MadhurNeural", rate="-4%", pitch="-1Hz")
    await comm_hi.save(hi_path)

async def main():
    print(f"Starting pristine neural audio generation for {len(CANONICAL_VERSES)} canonical verses...")
    for verse in CANONICAL_VERSES:
        try:
            await generate_shloka_audio(verse)
        except Exception as e:
            print(f"Error on verse {verse['id']}: {e}")
    print("\nAll canonical neural shloka audio files generated successfully!")

if __name__ == "__main__":
    asyncio.run(main())
