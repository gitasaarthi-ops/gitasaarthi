'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Star, 
  Check, 
  Sparkles, 
  ShieldCheck, 
  Truck, 
  ShoppingBag, 
  Plus, 
  Minus,
  BookOpen,
  Flame,
  Compass,
  Gift,
  Smile,
  Edit3
} from 'lucide-react';
import { DevotionalProduct } from '../../../data/devotionalProducts';
import { useCart } from '../../../context/CartContext';
import { LotusIcon } from '../../common/SacredIcons';

export default function ProductDetailsModal() {
  const { selectedProduct, setSelectedProduct, addToCart, setIsCartOpen } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  if (!selectedProduct) return null;

  const handleAddToCart = () => {
    addToCart(selectedProduct, quantity);
    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
    }, 1500);
  };

  const handleBuyNow = () => {
    addToCart(selectedProduct, quantity);
    setSelectedProduct(null);
    setIsCartOpen(true);
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen': return <BookOpen className="w-12 h-12 text-[#D6A84B]" />;
      case 'Flame': return <Flame className="w-12 h-12 text-[#D6A84B]" />;
      case 'Compass': return <Compass className="w-12 h-12 text-[#D6A84B]" />;
      case 'Gift': return <Gift className="w-12 h-12 text-[#D6A84B]" />;
      case 'Smile': return <Smile className="w-12 h-12 text-[#D6A84B]" />;
      default: return <Sparkles className="w-12 h-12 text-[#D6A84B]" />;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-md max-h-[90vh] bg-[#FAF8F5] rounded-3xl border border-[#E8E1D3] shadow-2xl overflow-hidden flex flex-col justify-between"
        >
          {/* Top Sticky Header */}
          <div className="sticky top-0 z-20 bg-[#FAF8F5]/95 backdrop-blur-md px-4 py-3 border-b border-[#E8E1D3] flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#075B42]">
              <LotusIcon size={16} color="#D6A84B" />
              <span>Sacred Product Details</span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/admin?edit=${selectedProduct.id}`}
                onClick={() => setSelectedProduct(null)}
                className="px-2.5 py-1 rounded-xl bg-[#FAF6EC] hover:bg-[#FEF3C7] border border-[#D6A84B] text-[#853F00] text-[10px] font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                title="Edit this item in Admin Portal"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#D6A84B]" />
                <span>Edit in Admin</span>
              </Link>

              <button
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 rounded-full hover:bg-[#E9EFE8] text-[#788A82] hover:text-[#075B42] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Body Content */}
          <div className="p-5 space-y-4 overflow-y-auto">
            {/* Product Emblem / Visual Showcase */}
            <div className="relative rounded-2xl bg-gradient-to-br from-[#FAF6EC] via-white to-[#FAF6EC] border border-[#E8E1D3] p-4 flex flex-col items-center justify-center shadow-inner min-h-[170px] overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#D6A84B]/15 blur-2xl pointer-events-none" />
              
              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
                {selectedProduct.badge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#075B42] text-white text-[10px] font-bold shadow-xs">
                    {selectedProduct.badge}
                  </span>
                )}
                {selectedProduct.price > selectedProduct.discountPrice && (
                  <span className="px-2 py-0.5 rounded-md bg-[#853F00] text-[#FEF3C7] text-[9px] font-extrabold shadow-2xs border border-[#D6A84B]/40">
                    {Math.round(((selectedProduct.price - selectedProduct.discountPrice) / selectedProduct.price) * 100)}% OFF
                  </span>
                )}
              </div>

              {selectedProduct.imageUrl ? (
                <div className="w-full max-h-48 flex items-center justify-center py-2">
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.name}
                    className="max-h-44 object-contain rounded-2xl border border-[#D6A84B]/30 shadow-xs"
                  />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-white border border-[#D6A84B]/40 shadow-xs flex items-center justify-center mb-2">
                  {getCategoryIcon(selectedProduct.iconName)}
                </div>
              )}

              <span className="text-[10px] uppercase font-bold tracking-wider text-[#853F00] mt-1">
                {selectedProduct.category.replace('_', ' ')}
              </span>
            </div>

            {/* Title & Ratings */}
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#16221D] leading-snug">
                {selectedProduct.name}
              </h2>
              <p className="text-xs font-medium text-[#075B42]">
                {selectedProduct.nameTe}
              </p>

              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center gap-1 text-[#853F00] bg-[#FEF3C7] px-2 py-0.5 rounded-md text-[11px] font-bold">
                  <Star className="w-3.5 h-3.5 fill-[#D6A84B] text-[#D6A84B]" />
                  <span>{selectedProduct.rating}</span>
                </div>
                <span className="text-[11px] text-[#788A82]">
                  ({selectedProduct.reviewsCount} seeker reviews)
                </span>
                {selectedProduct.inStock ? (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    In Stock
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            {/* Price Box */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E8E1D3] flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#788A82] block">Seva Price:</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold font-mono text-[#075B42]">
                    ₹{selectedProduct.discountPrice}
                  </span>
                  <span className="text-xs font-mono text-[#788A82] line-through">
                    ₹{selectedProduct.price}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                    {Math.round(((selectedProduct.price - selectedProduct.discountPrice) / selectedProduct.price) * 100)}% OFF
                  </span>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center gap-2 bg-[#FAF6EC] p-1 rounded-xl border border-[#E8E1D3]">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-7 h-7 rounded-lg bg-white border border-[#E8E1D3] flex items-center justify-center text-[#25372F] hover:bg-slate-100 cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-mono font-bold text-xs w-5 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-7 h-7 rounded-lg bg-white border border-[#E8E1D3] flex items-center justify-center text-[#25372F] hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Spiritual Significance Box */}
            <div className="p-3.5 rounded-2xl bg-[#FAF6EC] border border-[#D6A84B]/40 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#853F00]">
                <Sparkles className="w-3.5 h-3.5 text-[#D6A84B]" />
                <span>Scriptural Significance</span>
              </div>
              <p className="text-xs text-[#25372F] font-serif italic leading-relaxed">
                {selectedProduct.spiritualSignificance}
              </p>
            </div>

            {/* Description */}
            <div className="space-y-1.5 text-xs">
              <h4 className="font-bold text-[#075B42]">About This Sacred Offering</h4>
              <p className="text-[#4A5B53] leading-relaxed">
                {selectedProduct.description}
              </p>
            </div>

            {/* Key Features */}
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-[#075B42]">Sanctified Features</h4>
              <ul className="space-y-1.5">
                {selectedProduct.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-[#25372F]">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Material & Guarantee Badges */}
            <div className="grid grid-cols-2 gap-2 text-[10px] text-[#4A5B53]">
              <div className="p-2.5 rounded-xl bg-white border border-[#E8E1D3] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#075B42] shrink-0" />
                <div>
                  <span className="font-bold block">100% Authentic</span>
                  <span>Temple Consecrated</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#E8E1D3] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#D6A84B] shrink-0" />
                <div>
                  <span className="font-bold block">Safe Delivery</span>
                  <span>Free on ₹499+</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Bottom Actions */}
          <div className="p-3 bg-white border-t border-[#E8E1D3] flex gap-2">
            <button
              onClick={handleAddToCart}
              disabled={!selectedProduct.inStock}
              className={`flex-1 py-3 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                !selectedProduct.inStock
                  ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                  : addedAnimation
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-[#FAF6EC] hover:bg-[#FEF3C7] text-[#075B42] border-[#D6A84B]'
              }`}
            >
              {addedAnimation ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Cart!</span>
                </>
              ) : !selectedProduct.inStock ? (
                <span>Currently Unavailable</span>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart (₹{selectedProduct.discountPrice * quantity})</span>
                </>
              )}
            </button>

            <button
              onClick={handleBuyNow}
              disabled={!selectedProduct.inStock}
              className={`flex-1 py-3 rounded-2xl text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 ${
                !selectedProduct.inStock
                  ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                  : 'bg-[#075B42] hover:bg-[#0D7A5A] cursor-pointer'
              }`}
            >
              <span>Instant Buy</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
