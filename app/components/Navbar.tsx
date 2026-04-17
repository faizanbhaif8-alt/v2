'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiSun, FiMoon, FiGithub, FiSettings } from 'react-icons/fi';

interface NavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ darkMode, toggleDarkMode }) => {
  return (
    <nav className="glass border-b border-white/20 dark:border-white/10 sticky top-0 z-50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-4"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-white text-xl font-bold">AI</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  AI Code Assistant
                </h1>
                <p className="text-xs text-gray-600 dark:text-gray-400">Powered by DeepSeek</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-3"
          >
            <button
              className="p-2 rounded-lg glass hover:bg-white/20 transition-all duration-200"
              aria-label="GitHub Settings"
            >
              <FiGithub className="w-5 h-5" />
            </button>
            <button
              className="p-2 rounded-lg glass hover:bg-white/20 transition-all duration-200"
              aria-label="Settings"
            >
              <FiSettings className="w-5 h-5" />
            </button>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg glass hover:bg-white/20 transition-all duration-200"
              aria-label="Toggle theme"
            >
              {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
            </button>
          </motion.div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;