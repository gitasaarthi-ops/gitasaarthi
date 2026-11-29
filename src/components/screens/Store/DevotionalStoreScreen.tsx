'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, 
  Search, 
  Star, 
  Sparkles, 
  Plus, 
  Check, 
  Filter, 
  Truck, 
  ShieldCheck, 
  Package,
  BookOpen,
  Flame,
  Compass,
  Gift,
  Smile,
  ArrowRight,
  Clock,
  Shield,
  Edit3
} from 'lucide-react';
import { 
  DEVOTIONAL_PRODUCTS, 
  DEVOTIONAL_CATEGORIES, 
  DevotionalProduct 
} from '../../../data/devotionalProducts';
import { useCart } from '../../../context/CartContext';
import { LotusIcon } from '../../common/SacredIcons';

export default function DevotionalStoreScreen() {
  const { 
    products,
    cart, 
    addToCart, 
    setIsCartOpen, 
    setSelectedProduct, 
    orders, 
    totalItems, 
    finalTotal 
  } = useCart();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOrdersHistory, setShowOrdersHistory] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchCategory = selectedCategory === 'all' || prod.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.nameTe.includes(searchQuery) ||
        prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleQuickAdd = (e: React.MouseEvent, product: DevotionalProduct) => {
    e.stopPropagation();
    addToCart(product, 1);
    setJustAddedId(product.id);
    setTimeout(() => {
      setJustAddedId(null);
    }, 1200);
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen': return <BookOpen className="w-7 h-7 text-[#D6A84B]" />;
      case 'Flame': return <Flame className="w-7 h-7 text-[#D6A84B]" />;
      case 'Compass': return <Compass className="w-7 h-7 text-[#D6A84B]" />;
      case 'Gift': return <Gift className="w-7 h-7 text-[#D6A84B]" />;
      case 'Smile': return <Smile className="w-7 h-7 text-[#D6A84B]" />;
      default: return <Sparkles className="w-7 h-7 text-[#D6A84B]" />;
    }
  };

  return (
    <div className="space-y-4 pb-28 pt-1 text-[#25372F] select-none">
      {/* Top Hero Store Banner */}
      <div className="relative rounded-3xl overflow-hidden p-5 bg-gradient-to-r from-[#075B42] via-[#0D7A5A] to-[#124B38] text-white shadow-md">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,#FDE68A,transparent_70%)] pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-[#D6A84B]/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-1.5 max-w-[85%]">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[#D6A84B] text-[10px] font-bold">
              <Sparkles className="w-3 h-3 text-[#D6A84B]" />
              <span>Devotional Seva Store • భక్తి భాండాగారం</span>
            </div>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF6EC] text-[#853F00] text-[9.5px] font-extrabold hover:bg-[#FEF3C7] transition-colors border border-[#D6A84B]/60 shadow-2xs"
            >
              <Shield className="w-3 h-3 text-[#D6A84B]" />
              <span>Admin Portal (నిర్వాహకుడు)</span>
            </Link>
          </div>

          <h1 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-white leading-tight">
            Sacred Essentials for Your Daily Sadhana
          </h1>

          <p className="text-[11px] text-white/80 leading-relaxed">
            Authentic scriptures, blessed Vrindavan Tulsi malas, pure brass puja idols, and meditation asanas.
          </p>

          <div className="pt-1 flex items-center gap-3 text-[10px] font-semibold text-[#FEF3C7]">
            <span className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" /> Free Temple Delivery
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Consecrated
            </span>
          </div>
        </div>
      </div>

      {/* Orders History Tab Toggle & Search Bar */}
      <div className="space-y-2">
        <div className="flex gap-2">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#788A82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scriptures, malas, brass idols..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#E8E1D3] text-xs text-[#25372F] placeholder-[#788A82] focus:outline-none focus:ring-1 focus:ring-[#075B42] focus:border-[#075B42] shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#788A82]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Orders History Button */}
          <button
            onClick={() => setShowOrdersHistory(!showOrdersHistory)}
            className={`px-3 py-2.5 rounded-2xl border text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showOrdersHistory
                ? 'bg-[#075B42] text-white border-[#075B42] shadow-xs'
                : 'bg-white border-[#E8E1D3] text-[#4A5B53] hover:bg-[#FAF6EC]'
            }`}
            title="View Past Orders"
          >
            <Package className="w-4 h-4" />
            <span className="hidden sm:inline">Orders</span>
            {orders.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#D6A84B] text-[#075B42] font-mono text-[9px] font-bold flex items-center justify-center">
                {orders.length}
              </span>
            )}
          </button>
        </div>

        {/* Category Pills (When not viewing orders) */}
        {!showOrdersHistory && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {DEVOTIONAL_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-[#075B42] text-white shadow-2xs'
                      : 'bg-white border border-[#E8E1D3] text-[#4A5B53] hover:bg-[#FAF6EC]'
                  }`}
                >
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Orders History View */}
      {showOrdersHistory ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-sm text-[#075B42] flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#D6A84B]" />
              <span>Your Devotional Orders ({orders.length})</span>
            </h3>
            <button
              onClick={() => setShowOrdersHistory(false)}
              className="text-xs font-bold text-[#853F00] hover:underline"
            >
              Back to Catalog
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-[#E8E1D3] space-y-2">
              <Package className="w-10 h-10 text-[#788A82] mx-auto opacity-50" />
              <p className="text-xs font-bold text-[#25372F]">No past orders yet</p>
              <p className="text-[11px] text-[#788A82]">
                Your sacred order confirmations and shipment tracking will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-3xl bg-white border border-[#E8E1D3] shadow-2xs space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#E8E1D3] text-xs">
                    <div>
                      <span className="font-mono font-bold text-[#075B42] block">
                        {ord.id}
                      </span>
                      <span className="text-[10px] text-[#788A82]">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                      {ord.status}
                    </span>
                  </div>

                  {/* Items list */}
                  <div className="space-y-1.5">
                    {ord.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-xs text-[#25372F]">
                        <span className="truncate max-w-[240px]">
                          {item.quantity}x {item.product.name}
                        </span>
                        <span className="font-mono font-semibold">
                          ₹{item.product.discountPrice * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#E8E1D3] flex justify-between items-center text-xs">
                    <span className="text-[#788A82] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Arriving {ord.estimatedDelivery}
                    </span>
                    <span className="font-bold text-[#075B42]">
                      Total: ₹{ord.total} ({ord.paymentMethod.toUpperCase()})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Product Cards Grid */
        <div className="grid grid-cols-2 gap-3">
          {filteredProducts.map((product) => {
            const isJustAdded = justAddedId === product.id;

            return (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className="bg-white rounded-3xl p-3 sm:p-4 border border-[#E8E1D3] shadow-2xs hover:border-[#075B42]/60 hover:shadow-xs transition-all flex flex-col justify-between group cursor-pointer relative overflow-hidden"
              >
                {/* Product Badge & Discount Tag */}
                <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start pointer-events-none">
                  {product.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-[#075B42] text-white text-[8.5px] font-bold shadow-2xs">
                      {product.badge}
                    </span>
                  )}
                  {product.price > product.discountPrice && (
                    <span className="px-1.5 py-0.5 rounded-md bg-[#853F00] text-[#FEF3C7] text-[8px] font-extrabold shadow-2xs border border-[#D6A84B]/40">
                      {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                    </span>
                  )}
                  {!product.inStock && (
                    <span className="px-1.5 py-0.5 rounded-md bg-stone-700 text-stone-200 text-[8px] font-bold">
                      Sold Out
                    </span>
                  )}
                </div>

                {/* Admin Quick Edit Button */}
                <Link
                  href={`/admin?edit=${product.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-2.5 right-2.5 z-20 px-2 py-1 rounded-lg bg-white/95 hover:bg-[#FEF3C7] border border-[#D6A84B]/60 text-[#853F00] text-[9px] font-extrabold shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                  title="Edit item picture, rates, discount, and stock"
                >
                  <Edit3 className="w-3 h-3 text-[#D6A84B]" />
                  <span>Edit</span>
                </Link>

                {/* Product Icon & Thumbnail Stage */}
                <div className="relative rounded-2xl bg-gradient-to-b from-[#FAF6EC] to-[#FAF8F5] border border-[#E8E1D3]/70 p-2 flex items-center justify-center min-h-[115px] mb-2 group-hover:scale-102 transition-transform overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-24 object-contain rounded-xl"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-white border border-[#D6A84B]/30 flex items-center justify-center shadow-2xs">
                      {getCategoryIcon(product.iconName)}
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[10px] text-[#853F00] font-bold">
                    <Star className="w-3 h-3 fill-[#D6A84B] text-[#D6A84B]" />
                    <span>{product.rating}</span>
                    <span className="text-[#788A82] font-normal">({product.reviewsCount})</span>
                  </div>

                  <h3 className="font-serif font-bold text-xs text-[#16221D] line-clamp-2 leading-tight group-hover:text-[#075B42] transition-colors">
                    {product.name}
                  </h3>

                  <p className="text-[10px] text-[#075B42] font-medium line-clamp-1">
                    {product.nameTe}
                  </p>
                </div>

                {/* Price & Add to Cart Action */}
                <div className="pt-2.5 mt-2 border-t border-[#E8E1D3] flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="font-mono font-bold text-sm text-[#075B42]">
                        ₹{product.discountPrice}
                      </span>
                      <span className="font-mono text-[10px] text-[#788A82] line-through">
                        ₹{product.price}
                      </span>
                    </div>
                  </div>

                  {/* Add Button */}
                  <button
                    onClick={(e) => handleQuickAdd(e, product)}
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      isJustAdded
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-[#FAF6EC] hover:bg-[#075B42] text-[#075B42] hover:text-white border border-[#D6A84B]/60'
                    }`}
                    title="Add to Sacred Cart"
                  >
                    {isJustAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4 stroke-[2.5]" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Sticky Cart Summary Pill (when items in cart) */}
      {totalItems > 0 && !showOrdersHistory && (
        <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto z-40">
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#075B42] via-[#0D7A5A] to-[#075B42] text-white shadow-xl border border-[#D6A84B]/60 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#D6A84B] text-[#075B42] flex items-center justify-center font-bold text-xs">
                {totalItems}
              </div>
              <div className="text-left">
                <span className="text-xs font-bold block">View Sacred Cart</span>
                <span className="text-[10px] text-emerald-200">Total: ₹{finalTotal}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-[#D6A84B]">
              <span>Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </motion.button>
        </div>
      )}
    </div>
  );
}
