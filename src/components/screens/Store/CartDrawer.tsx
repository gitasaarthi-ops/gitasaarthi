'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Tag, 
  ArrowRight, 
  Sparkles,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import { LotusIcon } from '../../common/SacredIcons';

export default function CartDrawer() {
  const { 
    cart, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart, 
    subtotal, 
    discount, 
    finalTotal, 
    appliedCoupon, 
    applyCoupon, 
    removeCoupon,
    setIsCheckoutOpen
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ success?: boolean; message?: string } | null>(null);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = codeToApply || couponInput;
    if (!code.trim()) return;
    const res = applyCoupon(code);
    setCouponFeedback(res);
    if (res.success) {
      setCouponInput('');
    }
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const freeDeliveryThreshold = 499;
  const neededForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end select-none"
        onClick={() => setIsCartOpen(false)}
      >
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl flex flex-col justify-between border-l border-[#E8E1D3]"
        >
          {/* Header */}
          <div className="p-4 bg-white border-b border-[#E8E1D3] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#075B42]" />
              <h2 className="font-serif font-bold text-base text-[#075B42]">
                Sacred Cart (భక్తి పాత్ర)
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#853F00] text-[10px] font-bold">
                {cart.reduce((s, i) => s + i.quantity, 0)} Items
              </span>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-full hover:bg-slate-100 text-[#788A82] hover:text-[#075B42] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Free Delivery Banner */}
            <div className="p-3 rounded-2xl bg-[#FAF6EC] border border-[#D6A84B]/40 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#075B42]">
                  <Truck className="w-4 h-4 text-[#D6A84B]" />
                  <span>
                    {neededForFreeDelivery === 0 
                      ? 'You unlocked FREE Temple Delivery! 🎉' 
                      : `Add ₹${neededForFreeDelivery} more for FREE Delivery`}
                  </span>
                </span>
                <span className="text-[10px] text-[#788A82]">Target: ₹{freeDeliveryThreshold}</span>
              </div>
              <div className="w-full h-1.5 bg-black/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[#075B42] to-[#D6A84B] rounded-full transition-all"
                  style={{ width: `${Math.min(100, (subtotal / freeDeliveryThreshold) * 100)}%` }}
                />
              </div>
            </div>

            {/* Empty State */}
            {cart.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 rounded-full bg-[#FAF6EC] text-[#D6A84B] flex items-center justify-center mx-auto border border-[#E8E1D3]">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-serif font-bold text-[#25372F]">
                  Your Sacred Cart is Empty
                </h3>
                <p className="text-xs text-[#788A82] max-w-xs mx-auto">
                  Explore our blessed collection of scriptures, original Tulsi malas, and puja items.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2 px-5 py-2.5 rounded-2xl bg-[#075B42] text-white text-xs font-bold hover:bg-[#0D7A5A] transition-colors cursor-pointer"
                >
                  Explore Devotional Store
                </button>
              </div>
            ) : (
              /* Cart Items List */
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#E8E1D3] shadow-2xs flex gap-3 items-center"
                  >
                    {/* Item Icon Avatar */}
                    <div className="w-12 h-12 rounded-xl bg-[#FAF6EC] border border-[#E8E1D3] flex items-center justify-center shrink-0 text-[#075B42]">
                      <LotusIcon size={20} color="#D6A84B" />
                    </div>

                    {/* Title & Price */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif font-bold text-xs text-[#16221D] line-clamp-1">
                        {item.product.name}
                      </h4>
                      <span className="text-[10px] text-[#788A82] line-clamp-1">
                        {item.product.material}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono font-bold text-xs text-[#075B42]">
                          ₹{item.product.discountPrice * item.quantity}
                        </span>
                        <span className="text-[10px] font-mono text-[#788A82] line-through">
                          ₹{item.product.price * item.quantity}
                        </span>
                      </div>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center gap-1.5 bg-[#FAF6EC] p-1 rounded-xl border border-[#E8E1D3] shrink-0">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="w-6 h-6 rounded-lg bg-white border border-[#E8E1D3] flex items-center justify-center text-[#25372F] hover:bg-slate-50 cursor-pointer"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="font-mono font-bold text-xs w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="w-6 h-6 rounded-lg bg-white border border-[#E8E1D3] flex items-center justify-center text-[#25372F] hover:bg-slate-50 cursor-pointer"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    {/* Delete Item */}
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Coupons Section (if cart not empty) */}
            {cart.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="p-3 rounded-2xl bg-white border border-[#E8E1D3] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#075B42]">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#D6A84B]" />
                      <span>Sacred Promo Code</span>
                    </span>
                    {appliedCoupon && (
                      <span className="text-[10px] text-emerald-600 font-mono">
                        {appliedCoupon} APPLIED!
                      </span>
                    )}
                  </div>

                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                      <span className="font-bold text-emerald-800">
                        Code: {appliedCoupon} (-₹{discount})
                      </span>
                      <button
                        onClick={removeCoupon}
                        className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter coupon (e.g. GITA10)"
                        className="flex-1 p-2 rounded-xl bg-[#FAF8F5] border border-[#E8E1D3] text-xs uppercase font-mono tracking-wider focus:outline-none focus:border-[#075B42]"
                      />
                      <button
                        onClick={() => handleApplyCoupon()}
                        className="px-3 py-2 rounded-xl bg-[#075B42] text-white text-xs font-bold hover:bg-[#0D7A5A] transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  )}

                  {couponFeedback && (
                    <p className={`text-[10px] font-semibold ${couponFeedback.success ? 'text-emerald-700' : 'text-red-600'}`}>
                      {couponFeedback.message}
                    </p>
                  )}

                  {/* Quick Clickable Suggestions */}
                  {!appliedCoupon && (
                    <div className="flex items-center gap-2 pt-1 text-[10px]">
                      <span className="text-[#788A82]">Suggested:</span>
                      <button
                        onClick={() => handleApplyCoupon('GITA10')}
                        className="px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#853F00] font-mono font-bold hover:bg-amber-200 cursor-pointer"
                      >
                        GITA10 (10% OFF)
                      </button>
                      <button
                        onClick={() => handleApplyCoupon('KRISHNA50')}
                        className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#075B42] font-mono font-bold hover:bg-emerald-100 cursor-pointer"
                      >
                        KRISHNA50 (₹50 OFF)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Checkout Footer (if cart not empty) */}
          {cart.length > 0 && (
            <div className="p-4 bg-white border-t border-[#E8E1D3] space-y-3 shadow-lg">
              {/* Order Summary */}
              <div className="space-y-1.5 text-xs text-[#4A5B53]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono">₹{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Devotional Discount</span>
                    <span className="font-mono">-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Temple Delivery</span>
                  <span className="font-bold text-emerald-700">FREE</span>
                </div>
                <div className="pt-2 border-t border-[#E8E1D3] flex justify-between text-sm font-bold text-[#16221D]">
                  <span>Total Payable</span>
                  <span className="font-mono text-base text-[#075B42]">₹{finalTotal}</span>
                </div>
              </div>

              {/* Checkout Action */}
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#075B42] via-[#0D7A5A] to-[#075B42] text-white text-xs font-bold tracking-wide shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Sacred Checkout (₹{finalTotal})</span>
                <ArrowRight className="w-4 h-4 text-[#D6A84B]" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
