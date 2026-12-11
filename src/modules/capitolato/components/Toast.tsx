import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export interface ToastData {
  message: string;
  type: 'success' | 'error';
}

export const Toast: React.FC<{ data: ToastData | null }> = ({ data }) => {
  return (
    <AnimatePresence>
      {data && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className={`fixed bottom-4 right-4 p-4 rounded-xl  flex items-center gap-3 text-white text-xs font-medium z-[110] ${
            data.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
          }`}
        >
          {data.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {data.message}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
