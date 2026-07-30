'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface Product {
  _id: string;
  name: string;
  price: number;
  discountPrice: number;
  images: string[];
  brand: string;
  stock: number;
}

interface CartItem {
  _id: string;
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

interface Cart {
  _id: string;
  user: string;
  items: CartItem[];
}

interface CouponInfo {
  code: string;
  discount: number;
}

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
  coupon: CouponInfo | null;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity: number, size: string, color: string) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
  removeFromCart: (itemId: string) => Promise<boolean>;
  applyCouponCode: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  clearCart: () => Promise<void>;
  getCartTotals: () => {
    subtotal: number;
    discount: number;
    shipping: number;
    gst: number;
    grandTotal: number;
  };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<CouponInfo | null>(null);

  useEffect(() => {
    if (user && token) {
      fetchCart();
    } else {
      const saved = localStorage.getItem('guest_cart');
      if (saved) {
        try {
          setCart(JSON.parse(saved));
        } catch (e) {
          setCart(null);
        }
      } else {
        setCart(null);
      }
      setCoupon(null);
    }
  }, [user, token]);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await api.get('/cart');
      if (res.data?.success) {
        setCart(res.data.cart);
      }
    } catch (err: any) {
      console.error('Error fetching cart:', err);
      setError(err.response?.data?.message || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId: string, quantity: number, size: string, color: string): Promise<boolean> => {
    if (!user) {
      toast.error('Please login to continue.');
      router.push('/login');
      return false;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/cart', { productId, quantity, size, color });
      if (res.data?.success) {
        setCart(res.data.cart);
        toast.success('🛒 Product added to cart successfully!');
        return true;
      }
      toast.error(res.data?.message || 'Failed to add product to cart');
      return false;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to add product to cart';
      setError(msg);
      toast.error(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number): Promise<boolean> => {
    if (!user) {
      if (!cart) return false;
      const currentCart = { ...cart };
      const idx = currentCart.items.findIndex(item => item._id === itemId);
      if (idx > -1) {
        currentCart.items[idx].quantity = quantity;
        setCart(currentCart);
        localStorage.setItem('guest_cart', JSON.stringify(currentCart));
        return true;
      }
      return false;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.put(`/cart/${itemId}`, { quantity });
      if (res.data?.success) {
        setCart(res.data.cart);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update quantity');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (itemId: string): Promise<boolean> => {
    if (!user) {
      if (!cart) return false;
      const currentCart = { ...cart };
      currentCart.items = currentCart.items.filter(item => item._id !== itemId);
      setCart(currentCart);
      localStorage.setItem('guest_cart', JSON.stringify(currentCart));
      return true;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.delete(`/cart/${itemId}`);
      if (res.data?.success) {
        setCart(res.data.cart);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove item');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const applyCouponCode = async (code: string): Promise<boolean> => {
    if (!cart) return false;
    setError(null);
    const totals = getCartTotals();

    if (!user) {
      if (code === 'FASHION10' && totals.subtotal >= 1500) {
        setCoupon({
          code: 'FASHION10',
          discount: Math.round(totals.subtotal * 0.1)
        });
        return true;
      }
      if (code === 'WELCOME200' && totals.subtotal >= 1000) {
        setCoupon({
          code: 'WELCOME200',
          discount: 200
        });
        return true;
      }
      setError('Coupon code is invalid or minimum cart value was not reached.');
      return false;
    }

    try {
      const res = await api.post('/coupons/apply', { code, subtotal: totals.subtotal });
      if (res.data?.success) {
        setCoupon({
          code: res.data.couponCode,
          discount: res.data.discount
        });
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to apply coupon');
      return false;
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  const clearCart = async () => {
    if (!user) {
      setCart(null);
      setCoupon(null);
      localStorage.removeItem('guest_cart');
      return;
    }

    setLoading(true);
    try {
      const res = await api.delete('/cart');
      if (res.data?.success) {
        setCart(res.data.cart);
        setCoupon(null);
      }
    } catch (err) {
      console.error('Clear cart error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getCartTotals = () => {
    if (!cart || !cart.items || cart.items.length === 0) {
      return { subtotal: 0, discount: 0, shipping: 0, gst: 0, grandTotal: 0 };
    }

    const subtotal = cart.items.reduce((acc, item) => {
      const price = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;
      return acc + price * item.quantity;
    }, 0);

    const discount = coupon ? coupon.discount : 0;
    const shipping = subtotal - discount > 1000 ? 0 : 99;
    const gst = Math.round((subtotal - discount) * 0.18);
    const grandTotal = subtotal - discount + shipping + gst;

    return {
      subtotal,
      discount,
      shipping,
      gst,
      grandTotal
    };
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        coupon,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        applyCouponCode,
        removeCoupon,
        clearCart,
        getCartTotals
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
