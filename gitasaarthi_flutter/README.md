# GitaSaarthi Flutter App

The cross-platform Flutter edition of **GitaSaarthi | Daily Mind Management & Wisdom App** (Android, iOS & Web).

## Features Implemented

1. **Daily Mind Management & Shlokas (`lib/screens/home/today_tab.dart`)**:
   - Daily Brahma Muhurta Shloka with Sanskrit text, Telugu translation, word-by-word Anvaya, and modern psychological application.
   - Interactive human voice chanting audio playback button.
   - Emotional mood filter tags (Anxiety, Anger, Duty, Peace).

2. **18 Chapters of Bhagavad Gita (`lib/screens/chapters/chapters_screen.dart`)**:
   - Complete directory of all 18 chapters with English & Telugu names and shloka counts.

3. **Ask Gita AI Counselor (`lib/screens/ask_gita/ask_gita_screen.dart`)**:
   - Empathetic spiritual conversational interface with quick prompt chips for career anxiety, burnout, relationships, and mind control.

4. **Devotional Seva Store (`lib/screens/store/store_screen.dart`)**:
   - Devotional offerings catalog with category filters (Holy Books, Japa Malas, Brass Idols, Dhoop, Meditation Mats).
   - Real-time stock status (In Stock vs Sold Out).
   - Discount badges, live prices, add-to-cart, and checkout sheet.
   - 1-click shortcut to edit any product in the Admin Portal.

5. **Store Admin Portal (`lib/screens/admin/admin_portal_screen.dart`)**:
   - Passcode protection (`108` or 1-click admin unlock).
   - **Picture Upload**: Direct photo selection from phone gallery/camera converted to Base64.
   - **Rates (MRP & Seva Price)**: Fully editable with automatic discount calculation.
   - **Manual Discount Slider & Presets**: Slider from 0% to 90%, plus quick 10%, 25%, 33%, 50% chips.
   - **Stock Availability**: 1-click toggle between *In Stock* and *Out of Stock*.
   - **View Modes**: Switch between Cards View and Table View.

---

## How to Run This Flutter App

### 1. Prerequisites
- Download and install the Flutter SDK from [https://flutter.dev](https://flutter.dev).
- Add the `flutter/bin` folder to your system environment `PATH`.

### 2. Verify Setup
```bash
flutter doctor
```

### 3. Navigate & Fetch Packages
```bash
cd gitasaarthi_flutter
flutter pub get
```

### 4. Run the App
```bash
# Run on Chrome / Web
flutter run -d chrome

# Run on connected Android device or emulator
flutter run -d android
```

### 5. Build for Production
```bash
# Build Android APK
flutter build apk --release

# Build Android App Bundle (AAB) for Google Play Store
flutter build appbundle --release
```
