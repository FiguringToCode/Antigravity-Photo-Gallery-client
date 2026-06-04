import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function DeleteConfirmationModal({ photoTitle, onClose, onConfirm }) {
  return (
    <div
      id="delete-confirm-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm glass-panel rounded-2xl shadow-xl overflow-hidden p-6 transition-colors duration-300 relative text-center"
      >
        {/* Warning Icon */}
        <div className="w-12 h-12 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={24} />
        </div>

        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Delete Photo?
        </h3>
        
        <p className="text-sm text-gray-500 dark:text-zinc-400 mb-6">
          Are you sure you want to delete <span className="font-semibold text-gray-700 dark:text-zinc-200">"{photoTitle}"</span>? This action cannot be undone.
        </p>

        <div className="flex items-center space-x-3">
          <button
            id="delete-confirm-cancel-btn"
            onClick={onClose}
            className="flex-1 py-2 px-4 bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-200 font-medium rounded-xl transition-all duration-200 focus:outline-none"
          >
            Cancel
          </button>
          
          <button
            id="delete-confirm-ok-btn"
            onClick={onConfirm}
            className="flex-1 py-2 px-4 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all duration-200 focus:outline-none"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
