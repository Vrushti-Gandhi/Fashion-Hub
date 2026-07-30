'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'md'
}) => {
  const maxWidths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl'
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className={`bg-white dark:bg-[#121214] w-full rounded-3xl shadow-2xl relative z-10 border border-gray-150 dark:border-white/5 overflow-hidden flex flex-col ${maxWidths[maxWidth]} max-h-[90vh]`}
          >
            {/* Header info */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100 dark:border-white/5">
              <h3 className="font-serif text-base font-bold text-gray-900 dark:text-white">
                {title || ''}
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-pink-600 hover:text-white transition-colors text-gray-400"
                aria-label="Close dialog"
              >
                <FiX size={16} />
              </button>
            </div>

            {/* Main content scroll overflow */}
            <div className="p-6 overflow-y-auto">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
