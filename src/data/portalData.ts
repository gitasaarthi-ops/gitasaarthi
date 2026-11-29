// Data Store for GitaSaarthi Pilgrim Temples, Pooja Services, and Promotional Ads

export interface PromotionalAd {
  id: string;
  title: string;
  titleTe?: string;
  titleHi?: string;
  bannerUrl: string;
  clickUrl: string;
  placement: 'home_top' | 'shloka_bottom' | 'pooja_banner' | 'temple_sponsor' | 'interstitial';
  campaignType: 'temple_darshan' | 'pooja_booking' | 'pilgrimage' | 'partner_business' | 'general_spiritual';
  sponsorName?: string;
  badgeLabel?: string;
  startDate: string;
  endDate: string;
  priority: number;
  impressionsCount: number;
  clicksCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface Temple {
  id: string;
  nameEn: string;
  nameTe: string;
  nameHi: string;
  deity: string;
  location: string;
  state: string;
  darshanTimings: string;
  imageUrl: string;
  descriptionEn: string;
  descriptionTe: string;
  descriptionHi: string;
  isFeatured: boolean;
}

export interface PoojaService {
  id: string;
  templeId: string;
  titleEn: string;
  titleTe: string;
  titleHi: string;
  duration: string;
  priceInr: number;
  significanceEn: string;
  significanceTe: string;
  imageUrl?: string;
  isAvailable: boolean;
}

// In-Memory Global Store (Persists during process runtime and syncs across API calls)
export const PORTAL_ADS: PromotionalAd[] = [
  {
    id: 'ad-001',
    title: 'Vaikunta Ekadashi Tirupati Special Darshan & Seva Package',
    titleTe: 'వైకుంఠ ఏకాదశి తిరుమల ప్రత్యేక దర్శనం & కళ్యాణోత్సవ సేవ బుకింగ్',
    titleHi: 'वैकुंठ एकादशी तिरुपति विशेष दर्शन और सेवा पैकेज बुकिंग',
    bannerUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&h=400&q=80',
    clickUrl: 'screen:pooja_details?id=tirupati_kalyanotsavam',
    placement: 'home_top',
    campaignType: 'temple_darshan',
    sponsorName: 'TTD Pilgrim Facilitation Partner',
    badgeLabel: 'Featured Darshan',
    startDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
    priority: 10,
    impressionsCount: 2480,
    clicksCount: 312,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'ad-002',
    title: 'Live Kashi Ganga Aarti & Personalized Rudrabhishekam',
    titleTe: 'కాశీ గంగా హారతి లైవ్ దర్శనం & సంకల్ప సహిత రుద్రాభిషేకం',
    titleHi: 'लाइव काशी गंगा आरती और संकल्प सहित रुद्राभिषेक',
    bannerUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&h=400&q=80',
    clickUrl: 'screen:pooja_details?id=kashi_rudrabhishekam',
    placement: 'pooja_banner',
    campaignType: 'pooja_booking',
    sponsorName: 'Kashi Vedic Trust',
    badgeLabel: 'Holy Seva',
    startDate: new Date(Date.now() - 5 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 45 * 86400000).toISOString(),
    priority: 8,
    impressionsCount: 1890,
    clicksCount: 245,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'ad-003',
    title: 'Sacred Bhagavad Gita Deluxe Gold Edition (Telugu & Sanskrit)',
    titleTe: 'శ్రీమద్భగవద్గీత బంగారు ముఖచిత్ర విశేష సంపుటి',
    titleHi: 'श्रीमद्भगवद्गीता डीलक्स स्वर्ण संस्करण',
    bannerUrl: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&h=400&q=80',
    clickUrl: 'screen:store?product_id=gita_deluxe',
    placement: 'shloka_bottom',
    campaignType: 'partner_business',
    sponsorName: 'Gita Press & Vedic Publications',
    badgeLabel: 'Sacred Book',
    startDate: new Date(Date.now() - 10 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 60 * 86400000).toISOString(),
    priority: 5,
    impressionsCount: 4210,
    clicksCount: 520,
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

export const PORTAL_TEMPLES: Temple[] = [
  {
    id: 'tirupati_balaji',
    nameEn: 'Sri Venkateswara Swamy Temple',
    nameTe: 'శ్రీ వేంకటేశ్వర స్వామి దేవస్థానం, తిరుమల',
    nameHi: 'श्री वेंकटेश्वर स्वामी मंदिर, तिरुमला',
    deity: 'Lord Venkateswara (Balaji)',
    location: 'Tirumala, Tirupati',
    state: 'Andhra Pradesh',
    darshanTimings: '03:00 AM - 11:30 PM (Sarva Darshan & Special Entry)',
    imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
    descriptionEn: 'The sacred hill shrine of Kaliyuga Vaikuntam, fulfilling the earnest prayers of millions of devotees.',
    descriptionTe: 'కలియుగ ప్రత్యక్ష దైవమైన శ్రీ వేంకటేశ్వర స్వామి వెలసిన దివ్య పుణ్యక్షేత్రం.',
    descriptionHi: 'कलियुग के प्रत्यक्ष देव भगवान श्री वेंकटेश्वर बालाजी का परम पावन दिव्य धाम।',
    isFeatured: true
  },
  {
    id: 'varanasi_kashi_vishwanath',
    nameEn: 'Kashi Vishwanath Temple',
    nameTe: 'కాశీ విశ్వనాథ దేవాలయం, వారణాసి',
    nameHi: 'काशी विश्वनाथ मंदिर, वाराणसी',
    deity: 'Lord Shiva (Vishwanatha)',
    location: 'Varanasi, Ghats of Holy Ganga',
    state: 'Uttar Pradesh',
    darshanTimings: '02:30 AM - 11:00 PM (Mangala Aarti to Shayan Aarti)',
    imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
    descriptionEn: 'The eternal golden abode of Lord Shiva along the sacred river Ganga in Varanasi.',
    descriptionTe: 'గంగా తీరంలో మోక్షప్రదాతగా వెలసిన పరమశివుని జ్యోతిర్లింగ పుణ్యక్షేత్రం.',
    descriptionHi: 'द्वादश ज्योतिर्लिंगों में से एक, गंगा तट पर स्थित मोक्षदायिनी पावन काशी।',
    isFeatured: true
  },
  {
    id: 'dwarkadhish_temple',
    nameEn: 'Dwarkadhish Temple (Jagat Mandir)',
    nameTe: 'ద్వారకాధీశ మందిరం (జగత్ మందిర్)',
    nameHi: 'द्वारकाधीश मंदिर (जगत मंदिर)',
    deity: 'Lord Sri Krishna (King of Dwarka)',
    location: 'Dwarka, Arabian Sea Shore',
    state: 'Gujarat',
    darshanTimings: '06:30 AM - 01:00 PM, 05:00 PM - 09:30 PM',
    imageUrl: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&q=80',
    descriptionEn: 'The majestic ancient kingdom of Sri Krishna on the western coast.',
    descriptionTe: 'శ్రీకృష్ణ పరమాత్మ స్వయంగా పాలించిన పవిత్ర ద్వారకానగరిలోని జగత్ మందిరం.',
    descriptionHi: 'भगवान श्रीकृष्ण की पावन राजधानी द्वारका स्थित ५ मंजिला भव्य जगत मंदिर।',
    isFeatured: true
  }
];

export const PORTAL_POOJAS: PoojaService[] = [
  {
    id: 'tirupati_kalyanotsavam',
    templeId: 'tirupati_balaji',
    titleEn: 'Sri Srinivasa Kalyanotsavam Seva',
    titleTe: 'శ్రీ శ్రీనివాస కళ్యాణోత్సవ సేవ',
    titleHi: 'श्री श्रीनिवास कल्याणोत्सव सेवा',
    duration: '2 Hours',
    priceInr: 1001.00,
    significanceEn: 'Divine wedding celebration of Lord Venkateswara and Goddess Padmavathi, bestowing marital harmony and boundless prosperity.',
    significanceTe: 'స్వామివారి దివ్య కళ్యాణాన్ని దర్శించి కుటుంబ శాంతి, అష్టైశ్వర్యాలు పొందే పరమ పవిత్ర సేవ.',
    imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'kashi_rudrabhishekam',
    templeId: 'varanasi_kashi_vishwanath',
    titleEn: 'Maha Rudrabhishekam with Ganga Jal',
    titleTe: 'పవిత్ర గంగాజల మహారుద్రాభిషేకం',
    titleHi: 'पवित्र गंगाजल महारुद्राभिषेक',
    duration: '1.5 Hours',
    priceInr: 501.00,
    significanceEn: 'Chanting of Sri Rudram with holy Ganga water and bilva patra, removing karmic obstacles and fear of mortality.',
    significanceTe: 'పరమశివునికి గంగాజలము, బిల్వపత్రాలతో జరిపించే మహారుద్రాభిషేకం వల్ల సమస్త గ్రహదోషాలు తొలగిపోతాయి.',
    imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  }
];
