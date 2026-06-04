import React from 'react';
import { Trash2 } from 'lucide-react';

export default function PhotoCard({ photo, onClick, onDeleteClick }) {
  return (
    <div 
      onClick={() => onClick(photo)}
      className="group relative overflow-hidden rounded-xl bg-gray-100 dark:bg-zinc-900 border-0 shadow-none cursor-pointer transform hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300 ease-out aspect-[4/3] w-full"
    >
      <img
        src={photo.url}
        alt={photo.title}
        loading="lazy"
        className="w-full h-full object-cover object-center pointer-events-none"
      />

      {/* Info Overlay (Sleek Gradient) */}
      <div 
        className="absolute bottom-0 inset-x-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-4 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      >
        <p className="text-white font-medium text-sm truncate">{photo.title}</p>
        <p className="text-gray-300 text-xs mt-0.5">{photo.category || 'General'}</p>
      </div>

      {/* Delete Button (Overlaid on hover) */}
      <button
        id={`delete-btn-${photo._id}`}
        onClick={(e) => {
          e.stopPropagation(); // Avoid triggering lightbox
          onDeleteClick(photo);
        }}
        className="absolute top-3 right-3 p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-md focus:outline-none"
        title="Delete Photo"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
