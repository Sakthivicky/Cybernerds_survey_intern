import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const BackButton = ({ label = 'Previous' }) => {
  const navigate = useNavigate();
  const { colors } = useTheme();

  return (
    <button
      onClick={() => navigate(-1)}
      style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: colors.surfaceSecondary,
        color: colors.text,
        border: `2px solid ${colors.border}`,
        borderRadius: '10px',
        padding: '8px 14px',
        cursor: 'pointer',
        fontWeight: 500,
        fontSize: '15px',
        boxShadow: colors.shadow,
        transition: 'all 0.25s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = colors.primaryLight;
        e.currentTarget.style.color = colors.primary;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = colors.surfaceSecondary;
        e.currentTarget.style.color = colors.text;
      }}
    >
      <ArrowLeft size={18} />
      {label}
    </button>
  );
};

export default BackButton;
