import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:share_plus/share_plus.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/theme/app_colors.dart';
import '../../providers/shloka_provider.dart';
import '../../services/notification_service.dart';

class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  bool _notificationsEnabled = true;

  @override
  void initState() {
    super.initState();
    _loadPrefs();
  }

  Future<void> _loadPrefs() async {
    final prefs = await SharedPreferences.getInstance();
    if (!mounted) return;
    setState(() {
      _notificationsEnabled = prefs.getBool('gs_notifications_enabled') ?? true;
    });
  }

  Future<void> _toggleNotifications(bool value) async {
    setState(() => _notificationsEnabled = value);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('gs_notifications_enabled', value);
    if (value) {
      await NotificationService.setupAutoNotifications();
    }
  }

  String _languageLabel(AppLanguage lang) {
    switch (lang) {
      case AppLanguage.telugu:
        return 'తెలుగు (Telugu)';
      case AppLanguage.hindi:
        return 'हिन्दी (Hindi)';
      case AppLanguage.english:
        return 'English';
    }
  }

  void _editName() {
    final current = ref.read(journeyProvider).userName;
    final controller =
        TextEditingController(text: current == 'Seeker' ? '' : current);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.ivory,
        title: const Text('Your Name'),
        content: TextField(
          controller: controller,
          textCapitalization: TextCapitalization.words,
          autofocus: true,
          decoration: const InputDecoration(
            hintText: 'Enter your name',
            border: OutlineInputBorder(),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Cancel'),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.emeraldDark,
            ),
            onPressed: () {
              ref.read(journeyProvider.notifier).setUserName(controller.text);
              Navigator.of(ctx).pop();
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  void _pickLanguage() {
    final current = ref.read(journeyProvider).language;
    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.ivory,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Choose Language',
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.bold,
                color: AppColors.emeraldDark,
              ),
            ),
            const SizedBox(height: 12),
            ...AppLanguage.values.map((lang) {
              final selected = lang == current;
              return ListTile(
                title: Text(_languageLabel(lang)),
                trailing: selected
                    ? const Icon(Icons.check_circle,
                        color: AppColors.emeraldDark)
                    : null,
                onTap: () {
                  ref.read(journeyProvider.notifier).setLanguage(lang);
                  Navigator.of(ctx).pop();
                },
              );
            }),
          ],
        ),
      ),
    );
  }

  void _showPrivacyDialog() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.ivory,
        title: const Text('Privacy Policy'),
        content: const Text(
          'Gita Saarthi stores your reading progress, bookmarks, and evening reflections privately on your device. No login or personal account is required. AdMob may use device advertising identifiers to display non-intrusive banner ads.',
          style: TextStyle(fontSize: 13, height: 1.5),
        ),
        actions: [
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.emeraldDark,
            ),
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final journey = ref.watch(journeyProvider);
    final language = journey.language;

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        iconTheme: const IconThemeData(color: AppColors.emeraldDark),
        title: const Text(
          'Settings',
          style: TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 18,
            color: AppColors.emeraldDark,
          ),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppColors.borderIvory),
            ),
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.person_outline,
                      color: AppColors.emeraldDark),
                  title: const Text('Your Name'),
                  subtitle: Text(journey.userName),
                  trailing: const Icon(Icons.edit_outlined, size: 18),
                  onTap: _editName,
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.translate,
                      color: AppColors.emeraldDark),
                  title: const Text('Language'),
                  subtitle: Text(_languageLabel(language)),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: _pickLanguage,
                ),
                const Divider(height: 1),
                SwitchListTile(
                  secondary: const Icon(Icons.notifications_outlined,
                      color: AppColors.emeraldDark),
                  title: const Text('Daily Notifications'),
                  subtitle: const Text('Morning 7:00 AM & Evening 8:00 PM'),
                  activeTrackColor: AppColors.emeraldDark,
                  value: _notificationsEnabled,
                  onChanged: _toggleNotifications,
                ),
                const Divider(height: 1),
                const ListTile(
                  leading: Icon(Icons.wb_sunny_outlined,
                      color: AppColors.goldDark),
                  title: Text('Morning Shloka Time'),
                  trailing: Text(
                    '7:00 AM',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: AppColors.textMuted,
                    ),
                  ),
                ),
                const Divider(height: 1),
                const ListTile(
                  leading: Icon(Icons.nightlight_outlined,
                      color: AppColors.goldDark),
                  title: Text('Evening Reflection Time'),
                  trailing: Text(
                    '8:00 PM',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: AppColors.textMuted,
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppColors.borderIvory),
            ),
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.person_outline,
                      color: AppColors.emeraldDark),
                  title: const Text('Your Name'),
                  subtitle: Text(journey.userName),
                  trailing: const Icon(Icons.edit_outlined, size: 18),
                  onTap: _editName,
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.share_outlined,
                      color: AppColors.emeraldDark),
                  title: const Text('Share Gita Saarthi'),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () {
                    Share.share(
                      'Gita Saarthi — Visual Gita, 1 Shloka at a Time. 700+ Shlokas in 234 Days, 100% Offline.',
                    );
                  },
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.privacy_tip_outlined,
                      color: AppColors.emeraldDark),
                  title: const Text('Privacy Policy'),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: _showPrivacyDialog,
                ),
                const Divider(height: 1),
                const ListTile(
                  leading: Icon(Icons.info_outline,
                      color: AppColors.textMuted),
                  title: Text('About'),
                  trailing: Text(
                    'Version 1.0',
                    style: TextStyle(color: AppColors.textMuted),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
