import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Home as HomeIcon, LineChart, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { BiconomyLogo } from './BiconomyLogo';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const isActive = (path: string) => {
    return location.pathname === path 
      ? 'bg-primary text-white font-medium' 
      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-800/50 font-medium';
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-transparent dark:bg-gray-950 transition-colors duration-300">
      {/* Header */}
      <header className="bg-linear-to-b from-orange-50 to-transparent dark:bg-linear-to-b dark:from-orange-950/40 dark:to-transparent backdrop-blur-md sticky top-0 z-10 border-b border-gray-100  dark:border-gray-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex justify-between h-14 sm:h-16 items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center group mr-4 sm:mr-8">
              <div className="h-10 sm:h-12 flex items-center">
                <BiconomyLogo className="h-4 sm:h-5 w-auto block transition-transform group-hover:scale-105" />
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-1">
              <Link to="/" className={`px-4 py-2 rounded-lg text-xs transition-all duration-200 flex items-center gap-2 ${isActive('/')}`}>
                <HomeIcon className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
              <Link to="/health" className={`px-4 py-2 rounded-lg text-xs transition-all duration-200 flex items-center gap-2 ${isActive('/health')}`}>
                <LineChart className="w-3.5 h-3.5" />
                <span>Network Health</span>
              </Link>
            </nav>

            <div className="flex-1"></div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center space-x-3">
               <button 
                 onClick={toggleTheme}
                 className="p-2 rounded-lg text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50 transition-colors"
                 aria-label="Toggle theme"
               >
                 {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
               </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-2">
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50 transition-colors"
              >
                 {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </button>
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50 transition-colors"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 absolute w-full left-0 top-14 sm:top-16 animate-in slide-in-from-top-2 z-20">
            <div className="px-3 sm:px-4 pt-2 pb-4 sm:pb-6 space-y-1">
              <Link 
                to="/" 
                className={`px-4 py-3 rounded-lg text-sm flex items-center gap-3 ${isActive('/')}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <HomeIcon className="w-4 h-4" />
                Home
              </Link>
              <Link 
                to="/health" 
                className={`px-4 py-3 rounded-lg text-sm flex items-center gap-3 ${isActive('/health')}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <LineChart className="w-4 h-4" />
                Network Health
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="grow max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        {children}
      </main>

    </div>
  );
};

