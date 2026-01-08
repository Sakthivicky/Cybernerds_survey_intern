import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Load from localStorage safely
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('theme');
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('theme', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode((prev) => !prev);

  const colors = {
    // Backgrounds
    background: isDarkMode ? '#1a1a1a' : '#ffffff',
    surface: isDarkMode ? '#2d2d2d' : '#f8f9fa',
    surfaceSecondary: isDarkMode ? '#3d3d3d' : '#e9ecef',

    // Text colors
    text: isDarkMode ? '#ffffff' : '#333333',
    textSecondary: isDarkMode ? '#cccccc' : '#666666',

    // Primary accent colors
    primary: '#007bff',
    primaryHover: '#0056b3',

    // Status colors
    success: '#28a745',
    successHover: '#1e7e34',
    danger: '#dc3545',
    dangerHover: '#c82333',
    warning: '#ffc107',

    // Borders & Shadows
    border: isDarkMode ? '#404040' : '#ced4da',
    shadow: isDarkMode
      ? '0 4px 6px rgba(0, 0, 0, 0.3)'
      : '0 4px 6px rgba(0, 0, 0, 0.1)',
    shadowHover: isDarkMode
      ? '0 8px 15px rgba(0, 0, 0, 0.4)'
      : '0 8px 15px rgba(0, 0, 0, 0.15)',

    // UI styling
    cardBackground: isDarkMode ? '#2a2a2a' : '#ffffff',
    inputBackground: isDarkMode ? '#333333' : '#f9f9f9',
    fontFamily: "'Poppins', 'Inter', 'Segoe UI', sans-serif",
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, colors }}>
      <div
        style={{
          backgroundColor: colors.background,
          color: colors.text,
          minHeight: '100vh',
          transition: 'background-color 0.3s ease, color 0.3s ease',
          fontFamily: colors.fontFamily,
        }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
