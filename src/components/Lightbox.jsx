import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function Lightbox({ photos, activeIndex, onClose, onPrev, onNext }) {
  const activePhoto = photos[activeIndex];

  // Enable key listeners for keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onPrev, onClose]);

  if (!activePhoto) return null;

  return (
    <div
      id="lightbox-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm transition-all duration-300"
    >
      {/* Top right control buttons */}
      <div className="absolute top-4 right-4 z-50 flex items-center space-x-4">
        <button
          id="lightbox-close-btn"
          onClick={onClose}
          className="p-3 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors focus:outline-none"
          title="Close Lightbox (Esc)"
        >
          <X size={24} />
        </button>
      </div>

      {/* Prev Navigation Arrow */}
      <button
        id="lightbox-prev-btn"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        className="absolute left-4 z-40 p-3 text-white/80 hover:text-white bg-white/5 hover:bg-white/15 rounded-full transition-colors focus:outline-none"
        title="Previous Photo (Left Arrow)"
      >
        <ChevronLeft size={32} />
      </button>

      {/* Main Image Container */}
      <div 
        className="max-w-[85vw] max-h-[85vh] flex flex-col items-center justify-center relative select-none"
        onClick={(e) => e.stopPropagation()} // Stop close trigger on clicking image
      >
        <img
          id="lightbox-img"
          src={activePhoto.url}
          alt={activePhoto.title}
          className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl transition-all duration-300"
        />
        
        {/* Caption */}
        <div className="text-center mt-4">
          <h3 className="text-white text-lg font-semibold">{activePhoto.title}</h3>
          <p className="text-zinc-400 text-sm mt-1">{activePhoto.category || 'General'}</p>
        </div>
      </div>

      {/* Next Navigation Arrow */}
      <button
        id="lightbox-next-btn"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        className="absolute right-4 z-40 p-3 text-white/80 hover:text-white bg-white/5 hover:bg-white/15 rounded-full transition-colors focus:outline-none"
        title="Next Photo (Right Arrow)"
      >
        <ChevronRight size={32} />
      </button>

      {/* Index indicator */}
      <div className="absolute bottom-4 text-sm font-medium text-zinc-500">
        {activeIndex + 1} / {photos.length}
      </div>
    </div>
  );
}
