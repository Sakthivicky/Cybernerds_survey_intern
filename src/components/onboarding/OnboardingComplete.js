import React, { useState, useEffect } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@workos-inc/authkit-react';

const OnboardingComplete = () => {
  const { colors } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const { client, sessionId, answers = {}, focusAreas: sessionFocusAreas = [] } = location.state || {};
  const [answersSummary, setAnswersSummary] = useState([]);
  const [displayFocusAreas, setDisplayFocusAreas] = useState([]);

  useEffect(() => {
    const pretty = (s) => {
      const lower = String(s || '').toLowerCase();
      if (lower.includes('iso 9001') || lower.includes('qms')) return 'ISO 9001 QMS';
      if (lower.includes('iso 27001') || lower.includes('isms')) return 'ISO 27001 ISMS';
      if (lower.includes('dpdp') || lower.includes('dpdpa')) return 'DPDP Act';
      if (lower.includes('gdpr')) return 'GDPR';
      if (lower.includes('architecture review')) return 'Architecture Review';
      if (lower.includes('firewall review')) return 'Firewall Review';
      if (lower.includes('configuration audit')) return 'Configuration Audit';
      if (lower.includes('secure code review')) return 'Secure Code Review';
      if (lower.includes('api')) return 'API';
      if (lower.includes('webapp')) return 'WebApp';
      if (lower.includes('mobileapp')) return 'MobileApp';
      if (lower.includes('cloud')) return 'Cloud';
      if (lower.includes('network')) return 'Network';
      return String(s || '').replace(/\b\w/g, l => l.toUpperCase());
    };
    const uniq = (list) => Array.from(new Set(list.filter(Boolean)));

    const computeLocalSummary = () => {
      const summary = Object.entries(answers || {}).map(([questionId, answer]) => ({
        questionId,
        answer: Array.isArray(answer) ? answer.join(', ') : answer
      }));
      setAnswersSummary(summary);
      const sessionOnlyAreas = uniq([...(sessionFocusAreas || [])]).map(pretty);
      setDisplayFocusAreas(sessionOnlyAreas);
    };

    computeLocalSummary();
  }, [answers, client, sessionId, user, API_BASE_URL, sessionFocusAreas]);

  const handleStartNewSession = () => {
    navigate('/service-selection');
  };

  const handleViewAnswers = () => {
    // In a real implementation, this would show a detailed view of all answers
    alert('View answers functionality would be implemented here');
  };

  return (
    <div style={{
      maxWidth: '800px',
      margin: '0 auto',
      padding: '40px 20px',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      textAlign: 'center'
    }}>
      {/* Success Animation */}
      <div style={{
        marginBottom: '40px'
      }}>
        <div style={{
          width: '120px',
          height: '120px',
          margin: '0 auto 30px auto',
          backgroundColor: colors.success,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '3rem',
          animation: 'pulse 2s infinite'
        }}>
          ✅
        </div>
        
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: '700',
          margin: '0 0 20px 0',
          color: colors.text,
          background: `linear-gradient(135deg, ${colors.success}, ${colors.primary})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Onboarding Complete!
        </h1>
        
        <p style={{
          fontSize: '1.2rem',
          color: colors.textSecondary,
          margin: '0 0 40px 0',
          lineHeight: '1.6'
        }}>
          Thank you, <strong>{client?.firstName}</strong>! We've successfully collected your project details and preferences.
        </p>
      </div>

      {/* Summary Card */}
      <div style={{
        backgroundColor: colors.cardBackground,
        borderRadius: '16px',
        padding: '30px',
        marginBottom: '40px',
        boxShadow: `0 8px 25px rgba(0, 0, 0, 0.1)`,
        textAlign: 'left'
      }}>
        <h3 style={{
          fontSize: '1.3rem',
          fontWeight: '600',
          margin: '0 0 20px 0',
          color: colors.text,
          textAlign: 'center'
        }}>
          What We've Collected
        </h3>
        
        <div style={{
          display: 'grid',
          gap: '16px'
        }}>
          <div style={{
            padding: '16px',
            backgroundColor: colors.primaryLight,
            borderRadius: '8px',
            border: `1px solid ${colors.primary}`
          }}>
            <strong style={{ color: colors.primary }}>Focus Areas:</strong>
            <div style={{ marginTop: '8px' }}>
              {displayFocusAreas.map((area, index) => (
                <span
                  key={index}
                  style={{
                    display: 'inline-block',
                    padding: '4px 12px',
                    backgroundColor: colors.primary,
                    color: 'white',
                    borderRadius: '20px',
                    fontSize: '0.9rem',
                    margin: '4px 8px 4px 0'
                  }}
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
          
          <div style={{
            padding: '16px',
            backgroundColor: colors.successLight,
            borderRadius: '8px',
            border: `1px solid ${colors.success}`
          }}>
            <strong style={{ color: colors.success }}>Questions Answered:</strong>
            <div style={{ marginTop: '8px', color: colors.textSecondary }}>
              {answersSummary.length} detailed responses collected
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div style={{
        backgroundColor: colors.cardBackground,
        borderRadius: '16px',
        padding: '30px',
        marginBottom: '40px',
        boxShadow: `0 8px 25px rgba(0, 0, 0, 0.1)`
      }}>
        <h3 style={{
          fontSize: '1.3rem',
          fontWeight: '600',
          margin: '0 0 20px 0',
          color: colors.text,
          textAlign: 'center'
        }}>
          What Happens Next?
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          <div style={{
            textAlign: 'center',
            padding: '20px'
          }}>
            <div style={{
              fontSize: '2rem',
              marginBottom: '12px'
            }}>
              📋
            </div>
            <h4 style={{
              margin: '0 0 8px 0',
              fontSize: '1.1rem',
              fontWeight: '600',
              color: colors.text
            }}>
              Review & Analysis
            </h4>
            <p style={{
              margin: '0',
              fontSize: '0.9rem',
              color: colors.textSecondary,
              lineHeight: '1.4'
            }}>
              Our team will review your requirements and prepare tailored recommendations.
            </p>
          </div>
          
          <div style={{
            textAlign: 'center',
            padding: '20px'
          }}>
            <div style={{
              fontSize: '2rem',
              marginBottom: '12px'
            }}>
              📞
            </div>
            <h4 style={{
              margin: '0 0 8px 0',
              fontSize: '1.1rem',
              fontWeight: '600',
              color: colors.text
            }}>
              Consultation Call
            </h4>
            <p style={{
              margin: '0',
              fontSize: '0.9rem',
              color: colors.textSecondary,
              lineHeight: '1.4'
            }}>
              We'll schedule a consultation to discuss your project in detail.
            </p>
          </div>
          
          <div style={{
            textAlign: 'center',
            padding: '20px'
          }}>
            <div style={{
              fontSize: '2rem',
              marginBottom: '12px'
            }}>
              🚀
            </div>
            <h4 style={{
              margin: '0 0 8px 0',
              fontSize: '1.1rem',
              fontWeight: '600',
              color: colors.text
            }}>
              Project Kickoff
            </h4>
            <p style={{
              margin: '0',
              fontSize: '0.9rem',
              color: colors.textSecondary,
              lineHeight: '1.4'
            }}>
              Once approved, we'll begin working on your project immediately.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{
        display: 'flex',
        gap: '16px',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={handleViewAnswers}
          style={{
            padding: '14px 28px',
            backgroundColor: 'transparent',
            color: colors.primary,
            border: `2px solid ${colors.primary}`,
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            transition: 'all 0.3s ease'
          }}
        >
          Review Answers
        </button>
        
        <button
          onClick={handleStartNewSession}
          style={{
            padding: '14px 28px',
            backgroundColor: colors.primary,
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: `0 4px 15px rgba(${colors.primary}, 0.3)`
          }}
        >
          Start New Session
        </button>
      </div>

      {/* Footer Message */}
      <div style={{
        marginTop: '40px',
        padding: '20px',
        backgroundColor: colors.primaryLight,
        borderRadius: '12px',
        border: `1px solid ${colors.primary}`
      }}>
        <p style={{
          margin: '0',
          fontSize: '0.9rem',
          color: colors.primary,
          fontWeight: '500'
        }}>
          💡 <strong>Pro Tip:</strong> You can always update your preferences or add new focus areas by starting a new session.
        </p>
      </div>
    </div>
  );
};

export default OnboardingComplete;
