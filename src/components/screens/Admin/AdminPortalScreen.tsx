'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Upload, 
  Image as ImageIcon, 
  Percent, 
  ArrowLeft, 
  RotateCcw, 
  Check, 
  X, 
  Search, 
  Sparkles, 
  Package, 
  Lock, 
  Unlock, 
  BookOpen,
  Flame,
  Compass,
  Gift,
  Smile,
  Star,
  CheckCircle2,
  AlertCircle,
  Copy,
  LayoutGrid,
  List,
  Camera,
  Tag,
  Sliders,
  DollarSign,
  ExternalLink,
  Shield
} from 'lucide-react';
import { 
  DEVOTIONAL_CATEGORIES, 
  DevotionalProduct 
} from '../../../data/devotionalProducts';
import { useCart } from '../../../context/CartContext';
import GitaSaarthiLogo from '../../common/GitaSaarthiLogo';

type CategoryType = DevotionalProduct['category'];

const DEFAULT_PASSCODE = '108';

const BADGE_PRESETS = [
  'Bestseller',
  'Sacred',
  'Consecrated',
  'New Launch',
  'Handcrafted',
  'Special Offer',
  'Vrindavan Blessed',
  'Limited Seva'
];

const DISCOUNT_PRESETS = [10, 20, 25, 33, 40, 50];

