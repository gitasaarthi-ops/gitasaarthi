import 'package:flutter/material.dart';
import '../core/theme/app_colors.dart';
import 'home/today_tab.dart';
import 'chapters/chapters_screen.dart';
import 'temples/temples_pooja_screen.dart';
import 'ask_gita/ask_gita_screen.dart';
import 'admin/admin_portal_screen.dart';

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
      const ChaptersScreen(),
      const TemplesPoojaScreen(),
      const AskGitaScreen(),
      const AdminPortalScreen(),
    ];

    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: screens,
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: _onTabChange,
        backgroundColor: Colors.white,
        elevation: 4,
        indicatorColor: AppColors.emeraldLight,
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home, color: AppColors.emeraldDark),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.menu_book_outlined),
            selectedIcon: Icon(Icons.menu_book, color: AppColors.emeraldDark),
            label: 'Chapters',
          ),
          NavigationDestination(
            icon: Icon(Icons.temple_hindu_outlined),
            selectedIcon: Icon(Icons.temple_hindu, color: AppColors.goldDark),
            label: 'Darshan',
          ),
          NavigationDestination(
            icon: Icon(Icons.auto_awesome_outlined),
            selectedIcon: Icon(Icons.auto_awesome, color: AppColors.goldDark),
            label: 'Ask Gita',
          ),
          NavigationDestination(
            icon: Icon(Icons.shield_outlined),
            selectedIcon: Icon(Icons.shield, color: AppColors.emeraldDark),
            label: 'Admin',
          ),
        ],
      ),
    );
  }
}
