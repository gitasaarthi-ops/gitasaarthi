import 'package:flutter/material.dart';
import '../core/theme/app_colors.dart';

/// Smooth shimmer skeleton placeholder without external dependencies.
class SkeletonBox extends StatefulWidget {
  final double? width;
  final double height;
  final double borderRadius;
  final bool darkTheme;

  const SkeletonBox({
    super.key,
    this.width,
    required this.height,
    this.borderRadius = 10,
    this.darkTheme = false,
  });

  @override
  State<SkeletonBox> createState() => _SkeletonBoxState();
}

class _SkeletonBoxState extends State<SkeletonBox>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final baseColor = widget.darkTheme
        ? Colors.white.withValues(alpha: 0.12)
        : AppColors.ivoryCard;
    final highlightColor = widget.darkTheme
        ? AppColors.gold.withValues(alpha: 0.28)
        : const Color(0xFFE9E2D0);

    return AnimatedBuilder(
      animation: _controller,
      builder: (_, __) {
        final slide = (_controller.value * 2) - 1; // -1.0 .. 1.0
        return Container(
          width: widget.width,
          height: widget.height,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(widget.borderRadius),
            gradient: LinearGradient(
              begin: Alignment(-1.0 + slide, 0),
              end: Alignment(1.0 + slide, 0),
              colors: [baseColor, highlightColor, baseColor],
            ),
          ),
        );
      },
    );
  }
}

/// Skeleton layout matching the Home screen Today Shloka card & Quick Tiles.
class HomeSkeletonView extends StatelessWidget {
  const HomeSkeletonView({super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(24),
              border: Border.all(color: AppColors.borderIvory),
            ),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    SkeletonBox(width: 140, height: 18, borderRadius: 8),
                    SkeletonBox(width: 72, height: 24, borderRadius: 12),
                  ],
                ),
                SizedBox(height: 20),
                Center(
                    child:
                        SkeletonBox(width: 240, height: 20, borderRadius: 8)),
                SizedBox(height: 10),
                Center(
                    child:
                        SkeletonBox(width: 200, height: 20, borderRadius: 8)),
                SizedBox(height: 18),
                SkeletonBox(height: 14, borderRadius: 6),
                SizedBox(height: 8),
                SkeletonBox(width: 220, height: 14, borderRadius: 6),
                SizedBox(height: 18),
                Row(
                  children: [
                    Expanded(
                        child: SkeletonBox(height: 44, borderRadius: 22)),
                    SizedBox(width: 8),
                    Expanded(
                        child: SkeletonBox(height: 44, borderRadius: 12)),
                    SizedBox(width: 8),
                    Expanded(
                        child: SkeletonBox(height: 44, borderRadius: 12)),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          const Row(
            children: [
              Expanded(child: SkeletonBox(height: 78, borderRadius: 16)),
              SizedBox(width: 8),
              Expanded(child: SkeletonBox(height: 78, borderRadius: 16)),
              SizedBox(width: 8),
              Expanded(child: SkeletonBox(height: 78, borderRadius: 16)),
            ],
          ),
          const SizedBox(height: 16),
          const SkeletonBox(height: 72, borderRadius: 18),
        ],
      ),
    );
  }
}

/// Skeleton chat bubble for Ask Gita while loading a response.
class ChatSkeletonBubble extends StatelessWidget {
  const ChatSkeletonBubble({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.borderIvory),
      ),
      child: const Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SkeletonBox(width: 150, height: 14, borderRadius: 6),
          SizedBox(height: 10),
          SkeletonBox(height: 14, borderRadius: 6),
          SizedBox(height: 8),
          SkeletonBox(width: 220, height: 14, borderRadius: 6),
          SizedBox(height: 12),
          SkeletonBox(width: 180, height: 12, borderRadius: 6),
        ],
      ),
    );
  }
}
