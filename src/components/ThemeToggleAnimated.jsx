import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggleAnimated() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <motion.button
      onClick={toggleTheme}
      className="theme-toggle-animated"
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      whileTap={{ scale: 0.95 }}
      style={{
        background: isDark ? '#1A1A1A' : '#E5E5E5',
        border: `1px solid ${isDark ? '#2E2E2E' : '#D0D0D0'}`,
      }}
    >
      {/* Track background */}
      <motion.div
        className="theme-toggle-track"
        animate={{
          background: isDark ? '#0D0D0D' : '#FAFAFA',
        }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      />

      {/* Thumb (sliding circle) */}
      <motion.div
        className="theme-toggle-thumb"
        animate={{
          x: isDark ? 4 : 28,
          background: isDark ? '#1A1A1A' : '#FFFFFF',
          boxShadow: isDark
            ? '0 0 10px rgba(93, 18, 18, 0.4), inset 0 0 8px rgba(0, 0, 0, 0.6)'
            : '0 2px 8px rgba(0, 0, 0, 0.1)',
        }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      >
        {/* Moon Icon (Dark mode) */}
        <motion.svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="theme-icon moon-icon"
          animate={{
            rotate: isDark ? 0 : 180,
            opacity: isDark ? 1 : 0,
          }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          style={{
            color: isDark ? '#CDCCC8' : '#F5F5F5',
            position: 'absolute',
          }}
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </motion.svg>

        {/* Sun Icon (Light mode) */}
        <motion.svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="theme-icon sun-icon"
          animate={{
            rotate: isDark ? -180 : 0,
            opacity: isDark ? 0 : 1,
          }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          style={{
            color: isDark ? '#F5F5F5' : '#5D1212',
            position: 'absolute',
          }}
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </motion.svg>
      </motion.div>

      <style>{`
        .theme-toggle-animated {
          position: relative;
          width: 60px;
          height: 32px;
          border-radius: 16px;
          padding: 0;
          outline: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          overflow: hidden;
          transition: border-color 0.3s ease, background 0.3s ease;
        }

        .theme-toggle-animated:hover:not(:disabled) {
          filter: brightness(1.08);
        }

        .theme-toggle-animated:focus-visible {
          box-shadow: 0 0 8px rgba(93, 18, 18, 0.4);
        }

        .theme-toggle-track {
          position: absolute;
          inset: 0;
          border-radius: 16px;
          z-index: 0;
          transition: background 0.3s ease;
        }

        .theme-toggle-thumb {
          position: relative;
          width: 28px;
          height: 28px;
          border-radius: 14px;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .theme-icon {
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.2));
        }
      `}</style>
    </motion.button>
  );
}
