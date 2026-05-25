import { Link, Outlet } from 'react-router-dom';
import { Zap, Sun, Moon, Shield } from 'lucide-react';
import { useThemeStore } from '../store';
import { motion } from 'framer-motion';

const PublicNavbar = () => {
  const { isDark, toggle } = useThemeStore();
  return (
    <nav className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl text-gray-900 dark:text-white">SmartOffer</span>
        </Link>
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={toggle}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-gray-600" />}
          </motion.button>
          <Link to="/admin/login"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-500/25">
            <Shield className="w-4 h-4" />
            Admin
          </Link>
        </div>
      </div>
    </nav>
  );
};

export const PublicLayout = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
    <PublicNavbar />
    <main><Outlet /></main>
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 dark:text-white">SmartOffer</span>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">© 2024 SmartOffer. Monetize your unused capacity.</p>
      </div>
    </footer>
  </div>
);
