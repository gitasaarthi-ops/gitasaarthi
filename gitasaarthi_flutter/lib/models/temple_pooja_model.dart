class TempleModel {
  final String id;
  final String nameEn;
  final String nameTe;
  final String nameHi;
  final String deity;
  final String location;
  final String state;
  final String darshanTimings;
  final String imageUrl;
  final String descriptionEn;
  final bool isFeatured;

  TempleModel({
    required this.id,
    required this.nameEn,
    required this.nameTe,
    required this.nameHi,
    required this.deity,
    required this.location,
    required this.state,
    required this.darshanTimings,
    required this.imageUrl,
    required this.descriptionEn,
    this.isFeatured = false,
  });

  factory TempleModel.fromJson(Map<String, dynamic> json) {
    return TempleModel(
      id: json['id'] ?? '',
      nameEn: json['nameEn'] ?? '',
      nameTe: json['nameTe'] ?? json['nameEn'] ?? '',
      nameHi: json['nameHi'] ?? json['nameEn'] ?? '',
      deity: json['deity'] ?? '',
      location: json['location'] ?? '',
      state: json['state'] ?? '',
      darshanTimings: json['darshanTimings'] ?? '',
      imageUrl: json['imageUrl'] ?? '',
      descriptionEn: json['descriptionEn'] ?? '',
      isFeatured: json['isFeatured'] ?? false,
    );
  }
}

class PoojaServiceModel {
  final String id;
  final String templeId;
  final String titleEn;
  final String titleTe;
  final String duration;
  final double priceInr;
  final String significanceEn;
  final String? imageUrl;
  final bool isAvailable;

  PoojaServiceModel({
    required this.id,
    required this.templeId,
    required this.titleEn,
    required this.titleTe,
    required this.duration,
    required this.priceInr,
    required this.significanceEn,
    this.imageUrl,
    this.isAvailable = true,
  });

  factory PoojaServiceModel.fromJson(Map<String, dynamic> json) {
    return PoojaServiceModel(
      id: json['id'] ?? '',
      templeId: json['templeId'] ?? '',
      titleEn: json['titleEn'] ?? '',
      titleTe: json['titleTe'] ?? json['titleEn'] ?? '',
      duration: json['duration'] ?? '',
      priceInr: (json['priceInr'] is num) ? (json['priceInr'] as num).toDouble() : 0.0,
      significanceEn: json['significanceEn'] ?? '',
      imageUrl: json['imageUrl'],
      isAvailable: json['isAvailable'] ?? true,
    );
  }
}
