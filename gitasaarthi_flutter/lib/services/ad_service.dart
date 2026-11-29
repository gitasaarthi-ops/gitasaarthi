import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../models/ad_banner_model.dart';

class AdService {
  // Base API configuration (Supports Localhost, Android Emulator 10.0.2.2, or Vercel production)
  static String get baseUrl {
    if (kIsWeb) return 'http://localhost:3001';
    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:3001';
    }
    return 'http://localhost:3001';
  }

  // Google AdMob Standard Test Unit IDs (Safe for testing on Android and iOS)
  static String get admobBannerAdUnitId {
    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'ca-app-pub-3940256099942544/6300978111'; // Google Android Test Banner
    } else if (defaultTargetPlatform == TargetPlatform.iOS) {
      return 'ca-app-pub-3940256099942544/2934735716'; // Google iOS Test Banner
    }
    return 'ca-app-pub-3940256099942544/6300978111';
  }

  static String get admobInterstitialAdUnitId {
    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'ca-app-pub-3940256099942544/1033173712'; // Google Android Test Interstitial
    } else if (defaultTargetPlatform == TargetPlatform.iOS) {
      return 'ca-app-pub-3940256099942544/4411468910'; // Google iOS Test Interstitial
    }
    return 'ca-app-pub-3940256099942544/1033173712';
  }

  /// Fetches active promotional banners uploaded by the Ads Admin from the backend API.
  /// Seamlessly displays new promotions without requiring an app store update.
  static Future<List<PromotionalAdModel>> fetchPromotionalAds({String placement = 'home_top'}) async {
    try {
      final uri = Uri.parse('$baseUrl/api/ads?placement=$placement');
      final response = await http.get(uri).timeout(const Duration(seconds: 4));

      if (response.statusCode == 200) {
        final Map<String, dynamic> data = jsonDecode(response.body);
        if (data['success'] == true && data['ads'] is List) {
          final List adsList = data['ads'];
          return adsList.map((e) => PromotionalAdModel.fromJson(e)).toList();
        }
      }
    } catch (e) {
      debugPrint('[AdService] Error fetching dynamic promo ads: $e');
    }

    // Resilient offline fallback if network is unreachable
    return _getFallbackAds(placement);
  }

  /// Tracks when a pilgrim clicks on a promotional banner
  static Future<void> trackAdClick(String adId) async {
    try {
      final uri = Uri.parse('$baseUrl/api/ads/click');
      await http.post(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'adId': adId}),
      ).timeout(const Duration(seconds: 2));
    } catch (e) {
      debugPrint('[AdService] Click tracking error: $e');
    }
  }

  static List<PromotionalAdModel> _getFallbackAds(String placement) {
    if (placement == 'home_top') {
      return [
        PromotionalAdModel(
          id: 'ad-fallback-01',
          title: 'Vaikunta Ekadashi Tirupati Special Darshan & Seva Package',
          titleTe: 'వైకుంఠ ఏకాదశి తిరుమల ప్రత్యేక దర్శనం & కళ్యాణోత్సవ సేవ',
          bannerUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&h=400&q=80',
          clickUrl: 'screen:pooja_details?id=tirupati_kalyanotsavam',
          placement: 'home_top',
          campaignType: 'temple_darshan',
          sponsorName: 'TTD Pilgrim Partner',
          badgeLabel: 'Featured Darshan',
        )
      ];
    }
    return [];
  }
}
