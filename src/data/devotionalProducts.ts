export interface DevotionalProduct {
  id: string;
  name: string;
  nameTe: string;
  category: 'books' | 'japa_malas' | 'puja_brass' | 'incense_fragrance' | 'dhyana_meditation';
  price: number;
  discountPrice: number;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  badge?: string;
  iconName: string;
  imageUrl?: string;
  shortDescription: string;
  description: string;
  spiritualSignificance: string;
  features: string[];
  dimensions?: string;
  material: string;
}

export const DEVOTIONAL_CATEGORIES = [
  { id: 'all', label: 'All Items', labelTe: 'అన్నీ' },
  { id: 'books', label: 'Holy Books', labelTe: 'దివ్య గ్రంథాలు' },
  { id: 'japa_malas', label: 'Japa Malas', labelTe: 'జపమాలలు' },
  { id: 'puja_brass', label: 'Brass & Puja', labelTe: 'పూజా పాత్రలు' },
  { id: 'incense_fragrance', label: 'Dhoop & Fragrance', labelTe: 'ధూపం & అగరబత్తులు' },
  { id: 'dhyana_meditation', label: 'Meditation Mats', labelTe: 'ధ్యాన ఆసనాలు' }
] as const;

export const DEVOTIONAL_PRODUCTS: DevotionalProduct[] = [
  {
    id: 'prod-gita-book-deluxe',
    name: 'Srimad Bhagavad Gita - Deluxe Collector’s Hardcover',
    nameTe: 'శ్రీమద్భగవద్గీత - సర్వాంగ సుందర హార్డ్‌బౌండ్ సంచిక',
    category: 'books',
    price: 899,
    discountPrice: 599,
    rating: 4.9,
    reviewsCount: 1420,
    inStock: true,
    badge: 'Bestseller',
    iconName: 'BookOpen',
    shortDescription: 'Gold-foiled 700 Shlokas with Sanskrit, Telugu & English word-by-word commentary and QR audio companion.',
    description: 'The definitive daily spiritual life companion. Features original Sanskrit text from Gita Press tradition, transliteration, word-by-word anvaya, classical Shankara Bhashya insights, and psychological modern life applications for anxiety, career burnout, and peace.',
    spiritualSignificance: '“గీతా సుగీతా కర్తవ్యా కిమన్యైః శాస్త్రవిస్తరైః” - To possess and contemplate the Bhagavad Gita in one’s home invites eternal peace, clarity, and the blessings of Lord Krishna.',
    features: [
      'Gold-embossed hardcover with Mor Pankh (peacock feather) crest',
      'High-grade acid-free bible paper with ribbon bookmark',
      'Scannable QR codes for authentic Vedic human voice chanting for all 700 verses',
      'Comprehensive Anvaya and modern psychological reframing for youth'
    ],
    material: 'Premium Hardbound Leatherette with Gold Leaf Foil',
    dimensions: '22 cm x 15 cm x 4.5 cm'
  },
  {
    id: 'prod-tulsi-mala-108',
    name: 'Original Mayapur 108+1 Pure Tulsi Japa Mala with Gaumukhi Bag',
    nameTe: 'పవిత్ర బృందావన తులసి జపమాల (108+1) & గోముఖి సంచి',
    category: 'japa_malas',
    price: 549,
    discountPrice: 349,
    rating: 4.95,
    reviewsCount: 890,
    inStock: true,
    badge: 'Sacred & Consecrated',
    iconName: 'Sparkles',
    shortDescription: 'Handcrafted from sacred holy basil wood with traditional knotting between beads and embroidered japa bag.',
    description: 'Authentic 108 beads plus one Sumeru (Guru) bead carved from naturally dried sacred holy basil (Tulsi) wood from Mayapur/Vrindavan. Hand-knotted with pure cotton thread for tactile chanting precision. Comes with a saffron embroidered cotton Gomukhi bag to keep your beads sanctified.',
    spiritualSignificance: 'Padma Purana states that wearing or chanting with Tulsi beads eliminates negative karma, pacifies the nervous system, and elevates concentration during meditation.',
    features: [
      '108 round beads + 1 Sumeru Guru bead',
      'Each bead individually knotted for smooth tactile counting',
      'Includes premium washable cotton embroidered Gomukhi japa bag',
      'Natural aromatic scent of sacred holy basil'
    ],
    material: 'Natural Sacred Tulsi Wood & Cotton Thread',
    dimensions: 'Bead diameter: 8 mm, Length: ~90 cm'
  },
  {
    id: 'prod-brass-krishna-bansuri',
    name: 'Handcrafted Brass Sri Krishna with Flute & Cow Idol (6 Inch)',
    nameTe: 'పరిపూర్ణ ఇత్తడి వేణుగోపాల కృష్ణ విగ్రహం (ధ్యాన రూపం)',
    category: 'puja_brass',
    price: 1899,
    discountPrice: 1299,
    rating: 4.85,
    reviewsCount: 460,
    inStock: true,
    badge: 'Artisan Crafted',
    iconName: 'Smile',
    shortDescription: 'Solid brass deity of Lord Krishna playing the bansuri under Kadamba tree with Kamadhenu cow.',
    description: 'Expertly cast in solid pure brass by traditional temple artisans of South India. Depicts Sri Krishna in the Tribhanga posture playing the divine flute, adorned with Mor Pankh mukut and accompanied by a gentle cow. Finished with an antique matte lacquer.',
    spiritualSignificance: 'Keeping Lord Krishna’s smiling flute-playing deity on your meditation desk dispels stress, brings artistic inspiration, and anchors the mind in unconditional love and devotion.',
    features: [
      '100% Solid Brass with antique golden patina',
      'Detachable flute for easy ceremonial abhishekam',
      'Heavy weighted base for stable placement on prayer desk or shelf',
      'Protected with tarnish-resistant coating'
    ],
    material: 'Pure Grade-A Brass',
    dimensions: 'Height: 15 cm (6 inch), Weight: ~850 grams'
  },
  {
    id: 'prod-desi-cow-dhoop-batti',
    name: 'Desi Cow Dung & Loban Organic Dhoop Batti (Pack of 30 Sticks)',
    nameTe: 'దేశీ ఆవు నెయ్యి & గుగ్గిలము సహజ ధూప వత్తులు',
    category: 'incense_fragrance',
    price: 349,
    discountPrice: 229,
    rating: 4.8,
    reviewsCount: 610,
    inStock: true,
    badge: '100% Natural & Charcoal-Free',
    iconName: 'Flame',
    shortDescription: 'Chemical-free purifying dhoop sticks made with Gir cow ghee, Sambrani, and sacred herbs.',
    description: 'Crafted from pure Desi Gir cow dung, camphor, Bhimseni kapoor, and pure Loban (frankincense resin). 100% charcoal-free and sulfur-free. Releases a grounding, sacred temple aroma that purifies the atmosphere and aids deep meditation and pranayama.',
    spiritualSignificance: 'Vedic Agnihotra scriptures affirm that burning Desi cow ghee and herbal resins purifies indoor air quality, destroys airborne microbes, and generates soothing negative ions.',
    features: [
      'Zero artificial chemicals, zero charcoal, non-toxic smoke',
      'Long burning duration: 40-45 minutes per stick',
      'Includes ceramic dhoop holder base in every box',
      'Creates serene Vrindavan temple ambiance'
    ],
    material: 'Gir Cow Dung, Cow Ghee, Pure Loban, Guggal & Sandalwood Powder',
    dimensions: 'Pack of 30 dhoop sticks + 1 Ceramic Holder'
  },
  {
    id: 'prod-kusha-grass-asana',
    name: 'Vedic Handwoven Kusha Grass & Pure Wool Meditation Asana',
    nameTe: 'సాంప్రదాయ కుశ గడ్డి & ఉన్ని ధ్యాన ఆసనము',
    category: 'dhyana_meditation',
    price: 799,
    discountPrice: 499,
    rating: 4.9,
    reviewsCount: 380,
    inStock: true,
    badge: 'Gita 6.11 Compliant',
    iconName: 'Compass',
    shortDescription: 'Authentic 3-layer seat woven with sacred Kusha (Darbha) grass, wool, and natural cotton cloth.',
    description: 'Designed precisely according to Bhagavad Gita Chapter 6, Verse 11 (చైలాజినకుశోత్తరమ్): a firm meditation seat combining sacred Kusha grass (insulator of earth energies), soft pure wool lining, and a durable washable cotton cover.',
    spiritualSignificance: 'Sri Krishna explicitly instructs in Chapter 6 that the meditation seat should be neither too high nor too low, placed upon clean ground with Kusha grass and cloth to conserve spiritual prana during dhyana.',
    features: [
      'Authentic Darbha/Kusha grass core woven with traditional techniques',
      'Insulates the body from earth electrical currents during meditation',
      'Removable, machine-washable cotton cover with auspicious Om embroidery',
      'Foldable with carrying strap for travel'
    ],
    material: 'Natural Kusha (Darbha) Grass, Wool Insulation, Cotton Canvas',
    dimensions: '60 cm x 60 cm x 3 cm (Foldable)'
  },
  {
    id: 'prod-sandalwood-mala-108',
    name: 'Fragrant Mysore White Sandalwood (Chandan) Japa Mala (108 Beads)',
    nameTe: 'పరిమళ మైసూర్ తెల్ల చందన జపమాల (108 పూసలు)',
    category: 'japa_malas',
    price: 999,
    discountPrice: 699,
    rating: 4.92,
    reviewsCount: 520,
    inStock: true,
    badge: 'Cooling Energy',
    iconName: 'Sparkles',
    shortDescription: 'Naturally fragrant cooling Chandan beads for peace of mind, cooling pitta, and calming anger.',
    description: 'Sourced from authentic certified Mysore white sandalwood trees. Each smooth bead radiates a natural, subtle, soothing woody aroma that never fades. Wearing or counting these beads cools physical body heat, soothes high blood pressure, and calms racing thoughts.',
    spiritualSignificance: 'Sandalwood is consecrated to both Lord Krishna and Lord Shiva for its sattvic, cooling properties that subdue anger (krodha) and agitation (rajas).',
    features: [
      '108 smooth round 8mm beads with traditional Guru bead',
      'Natural, non-perfumed, long-lasting pure sandalwood scent',
      'Silk tassel in auspicious saffron shade',
      'Comes in a velvet storage pouch'
    ],
    material: 'Pure Mysore White Sandalwood & Silk Thread',
    dimensions: 'Bead diameter: 8 mm, Mala length: ~85 cm'
  },
  {
    id: 'prod-brass-panchapatra-spoon',
    name: 'Pure Copper Panchapatra with Achamani Spoon for Daily Puja',
    nameTe: 'స్వచ్ఛమైన రాగి పంచపాత్ర & ఆచమనం చెంచా',
    category: 'puja_brass',
    price: 499,
    discountPrice: 299,
    rating: 4.75,
    reviewsCount: 310,
    inStock: true,
    badge: 'Ayurvedic Pure',
    iconName: 'Sparkles',
    shortDescription: 'Heavy-gauge 100% pure copper vessel with peacock-embossed achamani spoon for sacred water offering.',
    description: 'Traditional vessel used for offering Achamanam and holy Ganga jalam or Charanamrita during morning prayers. Made of 99.5% pure food-grade copper with smooth hammered finish and engraved lotus border.',
    spiritualSignificance: 'Ayurveda and Vedic rituals declare copper water (Tamra Jal) to be the most sanctifying and bactericidal medium for purifying the hands and sipping sacred water.',
    features: [
      '100% Pure Virgin Copper with mirror polish',
      'Includes sculpted peacock handle Achamani spoon',
      'Holds 150ml of sacred teertham water',
      'Easy to clean with lemon and salt'
    ],
    material: '99.5% Pure Copper',
    dimensions: 'Height: 7 cm, Diameter: 7.5 cm, Capacity: 150 ml'
  },
  {
    id: 'prod-sadhaka-starter-kit',
    name: 'Complete Seeker Spiritual Gift Box (Book + Tulsi Mala + Dhoop)',
    nameTe: 'పరిపూర్ణ సాధక భక్తి కానుక పెట్టె (గీతా పుస్తకం + మాల + ధూపం)',
    category: 'books',
    price: 2199,
    discountPrice: 1399,
    rating: 4.98,
    reviewsCount: 780,
    inStock: true,
    badge: 'Ultimate Spiritual Gift',
    iconName: 'Gift',
    shortDescription: 'The ultimate all-in-one devotional gift box for meditation, study, and daily worship.',
    description: 'An auspicious spiritual hamper packed in a gold-embossed temple treasure box. Contains: 1) Hardcover GitaSaarthi Deluxe Book, 2) Consecrated Mayapur Tulsi Japa Mala with embroidered Gomukhi bag, 3) 1 Box of Organic Gir Cow Ghee Dhoop Sticks, and 4) Brass Diya oil lamp.',
    spiritualSignificance: 'Gifting holy scriptures and chanting beads is described in the Gita as the highest spiritual gift (Jnana Dana), conferring auspicious blessings upon both giver and recipient.',
    features: [
      'Includes Deluxe Hardcover GitaSaarthi Book',
      'Includes 108+1 Tulsi Beads Mala + Gaumukhi pouch',
      'Includes Box of 30 Gir Cow Ghee Dhoop Batti + Ceramic base',
      'Includes Handcrafted Solid Brass Akhand Diya',
      'Elegantly packed in a sacred gold-embossed gift box'
    ],
    material: 'Mixed Sacred Materials (Hardcover, Wood, Brass, Herbs)',
    dimensions: 'Gift Box: 30 cm x 24 cm x 8 cm'
  }
];
