import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { MESSAGES } from '../../constants/appConstants';

/**
 * ThemeToggle Component
 * Provides a toggle button for switching between dark and light themes
 */
const ThemeToggle = () => {
  const { isDarkMode, toggleTheme, colors } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
        border: 'none',
        borderRadius: '25px',
        padding: '8px 16px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        color: 'white',
        fontSize: '14px',
        fontWeight: '600',
        boxShadow: colors.shadow,
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden'
      }}
      onMouseEnter={(e) => {
        e.target.style.transform = 'translateY(-2px)';
        e.target.style.boxShadow = colors.shadowHover;
      }}
      onMouseLeave={(e) => {
        e.target.style.transform = 'translateY(0)';
        e.target.style.boxShadow = colors.shadow;
      }}
    >
      <div
        style={{
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '12px',
          transition: 'all 0.3s ease',
          background: isDarkMode 
            ? 'rgba(255, 255, 255, 0.2)' 
            : 'rgba(255, 255, 255, 0.3)',
          transform: isDarkMode ? 'rotate(180deg)' : 'rotate(0deg)'
        }}
      >
        {isDarkMode ? '🌙' : '☀️'}
      </div>
      <span style={{ transition: 'all 0.3s ease' }}>
        {isDarkMode ? MESSAGES.DARK_MODE : MESSAGES.LIGHT_MODE}
      </span>
    </button>
  );
};

export default ThemeToggle;
