import React from 'react';
import { useTheme } from '../context/ThemeContext';

/* Oval-track toggle with ease-in-out sliding thumb.
   Uses global ThemeContext — no local state, no localStorage calls here. */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        width: 48,
        height: 26,
        borderRadius: 999,
        padding: '3px 4px',
        border: `1.5px solid ${isDark ? 'var(--border)' : '#C4B4B4'}`,
        background: isDark ? 'var(--surface-2)' : '#EDE0E0',
        cursor: 'pointer',
        position: 'relative',
        transition: 'background 0.25s ease, border-color 0.25s ease',
        flexShrink: 0,
      }}
    >
      <span style={{
        position: 'absolute', left: 6, fontSize: 10,
        opacity: isDark ? 0.9 : 0.3,
        transition: 'opacity 0.25s ease',
        userSelect: 'none', lineHeight: 1,
      }}>🌙</span>

      <span style={{
        position: 'absolute', right: 5, fontSize: 10,
        opacity: isDark ? 0.3 : 0.9,
        transition: 'opacity 0.25s ease',
        userSelect: 'none', lineHeight: 1,
      }}>☀️</span>

      {/* Sliding thumb */}
      <span style={{
        display: 'block',
        width: 18, height: 18,
        borderRadius: '50%',
        background: isDark ? '#F5F5F5' : '#7A1616',
        boxShadow: isDark ? '0 1px 4px rgba(0,0,0,0.5)' : '0 1px 4px rgba(122,22,22,0.4)',
        transform: isDark ? 'translateX(0)' : 'translateX(22px)',
        transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), background 0.25s ease',
        flexShrink: 0,
        position: 'relative',
        zIndex: 1,
      }} />
    </button>
  );
}