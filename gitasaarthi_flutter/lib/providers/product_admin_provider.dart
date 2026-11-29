import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/product_model.dart';

final adminProductsProvider = StateNotifierProvider<ProductAdminNotifier, List<DevotionalProduct>>((ref) {
  return ProductAdminNotifier();
});

class ProductAdminNotifier extends StateNotifier<List<DevotionalProduct>> {
  static const _key = 'gitasaarthi_admin_products';

  ProductAdminNotifier() : super([]) {
    _loadFromStorage();
  }

  Future<void> _loadFromStorage() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final data = prefs.getString(_key);
      if (data != null && data.isNotEmpty) {
        final List decoded = jsonDecode(data);
        state = decoded.map((e) => DevotionalProduct.fromJson(e)).toList();
      } else {
        state = _defaultSeedProducts();
        _saveToStorage();
      }
    } catch (_) {
      state = _defaultSeedProducts();
    }
  }

  Future<void> _saveToStorage() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final encoded = jsonEncode(state.map((e) => e.toJson()).toList());
      await prefs.setString(_key, encoded);
    } catch (_) {}
  }

  void addProduct(DevotionalProduct product) {
    state = [product, ...state];
    _saveToStorage();
  }

  void updateProduct(DevotionalProduct updated) {
    state = [
      for (final p in state)
        if (p.id == updated.id) updated else p
    ];
    _saveToStorage();
  }

  void toggleStock(String productId) {
    state = [
      for (final p in state)
        if (p.id == productId)
          p.copyWith(inStock: !p.inStock)
        else
          p
    ];
    _saveToStorage();
  }

  void updateDiscount(String productId, int discountPercent) {
    state = [
      for (final p in state)
        if (p.id == productId)
          p.copyWith(
            discountPrice: (p.price * (1 - (discountPercent / 100))).roundToDouble().clamp(1.0, p.price),
            badge: '$discountPercent% OFF',
          )
        else
          p
    ];
    _saveToStorage();
  }

  void updatePicture(String productId, String base64Image) {
    state = [
      for (final p in state)
        if (p.id == productId)
          p.copyWith(imageUrl: base64Image)
        else
          p
    ];
    _saveToStorage();
  }

  void deleteProduct(String productId) {
    state = state.where((p) => p.id != productId).toList();
    _saveToStorage();
  }

  void resetToDefaults() {
    state = _defaultSeedProducts();
    _saveToStorage();
  }

  List<DevotionalProduct> _defaultSeedProducts() => [
    DevotionalProduct(
      id: 'prod-gita-deluxe',
      name: 'Srimad Bhagavad Gita - Deluxe Collector’s Hardcover',
      nameTe: 'శ్రీమద్భగవద్గీత - సర్వాంగ సుందర హార్డ్‌బౌండ్ సంచిక',
      category: 'books',
      price: 899.0,
      discountPrice: 599.0,
      rating: 4.9,
      reviewsCount: 1420,
      badge: 'Bestseller',
      iconName: 'book',
      shortDescription: 'Gold-foiled 700 Shlokas with Sanskrit, Telugu & English word-by-word commentary and audio companion.',
      description: 'The definitive daily spiritual life companion. Features original Sanskrit text from Gita Press tradition, transliteration, word-by-word anvaya, and psychological modern life applications.',
      spiritualSignificance: '“గీతా సుగీతా కర్తవ్యా కిమన్యైః శాస్త్రవిస్తరైః” - To possess and contemplate the Bhagavad Gita invites eternal peace, clarity, and the blessings of Lord Krishna.',
    ),
    DevotionalProduct(
      id: 'prod-tulsi-mala-108',
      name: 'Original Mayapur 108+1 Pure Tulsi Japa Mala with Gaumukhi Bag',
      nameTe: 'పవిత్ర బృందావన తులసి జపమాల (108+1) & గోముఖి సంచి',
      category: 'japa_malas',
      price: 499.0,
      discountPrice: 349.0,
      rating: 5.0,
      reviewsCount: 880,
      badge: 'Sacred',
      iconName: 'compass',
      shortDescription: 'Naturally fragrant Vrindavan Tulsi beads hand-knotted by traditional devotees with cotton chanting bag.',
      description: 'Handcrafted from sacred Vrindavan basil wood. Every single bead is carefully carved, smoothed, and knotted by hand with durable sacred thread.',
      spiritualSignificance: 'Chanting the Mahamantra on sacred Tulsi beads clears inner emotional turbulence and creates a protective shield of divine peace.',
    ),
    DevotionalProduct(
      id: 'prod-brass-diya-kamal',
      name: 'Sacred Asthadhatu Brass Kamal Deepam (Hand-Carved Lotus Lamp)',
      nameTe: 'అష్టధాతు కమల దీపం - చేతితో చెక్కిన పవిత్ర పూజా దీపం',
      category: 'puja_brass',
      price: 799.0,
      discountPrice: 549.0,
      rating: 4.8,
      reviewsCount: 420,
      badge: 'Handcrafted',
      iconName: 'flame',
      shortDescription: 'Heavy pure virgin brass oil lamp cast in the auspicious shape of a blooming 8-petal Sahasrara lotus.',
      description: 'Creates serene sattvic illumination for evening sandhya vandanam or morning Gita sadhana.',
      spiritualSignificance: '“తమసో మా జ్యోతిర్గమయ” - The sacred flame dissipates inner lethargy (tamas) and awakens wisdom.',
    ),
    DevotionalProduct(
      id: 'prod-dhoop-vrindavan',
      name: 'Vrindavan Kadamba & Cow Ghee Dhoop Sticks (100% Charcoal Free)',
      nameTe: 'బృందావన కదంబ & గోఘృత ధూపం (రసాయన రహితం)',
      category: 'incense_fragrance',
      price: 299.0,
      discountPrice: 199.0,
      rating: 4.9,
      reviewsCount: 650,
      badge: 'Organic',
      iconName: 'gift',
      shortDescription: 'Pure desi cow ghee, dried temple flowers, and organic herbs.',
      description: 'Naturally clears indoor air pollutants and purifies consciousness with mild temple fragrance.',
      spiritualSignificance: 'Natural sacred fragrance calms the vata dosha and settles wandering thoughts for deep meditation.',
    ),
    DevotionalProduct(
      id: 'prod-meditation-asana-darbha',
      name: 'Pure Darbha Grass & Organic Cotton Meditation Asana',
      nameTe: 'పవిత్ర దర్భ గడ్డి & కాటన్ ధ్యాన ఆసనం',
      category: 'dhyana_meditation',
      price: 699.0,
      discountPrice: 479.0,
      rating: 4.9,
      reviewsCount: 310,
      badge: 'Gita Mentioned',
      iconName: 'smile',
      shortDescription: 'Traditional woven Darbha (Kusha) grass mat as described in Bhagavad Gita Chapter 6, Verse 11.',
      description: 'Provides natural thermal and bio-energy insulation from earth currents during long meditation sessions.',
      spiritualSignificance: '“శుచౌ దేశే ప్రతిష్ఠాప్య స్థిరమాసనమాత్మనః” - Chapter 6.11 describes establishing a firm, clean seat of Darbha grass for samadhi.',
    ),
  ];
}
