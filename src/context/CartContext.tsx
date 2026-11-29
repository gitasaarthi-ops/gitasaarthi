'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { DevotionalProduct, DEVOTIONAL_PRODUCTS } from '../data/devotionalProducts';

export interface CartItem {
  product: DevotionalProduct;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  pincode: string;
  addressLine: string;
  city: string;
  state: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: 'upi' | 'card' | 'cod';
  status: 'Confirmed' | 'Prasadam Packed' | 'Shipped' | 'Delivered';
  createdAt: string;
  estimatedDelivery: string;
}

interface CartContextType {
  products: DevotionalProduct[];
  addProduct: (product: DevotionalProduct) => void;
  updateProduct: (product: DevotionalProduct) => void;
  deleteProduct: (productId: string) => void;
  resetProducts: () => void;
  cart: CartItem[];
  addToCart: (product: DevotionalProduct, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  discount: number;
  finalTotal: number;
  appliedCoupon: string | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  selectedProduct: DevotionalProduct | null;
  setSelectedProduct: (product: DevotionalProduct | null) => void;
  orders: Order[];
  placeOrder: (shipping: ShippingAddress, paymentMethod: 'upi' | 'card' | 'cod') => Promise<Order>;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  deleteOrder: (orderId: string) => void;
  seedSampleOrders: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_CART_KEY = 'gitasaarthi_devotional_cart';
const LOCAL_STORAGE_ORDERS_KEY = 'gitasaarthi_devotional_orders';
const LOCAL_STORAGE_PRODUCTS_KEY = 'gitasaarthi_admin_products';

const SAMPLE_ORDERS: Order[] = [
  {
    id: 'GS-ORD-841920',
    items: [
      { product: DEVOTIONAL_PRODUCTS[0], quantity: 1 }
    ],
    subtotal: 599,
    discount: 50,
    total: 549,
    shippingAddress: {
      fullName: 'Srikanth Varma',
      phone: '+91 98480 12345',
      pincode: '500034',
      addressLine: 'Flat 402, Sri Krishna Nilayam, Road No. 12',
      city: 'Hyderabad',
      state: 'Telangana',
    },
    paymentMethod: 'upi',
    status: 'Delivered',
    createdAt: '2026-01-15T10:30:00.000Z',
    estimatedDelivery: 'Sat, Jan 19',
  },
  {
    id: 'GS-ORD-729410',
    items: [
      { product: DEVOTIONAL_PRODUCTS[1], quantity: 2 },
      { product: DEVOTIONAL_PRODUCTS[3], quantity: 1 }
    ],
    subtotal: 897,
    discount: 100,
    total: 797,
    shippingAddress: {
      fullName: 'Ananya Sharma',
      phone: '+91 94401 56789',
      pincode: '517501',
      addressLine: 'House 12-4-56, Alipiri Temple Bypass Road',
      city: 'Tirupati',
      state: 'Andhra Pradesh',
    },
    paymentMethod: 'card',
    status: 'Shipped',
    createdAt: '2026-02-20T14:15:00.000Z',
    estimatedDelivery: 'Sun, Feb 24',
  },
  {
    id: 'GS-ORD-512398',
    items: [
      { product: DEVOTIONAL_PRODUCTS[2], quantity: 1 }
    ],
    subtotal: 549,
    discount: 0,
    total: 549,
    shippingAddress: {
      fullName: 'Venkata Raman Murthy',
      phone: '+91 91234 88765',
      pincode: '500032',
      addressLine: 'Plot 88, Vaikuntam Enclave, Gachibowli',
      city: 'Hyderabad',
      state: 'Telangana',
    },
    paymentMethod: 'upi',
    status: 'Prasadam Packed',
    createdAt: '2026-03-10T09:45:00.000Z',
    estimatedDelivery: 'Wed, Mar 14',
  },
  {
    id: 'GS-ORD-394812',
    items: [
      { product: DEVOTIONAL_PRODUCTS[4], quantity: 2 }
    ],
    subtotal: 958,
    discount: 100,
    total: 858,
    shippingAddress: {
      fullName: 'Raghavendra Rao',
      phone: '+91 99887 76655',
      pincode: '530016',
      addressLine: 'Door 5-11-2, Dwaraka Nagar 3rd Lane',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
    },
    paymentMethod: 'cod',
    status: 'Confirmed',
    createdAt: '2026-11-28T08:20:00.000Z',
    estimatedDelivery: 'Tue, Dec 02',
  }
];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<DevotionalProduct[]>(DEVOTIONAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<DevotionalProduct | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  // Load products, cart & orders from localStorage
  useEffect(() => {
    try {
      const storedProducts = localStorage.getItem(LOCAL_STORAGE_PRODUCTS_KEY);
      if (storedProducts) {
        const parsed = JSON.parse(storedProducts);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
        }
      }

      const storedCart = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }

      const storedOrders = localStorage.getItem(LOCAL_STORAGE_ORDERS_KEY);
      if (storedOrders) {
        const parsedOrders = JSON.parse(storedOrders);
        if (Array.isArray(parsedOrders) && parsedOrders.length > 0) {
          setOrders(parsedOrders);
        } else {
          setOrders(SAMPLE_ORDERS);
          localStorage.setItem(LOCAL_STORAGE_ORDERS_KEY, JSON.stringify(SAMPLE_ORDERS));
        }
      } else {
        setOrders(SAMPLE_ORDERS);
        localStorage.setItem(LOCAL_STORAGE_ORDERS_KEY, JSON.stringify(SAMPLE_ORDERS));
      }
    } catch (err) {
      console.warn('[CartContext] Storage load error:', err);
    }
  }, []);

