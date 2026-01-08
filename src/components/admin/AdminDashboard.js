import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '@workos-inc/authkit-react';
import { Users, Search, ChevronRight } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';

const AdminDashboard = () => {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const { user } = useAuth();

  const fetchRequests = React.useCallback(async () => {
    try {
      const headers = {
        'X-User-Email': user?.email || '',
        'X-WorkOS-User-Id': user?.id || user?.userId || user?.uid || user?.sub || ''
      };
      const response = await axios.get(`${API_BASE_URL}/api/admin/requests`, { headers });
      if (response.data.success) setRequests(response.data.requests);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  }, [user, API_BASE_URL]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const filteredRequests = requests.filter(req => {
    const normalizeStatus = (s) => {
      if (s === 'completed') return 'completed';
      return 'pending';
    };
    const matchesSearch = (
      (req.clientFirstName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.clientLastName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.clientEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.companyName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.sessionId || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesStatus = filterStatus === 'all' || normalizeStatus(req.onboardingStatus) === filterStatus;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    const na = a.onboardingStatus === 'completed' ? 1 : 0;
    const nb = b.onboardingStatus === 'completed' ? 1 : 0;
    if (na !== nb) return na - nb;
    const as = a.submittedAt || a.createdAt;
    const bs = b.submittedAt || b.createdAt;
    return new Date(bs) - new Date(as);
  });

  const computeServiceLabels = (areas = []) => {
    const norm = (s) => String(s || '').trim().toLowerCase();
    const arr = Array.isArray(areas) ? areas.map(norm) : [];

    const saTokens = ['webapp', 'api', 'mobileapp', 'cloud', 'network', 'firewall review', 'configuration audit', 'secure code review', 'architecture review'];
    const grcTokens = ['gdpr', 'dpdp', 'dpdpa', 'iso 27001', 'iso27001', 'isms', 'iso 9001', 'iso9001', 'qms'];

    const hasSA = arr.some(a => saTokens.some(tok => a.includes(tok)));
    const hasGRC = arr.some(a => grcTokens.some(tok => a.includes(tok)));

    const labels = [];
    if (hasSA) labels.push('Security Assessments');
    if (hasGRC) labels.push('GRC');

    if (labels.length > 0) return labels;

    // Fallback: pretty print specific items if no category matches
    const pretty = (s) => {
      const lower = s.toLowerCase();
      if (lower.includes('iso 9001') || lower.includes('qms')) return 'ISO 9001 QMS';
      if (lower.includes('iso 27001') || lower.includes('isms')) return 'ISO 27001 ISMS';
      if (lower.includes('dpdp')) return 'DPDP Act';
      if (lower.includes('api')) return 'API';
      if (lower.includes('webapp')) return 'WebApp';
      if (lower.includes('mobileapp')) return 'MobileApp';
      if (lower.includes('cloud')) return 'Cloud';
      if (lower.includes('network')) return 'Network';
      return s;
    };

    const allPrettified = arr.map(pretty);
    const unique = Array.from(new Set(allPrettified));
    return unique.length > 0 ? unique : (areas || []);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
          Admin Portal
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Manage clients and view survey responses
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{ 
          backgroundColor: colors.surface, 
          padding: '1.5rem', 
          borderRadius: '12px',
          boxShadow: colors.shadow 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ 
              padding: '10px', 
              borderRadius: '50%', 
              backgroundColor: colors.primary + '20',
              color: colors.primary 
            }}>
              <Users size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: colors.textSecondary }}>Total Clients</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{requests.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        marginBottom: '1.5rem',
        flexWrap: 'wrap'
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          backgroundColor: colors.surface,
          padding: '0.5rem 1rem',
          borderRadius: '8px',
          border: `1px solid ${colors.border}`,
          flex: 1,
          minWidth: '300px'
        }}>
          <Search size={20} color={colors.textSecondary} style={{ marginRight: '0.5rem' }} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              backgroundColor: 'transparent',
              color: colors.text,
              width: '100%',
              fontSize: '1rem'
            }}
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.surface,
            color: colors.text,
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Clients List */}
      <div style={{ 
        backgroundColor: colors.surface, 
        borderRadius: '12px', 
        boxShadow: colors.shadow,
        overflow: 'hidden'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                <th style={{ padding: '1rem', textAlign: 'left', color: colors.textSecondary }}>Client</th>
                <th style={{ padding: '1rem', textAlign: 'left', color: colors.textSecondary }}>Company</th>
                <th style={{ padding: '1rem', textAlign: 'left', color: colors.textSecondary }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'left', color: colors.textSecondary }}>Selected Services</th>
                <th style={{ padding: '1rem', textAlign: 'left', color: colors.textSecondary }}>Submitted At</th>
                <th style={{ padding: '1rem', textAlign: 'left', color: colors.textSecondary }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map(req => (
                <tr 
                  key={`${req.clientId}-${req.sessionId}`}
                  style={{ 
                    borderBottom: `1px solid ${colors.border}`,
                    cursor: 'pointer',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.surfaceSecondary}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  onClick={() => navigate(`/admin/client/${req.clientId}?sessionId=${encodeURIComponent(req.sessionId)}`)}
                >
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '600' }}>{req.clientFirstName} {req.clientLastName}</div>
                    <div style={{ fontSize: '0.875rem', color: colors.textSecondary }}>{req.clientEmail}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {req.companyName || '—'}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {(() => {
                      const normalized = req.onboardingStatus === 'completed' ? 'completed' : 'pending';
                      const bg = normalized === 'completed' ? colors.success + '20' : colors.warning + '20';
                      const fg = normalized === 'completed' ? colors.success : colors.warning;
                      const label = normalized === 'completed' ? 'completed' : 'pending';
                      return (
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '999px',
                          fontSize: '0.875rem',
                          backgroundColor: bg,
                          color: fg
                        }}>
                          {label}
                        </span>
                      );
                    })()}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {computeServiceLabels(req.focusAreas).map((label, idx) => (
                        <span key={idx} style={{
                          fontSize: '0.75rem',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          backgroundColor: colors.surfaceSecondary,
                          border: `1px solid ${colors.border}`
                        }}>
                          {label}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '1rem', color: colors.textSecondary }}>
                    {new Date(req.submittedAt || req.createdAt).toLocaleString()}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <ChevronRight size={20} color={colors.textSecondary} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredRequests.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', color: colors.textSecondary }}>
            No clients found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
