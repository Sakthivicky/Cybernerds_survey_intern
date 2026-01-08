import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { generateRandomUrl, copyToClipboard } from '../../utils/urlGenerator';
import { MESSAGES } from '../../constants/appConstants';

/**
 * SurveyUrlGenerator Component
 * Handles URL generation and copying functionality
 */
const SurveyUrlGenerator = () => {
  const { colors } = useTheme();
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [copySuccess, setCopySuccess] = useState('');

  const handleGenerateUrl = () => {
    const newUrl = generateRandomUrl();
    setGeneratedUrl(newUrl);
    setCopySuccess('');
  };

  const handleCopyUrl = async () => {
    if (generatedUrl) {
      const success = await copyToClipboard(generatedUrl);
      if (success) {
        setCopySuccess(MESSAGES.URL_COPIED);
      } else {
        setCopySuccess(MESSAGES.URL_COPY_FAILED);
      }
      setTimeout(() => setCopySuccess(''), 2000);
    }
  };

  return (
    <div style={{
      backgroundColor: colors.surface,
      padding: '30px',
      borderRadius: '16px',
      marginBottom: '30px',
      border: `1px solid ${colors.border}`,
      boxShadow: colors.shadow,
      transition: 'all 0.3s ease'
    }}>
      <h2 style={{ 
        marginTop: '0', 
        color: colors.text,
        fontSize: '1.8rem',
        fontWeight: '600',
        marginBottom: '25px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        🔗 Survey URL Generator
      </h2>
      
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={handleGenerateUrl}
          style={{
            background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 100%)`,
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600',
            boxShadow: colors.shadow,
            transition: 'all 0.3s ease',
            marginRight: '15px'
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
          ✨ {MESSAGES.GENERATE_URL}
        </button>
      </div>
      
      {generatedUrl && (
        <div style={{ marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={generatedUrl}
            readOnly
            style={{
              flex: '1',
              minWidth: '300px',
              padding: '12px 16px',
              border: `2px solid ${colors.border}`,
              borderRadius: '12px',
              fontSize: '16px',
              backgroundColor: colors.surfaceSecondary,
              color: colors.text,
              fontFamily: 'monospace',
              transition: 'all 0.3s ease',
              outline: 'none'
            }}
          />
          <button
            onClick={handleCopyUrl}
            style={{
              background: `linear-gradient(135deg, ${colors.success} 0%, ${colors.successHover} 100%)`,
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              boxShadow: colors.shadow,
              transition: 'all 0.3s ease',
              whiteSpace: 'nowrap'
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
            📋 {MESSAGES.COPY_URL}
          </button>
        </div>
      )}
      
      {copySuccess && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '8px',
          backgroundColor: copySuccess.includes('Failed') ? 'rgba(220, 53, 69, 0.1)' : 'rgba(40, 167, 69, 0.1)',
          border: `1px solid ${copySuccess.includes('Failed') ? colors.danger : colors.success}`,
          color: copySuccess.includes('Failed') ? colors.danger : colors.success,
          fontWeight: '600',
          fontSize: '14px',
          marginTop: '15px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          {copySuccess.includes('Failed') ? '❌' : '✅'} {copySuccess}
        </div>
      )}
    </div>
  );
};

export default SurveyUrlGenerator;