  // Save products changes to localStorage
  const saveProducts = (newProducts: DevotionalProduct[]) => {
    setProducts(newProducts);
    try {
      localStorage.setItem(LOCAL_STORAGE_PRODUCTS_KEY, JSON.stringify(newProducts));
    } catch (err) {
      console.warn('[CartContext] Product storage save error:', err);
    }
  };

  const addProduct = (newProduct: DevotionalProduct) => {
    const updated = [newProduct, ...products];
    saveProducts(updated);
  };

  const updateProduct = (updatedProduct: DevotionalProduct) => {
    const updated = products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    saveProducts(updated);

    // Also update in cart if present
    setCart((prevCart) => {
      const cartHasItem = prevCart.some((item) => item.product.id === updatedProduct.id);
      if (!cartHasItem) return prevCart;
      const newCart = prevCart.map((item) =>
        item.product.id === updatedProduct.id ? { ...item, product: updatedProduct } : item
      );
      try {
        localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(newCart));
      } catch {}
      return newCart;
    });

    if (selectedProduct?.id === updatedProduct.id) {
      setSelectedProduct(updatedProduct);
    }
  };

  const deleteProduct = (productId: string) => {
    const updated = products.filter((p) => p.id !== productId);
    saveProducts(updated);
    removeFromCart(productId);
    if (selectedProduct?.id === productId) {
      setSelectedProduct(null);
    }
  };

  const resetProducts = () => {
    saveProducts(DEVOTIONAL_PRODUCTS);
  };

  // Save cart changes
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    try {
      localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(newCart));
    } catch {}
  };

  const addToCart = (product: DevotionalProduct, quantity: number = 1) => {
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);
    let updated: CartItem[];

    if (existingIndex > -1) {
      updated = [...cart];
      updated[existingIndex].quantity += quantity;
    } else {
      updated = [...cart, { product, quantity }];
    }

    saveCart(updated);
  };

  const removeFromCart = (productId: string) => {
    const updated = cart.filter((item) => item.product.id !== productId);
    saveCart(updated);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const updated = cart.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
    setAppliedCoupon(null);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.discountPrice * item.quantity,
    0
  );

  let discount = 0;
  if (appliedCoupon === 'GITA10') {
    discount = Math.round(subtotal * 0.1); // 10% off
  } else if (appliedCoupon === 'KRISHNA50') {
    discount = Math.min(subtotal, 50); // Flat ₹50 off
  } else if (appliedCoupon === 'SEVA100' && subtotal >= 999) {
    discount = 100; // Flat ₹100 off on ₹999+
  }

  const finalTotal = Math.max(0, subtotal - discount);

  const applyCoupon = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (trimmed === 'GITA10') {
      setAppliedCoupon('GITA10');
      return { success: true, message: 'Divine 10% Discount Applied!' };
    }
    if (trimmed === 'KRISHNA50') {
      setAppliedCoupon('KRISHNA50');
      return { success: true, message: '₹50 Sacred Seva Discount Applied!' };
    }
    if (trimmed === 'SEVA100') {
      if (subtotal < 999) {
        return { success: false, message: 'Valid only on orders above ₹999' };
      }
      setAppliedCoupon('SEVA100');
      return { success: true, message: '₹100 Blessed Discount Applied!' };
    }
    return { success: false, message: 'Invalid coupon code. Try GITA10' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const placeOrder = async (
    shippingAddress: ShippingAddress,
    paymentMethod: 'upi' | 'card' | 'cod'
  ): Promise<Order> => {
    const orderId = `GS-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const deliveryDate = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000); // 4 days delivery

    const newOrder: Order = {
      id: orderId,
      items: [...cart],
      subtotal,
      discount,
      total: finalTotal,
      shippingAddress,
      paymentMethod,
      status: 'Confirmed',
      createdAt: now.toISOString(),
      estimatedDelivery: deliveryDate.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    };

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    try {
      localStorage.setItem(LOCAL_STORAGE_ORDERS_KEY, JSON.stringify(updatedOrders));
    } catch {}

    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    setOrders(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_ORDERS_KEY, JSON.stringify(updated));
    } catch {}
  };

  const deleteOrder = (orderId: string) => {
    const updated = orders.filter((o) => o.id !== orderId);
    setOrders(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_ORDERS_KEY, JSON.stringify(updated));
    } catch {}
  };

  const seedSampleOrders = () => {
    setOrders(SAMPLE_ORDERS);
    try {
      localStorage.setItem(LOCAL_STORAGE_ORDERS_KEY, JSON.stringify(SAMPLE_ORDERS));
    } catch {}
  };

  return (
    <CartContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        resetProducts,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        discount,
        finalTotal,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        selectedProduct,
        setSelectedProduct,
        orders,
        placeOrder,
        updateOrderStatus,
        deleteOrder,
        seedSampleOrders,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
