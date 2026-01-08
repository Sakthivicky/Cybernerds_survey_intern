import React from 'react';
// import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '@workos-inc/authkit-react';
import { FiZap, FiLock, FiTrendingUp } from 'react-icons/fi';

const WelcomePage = () => {
  // const { colors } = useTheme();
  const { signIn } = useAuth();

  // Softer palette
  const COLOR_PRIMARY_GREEN = '#00bfa5';
  const COLOR_DARK_TEXT = '#1f1f1f';
  const COLOR_LIGHT_TEXT = '#6b7280';
  const COLOR_BACKGROUND = '#f8fafc'; // 👈 Slightly off-white (softer)
  const COLOR_SURFACE = '#ffffff';

  const FONT_FAMILY =
    '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

  // --- Navbar Sign In Button ---
  const navButtonStyle = {
    background: 'black',
    color: 'white',
    border: 'none',
    padding: '10px 24px',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: FONT_FAMILY,
    transition: 'all 0.3s ease',
  };

  const primaryButtonStyle = {
    background: 'black',
    color: 'white',
    border: 'none',
    padding: '14px 36px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '18px',
    fontWeight: '600',
    fontFamily: FONT_FAMILY,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
    transition: 'all 0.3s ease',
  };

  const handleSignIn = () => {
    const hasSubtle = !!(window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === 'function');
    const isSecure = window.isSecureContext || window.location.hostname === 'localhost';
    if (!hasSubtle || !isSecure) {
      alert('Sign-in requires a secure context (HTTPS) or localhost. Please open the app via https:// or http://localhost to continue.');
      return;
    }
    signIn();
  };

  const handleHover = (e, isEnter) => {
    e.target.style.transform = isEnter ? 'translateY(-2px)' : 'translateY(0)';
    e.target.style.boxShadow = isEnter
      ? '0 6px 16px rgba(0, 0, 0, 0.25)'
      : '0 4px 12px rgba(0, 0, 0, 0.2)';
  };

  const featureIconStyle = { fontSize: '20px', color: 'white' };

  const featureCardStyle = {
    background: COLOR_SURFACE,
    borderRadius: '16px',
    padding: '30px',
    textAlign: 'left',
    border: '1px solid #f0f0f0',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.03)',
    flex: '1',
    minWidth: '280px',
    maxWidth: '350px',
  };

  const featureIconContainerStyle = {
    background: 'black',
    borderRadius: '8px',
    padding: '10px',
    marginBottom: '15px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const features = [
    {
      icon: <FiZap style={featureIconStyle} />,
      title: 'Lightning Fast',
      description: 'Get started in minutes with our streamlined process',
    },
    {
      icon: <FiLock style={featureIconStyle} />,
      title: 'Secure & Reliable',
      description: 'Your data is protected with enterprise-grade security',
    },
    {
      icon: <FiTrendingUp style={featureIconStyle} />,
      title: 'Scalable Solutions',
      description: 'Services that grow with your business needs',
    },
  ];

  const stats = [
    { value: '15+', label: 'Projects Delivered' },
    { value: '98%', label: 'Client Satisfaction' },
    { value: '24/7', label: 'Support Available' },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        background: COLOR_BACKGROUND,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: FONT_FAMILY,
        color: COLOR_DARK_TEXT,
      }}
    >
      {/* Navbar */}
      <div
        style={{
          width: '100%',
          maxWidth: '1200px',
          padding: '20px 40px',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          onClick={handleSignIn}
          style={navButtonStyle}
          onMouseEnter={(e) => handleHover(e, true)}
          onMouseLeave={(e) => handleHover(e, false)}
        >
          Sign In
        </button>
      </div>

      {/* Hero Section */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          paddingTop: '60px',
          paddingBottom: '100px',
          maxWidth: '800px',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '6px 14px',
            marginBottom: '35px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '600',
            color: COLOR_PRIMARY_GREEN,
            backgroundColor: '#e6fff9',
            boxShadow: '0 1px 3px rgba(0, 191, 165, 0.15)',
          }}
        >
          ✨ Welcome to Cybernerds
        </div>

        {/* Larger, Centered Title */}
        <h1
          style={{
            fontSize: '4.5rem', // Bigger main font
            fontWeight: '800',
            lineHeight: '1.1',
            color: COLOR_DARK_TEXT,
            marginBottom: '15px',
            letterSpacing: '-1px',
          }}
        >
          Your Vision,
          <br />
          <span style={{ color: COLOR_PRIMARY_GREEN }}>Our Expertise</span>
        </h1>

        <p
          style={{
            color: COLOR_LIGHT_TEXT,
            maxWidth: '550px',
            fontSize: '1.25rem',
            lineHeight: '1.7',
            marginBottom: '45px',
          }}
        >
          Transform your ideas into reality. Tell us what you need, and we'll
          deliver exceptional solutions tailored to your business.
        </p>

        <button
          onClick={handleSignIn}
          style={primaryButtonStyle}
          onMouseEnter={(e) => handleHover(e, true)}
          onMouseLeave={(e) => handleHover(e, false)}
        >
          Start Your Request
          <span style={{ fontSize: '1.2em' }}>→</span>
        </button>
      </div>

      {/* Features + Stats */}
      <div
        style={{
          width: '100%',
          maxWidth: '1200px',
          padding: '40px 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '25px',
            marginBottom: '100px',
            flexWrap: 'wrap',
          }}
        >
          {features.map((feature) => (
            <div key={feature.title} style={featureCardStyle}>
              <div style={featureIconContainerStyle}>{feature.icon}</div>
              <h3
                style={{
                  fontSize: '1.2rem',
                  fontWeight: '700',
                  marginBottom: '8px',
                }}
              >
                {feature.title}
              </h3>
              <p
                style={{
                  color: COLOR_LIGHT_TEXT,
                  fontSize: '1rem',
                  lineHeight: '1.5',
                }}
              >
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div
          style={{
            width: '100%',
            maxWidth: '900px',
            display: 'flex',
            justifyContent: 'space-around',
            gap: '20px',
            textAlign: 'center',
            padding: '20px 0',
          }}
        >
          {stats.map((stat) => (
            <div key={stat.label} style={{ minWidth: '150px' }}>
              <h2
                style={{
                  fontSize: '3rem',
                  fontWeight: '800',
                  marginBottom: '5px',
                }}
              >
                {stat.value}
              </h2>
              <p
                style={{
                  color: COLOR_LIGHT_TEXT,
                  fontSize: '1rem',
                  fontWeight: '500',
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
