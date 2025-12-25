import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Clock, ArrowUpRight, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface RecentSearch {
  hash: string;
  timestamp: number;
}

const RECENT_SEARCHES_KEY = 'biconomy_recent_searches';
const MAX_RECENT_SEARCHES = 5; // Reduced for cleaner look

const getRecentSearches = (): RecentSearch[] => {
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveRecentSearch = (hash: string): void => {
  const searches = getRecentSearches();
  // Remove if already exists
  const filtered = searches.filter(s => s.hash.toLowerCase() !== hash.toLowerCase());
  // Add to front
  const updated = [{ hash, timestamp: Date.now() }, ...filtered].slice(0, MAX_RECENT_SEARCHES);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
};

const clearRecentSearches = (): void => {
  localStorage.removeItem(RECENT_SEARCHES_KEY);
};

const formatHash = (hash: string): string => {
  if (hash.length <= 20) return hash;
  return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
};

const formatTimestamp = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
};

export const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      saveRecentSearch(searchTerm.trim());
      setRecentSearches(getRecentSearches());
      navigate(`/details/${searchTerm.trim()}`);
    }
  };

  const handleClearHistory = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const handleSearchClick = (hash: string) => {
    setSearchTerm(hash);
    saveRecentSearch(hash);
    setRecentSearches(getRecentSearches());
    navigate(`/details/${hash}`);
  };

  return (
    <div className="flex flex-col items-center justify-center pt-8 sm:pt-12 md:pt-20 pb-8 sm:pb-12 w-full mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full space-y-6 sm:space-y-8"
      >
        {/* Header Section */}
        <div className="space-y-2 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
            Explorer
          </h1>

        </div>

        {/* Search Input Section - Root Level */}
        <form onSubmit={handleSearch} className="relative w-full group">
          <div className="absolute inset-y-0 left-3 sm:left-4 flex items-center pointer-events-none">
            <Search className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 sm:pl-12 pr-16 sm:pr-20 py-4 sm:py-5 md:py-6 bg-transparent border-2 border-gray-200 dark:border-gray-800 rounded-xl sm:rounded-2xl text-base sm:text-lg md:text-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-primary dark:focus:border-primary transition-all duration-200 font-medium"
            placeholder="0x..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
          <div className="absolute inset-y-1.5 sm:inset-y-2 right-1.5 sm:right-2 flex items-center">
            <button
              type="submit"
              disabled={!searchTerm.trim()}
              className="p-2 sm:p-2.5 md:p-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg sm:rounded-xl hover:bg-primary dark:hover:bg-primary hover:text-white dark:hover:text-white disabled:opacity-0 disabled:cursor-not-allowed transition-all duration-200"
            >
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </form>

        {/* Recent Searches - List View */}
        <AnimatePresence>
          {recentSearches.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-4 sm:pt-6 md:pt-8"
            >
              <div className="flex items-center justify-between mb-3 sm:mb-4 px-1">
                <h3 className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Recent Activity
                </h3>
                <button
                  onClick={handleClearHistory}
                  className="text-xs font-medium text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              </div>

              <div className="space-y-2">
                {recentSearches.map((search, index) => (
                  <motion.div
                    key={search.hash}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleSearchClick(search.hash)}
                    className="group flex items-center justify-between p-3 sm:p-4 bg-gray-50/70 dark:bg-gray-900/50 backdrop-blur-md hover:bg-gray-100/80 dark:hover:bg-gray-800/70 rounded-lg sm:rounded-xl cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all duration-200"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 overflow-hidden min-w-0 flex-1">
                      <div className="p-1.5 sm:p-2 bg-white dark:bg-gray-800 rounded-lg text-gray-400 group-hover:text-primary transition-colors shrink-0">
                        <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="font-mono text-xs sm:text-sm text-gray-900 dark:text-gray-200 truncate group-hover:text-primary transition-colors">
                          {formatHash(search.hash)}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-500">
                          {formatTimestamp(search.timestamp)}
                        </span>
                      </div>
                    </div>
                    
                    <ArrowUpRight className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-primary -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-200 shrink-0 ml-2" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
