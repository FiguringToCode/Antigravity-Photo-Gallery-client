import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, LogOut, Image } from 'lucide-react';

export default function Header({ darkMode, setDarkMode }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full glass-panel shadow-sm transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Title & Icon */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
            <Image size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            My Photo Gallery
          </h1>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-4">
          {/* Light/Dark Toggle */}
          <button
            id="theme-toggle-btn"
            onClick={() => {
              console.log('Toggle dark mode clicked. Next state:', !darkMode);
              setDarkMode(!darkMode);
            }}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-600 dark:text-zinc-300 transition-colors focus:outline-none"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Sign Out */}
          {user && (
            <div className="flex items-center space-x-3 pl-3 border-l border-gray-200/50 dark:border-zinc-800/50">
              <span className="hidden sm:inline-block text-xs text-gray-500 dark:text-zinc-400 font-medium">
                {user.email}
              </span>
              <button
                id="sign-out-btn"
                onClick={logout}
                className="p-2 rounded-xl text-gray-500 hover:text-red-500 dark:text-zinc-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors focus:outline-none"
                title="Sign Out"
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
