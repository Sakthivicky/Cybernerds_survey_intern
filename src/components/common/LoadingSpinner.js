import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { MESSAGES } from '../../constants/appConstants';

/**
 * LoadingSpinner Component
 * Displays a loading spinner with theme-aware styling
 */
const LoadingSpinner = ({ inline = false, size = 20, color }) => {
  const { colors } = useTheme();
  const spinnerStyle = {
    width: `${size}px`,
    height: `${size}px`,
    border: `2px solid ${color || colors.border}`,
    borderTop: `2px solid ${color || colors.primary}`,
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  };

  if (inline) {
    return (
      <>
        <div style={spinnerStyle} />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontSize: '18px',
      backgroundColor: colors.background,
      color: colors.text,
      transition: 'all 0.3s ease'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        padding: '20px 30px',
        backgroundColor: colors.surface,
        borderRadius: '12px',
        boxShadow: colors.shadow
      }}>
        <div style={spinnerStyle} />
        {MESSAGES.LOADING}
      </div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;
