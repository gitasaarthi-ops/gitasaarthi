import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:timezone/data/latest_all.dart' as tz;
import 'package:timezone/timezone.dart' as tz;

class NotificationService {
  static final FlutterLocalNotificationsPlugin _plugin =
      FlutterLocalNotificationsPlugin();
  static const _kScheduledOnceKey = 'gs_notifications_scheduled_v1';

  /// Zero-Touch: Call ONCE on app startup. Schedules 7 AM & 8 PM daily local reminders.
  /// If permission is denied or platform is Web, fails silently without affecting the app.
  static Future<void> setupAutoNotifications() async {
    if (kIsWeb) return;

    try {
      final prefs = await SharedPreferences.getInstance();
      if (prefs.getBool(_kScheduledOnceKey) == true) return;

      tz.initializeTimeZones();

      const androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
      const darwinInit = DarwinInitializationSettings();
      const initSettings = InitializationSettings(
        android: androidInit,
        iOS: darwinInit,
      );

      await _plugin.initialize(initSettings);

      // Request Android 13+ notification permission if available; ignore if denied.
      final androidImpl =
          _plugin.resolvePlatformSpecificImplementation<
              AndroidFlutterLocalNotificationsPlugin>();
      await androidImpl?.requestNotificationsPermission();

      await _scheduleDaily(
        id: 101,
        hour: 7,
        minute: 0,
        title: "Today's Shloka is ready",
        body: 'Open for 1 minute of Gita wisdom and clarity.',
      );

      await _scheduleDaily(
        id: 102,
        hour: 20,
        minute: 0,
        title: 'Evening Release',
        body: "Leave today's worry with Krishna and rest in peace.",
      );

      await prefs.setBool(_kScheduledOnceKey, true);
    } catch (e) {
      debugPrint('[NotificationService] Skipped scheduling: $e');
    }
  }

  static Future<void> _scheduleDaily({
    required int id,
    required int hour,
    required int minute,
    required String title,
    required String body,
  }) async {
    final now = tz.TZDateTime.now(tz.local);
    var scheduled =
        tz.TZDateTime(tz.local, now.year, now.month, now.day, hour, minute);
    if (scheduled.isBefore(now)) {
      scheduled = scheduled.add(const Duration(days: 1));
    }

    const details = NotificationDetails(
      android: AndroidNotificationDetails(
        'gitasaarthi_daily',
        'Daily Gita Reminders',
        channelDescription: 'Morning Shloka and Evening Release reminders',
        importance: Importance.defaultImportance,
        priority: Priority.defaultPriority,
      ),
      iOS: DarwinNotificationDetails(),
    );

    await _plugin.zonedSchedule(
      id,
      title,
      body,
      scheduled,
      details,
      androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
      uiLocalNotificationDateInterpretation:
          UILocalNotificationDateInterpretation.absoluteTime,
      matchDateTimeComponents: DateTimeComponents.time,
    );
  }
}
