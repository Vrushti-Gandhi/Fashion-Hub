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
  ratings: number;
}

interface Wishlist {
  _id: string;
  user: string;
  products: Product[];
}

interface WishlistContextType {
  wishlist: Wishlist | null;
  loading: boolean;
  error: string | null;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  const router = useRouter();
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && token) {
      fetchWishlist();
    } else {
      setWishlist(null);
    }
  }, [user, token]);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const res = await api.get('/wishlist');
      if (res.data?.success) {
        setWishlist(res.data.wishlist);
      }
    } catch (err: any) {
      console.error('Error fetching wishlist:', err);
      setError(err.response?.data?.message || 'Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const toggleWishlist = async (productId: string): Promise<boolean> => {
    if (!user) {
      toast.error('Please login to continue.');
      router.push('/login');
      return false;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/wishlist', { productId });
      if (res.data?.success) {
        setWishlist(res.data.wishlist);
        const msg = res.data.isAdded ? '❤️ Added to Wishlist' : '💔 Removed from Wishlist';
        toast.success(msg);
        return true;
      }
      toast.error(res.data?.message || 'Failed to update wishlist');
      return false;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update wishlist';
      setError(msg);
      toast.error(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const isInWishlist = (productId: string): boolean => {
    if (!wishlist || !wishlist.products) return false;
    return wishlist.products.some(p => p._id === productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        error,
        fetchWishlist,
        toggleWishlist,
        isInWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
