class PromotionalAdModel {
  final String id;
  final String title;
  final String? titleTe;
  final String? titleHi;
  final String bannerUrl;
  final String clickUrl;
  final String placement; // 'home_top', 'shloka_bottom', 'pooja_banner'
  final String campaignType;
  final String? sponsorName;
  final String badgeLabel;
  final int priority;
  final bool isActive;

  PromotionalAdModel({
    required this.id,
    required this.title,
    this.titleTe,
    this.titleHi,
    required this.bannerUrl,
    required this.clickUrl,
    required this.placement,
    required this.campaignType,
    this.sponsorName,
    this.badgeLabel = 'Sponsored',
    this.priority = 5,
    this.isActive = true,
  });

  factory PromotionalAdModel.fromJson(Map<String, dynamic> json) {
    return PromotionalAdModel(
      id: json['id'] ?? '',
      title: json['title'] ?? '',
      titleTe: json['titleTe'],
      titleHi: json['titleHi'],
      bannerUrl: json['bannerUrl'] ?? '',
      clickUrl: json['clickUrl'] ?? '',
      placement: json['placement'] ?? 'home_top',
      campaignType: json['campaignType'] ?? 'general_spiritual',
      sponsorName: json['sponsorName'],
      badgeLabel: json['badgeLabel'] ?? 'Sponsored',
      priority: json['priority'] is int ? json['priority'] : 5,
      isActive: json['isActive'] ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'titleTe': titleTe,
      'titleHi': titleHi,
      'bannerUrl': bannerUrl,
      'clickUrl': clickUrl,
      'placement': placement,
      'campaignType': campaignType,
      'sponsorName': sponsorName,
      'badgeLabel': badgeLabel,
      'priority': priority,
      'isActive': isActive,
    };
  }
}
