import 'package:flutter/material.dart';
import '../models/ad_banner_model.dart';
import '../services/ad_service.dart';
import '../core/theme/app_colors.dart';

class PromotionalBannerWidget extends StatefulWidget {
  final String placement;
  final Function(String clickUrl)? onTapAd;

  const PromotionalBannerWidget({
    super.key,
    this.placement = 'home_top',
    this.onTapAd,
  });

  @override
  State<PromotionalBannerWidget> createState() => _PromotionalBannerWidgetState();
}

class _PromotionalBannerWidgetState extends State<PromotionalBannerWidget> {
  List<PromotionalAdModel> _ads = [];
  bool _isLoading = true;
  int _currentAdIndex = 0;

  @override
  void initState() {
    super.initState();
    _loadAds();
  }

  Future<void> _loadAds() async {
    final ads = await AdService.fetchPromotionalAds(placement: widget.placement);
    if (mounted) {
      setState(() {
        _ads = ads;
        _isLoading = false;
      });
    }
  }

  void _handleClick(PromotionalAdModel ad) {
    AdService.trackAdClick(ad.id);
    if (widget.onTapAd != null) {
      widget.onTapAd!(ad.clickUrl);
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Opening: ${ad.title} (${ad.clickUrl})'),
          backgroundColor: AppColors.emeraldDark,
          duration: const Duration(seconds: 2),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Container(
        height: 120,
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: Colors.grey.shade100,
          borderRadius: BorderRadius.circular(16),
        ),
        child: const Center(
          child: SizedBox(
            width: 24,
            height: 24,
            child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.goldPrimary),
          ),
        ),
      );
    }

    if (_ads.isEmpty) {
      return const SizedBox.shrink();
    }

    final ad = _ads[_currentAdIndex % _ads.length];

    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.08),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(18),
        child: InkWell(
          onTap: () => _handleClick(ad),
          child: Stack(
            children: [
              // Banner Image
              AspectRatio(
                aspectRatio: 3.0, // 3:1 width to height ratio
                child: Image.network(
                  ad.bannerUrl,
                  fit: BoxFit.cover,
                  errorBuilder: (context, error, stackTrace) {
                    return Container(
                      color: AppColors.emeraldDark,
                      child: Center(
                        child: Text(
                          ad.title,
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                        ),
                      ),
                    );
                  },
                ),
              ),

              // Gradient Overlay for Text Readability
              Positioned.fill(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [
                        Colors.black.withOpacity(0.2),
                        Colors.black.withOpacity(0.75),
                      ],
                    ),
                  ),
                ),
              ),

              // Sponsor Badge (Top-Right)
              Positioned(
                top: 8,
                right: 8,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: Colors.black.withOpacity(0.6),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.goldPrimary.withOpacity(0.6)),
                  ),
                  child: Text(
                    ad.badgeLabel,
                    style: const TextStyle(
                      color: AppColors.goldLight,
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),

              // Banner Title & Action (Bottom)
              Positioned(
                left: 12,
                right: 12,
                bottom: 10,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      ad.title,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 13,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    if (ad.sponsorName != null) ...[
                      const SizedBox(height: 2),
                      Text(
                        'By ${ad.sponsorName}',
                        style: TextStyle(
                          color: Colors.white.withOpacity(0.8),
                          fontSize: 10,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
