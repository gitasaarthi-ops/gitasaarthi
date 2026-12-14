import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:share_plus/share_plus.dart';
import '../core/theme/app_colors.dart';
import '../models/shloka_model.dart';
import '../providers/shloka_provider.dart';

/// 9:16 gold-on-dark-green devotional poster rendered offscreen or in preview
/// and exported as a PNG via RepaintBoundary.
class SharePosterCard extends StatelessWidget {
  final Shloka shloka;
  final AppLanguage language;

  const SharePosterCard({
    super.key,
    required this.shloka,
    required this.language,
  });

  @override
  Widget build(BuildContext context) {
    final meaningLine = language == AppLanguage.telugu
        ? shloka.teluguMeaning
        : shloka.englishMeaning;

    return AspectRatio(
      aspectRatio: 9 / 16,
      child: Container(
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              Color(0xFF143A2C),
              Color(0xFF0F2E22),
              Color(0xFF0A2218),
            ],
          ),
          borderRadius: BorderRadius.circular(20),
        ),
        padding: const EdgeInsets.all(14),
        child: Container(
          decoration: BoxDecoration(
            border: Border.all(
              color: const Color(0xFFE8C97A).withValues(alpha: 0.45),
              width: 1.2,
            ),
            borderRadius: BorderRadius.circular(14),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 20),
          child: Column(
            children: [
              // Top devotional emblem
              const Icon(
                Icons.spa_outlined,
                color: Color(0xFFE8C97A),
                size: 34,
              ),
              const SizedBox(height: 6),
              Container(
                width: 90,
                height: 1,
                color: const Color(0xFFE8C97A).withValues(alpha: 0.5),
              ),
              const SizedBox(height: 10),
              Text(
                'GitaSaarthi • Chapter ${shloka.chapter} • Verse ${shloka.verse}',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  color: Color(0xFFE8C97A),
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  letterSpacing: 0.6,
                ),
              ),
              const Spacer(),
              // Sanskrit Devanagari
              Text(
                shloka.sanskrit,
                textAlign: TextAlign.center,
                maxLines: 4,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontFamily: 'serif',
                  color: Color(0xFFE8C97A),
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  height: 1.55,
                ),
              ),
              const SizedBox(height: 10),
              // Transliteration
              Text(
                shloka.transliteration,
                textAlign: TextAlign.center,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  color: Colors.white70,
                  fontSize: 10.5,
                  fontStyle: FontStyle.italic,
                  height: 1.4,
                ),
              ),
              const SizedBox(height: 12),
              // 1-line meaning in selected language
              Text(
                meaningLine,
                textAlign: TextAlign.center,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 12,
                  fontWeight: FontWeight.w500,
                  height: 1.45,
                ),
              ),
              const Spacer(),
              // Takeaway box: Life Lesson + 1-Minute Action
              Container(
                width: double.infinity,
                padding:
                    const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
                decoration: BoxDecoration(
                  color: const Color(0xFF174030),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: const Color(0xFFE8C97A).withValues(alpha: 0.55),
                  ),
                ),
                child: Column(
                  children: [
                    _PosterPill(label: 'Life Lesson'),
                    const SizedBox(height: 6),
                    Text(
                      shloka.shortLesson.isNotEmpty
                          ? shloka.shortLesson
                          : shloka.lifeLesson,
                      textAlign: TextAlign.center,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Container(
                        height: 1,
                        width: 120,
                        color: const Color(0xFFE8C97A).withValues(alpha: 0.4),
                      ),
                    ),
                    _PosterPill(label: '1-Minute Action'),
                    const SizedBox(height: 6),
                    Text(
                      shloka.dailyAction,
                      textAlign: TextAlign.center,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 12,
                        height: 1.35,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),
              // Footer brand
              const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.spa, color: Color(0xFFE8C97A), size: 16),
                  SizedBox(width: 6),
                  Text(
                    'GitaSaarthi',
                    style: TextStyle(
                      fontFamily: 'serif',
                      color: Color(0xFFE8C97A),
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 3),
              const Text(
                'One Shloka • One Insight • A Better You.',
                style: TextStyle(
                  color: Colors.white70,
                  fontSize: 9.5,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PosterPill extends StatelessWidget {
  final String label;
  const _PosterPill({required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
      decoration: BoxDecoration(
        color: const Color(0xFFE8C97A),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        label,
        style: const TextStyle(
          color: Color(0xFF0F2E22),
          fontSize: 10,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }
}

/// Shows a preview modal of the 9:16 poster and exports it as a PNG image.
Future<void> showSharePosterSheet(
  BuildContext context,
  Shloka shloka,
  AppLanguage language,
) async {
  final boundaryKey = GlobalKey();

  await showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: AppColors.ivory,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
    ),
    builder: (ctx) {
      bool exporting = false;
      return StatefulBuilder(
        builder: (ctx, setSheetState) {
          Future<void> exportAndShare() async {
            setSheetState(() => exporting = true);
            try {
              final boundary = boundaryKey.currentContext?.findRenderObject()
                  as RenderRepaintBoundary?;
              if (boundary != null) {
                final image = await boundary.toImage(pixelRatio: 3.0);
                final byteData =
                    await image.toByteData(format: ui.ImageByteFormat.png);
                if (byteData != null) {
                  final bytes = byteData.buffer.asUint8List();
                  await Share.shareXFiles(
                    [
                      XFile.fromData(
                        bytes,
                        mimeType: 'image/png',
                        name:
                            'gitasaarthi_bg_${shloka.chapter}_${shloka.verse}.png',
                      ),
                    ],
                    text:
                        'Bhagavad Gita ${shloka.chapter}.${shloka.verse} — ${shloka.shortLesson}',
                  );
                  if (ctx.mounted) Navigator.of(ctx).pop();
                  return;
                }
              }
            } catch (_) {
              // Fallback to text share if image capture is unavailable
              await Share.share(
                'Bhagavad Gita ${shloka.chapter}.${shloka.verse}\n\n${shloka.sanskrit}\n\n${shloka.lifeLesson}\n\n— GitaSaarthi',
              );
            } finally {
              if (ctx.mounted) setSheetState(() => exporting = false);
            }
          }

          return SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 36,
                    height: 4,
                    decoration: BoxDecoration(
                      color: AppColors.borderIvory,
                      borderRadius: BorderRadius.circular(4),
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Share Devotional Poster',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: AppColors.emeraldDark,
                    ),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    height: 360,
                    child: RepaintBoundary(
                      key: boundaryKey,
                      child: SharePosterCard(
                        shloka: shloka,
                        language: language,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.emeraldDark,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                      ),
                      onPressed: exporting ? null : exportAndShare,
                      icon: exporting
                          ? const SizedBox(
                              width: 16,
                              height: 16,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Icon(Icons.share),
                      label: Text(
                        exporting ? 'Preparing Image...' : 'Share Image Poster',
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      );
    },
  );
}
