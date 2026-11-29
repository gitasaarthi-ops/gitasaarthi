import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../core/theme/app_colors.dart';
import '../../models/product_model.dart';
import '../../providers/product_admin_provider.dart';

class AdminPortalScreen extends ConsumerStatefulWidget {
  const AdminPortalScreen({super.key});

  @override
  ConsumerState<AdminPortalScreen> createState() => _AdminPortalScreenState();
}

class _AdminPortalScreenState extends ConsumerState<AdminPortalScreen> {
  bool _isAuthenticated = false;
  final TextEditingController _passcodeController = TextEditingController();
  String _authError = '';
  String _searchQuery = '';
  String _selectedCategory = 'all';
  bool _isCardView = true;

  final ImagePicker _picker = ImagePicker();

  void _login(String code) {
    if (code.trim() == '108' || code.trim() == 'admin') {
      setState(() {
        _isAuthenticated = true;
        _authError = '';
      });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Admin access granted to Devotional Catalog Manager'),
          backgroundColor: AppColors.emeraldDark,
        ),
      );
    } else {
      setState(() {
        _authError = 'Invalid Passcode. Hint: Use 108';
      });
    }
  }

  // Quick Photo Pick directly from item card
  Future<void> _quickChangePhoto(String productId) async {
    final XFile? file = await _picker.pickImage(source: ImageSource.gallery, maxWidth: 800);
    if (file != null) {
      final bytes = await file.readAsBytes();
      final base64String = 'data:image/png;base64,${base64Encode(bytes)}';
      ref.read(adminProductsProvider.notifier).updatePicture(productId, base64String);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Item photo updated successfully!')),
        );
      }
    }
  }

  // Open Full Add / Edit Dialog
  void _openEditDialog([DevotionalProduct? product]) {
    showDialog(
      context: context,
      builder: (ctx) => _ProductEditDialog(
        product: product,
        onSave: (saved) {
          if (product != null) {
            ref.read(adminProductsProvider.notifier).updateProduct(saved);
          } else {
            ref.read(adminProductsProvider.notifier).addProduct(saved);
          }
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (!_isAuthenticated) {
      return _buildLoginView();
    }

    final products = ref.watch(adminProductsProvider);
    final filtered = products.where((p) {
      final matchCat = _selectedCategory == 'all' || p.category == _selectedCategory;
      final matchSearch = _searchQuery.isEmpty ||
          p.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          p.nameTe.contains(_searchQuery);
      return matchCat && matchSearch;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.ivory,
      appBar: AppBar(
        backgroundColor: AppColors.ivory,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: const [
            Text(
              'Store Admin Portal',
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: AppColors.emeraldDark),
            ),
            Text(
              'భక్తి భాండాగార నిర్వాహక విభాగం',
              style: TextStyle(fontSize: 11, color: AppColors.textMuted),
            ),
          ],
        ),
        actions: [
          // View Mode Toggle
          IconButton(
            icon: Icon(_isCardView ? LucideIcons.list : LucideIcons.layoutGrid),
            tooltip: _isCardView ? 'Table View' : 'Cards View',
            onPressed: () => setState(() => _isCardView = !_isCardView),
          ),
          IconButton(
            icon: const Icon(LucideIcons.lock),
            tooltip: 'Lock Portal',
            onPressed: () => setState(() => _isAuthenticated = false),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: AppColors.emeraldDark,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add),
        label: const Text('Add Offering', style: TextStyle(fontWeight: FontWeight.bold)),
        onPressed: () => _openEditDialog(),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // KPI Summary Row
            _buildKpiSummary(products),
            const SizedBox(height: 16),

            // Search & Filter
            TextField(
              decoration: InputDecoration(
                hintText: 'Search items by English or Telugu...',
                prefixIcon: const Icon(Icons.search, color: AppColors.textMuted),
                filled: true,
                fillColor: Colors.white,
                contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: const BorderSide(color: AppColors.borderIvory),
                ),
              ),
              onChanged: (val) => setState(() => _searchQuery = val),
            ),
            const SizedBox(height: 16),

            // List of items
            _isCardView ? _buildCardsList(filtered) : _buildTableView(filtered),
            const SizedBox(height: 80),
          ],
        ),
      ),
    );
  }

  Widget _buildLoginView() {
    return Scaffold(
      backgroundColor: AppColors.ivory,
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 60,
                    height: 60,
                    decoration: BoxDecoration(
                      color: AppColors.emeraldLight,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Icon(LucideIcons.lock, color: AppColors.emeraldDark, size: 28),
                  ),
                  const SizedBox(height: 16),
                  const Text(
                    'Devotional Store Admin',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 20, color: AppColors.charcoal),
                  ),
                  const Text(
                    'Edit Pics, Rates, Discounts & Stock Availability',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 12, color: AppColors.textMuted),
                  ),
                  const SizedBox(height: 20),
                  TextField(
                    controller: _passcodeController,
                    obscureText: true,
                    textAlign: TextAlign.center,
                    decoration: InputDecoration(
                      labelText: 'Admin Passcode (Default: 108)',
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                      errorText: _authError.isNotEmpty ? _authError : null,
                    ),
                    onSubmitted: _login,
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      icon: const Icon(LucideIcons.unlock, size: 18),
                      label: const Text('Unlock Admin Controls'),
                      onPressed: () => _login(_passcodeController.text),
                    ),
                  ),
                  const SizedBox(height: 10),
                  TextButton(
                    onPressed: () => _login('108'),
                    child: const Text('✨ Quick 1-Click Access for Admin', style: TextStyle(color: AppColors.goldDark, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildKpiSummary(List<DevotionalProduct> products) {
    final inStockCount = products.where((p) => p.inStock).length;
    final discountedCount = products.where((p) => p.price > p.discountPrice).length;

    return Row(
      children: [
        _kpiCard('Catalog', '${products.length}', 'Active items', AppColors.emeraldDark),
        const SizedBox(width: 8),
        _kpiCard('In Stock', '$inStockCount', 'Available', AppColors.stockGreen),
        const SizedBox(width: 8),
        _kpiCard('Discounted', '$discountedCount', 'Promotions', AppColors.goldDark),
      ],
    );
  }

  Widget _kpiCard(String label, String value, String sub, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.borderIvory),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 11, color: AppColors.textMuted, fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Text(value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: color)),
            Text(sub, style: const TextStyle(fontSize: 10, color: AppColors.textMuted)),
          ],
        ),
      ),
    );
  }

  Widget _buildCardsList(List<DevotionalProduct> items) {
    return ListView.separated(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: items.length,
      separatorBuilder: (_, __) => const SizedBox(height: 12),
      itemBuilder: (ctx, i) {
        final prod = items[i];
        return Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Top Badge & Stock Toggle
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    if (prod.badge != null)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: AppColors.emeraldDark,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(prod.badge!, style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                    const Spacer(),
                    // 1-Click Stock Toggle
                    InkWell(
                      onTap: () => ref.read(adminProductsProvider.notifier).toggleStock(prod.id),
                      borderRadius: BorderRadius.circular(12),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: prod.inStock ? const Color(0xFFECFDF5) : const Color(0xFFFEF2F2),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: prod.inStock ? AppColors.stockGreen : AppColors.outOfStockRed),
                        ),
                        child: Row(
                          children: [
                            Icon(
                              prod.inStock ? Icons.check_circle : Icons.cancel,
                              size: 14,
                              color: prod.inStock ? AppColors.stockGreen : AppColors.outOfStockRed,
                            ),
                            const SizedBox(width: 4),
                            Text(
                              prod.inStock ? 'In Stock (లభ్యం)' : 'Out of Stock (లేదు)',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                                color: prod.inStock ? AppColors.stockGreen : AppColors.outOfStockRed,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // Center: Picture + Info
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Stack(
                      children: [
                        Container(
                          width: 80,
                          height: 80,
                          decoration: BoxDecoration(
                            color: AppColors.ivoryCard,
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(color: AppColors.borderIvory),
                          ),
                          child: prod.imageUrl != null
                              ? ClipRRect(
                                  borderRadius: BorderRadius.circular(14),
                                  child: Image.memory(
                                    base64Decode(prod.imageUrl!.split(',').last),
                                    fit: BoxFit.cover,
                                  ),
                                )
                              : const Icon(LucideIcons.sparkles, color: AppColors.gold, size: 36),
                        ),
                        Positioned(
                          bottom: 2,
                          right: 2,
                          child: InkWell(
                            onTap: () => _quickChangePhoto(prod.id),
                            child: Container(
                              padding: const EdgeInsets.all(4),
                              decoration: BoxDecoration(
                                color: Colors.black87,
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: const Icon(LucideIcons.camera, color: Colors.white, size: 12),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(prod.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                          Text(prod.nameTe, style: const TextStyle(color: AppColors.emeraldDark, fontSize: 12)),
                          const SizedBox(height: 6),
                          Row(
                            children: [
                              Text('₹${prod.discountPrice.toStringAsFixed(0)}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.emeraldDark)),
                              const SizedBox(width: 6),
                              Text('₹${prod.price.toStringAsFixed(0)}', style: const TextStyle(fontSize: 12, decoration: TextDecoration.lineThrough, color: AppColors.textMuted)),
                              const SizedBox(width: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                decoration: BoxDecoration(
                                  color: AppColors.goldLight,
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text('${prod.discountPercent}% OFF', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppColors.goldDark)),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // Quick Discount Preset Chips
                Wrap(
                  spacing: 6,
                  children: [10, 25, 33, 50].map((pct) {
                    final isCurrent = prod.discountPercent == pct;
                    return ActionChip(
                      label: Text('$pct% OFF', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: isCurrent ? Colors.white : AppColors.goldDark)),
                      backgroundColor: isCurrent ? AppColors.emeraldDark : AppColors.ivoryCard,
                      side: BorderSide(color: AppColors.gold.withOpacity(0.5)),
                      onPressed: () => ref.read(adminProductsProvider.notifier).updateDiscount(prod.id, pct),
                    );
                  }).toList(),
                ),
                const Divider(height: 20),

                // Action Buttons
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        icon: const Icon(LucideIcons.edit3, size: 16),
                        label: const Text('Edit Item (ధర / ఫోటో / డిస్కౌంట్)'),
                        onPressed: () => _openEditDialog(prod),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton(
                      icon: const Icon(LucideIcons.trash2, color: Colors.red),
                      onPressed: () => ref.read(adminProductsProvider.notifier).deleteProduct(prod.id),
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildTableView(List<DevotionalProduct> items) {
    return Card(
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: DataTable(
          columns: const [
            DataColumn(label: Text('Item & Pic')),
            DataColumn(label: Text('MRP')),
            DataColumn(label: Text('Seva Price')),
            DataColumn(label: Text('Discount')),
            DataColumn(label: Text('Stock')),
            DataColumn(label: Text('Actions')),
          ],
          rows: items.map((prod) {
            return DataRow(cells: [
              DataCell(
                Row(
                  children: [
                    Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                        color: AppColors.ivoryCard,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: prod.imageUrl != null
                          ? Image.memory(base64Decode(prod.imageUrl!.split(',').last), fit: BoxFit.cover)
                          : const Icon(LucideIcons.sparkles, size: 18, color: AppColors.gold),
                    ),
                    const SizedBox(width: 8),
                    Text(prod.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                  ],
                ),
              ),
              DataCell(Text('₹${prod.price.toStringAsFixed(0)}')),
              DataCell(Text('₹${prod.discountPrice.toStringAsFixed(0)}', style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.emeraldDark))),
              DataCell(Text('${prod.discountPercent}% OFF', style: const TextStyle(color: AppColors.goldDark, fontWeight: FontWeight.bold))),
              DataCell(
                InkWell(
                  onTap: () => ref.read(adminProductsProvider.notifier).toggleStock(prod.id),
                  child: Chip(
                    label: Text(prod.inStock ? 'In Stock' : 'Out of Stock', style: const TextStyle(fontSize: 10)),
                    backgroundColor: prod.inStock ? Colors.green.shade50 : Colors.red.shade50,
                  ),
                ),
              ),
              DataCell(
                Row(
                  children: [
                    IconButton(
                      icon: const Icon(LucideIcons.edit3, size: 18, color: AppColors.emeraldDark),
                      onPressed: () => _openEditDialog(prod),
                    ),
                    IconButton(
                      icon: const Icon(LucideIcons.trash2, size: 18, color: Colors.red),
                      onPressed: () => ref.read(adminProductsProvider.notifier).deleteProduct(prod.id),
                    ),
                  ],
                ),
              ),
            ]);
          }).toList(),
        ),
      ),
    );
  }
}

// Full Edit Modal Dialog
class _ProductEditDialog extends StatefulWidget {
  final DevotionalProduct? product;
  final Function(DevotionalProduct) onSave;

  const _ProductEditDialog({this.product, required this.onSave});

  @override
  State<_ProductEditDialog> createState() => _ProductEditDialogState();
}

class _ProductEditDialogState extends State<_ProductEditDialog> {
  late TextEditingController _nameController;
  late TextEditingController _nameTeController;
  late TextEditingController _priceController;
  late TextEditingController _discountPriceController;
  late TextEditingController _descController;
  late TextEditingController _spiritualController;
  late String _category;
  late bool _inStock;
  String? _imageBase64;
  int _discountPercent = 25;

  final ImagePicker _picker = ImagePicker();

  @override
  void initState() {
    super.initState();
    final p = widget.product;
    _nameController = TextEditingController(text: p?.name ?? '');
    _nameTeController = TextEditingController(text: p?.nameTe ?? '');
    _priceController = TextEditingController(text: (p?.price ?? 500.0).toStringAsFixed(0));
    _discountPriceController = TextEditingController(text: (p?.discountPrice ?? 350.0).toStringAsFixed(0));
    _descController = TextEditingController(text: p?.description ?? '');
    _spiritualController = TextEditingController(text: p?.spiritualSignificance ?? '');
    _category = p?.category ?? 'books';
    _inStock = p?.inStock ?? true;
    _imageBase64 = p?.imageUrl;
    _discountPercent = p?.discountPercent ?? 25;
  }

  Future<void> _pickImage() async {
    final XFile? file = await _picker.pickImage(source: ImageSource.gallery, maxWidth: 800);
    if (file != null) {
      final bytes = await file.readAsBytes();
      setState(() {
        _imageBase64 = 'data:image/png;base64,${base64Encode(bytes)}';
      });
    }
  }

  void _onDiscountSliderChanged(double value) {
    setState(() {
      _discountPercent = value.round();
      final mrp = double.tryParse(_priceController.text) ?? 500.0;
      final calc = mrp * (1 - (_discountPercent / 100));
      _discountPriceController.text = calc.round().toString();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      child: Container(
        padding: const EdgeInsets.all(20),
        constraints: const BoxConstraints(maxWidth: 550, maxHeight: 720),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                widget.product == null ? 'Add Devotional Offering' : 'Edit Offering & Rates',
                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.emeraldDark),
              ),
              const SizedBox(height: 16),

              // Picture Box
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppColors.ivoryCard,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.gold.withOpacity(0.5)),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 80,
                      height: 80,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.grey.shade300),
                      ),
                      child: _imageBase64 != null
                          ? Image.memory(base64Decode(_imageBase64!.split(',').last), fit: BoxFit.cover)
                          : const Icon(LucideIcons.image, size: 36, color: AppColors.gold),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('Offering Picture', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                          const SizedBox(height: 4),
                          ElevatedButton.icon(
                            icon: const Icon(LucideIcons.upload, size: 14),
                            label: const Text('Choose Photo'),
                            onPressed: _pickImage,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              TextField(
                controller: _nameController,
                decoration: const InputDecoration(labelText: 'Name (English)', border: OutlineInputBorder()),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _nameTeController,
                decoration: const InputDecoration(labelText: 'తెలుగు పేరు (Telugu Name)', border: OutlineInputBorder()),
              ),
              const SizedBox(height: 14),

              // Rates & Discount Slider
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.emeraldDark.withOpacity(0.3)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Rates & Manual Discount', style: TextStyle(fontWeight: FontWeight.bold, color: AppColors.emeraldDark)),
                        Chip(label: Text('$_discountPercent% OFF', style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.goldDark))),
                      ],
                    ),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _priceController,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(labelText: 'MRP (₹)', border: OutlineInputBorder()),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: TextField(
                            controller: _discountPriceController,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(labelText: 'Seva Price (₹)', border: OutlineInputBorder()),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Slider(
                      value: _discountPercent.toDouble(),
                      min: 0,
                      max: 90,
                      divisions: 18,
                      activeColor: AppColors.emeraldDark,
                      onChanged: _onDiscountSliderChanged,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              SwitchListTile(
                title: const Text('Stock Availability (లభ్యత)', style: TextStyle(fontWeight: FontWeight.bold)),
                subtitle: Text(_inStock ? 'In Stock (Available)' : 'Out of Stock (Sold Out)'),
                value: _inStock,
                activeColor: AppColors.emeraldDark,
                onChanged: (val) => setState(() => _inStock = val),
              ),
              const SizedBox(height: 10),

              TextField(
                controller: _descController,
                maxLines: 2,
                decoration: const InputDecoration(labelText: 'Short Description', border: OutlineInputBorder()),
              ),
              const SizedBox(height: 20),

              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      child: const Text('Cancel'),
                      onPressed: () => Navigator.pop(context),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: ElevatedButton(
                      child: const Text('Save Offering'),
                      onPressed: () {
                        final p = DevotionalProduct(
                          id: widget.product?.id ?? 'prod-${DateTime.now().millisecondsSinceEpoch}',
                          name: _nameController.text.trim(),
                          nameTe: _nameTeController.text.trim(),
                          category: _category,
                          price: double.tryParse(_priceController.text) ?? 500.0,
                          discountPrice: double.tryParse(_discountPriceController.text) ?? 350.0,
                          inStock: _inStock,
                          imageUrl: _imageBase64,
                          shortDescription: _descController.text.trim(),
                          description: _descController.text.trim(),
                          spiritualSignificance: _spiritualController.text.trim().isNotEmpty
                              ? _spiritualController.text.trim()
                              : 'Conscious offering for daily sadhana and inner peace.',
                        );
                        widget.onSave(p);
                        Navigator.pop(context);
                      },
                    ),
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
