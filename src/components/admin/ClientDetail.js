import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '@workos-inc/authkit-react';
import { ArrowLeft, Mail, Calendar, CheckCircle, Clock, Search, Download } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';

const ClientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { colors } = useTheme();
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answerSearch, setAnswerSearch] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [activeTabs, setActiveTabs] = useState({});
  const { user } = useAuth();

  const fetchClientDetails = React.useCallback(async () => {
    try {
      const params = new URLSearchParams(location.search);
      const sessionId = params.get('sessionId');
      const url = sessionId
        ? `${API_BASE_URL}/api/admin/clients/${id}?sessionId=${encodeURIComponent(sessionId)}`
        : `${API_BASE_URL}/api/admin/clients/${id}`;
      const headers = {
        'X-User-Email': user?.email || '',
        'X-WorkOS-User-Id': user?.id || user?.userId || user?.uid || user?.sub || ''
      };
      const response = await axios.get(url, { headers });
      if (response.data.success) {
        setData(response.data);
      }
    } catch (error) {
      console.error('Error fetching client details:', error);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, id, location.search, user]);

  useEffect(() => {
    fetchClientDetails();
  }, [fetchClientDetails]);

  const updateClientStatus = async (newStatus) => {
    try {
      setStatusUpdating(true);
      setStatusError('');
      const params = new URLSearchParams(location.search);
      const sessionId = params.get('sessionId');
      if (sessionId) {
        const headers = {
          'X-User-Email': user?.email || '',
          'X-WorkOS-User-Id': user?.id || user?.userId || user?.uid || user?.sub || ''
        };
        const response = await axios.put(`${API_BASE_URL}/api/admin/sessions/${id}/${encodeURIComponent(sessionId)}/status`, { status: newStatus }, { headers });
        if (response.data?.success) {
          setData(prev => {
            if (!prev) return prev;
            const updatedSessions = (prev.sessions || []).map(s =>
              s.sessionId === sessionId ? { ...s, status: newStatus } : s
            );
            return { ...prev, sessions: updatedSessions };
          });
        }
      } else {
        const headers = {
          'X-User-Email': user?.email || '',
          'X-WorkOS-User-Id': user?.id || user?.userId || user?.uid || user?.sub || ''
        };
        const response = await axios.put(`${API_BASE_URL}/api/admin/clients/${id}/status`, { status: newStatus }, { headers });
        if (response.data?.success) {
          setData(prev => prev ? { ...prev, client: response.data.client } : prev);
        }
      }
    } catch (error) {
      setStatusError('Failed to update status');
      console.error('Error updating client status:', error);
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!data) return <div style={{ padding: '2rem', textAlign: 'center' }}>Client not found</div>;

  const { client, answers, companyInfo, sessions } = data;
  const normalizeStatus = (s) => (s === 'completed' ? 'completed' : 'pending');
  const params = new URLSearchParams(location.search);
  const selectedSessionId = params.get('sessionId');
  const selectedSession = selectedSessionId ? (sessions || []).find(s => String(s.sessionId) === String(selectedSessionId)) : null;
  const normalizedStatus = selectedSession ? normalizeStatus(selectedSession.status) : normalizeStatus(client.onboardingStatus);

  const filteredAnswers = (answers || []).filter(a => !String(a.questionId || '').startsWith('__')).filter((a) => {
    const q = (a.questionText || '').toLowerCase();
    const ansStr =
      typeof a.answer === 'object'
        ? JSON.stringify(a.answer).toLowerCase()
        : String(a.answer || '').toLowerCase();
    const term = answerSearch.toLowerCase();
    return q.includes(term) || ansStr.includes(term);
  });

  const toCSV = (rows) => {
    const escape = (s) => {
      const str = s == null ? '' : String(s);
      const needsQuotes = /[",\n]/.test(str);
      const escaped = str.replace(/"/g, '""');
      return needsQuotes ? `"${escaped}"` : escaped;
    };
    const header = ['Question ID', 'Question', 'Category', 'Answer', 'Answered At'];
    const body = rows.map((r) => [
      r.questionId,
      r.questionText,
      r.category,
      r.answer,
      r.answeredAt,
    ]);
    const lines = [header, ...body].map((cols) =>
      cols
        .map((c) =>
          escape(
            typeof c === 'object' && c !== null && !Array.isArray(c)
              ? JSON.stringify(c)
              : c
          )
        )
        .join(',')
    );
    return lines.join('\n');
  };

  const downloadCSV = () => {
    const rows = filteredAnswers.map((a) => ({
      questionId: a.questionId,
      questionText: a.questionText,
      category: a.questionCategory || 'Uncategorized',
      answer:
        typeof a.answer === 'object' && a.answer !== null ? JSON.stringify(a.answer) : String(a.answer || ''),
      answeredAt: a.answeredAt ? new Date(a.answeredAt).toISOString() : '',
    }));
    const csv = toCSV(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = `client-${client._id}-answers.csv`;
    el.click();
    URL.revokeObjectURL(url);
  };

  const normalizeFocusAreas = (areas) => {
    const norm = (s) => String(s || '').trim().toLowerCase();
    const arr = Array.isArray(areas) ? areas.map(norm) : [];
    
    // Robust pretty function
    const pretty = (s) => {
      const lower = s.toLowerCase();
      
      // GRC Frameworks
      if (lower.includes('iso 9001') || lower.includes('qms')) return 'ISO 9001 QMS';
      if (lower.includes('iso 27001') || lower.includes('isms')) return 'ISO 27001 ISMS';
      if (lower.includes('dpdp')) return 'DPDP Act';
      if (lower.includes('gdpr')) return 'GDPR';
      
      // Security Assessments - Specific
      if (lower.includes('architecture review')) return 'Architecture Review';
      if (lower.includes('firewall review')) return 'Firewall Review';
      if (lower.includes('configuration audit')) return 'Configuration Audit';
      if (lower.includes('secure code review')) return 'Secure Code Review';
      
      // Security Assessments - General
      if (lower.includes('api')) return 'API';
      if (lower.includes('webapp')) return 'WebApp';
      if (lower.includes('mobileapp')) return 'MobileApp';
      if (lower.includes('cloud')) return 'Cloud';
      if (lower.includes('network')) return 'Network';
      
      // Fallback: Title Case for others
      return s.replace(/\b\w/g, l => l.toUpperCase());
    };

    const saTokens = ['webapp', 'api', 'mobileapp', 'cloud', 'network', 'firewall review', 'configuration audit', 'secure code review', 'architecture review'];
    const grcTokens = ['gdpr', 'dpdp', 'dpdpa', 'iso 27001', 'iso27001', 'isms', 'iso 9001', 'iso9001', 'qms'];

    // Filter into categories
    const securityDomains = arr.filter(a => saTokens.some(tok => a.includes(tok)));
    const grcFrameworks = arr.filter(a => grcTokens.some(tok => a.includes(tok)));
    
    // Identify "others" that didn't match specific tokens but should still be shown
    const others = arr.filter(a => 
      !saTokens.some(tok => a.includes(tok)) && 
      !grcTokens.some(tok => a.includes(tok)) &&
      a !== 'grc' // Explicitly exclude "grc" if it appears as a raw token
    );

    // Determine high-level services
    const services = [];
    if (securityDomains.length > 0) services.push('Security Assessments');
    if (grcFrameworks.length > 0) services.push('GRC');
    if (others.length > 0 && services.length === 0) services.push('Other Services');

    const uniq = (list) => Array.from(new Set(list));
    
    return {
      services: services,
      securityDomains: uniq(securityDomains.map(pretty)),
      grcFrameworks: uniq([...grcFrameworks, ...others].map(pretty)).filter(item => item.toLowerCase() !== 'grc'), 
    };
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '100%', margin: '0 auto' }}>
      <button 
        onClick={() => navigate('/admin')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          border: 'none',
          background: 'none',
          color: colors.textSecondary,
          cursor: 'pointer',
          marginBottom: '1.5rem',
          fontSize: '1rem'
        }}
      >
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      {/* Client Header */}
      <div style={{ 
        backgroundColor: colors.surface, 
        padding: '2rem', 
        borderRadius: '16px', 
        boxShadow: colors.shadow,
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              {client.firstName} {client.lastName}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: colors.textSecondary }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} /> {client.email}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={16} /> Joined {new Date(client.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
          
          <div style={{ 
            padding: '0.5rem 1rem', 
            borderRadius: '999px',
            backgroundColor: normalizedStatus === 'completed' ? colors.success + '20' : colors.warning + '20',
            color: normalizedStatus === 'completed' ? colors.success : colors.warning,
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            {normalizedStatus === 'completed' ? <CheckCircle size={16} /> : <Clock size={16} />}
            {normalizedStatus.replace(/_/g, ' ')}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <select
              value={normalizedStatus}
              onChange={(e) => updateClientStatus(e.target.value)}
              style={{
                padding: '0.4rem 0.6rem',
                borderRadius: '8px',
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.surfaceSecondary,
                color: colors.text,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
            {statusUpdating && <span style={{ color: colors.textSecondary }}>Updating…</span>}
            {statusError && <span style={{ color: colors.error }}>{statusError}</span>}
          </div>
        </div>

        <div style={{ marginTop: '2rem' }}>
          {(() => {
            const combined = (() => {
              const a = Array.isArray(selectedSession?.focusAreas) ? selectedSession.focusAreas : [];
              const b = Array.isArray(client?.focusAreas) ? client.focusAreas : [];
              return Array.from(new Set([...a, ...b])).filter(Boolean);
            })();
            const fa = normalizeFocusAreas(combined);
            return (
              <>
                {(fa.securityDomains.length > 0 || fa.grcFrameworks.length > 0) && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
                    {fa.securityDomains.length > 0 && (
                      <div style={{ backgroundColor: colors.surfaceSecondary, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '0.75rem' }}>
                        <div style={{ color: colors.textSecondary, fontSize: '0.8rem', marginBottom: '0.25rem', fontWeight: 600 }}>Security Assessments Domains</div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {fa.securityDomains.map((d, i) => (
                            <span key={i} style={{ padding: '4px 10px', borderRadius: '6px', backgroundColor: colors.surface, border: `1px solid ${colors.border}`, fontSize: '0.8rem' }}>{d}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {fa.grcFrameworks.length > 0 && (
                      <div style={{ backgroundColor: colors.surfaceSecondary, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '0.75rem' }}>
                        <div style={{ color: colors.textSecondary, fontSize: '0.8rem', marginBottom: '0.25rem', fontWeight: 600 }}>GRC Frameworks</div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {fa.grcFrameworks.map((g, i) => (
                            <span key={i} style={{ padding: '4px 10px', borderRadius: '6px', backgroundColor: colors.surface, border: `1px solid ${colors.border}`, fontSize: '0.8rem' }}>{g}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </div>

      {/* Company Information Summary */}
      {companyInfo && Object.keys(companyInfo).length > 0 && (
        <div style={{ 
          backgroundColor: colors.surface, 
          padding: '1.5rem', 
          borderRadius: '12px', 
          border: `1px solid ${colors.border}`,
          marginBottom: '1.5rem'
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '0.75rem', fontWeight: 600 }}>Company Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
            {[
              { key: 'company_name', label: 'Company Name' },
              { key: 'company_size', label: 'Company Size' },
              { key: 'industry', label: 'Industry' },
              { key: 'email', label: 'Email Address' },
              { key: 'contact_name', label: 'Contact Name' },
              { key: 'primary_location', label: 'Primary Location' },
              { key: 'phone', label: 'Phone Number' },
              { key: 'target_audience', label: 'Target Audience' },
            ].map((f, idx) => (
              companyInfo[f.key] ? (
                <div key={idx} style={{ 
                  backgroundColor: colors.surfaceSecondary, 
                  border: `1px solid ${colors.border}`, 
                  borderRadius: '8px',
                  padding: '0.75rem'
                }}>
                  <div style={{ color: colors.textSecondary, fontSize: '0.8rem', marginBottom: '0.25rem' }}>{f.label}</div>
                  <div style={{ 
                    fontWeight: 500,
                    textTransform: (f.key === 'company_name' || f.key === 'contact_name') ? 'capitalize' : 'none'
                  }}>{companyInfo[f.key]}</div>
                </div>
              ) : null
            ))}
          </div>
        </div>
      )}

      {/* Selected Focus Areas - Service Chips - Removed as per request */}
      {/* 
      {(() => {
        const sessionAreas = selectedSession
          ? (selectedSession.focusAreas || [])
          : Array.from(new Set((sessions || []).flatMap(s => s.focusAreas || [])));
        const fa = normalizeFocusAreas(sessionAreas);
        
        // Combine all specific items for display
        const displayItems = [...fa.securityDomains, ...fa.grcFrameworks];
        
        return displayItems.length > 0 ? (
          <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: colors.textSecondary, marginBottom: '0.75rem' }}>
              Selected Focus Areas
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              {displayItems.map((item, idx) => (
                <span key={idx} style={{
                  padding: '4px 12px',
                  borderRadius: '999px',
                  backgroundColor: colors.surfaceSecondary,
                  border: `1px solid ${colors.border}`,
                  fontSize: '0.875rem',
                  fontWeight: 600
                }}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        ) : null;
      })()}
      */}

      {/* Answers Section */}
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
        Questionnaire Responses
      </h2>

      <div style={{ 
        display: 'flex', 
        gap: '0.75rem', 
        alignItems: 'center', 
        marginBottom: '1rem',
        flexWrap: 'wrap'
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem',
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          borderRadius: '8px',
          padding: '0.5rem 0.75rem',
          minWidth: '260px',
          flex: '1 1 260px'
        }}>
          <Search size={16} color={colors.textSecondary} />
          <input
            type="text"
            value={answerSearch}
            onChange={(e) => setAnswerSearch(e.target.value)}
            placeholder="Search by question or answer..."
            style={{
              border: 'none',
              outline: 'none',
              backgroundColor: 'transparent',
              color: colors.text,
              width: '100%',
            }}
          />
        </div>
        <button
          onClick={downloadCSV}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: colors.surface,
            color: colors.text,
            border: `1px solid ${colors.border}`,
            borderRadius: '8px',
            padding: '0.5rem 0.75rem',
            cursor: 'pointer'
          }}
        >
          <Download size={16} /> CSV
        </button>
      </div>

      {!sessions || sessions.length === 0 ? (
        <div style={{ 
          padding: '3rem', 
          textAlign: 'center', 
          backgroundColor: colors.surface, 
          borderRadius: '12px',
          color: colors.textSecondary 
        }}>
          No answers recorded yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {sessions.map((session, sidx) => {
            const byCategory = (session.answers || []).reduce((acc, answer) => {
              if (String(answer.questionId || '').startsWith('__')) return acc;
              const category = answer.questionCategory || 'Uncategorized';
              if (!acc[category]) acc[category] = [];
              acc[category].push(answer);
              return acc;
            }, {});

            const categories = Object.keys(byCategory);
            const sessionKey = session.sessionId || sidx;
            const activeTab = (activeTabs[sessionKey] && categories.includes(activeTabs[sessionKey])) 
              ? activeTabs[sessionKey] 
              : categories[0];
            const categoryAnswers = byCategory[activeTab] || [];

            return (
              <div key={sessionKey}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '0.75rem'
                }}>
                  <h3 style={{ margin: 0, fontWeight: 700 }}>
                    Session {sidx + 1}{session.sessionId && session.sessionId !== 'default' ? ` – ${session.sessionId}` : ''}
                  </h3>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {(session.focusAreas || []).map((fa, idx) => (
                      <span key={idx} style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        backgroundColor: colors.surfaceSecondary,
                        border: `1px solid ${colors.border}`,
                        fontSize: '0.8rem'
                      }}>
                        {fa}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tabs */}
                {categories.length > 0 && (
                  <div style={{ 
                    display: 'flex', 
                    gap: '2rem', 
                    borderBottom: `1px solid ${colors.border}`, 
                    marginBottom: '1.5rem',
                    overflowX: 'auto',
                    paddingBottom: '1px'
                  }}>
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setActiveTabs(prev => ({ ...prev, [sessionKey]: cat }))}
                        style={{
                          padding: '0.75rem 0',
                          background: 'none',
                          border: 'none',
                          borderBottom: activeTab === cat ? `2px solid ${colors.primary}` : '2px solid transparent',
                          color: activeTab === cat ? colors.primary : colors.textSecondary,
                          fontWeight: activeTab === cat ? '600' : '500',
                          fontSize: '1rem',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          transition: 'all 0.2s'
                        }}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                {/* Content */}
                {activeTab && (
                  <div style={{ 
                    backgroundColor: colors.surface, 
                    borderRadius: '12px', 
                    overflow: 'hidden',
                    boxShadow: colors.shadow,
                    border: `1px solid ${colors.border}`
                  }}>
                    <div style={{ padding: '0' }}>
                      {activeTab === 'Company Information' ? (
                        <div style={{ 
                          display: 'grid', 
                          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
                          gap: '0.75rem',
                          padding: '1.5rem'
                        }}>
                          {categoryAnswers.map((item, idx) => (
                            <div key={idx} style={{ 
                              backgroundColor: colors.surfaceSecondary, 
                              border: `1px solid ${colors.border}`,
                              borderRadius: '8px',
                              padding: '0.75rem'
                            }}>
                              <div style={{ color: colors.textSecondary, fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                                {item.questionText}
                              </div>
                              <div style={{ fontWeight: 500 }}>
                                {typeof item.answer === 'object' ? JSON.stringify(item.answer) : String(item.answer ?? '')}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ 
                          display: 'grid', 
                          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
                          gap: '1rem',
                          padding: '1.5rem'
                        }}>
                          {categoryAnswers.map((item, idx) => (
                            <div key={idx} style={{ 
                              backgroundColor: colors.surface,
                              border: `1px solid ${colors.border}`,
                              borderRadius: '10px',
                              padding: '1.25rem',
                              display: 'flex',
                              flexDirection: 'column',
                              height: '100%'
                            }}>
                              <div style={{ 
                                marginBottom: '0.75rem', 
                                color: colors.textSecondary, 
                                fontSize: '0.75rem', 
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                              }}>
                                Question {idx + 1}
                              </div>
                              <div style={{ 
                                fontSize: '1rem', 
                                fontWeight: '600', 
                                marginBottom: '1rem',
                                lineHeight: '1.4',
                                flex: 1
                              }}>
                                {item.questionText}
                              </div>
                              <div style={{ 
                                padding: '0.75rem', 
                                backgroundColor: colors.surfaceSecondary, 
                                borderRadius: '6px',
                                border: `1px solid ${colors.border}`,
                                color: colors.text,
                                fontSize: '0.95rem'
                              }}>
                                {typeof item.answer === 'object' ? JSON.stringify(item.answer, null, 2) : String(item.answer)}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientDetail;