export default function AdminPortalScreen() {
  const { 
    products, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    resetProducts,
    orders 
  } = useCart();

  // Admin Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('gitasaarthi_admin_auth') === 'true';
    }
    return false;
  });
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  // View Mode: Cards vs Table
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<DevotionalProduct | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'info'; message: string } | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formNameTe, setFormNameTe] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryType>('books');
  const [formPrice, setFormPrice] = useState<number>(500);
  const [formDiscountPrice, setFormDiscountPrice] = useState<number>(350);
  const [formRating, setFormRating] = useState<number>(4.9);
  const [formReviewsCount, setFormReviewsCount] = useState<number>(100);
  const [formInStock, setFormInStock] = useState<boolean>(true);
  const [formBadge, setFormBadge] = useState<string>('Bestseller');
  const [formIconName, setFormIconName] = useState<string>('BookOpen');
  const [formImageUrl, setFormImageUrl] = useState<string>('');
  const [formShortDescription, setFormShortDescription] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formSpiritualSignificance, setFormSpiritualSignificance] = useState<string>('');
  const [formMaterial, setFormMaterial] = useState<string>('');
  const [formDimensions, setFormDimensions] = useState<string>('');
  const [formFeatures, setFormFeatures] = useState<string[]>(['Sanctified in temple ritual', 'Authentic Vedic craft']);
  const [featureInput, setFeatureInput] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const quickPicInputRef = useRef<HTMLInputElement>(null);
  const [quickUploadProductId, setQuickUploadProductId] = useState<string | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 2800);
  };

  // URL ?edit=<productId> support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const editId = params.get('edit');
      if (editId && products.length > 0) {
        const target = products.find((p) => p.id === editId);
        if (target) {
          openEditModal(target);
        }
      }
    }
  }, [products]);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (passcode.trim() === DEFAULT_PASSCODE || passcode.trim() === 'admin' || passcode.trim() === 'admin108') {
      setIsAuthenticated(true);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('gitasaarthi_admin_auth', 'true');
      }
      setAuthError('');
      showToast('Admin access granted. Welcome to Devotional Catalog Manager.');
    } else {
      setAuthError(`Invalid passcode. Hint: Use passcode '${DEFAULT_PASSCODE}'`);
    }
  };

  const handleQuickUnlock = () => {
    setPasscode(DEFAULT_PASSCODE);
    setIsAuthenticated(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('gitasaarthi_admin_auth', 'true');
    }
    showToast('Quick Access granted.');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('gitasaarthi_admin_auth');
    }
  };

  // Open modal for new item
  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormNameTe('');
    setFormCategory('books');
    setFormPrice(499);
    setFormDiscountPrice(349);
    setFormRating(4.9);
    setFormReviewsCount(48);
    setFormInStock(true);
    setFormBadge('New Launch');
    setFormIconName('BookOpen');
    setFormImageUrl('');
    setFormShortDescription('Sacred devotional item handpicked for your daily sadhana.');
    setFormDescription('Crafted with devotional care according to classical Vedic traditions. Brings sacred vibrations, auspiciousness, and spiritual peace to your home alter.');
    setFormSpiritualSignificance('“పత్రం పుష్పం ఫలం తోయం యో మే భక్త్యా ప్రయచ్ఛతి” - Bhagavad Gita 9.26: Offering sacred items with devotion pleases the Supreme Lord.');
    setFormMaterial('Pure Brass / Organic Tulsi / Handbound');
    setFormDimensions('Standard Temple Puja Size');
    setFormFeatures([
      'Blessed and purified with traditional temple archana',
      'Handcrafted by authentic traditional artisans',
      'Durable, sacred, and elegant devotional aesthetics'
    ]);
    setFeatureInput('');
    setIsModalOpen(true);
  };

  // Open modal for editing existing item
  const openEditModal = (product: DevotionalProduct) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormNameTe(product.nameTe);
    setFormCategory(product.category);
    setFormPrice(product.price);
    setFormDiscountPrice(product.discountPrice);
    setFormRating(product.rating);
    setFormReviewsCount(product.reviewsCount);
    setFormInStock(product.inStock);
    setFormBadge(product.badge || '');
    setFormIconName(product.iconName || 'BookOpen');
    setFormImageUrl(product.imageUrl || '');
    setFormShortDescription(product.shortDescription || '');
    setFormDescription(product.description || '');
    setFormSpiritualSignificance(product.spiritualSignificance || '');
    setFormMaterial(product.material || '');
    setFormDimensions(product.dimensions || '');
    setFormFeatures(product.features && product.features.length > 0 ? product.features : ['Sacred Vedic item']);
    setFeatureInput('');
    setIsModalOpen(true);
  };

  // Quick Stock Toggle directly on item
  const handleToggleStock = (product: DevotionalProduct, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = { ...product, inStock: !product.inStock };
    updateProduct(updated);
    showToast(`"${product.name}" is now ${updated.inStock ? 'In Stock (లభ్యం)' : 'Out of Stock (అందుబాటులో లేదు)'}!`);
  };

  // Quick Direct Discount Preset from Card
  const handleQuickApplyDiscount = (product: DevotionalProduct, percent: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const newDiscountPrice = Math.max(1, Math.round(product.price * (1 - percent / 100)));
    const updated: DevotionalProduct = {
      ...product,
      discountPrice: newDiscountPrice,
      badge: `${percent}% OFF`
    };
    updateProduct(updated);
    showToast(`Applied ${percent}% OFF on "${product.name}" (Now ₹${newDiscountPrice})!`);
  };

  // Quick Picture Upload from Card
  const triggerQuickPicUpload = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setQuickUploadProductId(productId);
    quickPicInputRef.current?.click();
  };

  const handleQuickPicFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !quickUploadProductId) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const target = products.find((p) => p.id === quickUploadProductId);
        if (target) {
          const updated = { ...target, imageUrl: result };
          updateProduct(updated);
          showToast(`Photo updated for "${target.name}"!`);
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Modal File Upload to Base64
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setFormImageUrl(result);
        showToast('Picture uploaded and ready for preview!');
      }
    };
    reader.readAsDataURL(file);
  };

  // Duplicate an item
  const handleDuplicate = (product: DevotionalProduct, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newId = `prod-custom-${Date.now()}`;
    const duplicated: DevotionalProduct = {
      ...product,
      id: newId,
      name: `${product.name} (Copy)`,
      nameTe: `${product.nameTe} (ప్రతి)`,
      badge: 'New Launch'
    };
    addProduct(duplicated);
    showToast(`Duplicated "${product.name}" successfully!`);
  };

  // Handle Manual Discount Percentage Change in Modal
  const handleDiscountPercentChange = (percent: number) => {
    const clamped = Math.max(0, Math.min(99, percent));
    const calculatedPrice = Math.max(1, Math.round(formPrice * (1 - clamped / 100)));
    setFormDiscountPrice(calculatedPrice);
  };

  // Add Feature
  const handleAddFeature = () => {
    if (!featureInput.trim()) return;
    setFormFeatures([...formFeatures, featureInput.trim()]);
    setFeatureInput('');
  };

  // Remove Feature
  const handleRemoveFeature = (index: number) => {
    setFormFeatures(formFeatures.filter((_, i) => i !== index));
  };

  // Save (Add or Update)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      alert('Please enter a product name in English.');
      return;
    }

    const price = Math.max(1, Number(formPrice) || 1);
    const discountPrice = Math.max(1, Math.min(price, Number(formDiscountPrice) || price));

    if (editingProduct) {
      // Update
      const updated: DevotionalProduct = {
        ...editingProduct,
        name: formName.trim(),
        nameTe: formNameTe.trim() || formName.trim(),
        category: formCategory,
        price,
        discountPrice,
        rating: Number(formRating) || 4.9,
        reviewsCount: Number(formReviewsCount) || 10,
        inStock: formInStock,
        badge: formBadge.trim() || undefined,
        iconName: formIconName,
        imageUrl: formImageUrl.trim() || undefined,
        shortDescription: formShortDescription.trim(),
        description: formDescription.trim(),
        spiritualSignificance: formSpiritualSignificance.trim(),
        material: formMaterial.trim(),
        dimensions: formDimensions.trim(),
        features: formFeatures.length > 0 ? formFeatures : ['Temple consecrated devotional item']
      };

      updateProduct(updated);
      showToast(`Updated "${updated.name}" successfully!`);
    } else {
      // Add
      const newId = `prod-custom-${Date.now()}`;
      const newProduct: DevotionalProduct = {
        id: newId,
        name: formName.trim(),
        nameTe: formNameTe.trim() || formName.trim(),
        category: formCategory,
        price,
        discountPrice,
        rating: Number(formRating) || 5.0,
        reviewsCount: Number(formReviewsCount) || 1,
        inStock: formInStock,
        badge: formBadge.trim() || undefined,
        iconName: formIconName,
        imageUrl: formImageUrl.trim() || undefined,
        shortDescription: formShortDescription.trim(),
        description: formDescription.trim(),
        spiritualSignificance: formSpiritualSignificance.trim(),
        material: formMaterial.trim(),
        dimensions: formDimensions.trim(),
        features: formFeatures.length > 0 ? formFeatures : ['Temple consecrated devotional item']
      };

      addProduct(newProduct);
      showToast(`Added new item "${newProduct.name}" to store catalog!`);
    }

    setIsModalOpen(false);
  };

  // Delete
  const handleConfirmDelete = () => {
    if (!deleteConfirmId) return;
    const target = products.find((p) => p.id === deleteConfirmId);
    deleteProduct(deleteConfirmId);
    setDeleteConfirmId(null);
    showToast(`Deleted "${target?.name || 'Item'}" from catalog.`, 'info');
  };

  // Reset to factory defaults
  const handleFactoryReset = () => {
    if (confirm('Are you sure you want to restore the default seeded devotional catalog? Any custom uploaded items will be reset.')) {
      resetProducts();
      showToast('Catalog restored to original temple seed items.');
    }
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchCategory = selectedCategory === 'all' || prod.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.nameTe.includes(searchQuery) ||
        prod.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  // Current calculated discount % for form
  const currentDiscountPercent = formPrice > 0 
    ? Math.max(0, Math.round(((formPrice - formDiscountPrice) / formPrice) * 100))
    : 0;

  // Icon Helper
  const getCategoryIcon = (iconName: string, className = "w-6 h-6 text-[#D6A84B]") => {
    switch (iconName) {
      case 'BookOpen': return <BookOpen className={className} />;
      case 'Flame': return <Flame className={className} />;
      case 'Compass': return <Compass className={className} />;
      case 'Gift': return <Gift className={className} />;
      case 'Smile': return <Smile className={className} />;
      default: return <Sparkles className={className} />;
    }
  };

  // -------------------------------------------------------------
  // Unauthenticated Screen
  // -------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#25372F] flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white rounded-3xl border border-[#E8E1D3] p-6 sm:p-8 shadow-xl text-center space-y-6"
        >
          <div className="flex justify-center">
            <GitaSaarthiLogo size="md" showSubtitle={true} />
          </div>

          <div className="space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-[#075B42]/10 border border-[#075B42]/20 text-[#075B42] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-serif font-bold text-[#16221D]">
              Devotional Store Admin Portal
            </h1>
            <p className="text-xs text-[#788A82]">
              భక్తి భాండాగార నిర్వాహక విభాగం • Edit Items, Pics, Rates, Discounts &amp; Stock
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="text-left space-y-1.5">
              <label className="text-xs font-bold text-[#25372F] flex items-center justify-between">
                <span>Admin Passcode</span>
                <span className="text-[10px] text-[#D6A84B] font-mono">Default: 108</span>
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setAuthError('');
                }}
                placeholder="Enter passcode (e.g. 108)"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-sm focus:outline-none focus:border-[#075B42] font-mono tracking-widest text-center"
              />
              {authError && (
                <p className="text-[11px] text-rose-600 font-semibold">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock Admin Controls</span>
            </button>
          </form>

          <div className="pt-2 border-t border-[#E8E1D3] space-y-2">
            <button
              onClick={handleQuickUnlock}
              type="button"
              className="w-full py-2.5 rounded-xl bg-[#FAF6EC] hover:bg-[#FEF3C7] text-[#853F00] text-xs font-bold border border-[#D6A84B]/50 transition-colors cursor-pointer"
            >
              ✨ Quick 1-Click Access for Admin
            </button>

            <div className="flex items-center justify-center gap-4 text-xs text-[#788A82] pt-1">
              <Link href="/orders-portal" className="hover:text-[#075B42]">
                Orders Portal
              </Link>
              <span>•</span>
              <Link href="/management-portal" className="hover:text-[#075B42]">
                Management Hub
              </Link>
              <span>•</span>
              <Link href="/" className="hover:text-[#075B42]">
                Live App
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Authenticated Admin Dashboard
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#25372F] flex flex-col">
      {/* Hidden input for quick pic upload */}
      <input
        type="file"
        ref={quickPicInputRef}
        onChange={handleQuickPicFile}
        accept="image/*"
        className="hidden"
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2 text-xs font-bold max-w-sm ${
              notification.type === 'success'
                ? 'bg-[#075B42] text-white border-[#D6A84B]'
                : 'bg-stone-800 text-stone-100 border-stone-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-[#D6A84B] shrink-0" />
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E1D3] px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-xl hover:bg-[#E9EFE8] text-[#075B42] transition-colors"
            title="Return to Devotional Store App"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-base sm:text-lg text-[#075B42]">
                GitaSaarthi Store Admin
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#853F00] text-[10px] font-extrabold border border-[#D6A84B]/50">
                PORTAL
              </span>
            </div>
            <p className="text-[11px] text-[#788A82]">
              భక్తి భాండాగార నిర్వాహక విభాగం • Edit Pics, Rates, Discounts &amp; Stock Availability
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-white border border-[#E8E1D3] p-0.5 rounded-xl">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#075B42] text-white shadow-2xs'
                  : 'text-[#788A82] hover:text-[#075B42]'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden md:inline text-[11px]">Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#075B42] text-white shadow-2xs'
                  : 'text-[#788A82] hover:text-[#075B42]'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
              <span className="hidden md:inline text-[11px]">Table</span>
            </button>
          </div>

          {/* Portal Switcher */}
          <div className="hidden lg:flex items-center gap-1 bg-white border border-[#E8E1D3] p-1 rounded-xl text-xs">
            <Link
              href="/orders-portal"
              className="px-2.5 py-1 rounded-lg text-[#788A82] hover:text-[#075B42] hover:bg-[#FAF6EC] font-semibold flex items-center gap-1"
            >
              <Package className="w-3.5 h-3.5 text-emerald-700" />
              <span>Orders Portal</span>
            </Link>
            <span className="text-stone-300">|</span>
            <Link
              href="/management-portal"
              className="px-2.5 py-1 rounded-lg text-[#788A82] hover:text-[#075B42] hover:bg-[#FAF6EC] font-semibold flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5 text-[#075B42]" />
              <span>Management Hub</span>
            </Link>
          </div>

          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8E1D3] text-xs font-bold text-[#075B42] hover:bg-[#FAF6EC] transition-colors shadow-2xs"
          >
            <span>View Live Store</span>
          </Link>

          <button
            onClick={openAddModal}
            className="px-3.5 py-2 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Offering</span>
          </button>

          <button
            onClick={handleLogout}
            className="p-2 rounded-xl text-[#788A82] hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Lock Admin Portal"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* KPI Metric Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-[#788A82] block">Total Store Offerings</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#075B42]">{products.length}</span>
              <span className="text-[10px] text-emerald-600 font-semibold">Active in Catalog</span>
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-[#788A82] block">In Stock Status</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#075B42]">
                {products.filter((p) => p.inStock).length}
              </span>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                Available
              </span>
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-[#788A82] block">Discount Promotions</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#853F00]">
                {products.filter((p) => p.price > p.discountPrice).length}
              </span>
              <span className="text-[10px] text-amber-700 font-semibold">Manual Discounts</span>
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-[#788A82] block">Customer Orders</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#075B42]">{orders.length}</span>
              <span className="text-[10px] text-[#788A82]">Recorded</span>
            </div>
          </div>
        </div>

        {/* Filter and Action Controls Bar */}
        <div className="bg-white rounded-3xl border border-[#E8E1D3] p-4 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#788A82] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search devotional items by name, Telugu, or category..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                onClick={handleFactoryReset}
                className="px-3 py-2 rounded-xl border border-[#E8E1D3] hover:bg-stone-50 text-[11px] font-bold text-[#788A82] hover:text-[#25372F] transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Restore original 8 seed products"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>

              <button
                onClick={openAddModal}
                className="px-3.5 py-2 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Offering</span>
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none border-t border-[#E8E1D3] pt-3">
            {DEVOTIONAL_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count = cat.id === 'all' 
                ? products.length 
                : products.filter((p) => p.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#075B42] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] border border-[#E8E1D3] text-[#4A5B53] hover:bg-[#FAF6EC]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#E8E1D3] text-[#788A82]'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* -------------------------------------------------------------
            VIEW MODE: CARDS VIEW (PROMINENT EDIT CONTROLS ON EVERY ITEM)
        ------------------------------------------------------------- */}
        {viewMode === 'cards' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#075B42]">
                Showing {filteredProducts.length} items • Click &quot;✏️ Edit Item&quot; on any card to update pic, rates, discount, or stock
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((prod) => {
                const discountPercent = prod.price > 0 
                  ? Math.max(0, Math.round(((prod.price - prod.discountPrice) / prod.price) * 100))
                  : 0;

                return (
                  <div
                    key={prod.id}
                    className="bg-white rounded-3xl border-2 border-[#E8E1D3] hover:border-[#075B42]/70 p-4 shadow-xs flex flex-col justify-between transition-all relative overflow-hidden group"
                  >
                    {/* Top Badges & Status */}
                    <div className="flex items-center justify-between gap-1.5 mb-2.5">
                      <div className="flex items-center gap-1 flex-wrap">
                        {prod.badge && (
                          <span className="px-2 py-0.5 rounded-full bg-[#075B42] text-white text-[9px] font-bold shadow-2xs">
                            {prod.badge}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E8E1D3] text-[#4A5B53] text-[9px] font-semibold capitalize">
                          {prod.category.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Stock Switch */}
                      <button
                        onClick={(e) => handleToggleStock(prod, e)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                          prod.inStock
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                        }`}
                        title="Click to toggle Stock Status"
                      >
                        <span className={`w-2 h-2 rounded-full ${prod.inStock ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                        <span>{prod.inStock ? 'In Stock' : 'Out of Stock'}</span>
                      </button>
                    </div>

                    {/* Picture Banner with Quick Upload button */}
                    <div className="relative rounded-2xl bg-gradient-to-b from-[#FAF6EC] to-[#FAF8F5] border border-[#E8E1D3] p-3 flex flex-col items-center justify-center min-h-[140px] mb-3 overflow-hidden">
                      {prod.imageUrl ? (
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="max-h-32 object-contain rounded-xl"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-white border border-[#D6A84B]/40 flex items-center justify-center shadow-2xs mb-1">
                          {getCategoryIcon(prod.iconName)}
                        </div>
                      )}

                      {/* Quick Change Photo Button */}
                      <button
                        onClick={(e) => triggerQuickPicUpload(prod.id, e)}
                        className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-black/70 hover:bg-black/90 text-white text-[9px] font-bold flex items-center gap-1 shadow-md transition-colors cursor-pointer"
                        title="Upload a new picture for this item"
                      >
                        <Camera className="w-3 h-3 text-[#D6A84B]" />
                        <span>Change Pic</span>
                      </button>
                    </div>

                    {/* Titles */}
                    <div className="space-y-1 mb-3">
                      <h3 className="font-serif font-bold text-sm text-[#16221D] line-clamp-1 leading-snug">
                        {prod.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#075B42] line-clamp-1">
                        {prod.nameTe}
                      </p>
                    </div>

                    {/* Rates & Discount Highlight Box */}
                    <div className="p-3 rounded-2xl bg-[#FAF6EC] border border-[#D6A84B]/40 space-y-2 mb-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-[10px] text-[#788A82] block">Current Rates:</span>
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold font-mono text-[#075B42]">
                              ₹{prod.discountPrice}
                            </span>
                            <span className="text-xs font-mono text-[#788A82] line-through">
                              ₹{prod.price}
                            </span>
                          </div>
                        </div>

                        {discountPercent > 0 ? (
                          <span className="px-2 py-0.5 rounded-md bg-[#853F00] text-[#FEF3C7] text-[10px] font-extrabold border border-[#D6A84B]/50 shadow-2xs">
                            {discountPercent}% OFF
                          </span>
                        ) : (
                          <span className="text-[10px] text-stone-400">No Discount</span>
                        )}
                      </div>

                      {/* Quick Discount Presets (1-click apply!) */}
                      <div>
                        <span className="text-[9px] font-bold text-[#853F00] block mb-1">
                          Quick Apply Discount %:
                        </span>
                        <div className="flex gap-1 flex-wrap">
                          {DISCOUNT_PRESETS.map((pct) => (
                            <button
                              key={pct}
                              onClick={(e) => handleQuickApplyDiscount(prod, pct, e)}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition-colors cursor-pointer ${
                                discountPercent === pct
                                  ? 'bg-[#075B42] text-white border-[#075B42]'
                                  : 'bg-white hover:bg-amber-100 text-[#853F00] border-[#D6A84B]/60'
                              }`}
                            >
                              {pct}%
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons: Prominent Edit Button */}
                    <div className="pt-2 border-t border-[#E8E1D3] flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        title="Edit picture, rates, discount, and details"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Item</span>
                      </button>

                      <button
                        onClick={(e) => handleDuplicate(prod, e)}
                        className="p-2.5 rounded-xl border border-[#E8E1D3] text-stone-600 hover:text-[#075B42] hover:bg-[#E9EFE8] transition-colors cursor-pointer"
                        title="Duplicate Offering"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setDeleteConfirmId(prod.id)}
                        className="p-2.5 rounded-xl border border-rose-200 text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete Offering"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* -------------------------------------------------------------
              VIEW MODE: TABLE VIEW
          ------------------------------------------------------------- */
          <div className="bg-white rounded-3xl border border-[#E8E1D3] shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E8E1D3] flex items-center justify-between">
              <div>
                <h2 className="font-serif font-bold text-sm sm:text-base text-[#16221D]">
                  Devotional Offerings ({filteredProducts.length})
                </h2>
                <p className="text-[11px] text-[#788A82]">
                  Configure rates, discounts, images, stock availability and spiritual significance.
                </p>
              </div>

              <span className="text-xs font-bold text-[#075B42]">
                Showing {filteredProducts.length} items
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Package className="w-10 h-10 text-stone-300 mx-auto" />
                <p className="text-sm font-bold text-[#25372F]">No devotional items match your search</p>
                <button
                  onClick={openAddModal}
                  className="mt-2 px-4 py-2 rounded-xl bg-[#075B42] text-white text-xs font-bold"
                >
                  Add New Offering
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-[#788A82] uppercase text-[10px] font-bold border-b border-[#E8E1D3]">
                    <tr>
                      <th className="py-3 px-4">Item &amp; Picture</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Regular MRP</th>
                      <th className="py-3 px-4">Seva Price</th>
                      <th className="py-3 px-4">Discount Rate</th>
                      <th className="py-3 px-4">Stock Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E1D3]">
                    {filteredProducts.map((prod) => {
                      const discountPercent = prod.price > 0 
                        ? Math.max(0, Math.round(((prod.price - prod.discountPrice) / prod.price) * 100))
                        : 0;

                      return (
                        <tr key={prod.id} className="hover:bg-[#FAF6EC]/50 transition-colors">
                          {/* Item and Picture */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              {/* Thumbnail */}
                              <div className="relative w-12 h-12 rounded-xl bg-[#FAF6EC] border border-[#E8E1D3] flex items-center justify-center shrink-0 overflow-hidden shadow-2xs group/pic">
                                {prod.imageUrl ? (
                                  <img
                                    src={prod.imageUrl}
                                    alt={prod.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  getCategoryIcon(prod.iconName)
                                )}
                                <button
                                  onClick={(e) => triggerQuickPicUpload(prod.id, e)}
                                  className="absolute inset-0 bg-black/60 opacity-0 group-hover/pic:opacity-100 flex items-center justify-center text-white transition-opacity cursor-pointer"
                                  title="Upload new photo"
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Name & Telugu */}
                              <div className="max-w-[260px]">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-[#16221D] line-clamp-1">
                                    {prod.name}
                                  </span>
                                  {prod.badge && (
                                    <span className="px-1.5 py-0.2 rounded-full bg-[#075B42] text-white text-[8px] font-bold">
                                      {prod.badge}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-[#075B42] font-medium block truncate">
                                  {prod.nameTe}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E8E1D3] text-[#4A5B53] text-[10px] font-semibold whitespace-nowrap capitalize">
                              {prod.category.replace('_', ' ')}
                            </span>
                          </td>

                          {/* MRP */}
                          <td className="py-3 px-4 font-mono font-bold text-[#788A82]">
                            ₹{prod.price}
                          </td>

                          {/* Seva Discount Price */}
                          <td className="py-3 px-4 font-mono font-extrabold text-[#075B42] text-sm">
                            ₹{prod.discountPrice}
                          </td>

                          {/* Discount Rate % */}
                          <td className="py-3 px-4">
                            {discountPercent > 0 ? (
                              <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#853F00] font-extrabold text-[10px] border border-[#D6A84B]/40 whitespace-nowrap">
                                {discountPercent}% OFF (Save ₹{prod.price - prod.discountPrice})
                              </span>
                            ) : (
                              <span className="text-[10px] text-stone-400">Regular</span>
                            )}
                          </td>

                          {/* In Stock Toggle */}
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleToggleStock(prod)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                                prod.inStock
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${prod.inStock ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                              <span>{prod.inStock ? 'In Stock' : 'Out of Stock'}</span>
                            </button>
                          </td>

                          {/* Actions: Prominent Edit Button */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditModal(prod)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#075B42] hover:bg-[#0D7A5A] text-white text-[11px] font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                                title="Edit Offering, Rates, Pics & Discount"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit Item</span>
                              </button>

                              <button
                                onClick={() => handleDuplicate(prod)}
                                className="p-1.5 rounded-lg text-stone-500 hover:text-[#075B42] hover:bg-[#E9EFE8] transition-colors cursor-pointer"
                                title="Duplicate Offering"
                              >
                                <Copy className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => setDeleteConfirmId(prod.id)}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Delete from Catalog"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* -------------------------------------------------------------
          FULL ADD / EDIT PRODUCT MODAL
      ------------------------------------------------------------- */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl max-h-[92vh] bg-[#FAF8F5] rounded-3xl border border-[#E8E1D3] shadow-2xl overflow-hidden flex flex-col justify-between"
            >
              {/* Modal Header */}
              <div className="sticky top-0 z-20 bg-[#FAF8F5]/95 backdrop-blur-md px-6 py-3.5 border-b border-[#E8E1D3] flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-bold text-base text-[#075B42] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#D6A84B]" />
                    <span>{editingProduct ? `Edit Offering: ${editingProduct.name}` : 'Add New Devotional Item'}</span>
                  </h3>
                  <p className="text-[11px] text-[#788A82]">
                    Update picture, adjust rates, set manual discount %, and toggle stock availability.
                  </p>
                </div>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 rounded-full hover:bg-[#E9EFE8] text-[#788A82] hover:text-[#075B42] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Scrollable Form Body */}
              <form onSubmit={handleSaveProduct} className="p-6 space-y-5 overflow-y-auto">
                {/* ========================================================
                    1. HIGHLIGHTED CARD: PICTURE UPLOAD & LIVE PREVIEW
                ======================================================== */}
                <div className="p-4 rounded-2xl bg-white border-2 border-[#D6A84B]/40 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E8E1D3]">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#075B42]">
                      <ImageIcon className="w-4 h-4 text-[#D6A84B]" />
                      <span>1. Item Picture &amp; Visual (చిత్రం అప్‌లోడ్)</span>
                    </div>
                    {formImageUrl && (
                      <button
                        type="button"
                        onClick={() => setFormImageUrl('')}
                        className="text-[10px] text-rose-600 hover:underline font-bold"
                      >
                        Remove Picture
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    {/* Live Preview Box */}
                    <div className="h-44 rounded-2xl bg-[#FAF6EC] border-2 border-dashed border-[#D6A84B]/60 p-3 flex flex-col items-center justify-center relative overflow-hidden">
                      {formImageUrl ? (
                        <img
                          src={formImageUrl}
                          alt="Uploaded Preview"
                          className="max-h-40 object-contain rounded-xl shadow-xs"
                        />
                      ) : (
                        <div className="text-center space-y-1.5">
                          <div className="w-14 h-14 rounded-2xl bg-white border border-[#D6A84B]/40 flex items-center justify-center mx-auto shadow-2xs">
                            {getCategoryIcon(formIconName, "w-8 h-8 text-[#D6A84B]")}
                          </div>
                          <span className="text-[10px] text-[#788A82] block font-medium">
                            No custom picture uploaded yet
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Upload Actions */}
                    <div className="space-y-2.5">
                      <div>
                        <label className="text-xs font-bold text-[#25372F] block mb-1">
                          Upload Image File from Device
                        </label>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-2.5 px-3 rounded-xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                        >
                          <Upload className="w-4 h-4" />
                          <span>Choose Photo / Image File...</span>
                        </button>
                      </div>

                      <div className="text-center">
                        <span className="text-[9px] text-[#788A82] uppercase font-bold">OR PASTE WEB IMAGE URL</span>
                      </div>

                      <input
                        type="url"
                        value={formImageUrl}
                        onChange={(e) => setFormImageUrl(e.target.value)}
                        placeholder="https://example.com/item.jpg"
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-[#788A82]">
                          Or Pick Fallback Sacred Icon
                        </label>
                        <div className="flex gap-1.5">
                          {['BookOpen', 'Flame', 'Compass', 'Gift', 'Smile', 'Sparkles'].map((icon) => (
                            <button
                              key={icon}
                              type="button"
                              onClick={() => setFormIconName(icon)}
                              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                                formIconName === icon
                                  ? 'bg-[#075B42] text-white border-[#075B42] shadow-2xs'
                                  : 'bg-white text-stone-600 border-[#E8E1D3] hover:bg-[#FAF6EC]'
                              }`}
                            >
                              {getCategoryIcon(icon, `w-4 h-4 ${formIconName === icon ? 'text-white' : 'text-[#D6A84B]'}`)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ========================================================
                    2. HIGHLIGHTED CARD: RATES & MANUAL DISCOUNT CONTROLS
                ======================================================== */}
                <div className="p-4 rounded-2xl bg-white border-2 border-[#075B42]/30 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E8E1D3]">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#075B42]">
                      <Percent className="w-4 h-4 text-[#D6A84B]" />
                      <span>2. Rates &amp; Manual Discount (ధర &amp; తగ్గింపు రేటు)</span>
                    </div>
                    <span className="text-[11px] font-extrabold text-[#853F00] bg-[#FEF3C7] px-2.5 py-0.5 rounded-full border border-[#D6A84B]/40">
                      {currentDiscountPercent}% OFF ACTIVE
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Regular MRP */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#788A82]">
                        Regular MRP (₹)
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={formPrice}
                        onChange={(e) => setFormPrice(Number(e.target.value) || 0)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-sm font-bold font-mono focus:outline-none focus:border-[#075B42]"
                      />
                    </div>

                    {/* Discounted Seva Price */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#075B42]">
                        Discounted Seva Price (₹) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={formDiscountPrice}
                        onChange={(e) => setFormDiscountPrice(Number(e.target.value) || 0)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border-2 border-[#075B42] text-sm font-extrabold font-mono text-[#075B42] focus:outline-none"
                      />
                    </div>

                    {/* Manual Discount % Slider */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#853F00] flex items-center justify-between">
                        <span>Discount %</span>
                        <span className="font-mono text-[#075B42] font-bold">{currentDiscountPercent}%</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        step="1"
                        value={currentDiscountPercent}
                        onChange={(e) => handleDiscountPercentChange(Number(e.target.value))}
                        className="w-full accent-[#075B42] cursor-pointer mt-2"
                      />
                    </div>
                  </div>

                  {/* Preset Discount Chips */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <span className="text-[10px] text-[#788A82] font-bold">Quick % Presets:</span>
                    {DISCOUNT_PRESETS.map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => handleDiscountPercentChange(pct)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                          currentDiscountPercent === pct
                            ? 'bg-[#075B42] text-white border-[#075B42]'
                            : 'bg-[#FAF6EC] hover:bg-[#FEF3C7] text-[#853F00] border-[#D6A84B]/40'
                        }`}
                      >
                        {pct}% OFF
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleDiscountPercentChange(0)}
                      className="px-2 py-0.5 rounded-md text-[10px] font-bold border bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200"
                    >
                      No Discount (0%)
                    </button>
                  </div>

                  {/* Savings summary */}
                  <div className="p-2.5 rounded-xl bg-[#FAF6EC] border border-[#E8E1D3] flex items-center justify-between text-xs">
                    <span className="text-[#788A82]">
                      Devotee pays: <strong className="font-mono text-[#075B42]">₹{formDiscountPrice}</strong>
                    </span>
                    <span className="text-[#853F00] font-bold">
                      Devotee saves: ₹{Math.max(0, formPrice - formDiscountPrice)} ({currentDiscountPercent}% OFF)
                    </span>
                  </div>
                </div>

                {/* ========================================================
                    3. HIGHLIGHTED CARD: STOCK AVAILABILITY (IN STOCK / OUT)
                ======================================================== */}
                <div className="p-4 rounded-2xl bg-white border border-[#E8E1D3] space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#16221D] block">
                        3. Stock Availability (వస్తువు లభ్యత)
                      </span>
                      <span className="text-[11px] text-[#788A82]">
                        Choose whether devotees can place orders for this item
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setFormInStock(true)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                          formInStock
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                            : 'bg-stone-50 text-stone-500 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>In Stock (లభ్యం)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormInStock(false)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                          !formInStock
                            ? 'bg-rose-600 text-white border-rose-600 shadow-2xs'
                            : 'bg-stone-50 text-stone-500 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Out of Stock (అందుబాటులో లేదు)</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* ========================================================
                    4. ITEM DETAILS & METADATA
                ======================================================== */}
                <div className="space-y-4 pt-1">
                  {/* Names */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#25372F]">
                        Item Name (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Srimad Bhagavad Gita Deluxe Hardbound"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#075B42]">
                        Item Name in Telugu (తెలుగు పేరు)
                      </label>
                      <input
                        type="text"
                        value={formNameTe}
                        onChange={(e) => setFormNameTe(e.target.value)}
                        placeholder="ఉదాహరణ: శ్రీమద్భగవద్గీత సర్వాంగ సుందర సంచిక"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />
                    </div>
                  </div>

                  {/* Category & Badge */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#25372F]">
                        Category
                      </label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as CategoryType)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      >
                        <option value="books">Holy Books (దివ్య గ్రంథాలు)</option>
                        <option value="japa_malas">Japa Malas (జపమాలలు)</option>
                        <option value="puja_brass">Brass &amp; Puja (పూజా పాత్రలు)</option>
                        <option value="incense_fragrance">Dhoop &amp; Fragrance (ధూపం &amp; అగరబత్తులు)</option>
                        <option value="dhyana_meditation">Meditation Mats (ధ్యాన ఆసనాలు)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#25372F]">
                        Product Badge
                      </label>
                      <input
                        type="text"
                        value={formBadge}
                        onChange={(e) => setFormBadge(e.target.value)}
                        placeholder="e.g. Bestseller, Consecrated"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />
                      <div className="flex gap-1.5 flex-wrap pt-1">
                        {BADGE_PRESETS.map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setFormBadge(b)}
                            className="px-2 py-0.5 rounded-md bg-[#FAF6EC] hover:bg-[#FEF3C7] text-[#853F00] text-[9px] font-bold border border-[#D6A84B]/40"
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Short Description */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#25372F]">
                      Short Description (Card Summary)
                    </label>
                    <input
                      type="text"
                      value={formShortDescription}
                      onChange={(e) => setFormShortDescription(e.target.value)}
                      placeholder="Brief highlight for store card"
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                    />
                  </div>

                  {/* Full Description */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#25372F]">
                      Full Product Description
                    </label>
                    <textarea
                      rows={3}
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Comprehensive details on quality, spiritual heritage, and sadhana benefits..."
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                    />
                  </div>

                  {/* Spiritual Significance */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#853F00] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#D6A84B]" />
                      <span>Scriptural Significance (శాస్త్ర మహత్యం / గీతా శ్లోకం)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={formSpiritualSignificance}
                      onChange={(e) => setFormSpiritualSignificance(e.target.value)}
                      placeholder="Gita verse or spiritual benefits associated with this holy item..."
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42] font-serif"
                    />
                  </div>

                  {/* Material & Dimensions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-[#788A82]">Material</label>
                      <input
                        type="text"
                        value={formMaterial}
                        onChange={(e) => setFormMaterial(e.target.value)}
                        placeholder="e.g. Ashta Dhatu Brass, Pure Mayapur Tulsi"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-[#788A82]">Dimensions</label>
                      <input
                        type="text"
                        value={formDimensions}
                        onChange={(e) => setFormDimensions(e.target.value)}
                        placeholder="e.g. 15 cm x 10 cm x 8 cm"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Bullet Point Features */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#075B42]">
                      Sanctified Features (Bullet Points)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={featureInput}
                        onChange={(e) => setFeatureInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddFeature();
                          }
                        }}
                        placeholder="Add a bullet point feature..."
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddFeature}
                        className="px-3.5 py-2 rounded-xl bg-[#075B42] text-white text-xs font-bold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {formFeatures.map((feat, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#E8E1D3] text-xs"
                        >
                          <span className="text-[#25372F] flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{feat}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFeature(idx)}
                            className="text-stone-400 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sticky Submit Button inside form */}
                <div className="pt-4 border-t border-[#E8E1D3] flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 rounded-2xl bg-white border border-[#E8E1D3] text-xs font-bold text-[#788A82] hover:bg-stone-50 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-2xl bg-[#075B42] hover:bg-[#0D7A5A] text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
                  >
                    {editingProduct ? 'Save & Update Offering' : 'Add Offering to Catalog'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white rounded-3xl border border-[#E8E1D3] p-6 shadow-2xl text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="font-serif font-bold text-base text-[#16221D]">
                  Remove Item from Store?
                </h3>
                <p className="text-xs text-[#788A82]">
                  This item will be deleted from the live devotional catalog.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E8E1D3] text-xs font-bold text-[#788A82] hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
