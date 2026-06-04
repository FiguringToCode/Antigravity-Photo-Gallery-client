import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthScreen from './components/AuthScreen';
import Header from './components/Header';
import Footer from './components/Footer';
import PhotoCard from './components/PhotoCard';
import Lightbox from './components/Lightbox';
import UploadModal from './components/UploadModal';
import DeleteConfirmationModal from './components/DeleteConfirmationModal';
import { Plus, Image } from 'lucide-react';

function AppContent() {
  const { user, loading } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  
  // Modals state
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState(null);

  // Sync dark mode class on document element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  // Fetch photos on login
  useEffect(() => {
    if (user) {
      fetchPhotos();
    }
  }, [user]);

  const fetchPhotos = async () => {
    setPhotosLoading(true);
    try {
      const res = await fetch('https://antigravity-photo-gallery-server.onrender.com/api/photos');
      if (res.ok) {
        const data = await res.json();
        setPhotos(data);
      } else {
        console.error('Failed to fetch photos');
      }
    } catch (error) {
      console.error('Error fetching photos:', error);
    } finally {
      setPhotosLoading(false);
    }
  };

  const handleUploadPhoto = async (newPhotoData) => {
    try {
      const res = await fetch('https://antigravity-photo-gallery-server.onrender.com/api/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPhotoData),
      });

      if (res.ok) {
        const newPhoto = await res.json();
        setPhotos((prev) => [newPhoto, ...prev]);
      } else {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to add photo');
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const handleDeletePhoto = async () => {
    if (!photoToDelete) return;
    try {
      const res = await fetch(`https://antigravity-photo-gallery-server.onrender.com/api/photos/${photoToDelete._id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setPhotos((prev) => prev.filter((p) => p._id !== photoToDelete._id));
        setPhotoToDelete(null);
      } else {
        console.error('Failed to delete photo');
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Filter photos based on selection
  const filteredPhotos = activeFilter === 'All' 
    ? photos 
    : photos.filter(p => p.category?.toLowerCase() === activeFilter.toLowerCase());

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-950 transition-colors duration-300">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 transition-colors duration-300">
      <Header darkMode={darkMode} setDarkMode={setDarkMode} />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Gallery Sub-header with Upload Action & Filter Categories */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10 pb-6 border-b border-gray-200/50 dark:border-zinc-900/50">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              Explore Collections
            </h2>
            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
              Curate and display landscapes, nature, wildlife, and cosmos.
            </p>
          </div>

          <button
            id="upload-photo-btn"
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center justify-center space-x-2 py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white font-medium rounded-xl transition-all duration-200 shadow-md shadow-emerald-500/10 focus:outline-none self-start md:self-auto"
          >
            <Plus size={18} />
            <span>Upload Photo</span>
          </button>
        </div>

        {/* Category Filters for Visual Polish */}
        <div className="flex flex-wrap gap-2 mb-8">
          {['All', 'Landscapes', 'Nature', 'Wildlife', 'Cosmos'].map((cat) => (
            <button
              key={cat}
              id={`filter-btn-${cat.toLowerCase()}`}
              onClick={() => setActiveFilter(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeFilter === cat
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
                  : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200/50 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-800/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Photos Grid Container */}
        {photosLoading && photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
            <p className="text-sm text-gray-500 dark:text-zinc-400">Loading your beautiful gallery...</p>
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center glass-panel rounded-2xl p-8 border border-dashed border-gray-300 dark:border-zinc-800">
            <div className="w-12 h-12 bg-gray-100 dark:bg-zinc-900 text-gray-400 dark:text-zinc-600 rounded-2xl flex items-center justify-center mb-4">
              <Image size={24} />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">No photos in this category</h3>
            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1 max-w-xs mx-auto">
              Be the first to upload one by clicking the Upload Photo button above!
            </p>
          </div>
        ) : (
          <div className="gallery-grid">
            {filteredPhotos.map((photo, index) => (
              <PhotoCard
                key={photo._id}
                photo={photo}
                onClick={() => {
                  console.log('Photo card clicked! Title:', photo.title);
                  // Find the index of this photo in the context of the currently filtered view
                  const idxInFiltered = filteredPhotos.findIndex((p) => p._id === photo._id);
                  setLightboxIndex(idxInFiltered);
                }}
                onDeleteClick={(p) => setPhotoToDelete(p)}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />

      {/* Lightbox Mode */}
      {lightboxIndex !== null && filteredPhotos.length > 0 && (
        <Lightbox
          photos={filteredPhotos}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={() =>
            setLightboxIndex((prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length)
          }
          onNext={() =>
            setLightboxIndex((prev) => (prev + 1) % filteredPhotos.length)
          }
        />
      )}

      {/* Upload Modal */}
      {isUploadOpen && (
        <UploadModal
          onClose={() => setIsUploadOpen(false)}
          onUpload={handleUploadPhoto}
        />
      )}

      {/* Delete Confirmation Modal */}
      {photoToDelete && (
        <DeleteConfirmationModal
          photoTitle={photoToDelete.title}
          onClose={() => setPhotoToDelete(null)}
          onConfirm={handleDeletePhoto}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
