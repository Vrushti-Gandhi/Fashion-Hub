'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import adminAxios from '@/lib/adminAxios';
import { ArrowLeft, Upload, Save, X, Image as ImageIcon, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import type { Category, Product } from '@/types';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [category, setCategory] = useState('Women');
  const [brand, setBrand] = useState('Fashion Hub');
  const [stock, setStock] = useState('10');
  const [sku, setSku] = useState('');
  const [status, setStatus] = useState('Active');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);

  // Sizes & Colors
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);

  // Images State
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [customUrlInput, setCustomUrlInput] = useState('');

  const defaultCategoryOptions = ['Women', 'Men', 'Kids', 'Accessories', 'Beauty'];
  const allSizesList = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
  const allColorsList = ['Pink', 'White', 'Black', 'Red', 'Blue', 'Beige', 'Rose Gold', 'Denim Blue', 'Yellow'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          adminAxios.get('/admin/categories'),
          adminAxios.get(`/admin/products/${productId}`).catch(() =>
            adminAxios.get(`/products/${productId}`)
          )
        ]);

        if (catRes.data?.categories) {
          setCategories(catRes.data.categories);
        }

        const prod: Product = prodRes.data.product || prodRes.data;
        if (prod) {
          setName(prod.name || '');
          setDescription(prod.description || '');
          setPrice((prod.price || 0).toString());
          setDiscountPrice((prod.discountPrice || 0).toString());
          setCategory(typeof prod.category === 'object' ? (prod.category as any).name || (prod.category as any)._id : prod.category || 'Women');
          setBrand(prod.brand || 'Fashion Hub');
          setStock((prod.stock || 0).toString());
          setSku(prod.sku || '');
          setStatus(prod.status || 'Active');
          setIsFeatured(!!prod.isFeatured);
          setIsTrending(!!prod.isTrending);
          setIsBestSeller(!!prod.isBestSeller);
          setSelectedSizes(prod.sizes || ['S', 'M', 'L']);
          setSelectedColors(prod.colors || ['Pink', 'White', 'Black']);
          setExistingImages(prod.images || []);
        }
      } catch (err: any) {
        setMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to load product data.' });
      } finally {
        setLoadingProduct(false);
      }
    };

    if (productId) fetchData();
  }, [productId]);

  const toggleSize = (size: string) => {
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  };

  const toggleColor = (color: string) => {
    setSelectedColors(prev => prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setImageFiles(prev => [...prev, ...filesArray]);
    }
  };

  const addCustomImageUrl = () => {
    if (!customUrlInput.trim()) return;
    if (!customUrlInput.startsWith('http')) {
      setMsg({ type: 'error', text: 'Please enter a valid HTTP/HTTPS image URL' });
      return;
    }
    setExistingImages(prev => [...prev, customUrlInput.trim()]);
    setCustomUrlInput('');
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewFile = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !price || !category) {
      setMsg({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    setLoading(true);
    setMsg(null);

    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('description', description.trim());
      formData.append('price', price);
      formData.append('discountPrice', discountPrice || '0');
      formData.append('category', category);
      formData.append('brand', brand.trim());
      formData.append('stock', stock || '0');
      formData.append('sku', sku.trim());
      formData.append('status', status);
      formData.append('sizes', selectedSizes.join(','));
      formData.append('colors', selectedColors.join(','));
      formData.append('isFeatured', isFeatured ? 'true' : 'false');
      formData.append('isTrending', isTrending ? 'true' : 'false');
      formData.append('isBestSeller', isBestSeller ? 'true' : 'false');

      // Append new file uploads
      imageFiles.forEach(file => {
        formData.append('images', file);
      });

      // Append retained existing image URLs
      existingImages.forEach(url => {
        formData.append('images', url);
      });

      await adminAxios.put(`/admin/products/${productId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMsg({ type: 'success', text: 'Product updated successfully! Redirecting to products...' });
      setTimeout(() => {
        router.push('/products');
      }, 1500);
    } catch (err: any) {
      const errorText = err?.response?.data?.message || err?.message || 'Failed to update product';
      setMsg({ type: 'error', text: errorText });
    } finally {
      setLoading(false);
    }
  };

  if (loadingProduct) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400 font-medium">Loading Product Details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/products" className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Edit Product</h1>
            <p className="text-xs text-slate-400">Update details and inventory for product ID: {productId}</p>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {msg && (
        <div className={`p-4 rounded-xl flex items-center justify-between border ${msg.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
          <div className="flex items-center gap-2">
            {msg.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
            <span className="text-sm font-medium">{msg.text}</span>
          </div>
          <button onClick={() => setMsg(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Basic Information</h2>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Classic White Linen Blazer"
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description *</label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Detailed product features..."
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="4999"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Discount Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={discountPrice}
                    onChange={e => setDiscountPrice(e.target.value)}
                    placeholder="3999"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* Media Upload */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Product Images</h2>

              {/* Upload Dropzone */}
              <div className="border-2 border-dashed border-slate-700 hover:border-purple-500 rounded-2xl p-6 text-center transition cursor-pointer relative bg-slate-800/40">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="flex flex-col items-center space-y-2">
                  <Upload className="w-8 h-8 text-purple-400" />
                  <p className="text-sm font-medium text-slate-200">Click or drag new images to upload</p>
                  <p className="text-xs text-slate-500">New files will be appended to existing gallery</p>
                </div>
              </div>

              {/* Custom Image URL Direct Input */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Add Custom Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customUrlInput}
                    onChange={e => setCustomUrlInput(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={addCustomImageUrl}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-purple-400 border border-slate-700 rounded-xl text-sm font-medium transition"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              {/* Previews */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {existingImages.map((url, idx) => (
                  <div key={`existing-${idx}`} className="relative aspect-square rounded-xl overflow-hidden bg-slate-800 border border-slate-700 group">
                    <img src={url} alt="existing image" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-red-600/80 hover:bg-red-600 text-white rounded-lg transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {imageFiles.map((file, idx) => (
                  <div key={`newfile-${idx}`} className="relative aspect-square rounded-xl overflow-hidden bg-slate-800 border border-slate-700 group">
                    <img src={URL.createObjectURL(file)} alt="new preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeNewFile(idx)}
                      className="absolute top-1 right-1 p-1 bg-red-600/80 hover:bg-red-600 text-white rounded-lg transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Variants: Sizes & Colors */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Variants & Attributes</h2>

              {/* Sizes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Available Sizes</label>
                <div className="flex flex-wrap gap-2">
                  {allSizesList.map(sz => {
                    const active = selectedSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${active ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'}`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Available Colors</label>
                <div className="flex flex-wrap gap-2">
                  {allColorsList.map(clr => {
                    const active = selectedColors.includes(clr);
                    return (
                      <button
                        key={clr}
                        type="button"
                        onClick={() => toggleColor(clr)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${active ? 'bg-pink-600 border-pink-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'}`}
                      >
                        {clr}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            {/* Category & Status */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Organization</h2>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Category *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {defaultCategoryOptions.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Brand</label>
                <input
                  type="text"
                  value={brand}
                  onChange={e => setBrand(e.target.value)}
                  placeholder="Mango"
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Stock Inventory</label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={e => setStock(e.target.value)}
                  placeholder="15"
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">SKU Code</label>
                <input
                  type="text"
                  value={sku}
                  onChange={e => setSku(e.target.value)}
                  placeholder="FH-W-002"
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Visibility Toggles */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Promotional Flags</h2>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-medium text-slate-300">Featured Product</span>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={e => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-medium text-slate-300">Trending Hits</span>
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={e => setIsTrending(e.target.checked)}
                  className="w-4 h-4 accent-pink-600 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-medium text-slate-300">Best Seller</span>
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={e => setIsBestSeller(e.target.checked)}
                  className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                />
              </label>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl font-semibold shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Updating Product...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
