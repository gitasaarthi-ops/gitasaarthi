import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../core/theme/app_colors.dart';
import '../../models/temple_pooja_model.dart';
import '../../widgets/promotional_banner_widget.dart';
import '../../widgets/admob_banner_widget.dart';

class TemplesPoojaScreen extends StatefulWidget {
  const TemplesPoojaScreen({super.key});

  @override
  State<TemplesPoojaScreen> createState() => _TemplesPoojaScreenState();
}

class _TemplesPoojaScreenState extends State<TemplesPoojaScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  final List<TempleModel> _temples = [
    TempleModel(
      id: 'tirupati_balaji',
      nameEn: 'Sri Venkateswara Swamy Temple',
      nameTe: 'శ్రీ వేంకటేశ్వర స్వామి దేవస్థానం, తిరుమల',
      nameHi: 'श्री वेंकटेश्वर स्वामी मंदिर, तिरुमला',
      deity: 'Lord Venkateswara (Balaji)',
      location: 'Tirumala, Tirupati',
      state: 'Andhra Pradesh',
      darshanTimings: '03:00 AM - 11:30 PM (Daily)',
      imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
      descriptionEn: 'The sacred hill shrine of Kaliyuga Vaikuntam, fulfilling prayers of millions.',
      isFeatured: true,
    ),
    TempleModel(
      id: 'varanasi_kashi_vishwanath',
      nameEn: 'Kashi Vishwanath Temple',
      nameTe: 'కాశీ విశ్వనాథ దేవాలయం, వారణాసి',
      nameHi: 'काशी विश्वनाथ मंदिर, वाराणसी',
      deity: 'Lord Shiva (Vishwanatha)',
      location: 'Varanasi',
      state: 'Uttar Pradesh',
      darshanTimings: '02:30 AM - 11:00 PM',
      imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80',
      descriptionEn: 'The golden abode of Lord Shiva along the sacred river Ganga in Varanasi.',
      isFeatured: true,
    ),
  ];

  final List<PoojaServiceModel> _poojas = [
    PoojaServiceModel(
      id: 'tirupati_kalyanotsavam',
      templeId: 'tirupati_balaji',
      titleEn: 'Sri Srinivasa Kalyanotsavam Seva',
      titleTe: 'శ్రీ శ్రీనివాస కళ్యాణోత్సవ సేవ',
      duration: '2 Hours',
      priceInr: 1001.0,
      significanceEn: 'Divine wedding celebration of Lord Venkateswara and Goddess Padmavathi.',
      imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80',
    ),
    PoojaServiceModel(
      id: 'kashi_rudrabhishekam',
      templeId: 'varanasi_kashi_vishwanath',
      titleEn: 'Maha Rudrabhishekam with Ganga Jal',
      titleTe: 'పవిత్ర గంగాజల మహారుద్రాభిషేకం',
      duration: '1.5 Hours',
      priceInr: 501.0,
      significanceEn: 'Chanting of Sri Rudram with holy Ganga water and bilva patra.',
      imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=600&q=80',
    ),
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.scaffoldBg,
      appBar: AppBar(
        backgroundColor: AppColors.emeraldDark,
        elevation: 0,
        title: const Text(
          'Darshan & Pooja Sevas',
          style: TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.bold,
            fontFamily: 'serif',
          ),
        ),
        bottom: TabBar(
          controller: _tabController,
          indicatorColor: AppColors.goldPrimary,
          indicatorWeight: 3,
          labelColor: AppColors.goldLight,
          unselectedLabelColor: Colors.white70,
          tabs: const [
            Tab(text: 'Pilgrim Temples', icon: Icon(LucideIcons.landmark, size: 18)),
            Tab(text: 'Pooja Bookings', icon: Icon(LucideIcons.sparkles, size: 18)),
          ],
        ),
      ),
      body: Column(
        children: [
          // Dynamic Promotional Banner (Placed by Ads Admin)
          const PromotionalBannerWidget(placement: 'pooja_banner'),

          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                // Tab 1: Temples List
                ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _temples.length,
                  itemBuilder: (context, index) {
                    final temple = _temples[index];
                    return Card(
                      margin: const EdgeInsets.only(bottom: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                      elevation: 2,
                      clipBehavior: Clip.antiAlias,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Image.network(
                            temple.imageUrl,
                            height: 160,
                            width: double.infinity,
                            fit: BoxFit.cover,
                          ),
                          Padding(
                            padding: const EdgeInsets.all(14),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.between,
                                  children: [
                                    Text(
                                      temple.deity,
                                      style: const TextStyle(
                                        color: AppColors.goldDark,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 11,
                                      ),
                                    ),
                                    const Text(
                                      'Verified Darshan',
                                      style: TextStyle(
                                        color: AppColors.emeraldDark,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 10,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  temple.nameEn,
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                    fontFamily: 'serif',
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  temple.nameTe,
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: Colors.grey.shade700,
                                  ),
                                ),
                                const SizedBox(height: 8),
                                Row(
                                  children: [
                                    const Icon(LucideIcons.clock, size: 14, color: AppColors.emeraldDark),
                                    const SizedBox(width: 4),
                                    Text(
                                      temple.darshanTimings,
                                      style: const TextStyle(fontSize: 11, color: Color(0xFF374151)),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),

                // Tab 2: Pooja Bookings
                ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _poojas.length,
                  itemBuilder: (context, index) {
                    final pooja = _poojas[index];
                    return Card(
                      margin: const EdgeInsets.only(bottom: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                      elevation: 1,
                      child: Padding(
                        padding: const EdgeInsets.all(12),
                        child: Row(
                          children: [
                            if (pooja.imageUrl != null)
                              ClipRRect(
                                borderRadius: BorderRadius.circular(10),
                                child: Image.network(
                                  pooja.imageUrl!,
                                  width: 72,
                                  height: 72,
                                  fit: BoxFit.cover,
                                ),
                              ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    pooja.titleEn,
                                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                  ),
                                  Text(
                                    pooja.titleTe,
                                    style: TextStyle(fontSize: 11, color: Colors.grey.shade600),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    'Duration: ${pooja.duration}',
                                    style: const TextStyle(fontSize: 10, color: Color(0xFF6B7280)),
                                  ),
                                ],
                              ),
                            ),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                Text(
                                  '₹${pooja.priceInr.toStringAsFixed(0)}',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.emeraldDark,
                                    fontSize: 14,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                ElevatedButton(
                                  onPressed: () {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(
                                        content: Text('Pooja Booked: ${pooja.titleEn}'),
                                        backgroundColor: AppColors.emeraldDark,
                                      ),
                                    );
                                  },
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: AppColors.emeraldDark,
                                    foregroundColor: Colors.white,
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                    minimumSize: const Size(60, 28),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                                  ),
                                  child: const Text('Book', style: TextStyle(fontSize: 11)),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ],
            ),
          ),

          // Google AdMob Standard Bottom Banner
          const AdMobBannerWidget(),
        ],
      ),
    );
  }
}
