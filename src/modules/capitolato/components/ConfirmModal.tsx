import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useCapitolato } from '../context/CapitolatoContext';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
}) => {
  const { moduleTheme } = useCapitolato();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#141414] dark:text-white w-full max-w-md rounded-xl  border border-black/10 dark:border-white/10 overflow-hidden animate-in fade-in zoom-in ">
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3" style={{ color: moduleTheme.accent }}>
              <div
                className="p-2 rounded-full"
                style={{ backgroundColor: `${moduleTheme.accent}18` }}
              >
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-xl font-medium ">{title}</h3>
            </div>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <p className="text-sm opacity-80 leading-relaxed">{message}</p>

          <div className="flex items-center justify-end gap-3 mt-4">
            <button
              onClick={onCancel}
              className="px-5 py-2.5 text-sm font-medium rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className="px-5 py-2.5 text-sm font-medium rounded-xl text-white hover:opacity-90 transition-colors "
              style={{ backgroundColor: moduleTheme.accent }}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
