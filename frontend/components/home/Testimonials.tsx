import React from 'react';
import { FiStar } from 'react-icons/fi';

const Testimonials: React.FC = () => {
  return (
    <section className="bg-rose-50/40 dark:bg-[#111112]/20 py-20 select-none">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-col items-center text-center space-y-3 mb-12">
          <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Feedbacks</span>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-950 dark:text-white">What Our Customers Say</h2>
          <div className="h-1 w-12 bg-pink-600 rounded" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-white dark:bg-[#121214] rounded-3xl shadow-sm border border-gray-50 dark:border-white/5 space-y-4">
            <div className="flex text-amber-500 space-x-1">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <FiStar className="fill-current" key={i} size={14} />
                ))}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed italic">
              "The Pink Pleated Dress is absolutely stunning! Fits like a glove, and the fabric feels extremely premium. It looks even better in person than the images. Customer support resolved my delivery window questions within minutes."
            </p>
            <div>
              <h4 className="font-bold text-sm text-gray-950 dark:text-white">Aditi Sharma</h4>
              <span className="text-[10px] text-gray-400">Verified Buyer, Mumbai</span>
            </div>
          </div>

          <div className="p-8 bg-white dark:bg-[#121214] rounded-3xl shadow-sm border border-gray-50 dark:border-white/5 space-y-4">
            <div className="flex text-amber-500 space-x-1">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <FiStar className="fill-current" key={i} size={14} />
                ))}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed italic">
              "Superb collection of menswear casual shirts. Organic cotton fabric is breathable and perfect for warm humid seasons. Fast delivery inside Delhi and beautiful pink premium packaging."
            </p>
            <div>
              <h4 className="font-bold text-sm text-gray-950 dark:text-white">Rahul Mehta</h4>
              <span className="text-[10px] text-gray-400">Verified Buyer, Delhi</span>
            </div>
          </div>

          <div className="p-8 bg-white dark:bg-[#121214] rounded-3xl shadow-sm border border-gray-50 dark:border-white/5 space-y-4">
            <div className="flex text-amber-500 space-x-1">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <FiStar className="fill-current" key={i} size={14} />
                ))}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed italic">
              "Exceeded all my expectations! The crossbody pink leather handbag feels incredibly soft and high quality. The golden clasp is solid and operates smoothly. Got flat ₹200 off on checkout."
            </p>
            <div>
              <h4 className="font-bold text-sm text-gray-950 dark:text-white">Priya Patel</h4>
              <span className="text-[10px] text-gray-400">Verified Buyer, Bangalore</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
