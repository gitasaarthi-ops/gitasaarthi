'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  CheckCircle2, 
  Sparkles, 
  Truck, 
  CreditCard, 
  QrCode, 
  Package, 
  MapPin, 
  Phone, 
  User, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useCart, ShippingAddress, Order } from '../../../context/CartContext';
import { LotusIcon } from '../../common/SacredIcons';

export default function CheckoutModal() {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    cart, 
    finalTotal, 
    placeOrder, 
    setIsCartOpen 
  } = useCart();

  const [fullName, setFullName] = useState('Arjuna Seeker');
  const [phone, setPhone] = useState('9876543210');
  const [pincode, setPincode] = useState('500081');
  const [addressLine, setAddressLine] = useState('Plot No. 108, Gita Vihar, Madhapur');
  const [city, setCity] = useState('Hyderabad');
  const [state, setState] = useState('Telangana');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isCheckoutOpen) return null;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPlacingOrder(true);

    const shipping: ShippingAddress = {
      fullName,
      phone,
      pincode,
      addressLine,
      city,
      state
    };

    // Simulate authentic processing delay for realism
    setTimeout(async () => {
      const order = await placeOrder(shipping, paymentMethod);
      setConfirmedOrder(order);
      setIsPlacingOrder(false);
    }, 1200);
  };

  const handleFinish = () => {
    setConfirmedOrder(null);
    setIsCheckoutOpen(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-md max-h-[92vh] bg-[#FAF8F5] rounded-3xl border border-[#E8E1D3] shadow-2xl overflow-hidden flex flex-col justify-between"
        >
          {/* Header */}
          <div className="p-4 bg-white border-b border-[#E8E1D3] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-[#075B42]">
              <LotusIcon size={16} color="#D6A84B" />
              <span>{confirmedOrder ? 'Order Confirmed' : 'Sacred Checkout'}</span>
            </div>

            {!confirmedOrder && (
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1 rounded-full text-[#788A82] hover:text-[#075B42]"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Body Content */}
          <div className="p-5 overflow-y-auto space-y-4">
            {confirmedOrder ? (
              /* Success Confirmation Screen */
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto border-2 border-emerald-500 shadow-md animate-bounce">
                  <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
                </div>

                <div className="space-y-1">
                  <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#853F00] text-[10px] font-bold border border-[#FDE68A]">
                    ॐ శ్రీకృష్ణాయ నమః • Auspicious Blessings
                  </span>
                  <h3 className="text-xl font-serif font-extrabold text-[#075B42] mt-2">
                    Sacred Order Confirmed!
                  </h3>
                  <p className="text-xs text-[#4A5B53] max-w-xs mx-auto">
                    Your devotional items are being consecrated, safely packed, and dispatched with temple care.
                  </p>
                </div>

                {/* Order Details Card */}
                <div className="p-4 rounded-2xl bg-white border border-[#E8E1D3] text-left text-xs space-y-2.5 shadow-2xs">
                  <div className="flex justify-between items-center pb-2 border-b border-[#E8E1D3]">
                    <span className="text-[#788A82]">Order Reference:</span>
                    <span className="font-mono font-bold text-[#075B42]">{confirmedOrder.id}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#788A82]">Estimated Delivery:</span>
                    <span className="font-bold text-[#25372F]">{confirmedOrder.estimatedDelivery}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#788A82]">Payment Mode:</span>
                    <span className="font-bold uppercase text-[#075B42]">{confirmedOrder.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-[#E8E1D3]">
                    <span className="font-bold text-[#16221D]">Total Amount:</span>
                    <span className="font-mono font-extrabold text-[#075B42] text-sm">₹{confirmedOrder.total}</span>
                  </div>
                </div>

                {/* Delivery Address Preview */}
                <div className="p-3 rounded-2xl bg-[#FAF6EC] border border-[#E8E1D3] text-left text-[11px] space-y-1">
                  <span className="font-bold text-[#075B42] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Delivering to:
                  </span>
                  <p className="text-[#25372F] font-medium">
                    {confirmedOrder.shippingAddress.fullName} • {confirmedOrder.shippingAddress.phone}
                  </p>
                  <p className="text-[#788A82]">
                    {confirmedOrder.shippingAddress.addressLine}, {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state} - {confirmedOrder.shippingAddress.pincode}
                  </p>
                </div>

                <button
                  onClick={handleFinish}
                  className="w-full py-3.5 rounded-2xl bg-[#075B42] text-white text-xs font-bold hover:bg-[#0D7A5A] transition-colors shadow-xs cursor-pointer"
                >
                  Return to Devotional Store
                </button>
              </div>
            ) : (
              /* Checkout Form */
              <form onSubmit={handleSubmitOrder} className="space-y-4">
                {/* Delivery Address Section */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#075B42]">
                    <MapPin className="w-4 h-4 text-[#D6A84B]" />
                    <span>Prasadam Delivery Address</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#4A5B53]">Full Name</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full p-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#4A5B53]">Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full p-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 text-xs">
                    <label className="text-[10px] font-bold text-[#4A5B53]">Street Address &amp; House No.</label>
                    <input
                      type="text"
                      required
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      className="w-full p-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#4A5B53]">City</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full p-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#4A5B53]">State</label>
                      <input
                        type="text"
                        required
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full p-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#4A5B53]">Pincode</label>
                      <input
                        type="text"
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="w-full p-2 rounded-xl bg-white border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#075B42]"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div className="space-y-2 pt-2 border-t border-[#E8E1D3]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#075B42]">
                    <CreditCard className="w-4 h-4 text-[#D6A84B]" />
                    <span>Select Payment Method</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {/* UPI */}
                    <label 
                      onClick={() => setPaymentMethod('upi')}
                      className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                        paymentMethod === 'upi'
                          ? 'bg-white border-[#075B42] ring-1 ring-[#075B42]'
                          : 'bg-white/60 border-[#E8E1D3] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
                          <QrCode className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold text-[#16221D] block">UPI / Google Pay / PhonePe</span>
                          <span className="text-[10px] text-[#788A82]">Instant zero-fee payment</span>
                        </div>
                      </div>
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'upi'}
                        onChange={() => setPaymentMethod('upi')}
                        className="accent-[#075B42]"
                      />
                    </label>

                    {/* Cards / Net Banking */}
                    <label 
                      onClick={() => setPaymentMethod('card')}
                      className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                        paymentMethod === 'card'
                          ? 'bg-white border-[#075B42] ring-1 ring-[#075B42]'
                          : 'bg-white/60 border-[#E8E1D3] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-amber-50 text-[#853F00] flex items-center justify-center font-bold">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold text-[#16221D] block">Debit / Credit Card / Netbanking</span>
                          <span className="text-[10px] text-[#788A82]">All Indian banks supported</span>
                        </div>
                      </div>
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'card'}
                        onChange={() => setPaymentMethod('card')}
                        className="accent-[#075B42]"
                      />
                    </label>

                    {/* Cash on Delivery */}
                    <label 
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                        paymentMethod === 'cod'
                          ? 'bg-white border-[#075B42] ring-1 ring-[#075B42]'
                          : 'bg-white/60 border-[#E8E1D3] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                          <Package className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold text-[#16221D] block">Cash on Delivery (COD)</span>
                          <span className="text-[10px] text-[#788A82]">Pay at doorstep upon delivery</span>
                        </div>
                      </div>
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                        className="accent-[#075B42]"
                      />
                    </label>
                  </div>
                </div>

                {/* Final Order Price Box */}
                <div className="p-3.5 rounded-2xl bg-white border border-[#E8E1D3] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[#788A82] block text-[10px]">Total Amount to Pay:</span>
                    <span className="font-mono font-bold text-lg text-[#075B42]">₹{finalTotal}</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Secure Payment
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isPlacingOrder}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#075B42] via-[#0D7A5A] to-[#075B42] text-white text-xs font-bold hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isPlacingOrder ? (
                    <span>Blessing &amp; Consecrating Order...</span>
                  ) : (
                    <>
                      <span>Place Sacred Order (₹{finalTotal})</span>
                      <ArrowRight className="w-4 h-4 text-[#D6A84B]" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
