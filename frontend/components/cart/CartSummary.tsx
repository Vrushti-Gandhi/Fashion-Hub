'use client';

import React, { useState } from 'react';
import Button from '../common/Button';
import Input from '../common/Input';
import { FiPercent, FiX, FiCheck } from 'react-icons/fi';

interface CouponInfo {
  code: string;
  discount: number;
}

interface CartTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  gst: number;
  grandTotal: number;
}

interface CartSummaryProps {
  totals: CartTotals;
  coupon: CouponInfo | null;
  onApplyCoupon: (code: string) => Promise<boolean>;
  onRemoveCoupon: () => void;
  onCheckout: () => void;
  error?: string | null;
}

const CartSummary: React.FC<CartSummaryProps> = ({
  totals,
  coupon,
  onApplyCoupon,
  onRemoveCoupon,
  onCheckout,
  error
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [localError, setLocalError] = useState('');
  const [applying, setApplying] = useState(false);

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplying(true);
    setLocalError('');

    const success = await onApplyCoupon(couponCode.trim());
    if (success) {
      setCouponCode('');
    } else {
      setLocalError(error || 'Failed to apply coupon. Check purchase minimums.');
    }
    setApplying(false);
  };

  return (
    <div className="space-y-6 select-none">
      {/* Promo Voucher Area */}
      <div className="p-6 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl space-y-4">
        <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center">
          <FiPercent className="mr-1.5 text-pink-600" /> Apply Promo Code
        </h3>

        {coupon ? (
          <div className="bg-emerald-50 dark:bg-emerald-950/15 border border-emerald-100 dark:border-emerald-900/35 p-4 rounded-2xl flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
            <div className="flex items-center space-x-2">
              <FiCheck size={16} className="shrink-0 animate-bounce" />
              <span>
                Voucher <strong>{coupon.code}</strong> applied (Saved ₹{coupon.discount})
              </span>
            </div>
            <button
              onClick={onRemoveCoupon}
              className="p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-full"
            >
              <FiX size={14} />
            </button>
          </div>
        ) : (
          <form onSubmit={handleCouponSubmit} className="space-y-2">
            <div className="flex space-x-2">
              <div className="w-full">
                <Input
                  type="text"
                  placeholder="e.g. FASHION10"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="uppercase font-semibold"
                />
              </div>
              <Button
                type="submit"
                disabled={applying || !couponCode.trim()}
                variant="secondary"
                className="py-3"
              >
                Apply
              </Button>
            </div>
            {localError && <p className="text-[10px] text-rose-600 font-bold">{localError}</p>}
            <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-normal">
              Tip: Use coupon <strong>FASHION10</strong> for 10% off (above ₹1500) or{' '}
              <strong>WELCOME200</strong> (above ₹1000).
            </p>
          </form>
        )}
      </div>

      {/* Invoice Totals breakdown */}
      <div className="p-6 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl space-y-4 shadow-sm">
        <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">
          Order Summary Breakdown
        </h3>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Bag Subtotal</span>
            <span className="font-semibold text-gray-950 dark:text-white">₹{totals.subtotal}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>Coupon Discount</span>
              <span>-₹{totals.discount}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Shipping Charges</span>
            <span className="font-semibold text-gray-950 dark:text-white">
              {totals.shipping === 0 ? 'FREE' : `₹${totals.shipping}`}
            </span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Tax GST (18%)</span>
            <span className="font-semibold text-gray-950 dark:text-white">₹{totals.gst}</span>
          </div>
          <hr className="border-gray-100 dark:border-white/5" />
          <div className="flex justify-between text-sm font-extrabold text-gray-950 dark:text-white">
            <span>Grand Total</span>
            <span>₹{totals.grandTotal}</span>
          </div>
        </div>

        <Button onClick={onCheckout} fullWidth size="lg">
          PROCEED TO CHECKOUT
        </Button>
      </div>
    </div>
  );
};

export default CartSummary;
export type { CartTotals };
