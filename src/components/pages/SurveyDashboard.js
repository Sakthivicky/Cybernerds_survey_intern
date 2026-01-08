import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import SurveyUrlGenerator from '../common/SurveyUrlGenerator';
import CompanyInformationForm from '../forms/CompanyInformationForm';
import { APP_CONFIG } from '../../constants/appConstants';

/**
 * SurveyDashboard Component
 * Main dashboard page containing URL generator and company information form
 */
const SurveyDashboard = () => {
  const { colors } = useTheme();

  return (
    <div style={{ 
      maxWidth: '900px', 
      margin: '0 auto', 
      padding: '20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      backgroundColor: colors.background,
      minHeight: '100vh',
      transition: 'background-color 0.3s ease, color 0.3s ease'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '40px',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <h1 style={{ 
          textAlign: 'center', 
          margin: '0',
          color: colors.text,
          fontSize: '2.5rem',
          fontWeight: '700',
          background: `linear-gradient(135deg, ${colors.primary}, ${colors.success})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          {APP_CONFIG.NAME}
        </h1>
      </div>
      
      <SurveyUrlGenerator />
      <CompanyInformationForm />
    </div>
  );
};

export default SurveyDashboard;
