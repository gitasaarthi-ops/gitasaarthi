import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../core/theme/app_colors.dart';
import '../../models/product_model.dart';
import '../../providers/cart_provider.dart';
import '../../providers/product_admin_provider.dart';

class DevotionalStoreScreen extends ConsumerStatefulWidget {
  final Function(int) onNavigateTab;

  const DevotionalStoreScreen({super.key, required this.onNavigateTab});

  @override
  ConsumerState<DevotionalStoreScreen> createState() => _DevotionalStoreScreenState();
}

class _DevotionalStoreScreenState extends ConsumerState<DevotionalStoreScreen> {
  String _selectedCategory = 'all';

  final categories = const [
    {'id': 'all', 'label': 'All Items', 'labelTe': 'అన్నీ'},
    {'id': 'books', 'label': 'Holy Books', 'labelTe': 'గ్రంథాలు'},
    {'id': 'japa_malas', 'label': 'Japa Malas', 'labelTe': 'జపమాలలు'},
    {'id': 'puja_brass', 'label': 'Brass & Puja', 'labelTe': 'పూజా పాత్రలు'},
    {'id': 'incense_fragrance', 'label': 'Dhoop & Scent', 'labelTe': 'ధూపం'},
    {'id': 'dhyana_meditation', 'label': 'Mats', 'labelTe': 'ఆసనాలు'},
  ];

