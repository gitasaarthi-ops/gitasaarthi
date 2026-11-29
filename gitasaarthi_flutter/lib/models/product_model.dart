class DevotionalProduct {
  final String id;
  final String name;
  final String nameTe;
  final String category;
  final double price;          // Regular MRP
  final double discountPrice;  // Discounted Seva Price
  final double rating;
  final int reviewsCount;
  final bool inStock;
  final String? badge;
  final String? imageUrl;      // Base64 data URL or network image URL
  final String iconName;
  final String shortDescription;
  final String description;
  final String spiritualSignificance;
  final List<String> features;
  final String material;
  final String dimensions;

  DevotionalProduct({
    required this.id,
    required this.name,
    required this.nameTe,
    required this.category,
    required this.price,
    required this.discountPrice,
    this.rating = 4.9,
    this.reviewsCount = 10,
    this.inStock = true,
    this.badge,
    this.imageUrl,
    this.iconName = 'book',
    required this.shortDescription,
    required this.description,
    required this.spiritualSignificance,
    this.features = const [
      'Temple consecrated with Vedic archana',
      'Handcrafted by authentic traditional artisans'
    ],
    this.material = 'Pure Ashta Dhatu Brass / Sacred Tulsi',
    this.dimensions = 'Standard Puja Size',
  });

  // Calculate discount % automatically
  int get discountPercent {
    if (price <= 0) return 0;
    return (((price - discountPrice) / price) * 100).round().clamp(0, 95);
  }

  // Calculate total saved amount in rupees
  double get savedAmount => (price - discountPrice).clamp(0, double.infinity);

  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'nameTe': nameTe,
    'category': category,
    'price': price,
    'discountPrice': discountPrice,
    'rating': rating,
    'reviewsCount': reviewsCount,
    'inStock': inStock,
    'badge': badge,
    'imageUrl': imageUrl,
    'iconName': iconName,
    'shortDescription': shortDescription,
    'description': description,
    'spiritualSignificance': spiritualSignificance,
    'features': features,
    'material': material,
    'dimensions': dimensions,
  };

  factory DevotionalProduct.fromJson(Map<String, dynamic> json) => DevotionalProduct(
    id: json['id'],
    name: json['name'],
    nameTe: json['nameTe'] ?? '',
    category: json['category'] ?? 'books',
    price: (json['price'] as num).toDouble(),
    discountPrice: (json['discountPrice'] as num).toDouble(),
    rating: (json['rating'] as num?)?.toDouble() ?? 4.9,
    reviewsCount: json['reviewsCount'] ?? 10,
    inStock: json['inStock'] ?? true,
    badge: json['badge'],
    imageUrl: json['imageUrl'],
    iconName: json['iconName'] ?? 'book',
    shortDescription: json['shortDescription'] ?? '',
    description: json['description'] ?? '',
    spiritualSignificance: json['spiritualSignificance'] ?? '',
    features: List<String>.from(json['features'] ?? []),
    material: json['material'] ?? '',
    dimensions: json['dimensions'] ?? '',
  );

  DevotionalProduct copyWith({
    String? name,
    String? nameTe,
    String? category,
    double? price,
    double? discountPrice,
    double? rating,
    int? reviewsCount,
    bool? inStock,
    String? badge,
    String? imageUrl,
    String? iconName,
    String? shortDescription,
    String? description,
    String? spiritualSignificance,
    List<String>? features,
    String? material,
    String? dimensions,
  }) {
    return DevotionalProduct(
      id: id,
      name: name ?? this.name,
      nameTe: nameTe ?? this.nameTe,
      category: category ?? this.category,
      price: price ?? this.price,
      discountPrice: discountPrice ?? this.discountPrice,
      rating: rating ?? this.rating,
      reviewsCount: reviewsCount ?? this.reviewsCount,
      inStock: inStock ?? this.inStock,
      badge: badge ?? this.badge,
      imageUrl: imageUrl ?? this.imageUrl,
      iconName: iconName ?? this.iconName,
      shortDescription: shortDescription ?? this.shortDescription,
      description: description ?? this.description,
      spiritualSignificance: spiritualSignificance ?? this.spiritualSignificance,
      features: features ?? this.features,
      material: material ?? this.material,
      dimensions: dimensions ?? this.dimensions,
    );
  }
}
