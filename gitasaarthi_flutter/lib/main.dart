import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'core/theme/app_theme.dart';
import 'screens/splash/splash_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  // Initialize AdMob SDK on mobile platforms (safe in tests/web)
  if (!kIsWeb &&
      (defaultTargetPlatform == TargetPlatform.android ||
          defaultTargetPlatform == TargetPlatform.iOS)) {
    try {
      MobileAds.instance.initialize();
    } catch (e) {
      debugPrint('[MobileAds] Init skipped: $e');
    }
  }
  runApp(
    const ProviderScope(
      child: GitaSaarthiApp(),
    ),
  );
}

class GitaSaarthiApp extends StatelessWidget {
  const GitaSaarthiApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'GitaSaarthi | Daily Mind Management & Wisdom App',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      home: const SplashScreen(),
    );
  }
}