  void _showProductDetails(DevotionalProduct product) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppColors.ivory,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => _ProductDetailModal(
        product: product,
        onEditInAdmin: () {
          Navigator.pop(ctx);
          widget.onNavigateTab(4); // Switch to Admin Tab
        },
      ),
    );
  }

  void _showCartSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppColors.ivory,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => const _CartSheet(),
    );
  }

  @override
  Widget build(BuildContext context) {
    final products = ref.watch(adminProductsProvider);
    final cart = ref.watch(cartProvider);
    final totalItems = ref.watch(cartProvider.notifier).totalItems;
    final subtotal = ref.watch(cartProvider.notifier).subtotal;

    final filtered = products.where((p) {
      return _selectedCategory == 'all' || p.category == _selectedCategory;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        title: const Text(
          'Devotional Seva Store',
          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: AppColors.emeraldDark),
        ),
        actions: [
          Stack(
            children: [
              IconButton(
                icon: const Icon(LucideIcons.shoppingBag, color: AppColors.emeraldDark),
                onPressed: _showCartSheet,
              ),
              if (totalItems > 0)
                Positioned(
                  right: 8,
                  top: 8,
                  child: Container(
                    padding: const EdgeInsets.all(4),
                    decoration: const BoxDecoration(color: AppColors.gold, shape: BoxShape.circle),
                    child: Text(
                      '$totalItems',
                      style: const TextStyle(color: AppColors.emeraldDark, fontSize: 10, fontWeight: FontWeight.bold),
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
      body: Stack(
        children: [
          SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Hero Banner
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [AppColors.emeraldDark, AppColors.emeraldMedium],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: const Text('భక్తి భాండాగారం', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                          ),
                          TextButton.icon(
                            style: TextButton.styleFrom(
                              backgroundColor: AppColors.ivoryCard,
                              foregroundColor: AppColors.goldDark,
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            ),
                            icon: const Icon(LucideIcons.shield, size: 14),
                            label: const Text('Admin Portal', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                            onPressed: () => widget.onNavigateTab(4),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      const Text(
                        'Sacred Essentials for Daily Sadhana',
                        style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        'Vedic Scriptures, Vrindavan Tulsi Japa Malas & Pure Puja Idols',
                        style: TextStyle(color: Colors.white70, fontSize: 12),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),

                // Category Chips
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: categories.map((cat) {
                      final isSelected = _selectedCategory == cat['id'];
                      return Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ChoiceChip(
                          label: Text(cat['label']!),
                          selected: isSelected,
                          selectedColor: AppColors.emeraldDark,
                          labelStyle: TextStyle(
                            color: isSelected ? Colors.white : AppColors.charcoal,
                            fontWeight: FontWeight.bold,
                            fontSize: 12,
                          ),
                          onSelected: (_) => setState(() => _selectedCategory = cat['id']!),
                        ),
                      );
                    }).toList(),
                  ),
                ),
                const SizedBox(height: 16),

                // Products 2-Column Grid
                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    childAspectRatio: 0.68,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                  ),
                  itemCount: filtered.length,
                  itemBuilder: (ctx, i) {
                    final prod = filtered[i];
                    return _ProductCard(
                      product: prod,
                      onTap: () => _showProductDetails(prod),
                      onQuickAdd: () {
                        ref.read(cartProvider.notifier).addToCart(prod, 1);
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text('Added ${prod.name} to Sacred Cart!'),
                            backgroundColor: AppColors.emeraldDark,
                            duration: const Duration(milliseconds: 1200),
                          ),
                        );
                      },
                      onEdit: () => widget.onNavigateTab(4),
                    );
                  },
                ),
                const SizedBox(height: 90),
              ],
            ),
          ),

          // Floating Cart Bar
          if (totalItems > 0)
            Positioned(
              bottom: 16,
              left: 16,
              right: 16,
              child: InkWell(
                onTap: _showCartSheet,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(colors: [AppColors.emeraldDark, AppColors.emeraldMedium]),
                    borderRadius: BorderRadius.circular(20),
                    boxShadow: [
                      BoxShadow(color: Colors.black.withOpacity(0.2), blurRadius: 10, offset: const Offset(0, 4)),
                    ],
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(6),
                            decoration: const BoxDecoration(color: AppColors.gold, shape: BoxShape.circle),
                            child: Text('$totalItems', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: AppColors.emeraldDark)),
                          ),
                          const SizedBox(width: 12),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Text('View Sacred Cart', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13)),
                              Text('Total: ₹${subtotal.toStringAsFixed(0)}', style: const TextStyle(color: Colors.white70, fontSize: 11)),
                            ],
                          ),
                        ],
                      ),
                      const Row(
                        children: [
                          Text('Checkout', style: TextStyle(color: AppColors.gold, fontWeight: FontWeight.bold)),
                          SizedBox(width: 4),
                          Icon(LucideIcons.arrowRight, color: AppColors.gold, size: 16),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _ProductCard extends StatelessWidget {
  final DevotionalProduct product;
  final VoidCallback onTap;
  final VoidCallback onQuickAdd;
  final VoidCallback onEdit;

  const _ProductCard({
    required this.product,
    required this.onTap,
    required this.onQuickAdd,
    required this.onEdit,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Badge & Edit
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  if (product.discountPercent > 0)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: AppColors.goldLight,
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text('${product.discountPercent}% OFF', style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: AppColors.goldDark)),
                    )
                  else
                    const SizedBox.shrink(),
                  InkWell(
                    onTap: onEdit,
                    child: Container(
                      padding: const EdgeInsets.all(3),
                      decoration: BoxDecoration(color: Colors.grey.shade100, shape: BoxShape.circle),
                      child: const Icon(LucideIcons.edit3, size: 12, color: AppColors.goldDark),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 6),

              // Image Thumbnail
              Expanded(
                child: Center(
                  child: product.imageUrl != null
                      ? ClipRRect(
                          borderRadius: BorderRadius.circular(12),
                          child: Image.memory(
                            base64Decode(product.imageUrl!.split(',').last),
                            fit: BoxFit.cover,
                          ),
                        )
                      : Container(
                          width: 60,
                          height: 60,
                          decoration: BoxDecoration(
                            color: AppColors.ivoryCard,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: const Icon(LucideIcons.sparkles, color: AppColors.gold, size: 28),
                        ),
                ),
              ),
              const SizedBox(height: 6),

              Text(product.name, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
              Text(product.nameTe, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: AppColors.emeraldDark, fontSize: 10)),
              const Spacer(),

              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('₹${product.discountPrice.toStringAsFixed(0)}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: AppColors.emeraldDark)),
                      Text('₹${product.price.toStringAsFixed(0)}', style: const TextStyle(fontSize: 10, decoration: TextDecoration.lineThrough, color: AppColors.textMuted)),
                    ],
                  ),
                  IconButton.filled(
                    style: IconButton.styleFrom(backgroundColor: AppColors.emeraldDark),
                    icon: const Icon(Icons.add, size: 16, color: Colors.white),
                    onPressed: product.inStock ? onQuickAdd : null,
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ProductDetailModal extends StatelessWidget {
  final DevotionalProduct product;
  final VoidCallback onEditInAdmin;

  const _ProductDetailModal({required this.product, required this.onEditInAdmin});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              TextButton.icon(
                icon: const Icon(LucideIcons.edit3, size: 14),
                label: const Text('Edit in Admin'),
                onPressed: onEditInAdmin,
              ),
              IconButton(icon: const Icon(Icons.close), onPressed: () => Navigator.pop(context)),
            ],
          ),
          Text(product.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          Text(product.nameTe, style: const TextStyle(fontSize: 14, color: AppColors.emeraldDark)),
          const SizedBox(height: 12),
          Text(product.description, style: const TextStyle(fontSize: 13, color: AppColors.textMuted)),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: AppColors.ivoryCard, borderRadius: BorderRadius.circular(14)),
            child: Text(product.spiritualSignificance, style: const TextStyle(fontStyle: FontStyle.italic, fontSize: 12)),
          ),
          const SizedBox(height: 20),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('₹${product.discountPrice.toStringAsFixed(0)}', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: AppColors.emeraldDark)),
              ElevatedButton.icon(
                icon: const Icon(LucideIcons.shoppingBag, size: 18),
                label: const Text('Add to Cart'),
                onPressed: () {
                  Navigator.pop(context);
                },
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _CartSheet extends ConsumerWidget {
  const _CartSheet();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cart = ref.watch(cartProvider);
    final subtotal = ref.watch(cartProvider.notifier).subtotal;

    return Container(
      padding: const EdgeInsets.all(20),
      constraints: const BoxConstraints(maxHeight: 500),
      child: Column(
        children: [
          const Text('Your Sacred Cart', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.emeraldDark)),
          const SizedBox(height: 12),
          if (cart.isEmpty)
            const Expanded(
              child: Center(child: Text('Your devotional cart is empty')),
            )
          else
            Expanded(
              child: ListView.separated(
                itemCount: cart.length,
                separatorBuilder: (_, __) => const Divider(),
                itemBuilder: (ctx, i) {
                  final item = cart[i];
                  return ListTile(
                    title: Text(item.product.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                    subtitle: Text('₹${item.product.discountPrice.toStringAsFixed(0)} x ${item.quantity}'),
                    trailing: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        IconButton(
                          icon: const Icon(Icons.remove, size: 16),
                          onPressed: () => ref.read(cartProvider.notifier).updateQuantity(item.product.id, item.quantity - 1),
                        ),
                        Text('${item.quantity}', style: const TextStyle(fontWeight: FontWeight.bold)),
                        IconButton(
                          icon: const Icon(Icons.add, size: 16),
                          onPressed: () => ref.read(cartProvider.notifier).updateQuantity(item.product.id, item.quantity + 1),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
          const Divider(),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Total Amount:', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
              Text('₹${subtotal.toStringAsFixed(0)}', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: AppColors.emeraldDark)),
            ],
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: cart.isEmpty ? null : () {
                ref.read(cartProvider.notifier).clearCart();
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Sacred Order Placed Successfully!')),
                );
              },
              child: const Text('Proceed to Checkout'),
            ),
          ),
        ],
      ),
    );
  }
}
