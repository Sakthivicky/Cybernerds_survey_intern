import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import LoadingSpinner from '../common/LoadingSpinner';
import { Info } from 'lucide-react'; 
import { useAuth } from '@workos-inc/authkit-react';
// 👇 1. Import the Navigator
// import PageNavigator from '../components/PageNavigator';
import PageNavigator from '../PageNavigator';


const QuestionFlow = ({
  questions = [],
  answers: initialAnswers = {},
  onAnswerSubmit,
  onComplete,
  client,
  questionsPerPage = 4
}) => {
  const { isDarkMode, colors } = useTheme();
  const location = useLocation();
  const { user } = useAuth();

  const uid = user?.id || user?.userId || user?.uid || user?.sub || 'anon';
  const draftKey = useMemo(() => {
    const cid = client?.id || client?._id || 'anon';
    const sid = location.state?.sessionId || 'default';
    return `questionnaire:${uid}:${cid}:${sid}`;
  }, [client, location.state, uid]);
  const pageKey = useMemo(() => `${draftKey}:page`, [draftKey]);

  const selectedTopics = useMemo(
    () => {
      const labels = location.state?.selectedTopics || [];
      const slugs = location.state?.selectedTopicSlugs || [];
      return [...labels, ...slugs];
    },
    [location.state]
  );
  const displayTopics = useMemo(() => {
    const labels = location.state?.selectedTopics || [];
    const slugs = location.state?.selectedTopicSlugs || [];
    const pretty = (s) => {
      const lower = String(s || '').toLowerCase();
      if (lower.includes('webapp') || (lower.includes('web') && lower.includes('app'))) return 'WebApp';
      if (lower.includes('mobileapp') || (lower.includes('mobile') && lower.includes('app'))) return 'MobileApp';
      if (lower.includes('secure-code-review') || lower.includes('secure code review')) return 'Secure Code Review';
      if (lower.includes('configuration-audit') || (lower.includes('configuration') && lower.includes('audit'))) return 'Configuration Audit';
      if (lower.includes('architecture-review') || lower.includes('architecture')) return 'Architecture Review';
      if (lower.includes('firewall-review') || lower.includes('firewall')) return 'Firewall Review';
      if (lower.includes('api') || lower.includes('apis')) return 'API';
      if (lower.includes('cloud')) return 'Cloud';
      if (lower.includes('network')) return 'Network';
      if (lower.includes('iso 9001') || lower.includes('qms')) return 'ISO 9001 QMS';
      if (lower.includes('iso 27001') || lower.includes('isms')) return 'ISO 27001 ISMS';
      if (lower.includes('gdpr')) return 'GDPR';
      return String(s || '').replace(/\b\w/g, l => l.toUpperCase());
    };
    const uniq = (arr) => Array.from(new Set(arr.filter(Boolean)));
    return uniq([...labels, ...slugs].map(pretty));
  }, [location.state]);

  const [currentPageIndex, setCurrentPageIndex] = useState(() => {
    try {
      const pi = Number(localStorage.getItem(pageKey));
      if (Number.isFinite(pi) && pi >= 0) return pi;
    } catch {}
    return 0;
  });
  const [answers, setAnswers] = useState(initialAnswers);
  const [draftAnswers, setDraftAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [showDescriptionId, setShowDescriptionId] = useState(null);
  const containerRef = useRef(null);

  const sortedQuestions = useMemo(() => {
    if (!questions || questions.length === 0) return [];
    if (selectedTopics.length === 0) return questions;
    const norm = s => String(s || '').trim().toLowerCase();
    let topics = selectedTopics.map(norm);
    const tokensFor = (t) => {
      const tokens = [t];
      if (t.includes('dpdp') || t.includes('dpdpa')) tokens.push('dpdp', 'dpdpa');
      if (t.includes('gdpr')) tokens.push('gdpr');
      if (t.includes('9001') || t.includes('qms')) tokens.push('9001', 'qms');
      if (t.includes('27001') || t.includes('isms')) tokens.push('27001', 'isms');
      if ((t.includes('web') && t.includes('app')) || t.includes('webapp')) tokens.push('web application', 'webapp');
      if (t.includes('api')) tokens.push('api', 'apis', 'web services', 'rest', 'graphql');
      if ((t.includes('mobile') && t.includes('app')) || t.includes('mobileapp')) tokens.push('mobile application', 'mobileapp', 'android', 'ios');
      if (t.includes('cloud')) tokens.push('cloud', 'aws', 'azure', 'gcp', 'saas', 'paas', 'iaas');
      if (t.includes('network')) tokens.push('network', 'lan', 'wan', 'vpn');
      if (t.includes('configuration') && t.includes('audit')) tokens.push('configuration audit', 'config audit', 'configuration');
      if (t.includes('firewall')) tokens.push('firewall review', 'firewall');
      if (t.includes('architecture')) tokens.push('architecture review', 'architecture');
      return Array.from(new Set(tokens));
    };
    const frameworkOrder = ['dpdp', 'dpdpa', 'gdpr', '27001', 'isms', '9001', 'qms'];
    const orderIndex = Object.fromEntries(frameworkOrder.map((k, i) => [k, i]));
    const hasFrameworks = topics.some(t => {
      const toks = tokensFor(t);
      return toks.some(tok => frameworkOrder.includes(tok));
    });
    if (hasFrameworks) {
      topics = [...topics].sort((a, b) => {
        const ta = tokensFor(a);
        const tb = tokensFor(b);
        const ia = Math.min(...ta.map(tok => orderIndex[tok]).filter(v => v !== undefined));
        const ib = Math.min(...tb.map(tok => orderIndex[tok]).filter(v => v !== undefined));
        if (Number.isFinite(ia) && Number.isFinite(ib)) return ia - ib;
        if (Number.isFinite(ia)) return -1;
        if (Number.isFinite(ib)) return 1;
        return 0;
      });
    }
    const topicTokens = Array.from(new Set(topics.flatMap(tokensFor)));
    const matchArea = (area) => {
      const a = norm(area);
      return topicTokens.some(tok => a.includes(tok));
    };
    const matched = questions.filter(q => {
      const areas = Array.isArray(q.focusAreas) ? q.focusAreas : [];
      const cat = norm(q.category || '');
      return areas.some(matchArea) || topicTokens.some(tok => cat.includes(tok));
    });
    if (matched.length === 0) return questions;
    const byCategory = matched.reduce((acc, q) => {
      const cat = norm(q.category || 'uncategorized');
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(q);
      return acc;
    }, {});
    Object.keys(byCategory).forEach(cat => {
      byCategory[cat].sort((a, b) => {
        const da = Number(a.displayOrder || 0);
        const db = Number(b.displayOrder || 0);
        if (da !== db) return da - db;
        return String(a.questionId || '').localeCompare(String(b.questionId || ''));
      });
    });
    const orderedCats = Object.keys(byCategory).sort((a, b) => {
      const ta = frameworkOrder.findIndex(tok => a.includes(tok));
      const tb = frameworkOrder.findIndex(tok => b.includes(tok));
      const va = ta >= 0 ? ta : Number.MAX_SAFE_INTEGER;
      const vb = tb >= 0 ? tb : Number.MAX_SAFE_INTEGER;
      if (va !== vb) return va - vb;
      return a.localeCompare(b);
    });
    const result = [];
    orderedCats.forEach(cat => {
      result.push(...byCategory[cat]);
    });
    return result.length > 0 ? result : matched;
  }, [questions, selectedTopics]);

  const totalPages = useMemo(() => {
    if (!sortedQuestions.length) return 0;
    const per = Math.max(1, Number(questionsPerPage) || 4);
    return Math.ceil(sortedQuestions.length / per);
  }, [sortedQuestions, questionsPerPage]);

  const perPage = Math.max(1, Number(questionsPerPage) || 4);
  const pageStart = currentPageIndex * perPage;
  const pageEnd = Math.min(pageStart + perPage, sortedQuestions.length);
  const pageQuestions = sortedQuestions.slice(pageStart, pageEnd);

  const progressPercentage = useMemo(() => {
    if (sortedQuestions.length === 0) return 0;
    const answeredCount = sortedQuestions.filter(q => {
      const answer = answers[q.questionId];
      return Array.isArray(answer) ? answer.length > 0 : !!answer && answer.toString().trim() !== "";
    }).length;
    return Math.round((answeredCount / sortedQuestions.length) * 100);
  }, [answers, sortedQuestions]);

  useEffect(() => {
    // Scroll to top when page changes
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPageIndex]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setAnswers(prev => ({ ...prev, ...parsed }));
        }
      }
    } catch {}
    try {
      const pi = Number(localStorage.getItem(pageKey));
      if (Number.isFinite(pi) && pi >= 0) {
        setCurrentPageIndex(pi);
      }
    } catch {}
  }, [draftKey, pageKey]);
  useEffect(() => {
    try {
      const merged = { ...answers, ...draftAnswers };
      localStorage.setItem(draftKey, JSON.stringify(merged));
    } catch {}
  }, [answers, draftAnswers, draftKey]);
  useEffect(() => {
    try {
      localStorage.setItem(pageKey, String(currentPageIndex));
    } catch {}
  }, [currentPageIndex, pageKey]);
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPageIndex]);

  const handleAnswerChange = (questionId, value) => {
    setValidationErrors(prev => ({ ...prev, [questionId]: '' }));
    setDraftAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const validateAnswer = (question, answer) => {
    const v = question.validation || {};
    const required = !!v.required;
    const type = String(question.questionType || 'text').toLowerCase();
    const val = Array.isArray(answer) ? answer : (answer ?? '').toString().trim();

    const isEmpty = () => {
      if (Array.isArray(answer)) return answer.length === 0;
      return !val;
    };
    const isEmail = (s) => /^\s*[^@\s]+@[^@\s]+\.[^@\s]+\s*$/.test(s);
    const isUrl = (s) => {
      try {
        const u = new URL(s);
        return ['http:', 'https:'].includes(u.protocol);
      } catch {
        return false;
      }
    };
    const toNumber = (s) => {
      const n = typeof s === 'number' ? s : Number(s);
      return Number.isFinite(n) ? n : NaN;
    };

    if (required && isEmpty()) return 'This field is required';

    switch (type) {
      case 'number': {
        if (val === '' && !required) return null;
        const n = toNumber(val);
        if (Number.isNaN(n)) return 'Enter a valid number';
        if (v.min != null && n < v.min) return `Must be at least ${v.min}`;
        if (v.max != null && n > v.max) return `Must be at most ${v.max}`;
        if (v.integer) {
          if (!Number.isInteger(n)) return 'Enter an integer';
        }
        if (v.positive) {
          if (!(n > 0)) return 'Enter a positive number';
        }
        return null;
      }
      case 'email': {
        if (val === '' && !required) return null;
        return isEmail(val) ? null : 'Enter a valid email address';
      }
      case 'url': {
        if (val === '' && !required) return null;
        return isUrl(val) ? null : 'Enter a valid URL (http/https)';
      }
      case 'radio':
      case 'select': {
        if (!required) return null;
        return val ? null : 'Please choose an option';
      }
      case 'checkbox':
      case 'multiselect': {
        if (!required) return null;
        return Array.isArray(answer) && answer.length > 0 ? null : 'Select at least one option';
      }
      case 'textarea':
      case 'text':
      default: {
        if (val === '' && !required) return null;
        if (v.minLength && val.length < v.minLength) return `Must be at least ${v.minLength} characters`;
        if (v.maxLength && val.length > v.maxLength) return `Must be at most ${v.maxLength} characters`;
        return null;
      }
    }
  };

  const handleNext = async () => {
    const errors = {};
    for (const q of pageQuestions) {
      const val = draftAnswers[q.questionId] ?? answers[q.questionId];
      const err = validateAnswer(q, val);
      if (err) errors[q.questionId] = err;
    }
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    setIsSubmitting(true);
    try {
      const merged = { ...answers, ...draftAnswers };
      setAnswers(merged);
      if (currentPageIndex < totalPages - 1) {
        setCurrentPageIndex(prev => prev + 1);
      } else if (onComplete) {
        await onComplete(merged);
        try {} catch (e) {}
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      // show warning but still allow user to continue
      // no network call here; errors are unlikely
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrevious = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
      setValidationErrors({});
    }
  };

  const getQuestionTheme = () => {
    if (isDarkMode) {
      return {
        background: 'linear-gradient(135deg, #2D2D2D 0%, #1A1A1A 100%)',
        selectedBg: '#FFFFFF',
        selectedColor: '#2D2D2D',
        unselectedBg: '#3C3C3C',
        unselectedColor: '#FFFFFF',
        textColor: '#FFFFFF',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        accentColor: colors.primary,
        badgeBg: 'rgba(255, 255, 255, 0.1)',
        badgeText: '#FFFFFF',
        topicBg: 'rgba(0, 123, 255, 0.15)',
        topicText: '#FFFFFF',
        modalBg: '#2D2D2D',
        modalText: '#FFFFFF',
      };
    }
    return {
      background: '#FFFFFF',
      selectedBg: '#E3F2FD',
      selectedColor: '#1976D2',
      unselectedBg: '#FFFFFF',
      unselectedColor: '#1E1E1E',
      textColor: '#0D47A1',
      borderColor: '#BBDEFB',
      accentColor: 'linear-gradient(135deg, #64B5F6, #42A5F5)',
      badgeBg: '#DDE9F8',
      badgeText: '#0D47A1',
      topicBg: '#DDE9F8',
      topicText: '#0D47A1',
      modalBg: '#FFFFFF',
      modalText: '#1E1E1E',
    };
  };

  const renderQuestionInput = (question, value, error) => {
    const theme = getQuestionTheme();
    const inputBorderColor = isDarkMode ? 'rgba(255, 255, 255, 0.2)' : '#B0BEC5';
    const commonInputStyle = {
      width: '100%',
      padding: '12px 16px',
      border: `2px solid ${error ? '#FF4444' : inputBorderColor}`,
      borderRadius: '8px',
      fontSize: '1rem',
      backgroundColor: isDarkMode ? '#1A1A1A' : '#FFFFFF',
      color: isDarkMode ? '#FFFFFF' : '#1E1E1E',
      transition: 'all 0.3s ease'
    };
    switch (question.questionType) {
      case 'textarea':
        return (
          <textarea
            value={value || ''}
            onChange={e => handleAnswerChange(question.questionId, e.target.value)}
            rows={4}
            placeholder="Enter your answer here..."
            style={{ ...commonInputStyle, resize: 'vertical', minHeight: '100px' }}
          />
        );
      case 'number':
        return (
          <input
            type="number"
            placeholder="Enter a number..."
            value={value || ''}
            onChange={e => handleAnswerChange(question.questionId, e.target.value)}
            style={commonInputStyle}
          />
        );
      case 'email':
        return (
          <input
            type="email"
            placeholder="Enter your email..."
            value={value || ''}
            onChange={e => handleAnswerChange(question.questionId, e.target.value)}
            style={commonInputStyle}
          />
        );
      case 'url':
        return (
          <input
            type="url"
            placeholder="Enter a URL..."
            value={value || ''}
            onChange={e => handleAnswerChange(question.questionId, e.target.value)}
            style={commonInputStyle}
          />
        );
      case 'radio':
      case 'select':
        return (
          <div className="options-grid">
            {question.options?.map((option, index) => {
              const selected = value === option.value;
              const accentColor = colors.primary;
              return (
                <label
                  key={index}
                  onClick={() => handleAnswerChange(question.questionId, option.value)}
                  className="option-card"
                  style={{
                    backgroundColor: selected ? theme.selectedBg : theme.unselectedBg,
                    color: selected ? theme.selectedColor : theme.unselectedColor,
                    border: `2px solid ${selected ? accentColor : theme.borderColor}`,
                    boxShadow: selected
                      ? `0 4px 10px rgba(0, 123, 255, 0.3)`
                      : '0 2px 6px rgba(0,0,0,0.05)'
                  }}
                >
                  <div
                    className="custom-checkbox"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: selected ? `5px solid ${accentColor}` : `2px solid ${isDarkMode ? '#555' : '#B0BEC5'}`,
                      transition: 'all 0.3s ease'
                    }}
                  ></div>
                  <span className="option-text">{option.label}</span>
                </label>
              );
            })}
          </div>
        );
      case 'checkbox':
      case 'multiselect':
        return (
          <div className="options-grid">
            {question.options?.map((option, index) => {
              const selected = Array.isArray(value) && value.includes(option.value);
              const accentColor = colors.primary;
              return (
                <label
                  key={index}
                  onClick={() => {
                    const next = Array.isArray(value) ? [...value] : [];
                    const idx = next.indexOf(option.value);
                    if (idx >= 0) next.splice(idx, 1);
                    else next.push(option.value);
                    handleAnswerChange(question.questionId, next);
                  }}
                  className="option-card"
                  style={{
                    backgroundColor: selected ? theme.selectedBg : theme.unselectedBg,
                    color: selected ? theme.selectedColor : theme.unselectedColor,
                    border: `2px solid ${selected ? accentColor : theme.borderColor}`,
                    boxShadow: selected
                      ? `0 4px 10px rgba(0, 123, 255, 0.3)`
                      : '0 2px 6px rgba(0,0,0,0.05)'
                  }}
                >
                  <div
                    className="custom-checkbox"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      border: `2px solid ${isDarkMode ? '#555' : '#B0BEC5'}`,
                      background: selected ? accentColor : 'transparent',
                      transition: 'all 0.3s ease'
                    }}
                  ></div>
                  <span className="option-text">{option.label}</span>
                </label>
              );
            })}
          </div>
        );
      default:
        return (
          <input
            type="text"
            placeholder="Enter your answer here..."
            value={value || ''}
            onChange={e => handleAnswerChange(question.questionId, e.target.value)}
            style={commonInputStyle}
          />
        );
    }
  };

  if (sortedQuestions.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h2>No questions to display.</h2>
      </div>
    );
  }

  if (!pageQuestions || pageQuestions.length === 0) return <LoadingSpinner />;

  const theme = getQuestionTheme();
  const accentColor = colors.primary;

  return (
    <div
      className="question-flow-container"
      ref={containerRef}
      style={{
        '--topic-bg': theme.topicBg,
        '--topic-text': theme.topicText,
        '--accent-color': accentColor,
        '--text-color': theme.textColor,
        '--modal-bg': theme.modalBg,
        '--modal-text': theme.modalText,
      }}
    >
      {/* 👇 2. Render PageNavigator Here */}
      {/* Passing 'mode' helps if PageNavigator uses it, otherwise useTheme inside PageNavigator is better */}
      <PageNavigator 
        currentPage="/questionnaire" 
        mode={isDarkMode ? "dark" : "light"} 
      />

      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Progress Indicator */}
      <div className="progress-bar-wrapper">
        <div className="progress-label" style={{ color: theme.textColor }}>
          <strong>{progressPercentage}% Completed</strong> ({Object.keys(answers).length}/{sortedQuestions.length})
        </div>
        <div className="progress-bar" style={{ backgroundColor: theme.borderColor }}>
          <div
            className="progress-fill"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      {displayTopics.length > 0 && (
        <div className="selected-topics">
          {displayTopics.map((topic, idx) => (
            <span key={idx} className="topic-tag">
              {topic}
            </span>
          ))}
        </div>
      )}

      <div className="page-meta" style={{ color: theme.textColor }}>
        Page {currentPageIndex + 1} of {totalPages}
      </div>
      <AnimatePresence initial={false}>
      {pageQuestions.map((q, idx) => {
        const value = (draftAnswers[q.questionId] ?? answers[q.questionId]) || (q.questionType === 'checkbox' || q.questionType === 'multiselect' ? [] : '');
        const error = validationErrors[q.questionId];
        const number = pageStart + idx + 1;
        return (
          <motion.div
            key={q.questionId}
            className="question-card"
            style={{ background: theme.background }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="question-header">
              <div className="question-title-wrapper">
                <h2 className="question-title question-text" style={{ color: theme.textColor }}>
                  <span className="question-number">{number}</span>
                  <span className="question-title-text">
                    {q.question}
                    {q.validation?.required && (
                      <span className="required-star" aria-label="required" title="Required">*</span>
                    )}
                  </span>
                </h2>
                {q.description && (
                  <Info
                    size={24}
                    className="info-icon question-info-icon"
                    onClick={() => setShowDescriptionId(q.questionId)}
                    style={{
                      color: accentColor,
                      background: isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)",
                      borderRadius: "50%",
                      border: "2px solid #ccc",
                      padding: "4px",
                      cursor: "pointer",
                      marginLeft: "auto",
                      flexShrink: 0
                    }}
                    aria-label="Show info"
                    tabIndex={0}
                    onKeyPress={e => {
                      if (e.key === "Enter") setShowDescriptionId(q.questionId);
                    }}
                  />
                )}
              </div>
              {q.category && (
                <span
                  className="category-badge"
                  style={{
                    backgroundColor: theme.badgeBg,
                    color: theme.badgeText
                  }}
                >
                  {q.category}
                </span>
              )}
            </div>

            {showDescriptionId === q.questionId && q.description && (
              <div className="description-modal">
                <div className="description-content" style={{ background: theme.modalBg, color: theme.modalText }}>
                  <h4>💡 Example / Description</h4>
                  <p>{q.description}</p>
                  <button
                    onClick={() => setShowDescriptionId(null)}
                    className="close-description"
                    style={{ background: accentColor, color: "#FFFFFF" }}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            <div className="question-content">
              {renderQuestionInput(q, value, error)}
              {error && (
                <p className="validation-error" style={{ color: "#FF4444" }}>
                  {error}
                </p>
              )}
            </div>
          </motion.div>
        );
      })}
      </AnimatePresence>

      <div className="navigation-buttons">
        <button
          onClick={handlePrevious}
          disabled={currentPageIndex === 0 || isSubmitting}
          className="btn-previous"
          style={{ background: isDarkMode ? "#3C3C3C" : "#f5f5f5", color: isDarkMode ? "#FFFFFF" : "#333" }}
        >
          Previous
        </button>

        <button
          onClick={() => handleNext()}
          disabled={isSubmitting}
          className="btn-next"
          style={{
            background: theme.accentColor,
            color: "#FFFFFF"
          }}
        >
          {isSubmitting
            ? <LoadingSpinner inline size={20} color="#FFFFFF" />
            : currentPageIndex === totalPages - 1
              ? 'Complete'
              : 'Next'}
        </button>
      </div>

      {/* CSS Styles - 👇 3. Updated for Layout Shift */}
      <style>
        {`
          * {
              font-family: 'Poppins', 'Inter', 'Segoe UI', sans-serif !important;
              letter-spacing: 0.2px;
            }
            .question-flow-container {
              max-width: 760px;
              margin-left: 440px;
              margin-right: auto;
              padding: 16px 14px 14px;
              height: auto;
              overflow-y: visible;
              overscroll-behavior: none;
            }
            .progress-bar-wrapper {
              margin-bottom: 18px;
              padding: 0 4px;
              text-align: center;
            }
            .progress-label {
              font-size: 0.85rem;
              margin-bottom: 6px;
              font-weight: 600;
              text-align: center;
            }
            .progress-bar {
              height: 6px;
              background-color: var(--border-color);
              border-radius: 4px;
              overflow: hidden;
              width: 85%;
              margin: 0 auto;
            }
            .progress-fill {
              height: 100%;
              background: var(--accent-color);
              border-radius: 4px;
              transition: width 0.4s ease;
            }
            .page-meta {
              font-size: 0.85rem;
              font-weight: 600;
              margin-bottom: 10px;
              text-align: center;
            }
            .selected-topics {
              margin-bottom: 12px;
              display: flex;
              flex-wrap: wrap;
              gap: 6px;
              justify-content: center;
            }
            .topic-tag {
              padding: 4px 10px;
              border-radius: 14px;
              font-size: 0.8rem;
              font-weight: 600;
              background-color: var(--topic-bg);
              color: var(--topic-text);
            }
            .question-card {
              border-radius: 12px;
              padding: 16px;
              box-shadow: 0 6px 24px rgba(0, 0, 0, 0.06);
              margin-bottom: 14px;
              position: relative;
              border: 1px solid var(--border-color);
              transition: transform 0.2s ease, box-shadow 0.2s ease;
              max-width: 720px;
              margin-left: auto;
              margin-right: auto;
            }
            .question-card:hover {
              transform: translateY(-1px);
              box-shadow: 0 10px 28px rgba(0,0,0,0.08);
            }
            .question-header {
              margin-bottom: 10px;
            }
            .question-title-wrapper {
              display: flex;
              align-items: center;
              margin-bottom: 6px;
            }
            .question-title {
              font-size: 1.15rem;
              font-weight: 700;
              margin: 0;
              line-height: 1.2;
              margin-right: 12px;
            }
            .question-text {
              letter-spacing: 0.2px;
            }
            .question-number {
              display: inline-block;
              margin-right: 8px;
              color: var(--accent-color);
              font-weight: 700;
              font-size: 0.95rem;
            }
            .question-title-text {
              font-weight: 700;
            }
            .required-star {
              color: #FF4444;
              margin-left: 4px;
              font-size: 0.85em;
              line-height: 1;
            }
            .question-info-icon {
              align-self: flex-start;
              position: relative;
              top: 2px;
            }
            .info-icon.question-info-icon {
              border-radius: 50%;
              background: rgba(0,0,0,0.07);
              padding: 4px;
              border: 2px solid #ccc;
              transition: box-shadow 0.2s;
            }
            .info-icon.question-info-icon:hover {
              box-shadow: 0 0 6px #64B5F6;
            }
            .category-badge {
              display: inline-block;
              padding: 4px 10px;
              border-radius: 12px;
              font-size: 0.8rem;
              font-weight: 700;
              margin-bottom: 6px;
            }
            .description-modal {
              position: fixed;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              background: rgba(0,0,0,0.6);
              z-index: 9999;
            }
            .description-content {
              padding: 20px;
              border-radius: 12px;
              max-width: 88%;
              width: 380px;
              text-align: center;
              box-shadow: 0 8px 24px rgba(0,0,0,0.25);
              animation: fadeIn 0.3s ease-out;
              color: var(--modal-text);
              background: var(--modal-bg);
            }
            .description-content h4 {
              margin-bottom: 12px;
              color: var(--accent-color);
              font-size: 1.05rem;
            }
            .description-content p {
              font-size: 0.9rem;
              line-height: 1.35;
              margin-bottom: 16px;
            }
            .close-description {
              padding: 8px 16px;
              border: none;
              border-radius: 8px;
              cursor: pointer;
              font-weight: 600;
              transition: opacity 0.2s;
            }
            .close-description:hover {
              opacity: 0.9;
            }
            @keyframes fadeIn {
              from {opacity: 0; transform: scale(0.95);}
              to {opacity: 1; transform: scale(1);}
            }
            .options-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 12px;
              align-items: start;
            }
            .option-card {
              display: flex;
              align-items: center;
              justify-content: flex-start;
              gap: 8px;
              padding: 10px 12px;
              border-radius: 8px;
              cursor: pointer;
              transition: all 0.3s ease;
              font-size: 0.95rem;
              font-weight: 600;
              min-width: 200px;
            }
            .option-card:hover {
              transform: translateY(-2px);
            }
            .navigation-buttons {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-top: 12px;
            }
            .btn-previous,
            .btn-next {
              padding: 10px 18px;
              border-radius: 10px;
              font-size: 0.95rem;
              font-weight: 700;
              cursor: pointer;
              transition: all 0.3s ease;
              border: none;
            }
            .btn-previous:disabled {
              opacity: 0.4;
              cursor: not-allowed;
            }
            .btn-next:hover:not(:disabled) {
              opacity: 0.9;
              transform: translateY(-2px);
            }
            /* Mobile Responsive */
            @media (max-width: 600px) {
              .question-flow-container {
                max-width: 100vw;
                margin-left: 0;
                padding: 10px 3vw 10px;
                height: auto;
              }
              .question-card {
                padding: 12px 8px;
                border-radius: 10px;
                margin-bottom: 12px;
              }
              .question-title-wrapper {
                  align-items: flex-start;
              }
              .question-title {
                font-size: 1.05rem;
                font-weight: 700;
                margin: 0;
                flex: 1;
                margin-right: 8px;
              }
              .info-icon {
                margin-top: 2px !important;
                width: 20px;
                height: 20px;
              }
              .question-info-icon {
                top: 0px;
              }
              .progress-label {
                  font-size: 0.8rem;
              }
              .options-grid {
                grid-template-columns: 1fr;
                gap: 8px;
              }
              .option-card {
                font-size: 0.9rem;
                min-width: 120px;
                padding: 9px 7px;
                border-radius: 8px;
                gap: 6px;
              }
              .custom-checkbox {
                width: 16px;
                height: 16px;
              }
              .navigation-buttons {
                margin-top: 10px;
              }
              .btn-previous,
              .btn-next {
                padding: 9px 14px;
                font-size: 0.9rem;
                border-radius: 10px;
              }
            }
        `}
      </style>
    </div>
  );
};

export default QuestionFlow;
