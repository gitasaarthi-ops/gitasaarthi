import 'package:flutter/material.dart';
import '../core/theme/app_colors.dart';
import 'ask_gita/ask_gita_screen.dart';
import 'chapters/chapters_screen.dart';
import 'home/today_tab.dart';
import 'journey/journey_screen.dart';

class MainShellScreen extends StatefulWidget {
  const MainShellScreen({super.key});

  @override
  State<MainShellScreen> createState() => _MainShellScreenState();
}

class _MainShellScreenState extends State<MainShellScreen> {
  int _currentIndex = 0;

  void _onTabChange(int index) {
    setState(() => _currentIndex = index);
  }

  @override
  Widget build(BuildContext context) {
    final screens = [
      TodayTab(onNavigateTab: _onTabChange),
      JourneyScreen(onNavigateTab: _onTabChange),
      const ChaptersScreen(),
      const AskGitaScreen(),
    ];

    return Scaffold(
      backgroundColor: AppColors.ivory,
      body: IndexedStack(
        index: _currentIndex,
        children: screens,
      ),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          border: Border(
            top: BorderSide(color: AppColors.borderIvory, width: 1),
          ),
        ),
        child: NavigationBar(
          selectedIndex: _currentIndex,
          onDestinationSelected: _onTabChange,
          backgroundColor: Colors.white,
          elevation: 0,
          indicatorColor: AppColors.emeraldLight,
          destinations: const [
            NavigationDestination(
              icon: Icon(Icons.home_outlined),
              selectedIcon: Icon(Icons.home, color: AppColors.emeraldDark),
              label: 'Today',
            ),
            NavigationDestination(
              icon: Icon(Icons.route_outlined),
              selectedIcon: Icon(Icons.route, color: AppColors.emeraldDark),
              label: 'Journey',
            ),
            NavigationDestination(
              icon: Icon(Icons.menu_book_outlined),
              selectedIcon: Icon(Icons.menu_book, color: AppColors.emeraldDark),
              label: 'Chapters',
            ),
            NavigationDestination(
              icon: Icon(Icons.chat_bubble_outline),
              selectedIcon:
                  Icon(Icons.chat_bubble, color: AppColors.emeraldDark),
              label: 'Ask Gita',
            ),
          ],
        ),
      ),
    );
  }
}
