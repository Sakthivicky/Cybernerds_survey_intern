import * as React from 'react';
import { useAuth } from '@workos-inc/authkit-react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { MobileMenuProvider } from './contexts/MobileMenuContext';
import LoadingSpinner from './components/common/LoadingSpinner';
import WelcomePage from './components/layout/WelcomePage';
import AppHeader from './components/layout/AppHeader';
import OnboardingDashboard from './components/pages/OnboardingDashboard';
import QuestionFlowPage from './components/onboarding/QuestionFlowPage';
import CompanyInformationForm from './components/forms/CompanyInformationForm';
import ServiceSelection from './components/onboarding/ServiceSelection';
import GRCFrameworkSelection from './components/onboarding/GRCFrameworkSelection';
import AdminDashboard from './components/admin/AdminDashboard';
import ClientDetail from './components/admin/ClientDetail';
import OnboardingComplete from './components/onboarding/OnboardingComplete';


const AppContent = () => {
  const { isLoading, user, signIn } = useAuth();
  const { colors } = useTheme();
  const [isAdmin, setIsAdmin] = React.useState(false);
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  const ScrollToTop = () => {
    const location = useLocation();
    React.useEffect(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }, [location.pathname]);
    return null;
  };

  React.useEffect(() => {
    if (window.location.pathname === '/login') {
      const hasSubtle = !!(window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === 'function');
      const isSecure = window.isSecureContext || window.location.hostname === 'localhost';
      if (!hasSubtle || !isSecure) {
        alert('Sign-in requires a secure context (HTTPS) or localhost. Please open the app via https:// or http://localhost to continue.');
        return;
      }
      signIn();
    }
  }, [signIn]);

  React.useEffect(() => {
    if ('scrollRestoration' in window.history) {
      try {
        window.history.scrollRestoration = 'manual';
      } catch {}
    }
    return () => {
      try {
        window.history.scrollRestoration = 'auto';
      } catch {}
    };
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    async function checkAdmin() {
      try {
        if (!user) {
          if (!cancelled) setIsAdmin(false);
          return;
        }
        const body = {
          workosUserId: user.id || user.userId || user.uid || user.sub,
          workosOrganizationId: user.organizationId || 'default-org',
          userInfo: {
            email: user.email || '',
            firstName: user.profile?.first_name || '',
            lastName: user.profile?.last_name || ''
          }
        };
        const resp = await fetch(`${API_BASE_URL}/api/clients/auth/callback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        if (!resp.ok) {
          if (!cancelled) setIsAdmin(false);
          return;
        }
        const data = await resp.json();
        const flag = Boolean(data?.client?.isAdmin || data?.client?.is_admin);
        if (!cancelled) setIsAdmin(flag);
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    }
    checkAdmin();
    return () => { cancelled = true; };
  }, [user, API_BASE_URL]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Router>
      <div
        style={{
          backgroundColor: colors.background,
          minHeight: '100vh',
          transition: 'all 0.3s ease',
        }}
      >
        <ScrollToTop />
        {user && <AppHeader />}

        <Routes>
          {!user ? (
            // If user is not logged in, show WelcomePage by default
            <>
              <Route path="*" element={<WelcomePage />} />
              <Route path="/login" element={<WelcomePage />} />
            </>
          ) : (
            // User logged in routes
            <>
              <Route path="/company-info" element={<CompanyInformationForm />} />
              <Route path="/service-selection" element={<ServiceSelection />} />
              <Route path="/grc" element={<GRCFrameworkSelection />} />
              <Route path="/domain" element={<OnboardingDashboard user={user} />} />
              <Route path="/questions" element={<QuestionFlowPage />} />
              <Route path="/onboarding-complete" element={<OnboardingComplete />} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={isAdmin ? <AdminDashboard /> : <Navigate to="/company-info" replace />} />
              <Route path="/admin/client/:id" element={isAdmin ? <ClientDetail /> : <Navigate to="/company-info" replace />} />

              <Route path="*" element={<Navigate to="/company-info" replace />} />
            </>
          )}
        </Routes>
      </div>
    </Router>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <MobileMenuProvider>
        <AppContent />
      </MobileMenuProvider>
    </ThemeProvider>
  );
}
