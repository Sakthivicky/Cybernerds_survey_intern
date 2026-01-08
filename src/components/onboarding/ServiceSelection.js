import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "@workos-inc/authkit-react";
import { ArrowRight, Search, ClipboardCheck, Shield } from "lucide-react";
import PageNavigator from "../PageNavigator";
import { useCallback } from "react";

const services = [
  {
    id: "security-assessments",
    title: "Security Assessments",
    description: "Comprehensive security testing and vulnerability assessments to identify risks in your infrastructure, applications, and cloud environments.",
    icon: <Search size={32} />,
  },
  {
    id: "grc",
    title: "GRC (Governance, Risk & Compliance)",
    description: "Compliance frameworks and governance solutions including SOC 2, ISO 27001, HIPAA, GDPR, and other regulatory requirements.",
    icon: <ClipboardCheck size={32} />,
  },
  {
    id: "managed-security",
    title: "Managed Security Services",
    description: "Ongoing security operations including asset management, monitoring, SOC services, SIEM, EDR, and more to protect your organization 24/7.",
    icon: <Shield size={32} />,
  },
];

const ServiceSelection = () => {
  const { colors, isDarkMode } = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedServices, setSelectedServices] = useState([]);
  const [hoveredService, setHoveredService] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const uid = user?.id || user?.userId || user?.uid || user?.sub || 'anon';
  const getKey = useCallback((k) => `${uid}:${k}`, [uid]);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 600);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  React.useEffect(() => {
    try {
      const raw = sessionStorage.getItem(getKey("selectedServices"));
      const parsed = JSON.parse(raw || "[]");
      if (Array.isArray(parsed)) {
        setSelectedServices(parsed);
      }
    } catch {}
  }, [getKey]);

  const handleServiceSelect = (serviceId) => {
    setSelectedServices((prev) => {
      const next = prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId];
      try {
        sessionStorage.setItem(getKey("selectedServices"), JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleContinue = () => {
    if (selectedServices.length === 0) return;
    const hasSA = selectedServices.includes("security-assessments");
    const hasGRC = selectedServices.includes("grc");
    const sessionId = `sess-${Date.now()}-${selectedServices.join('|')}`;
    try {
      sessionStorage.setItem(getKey("selectedServices"), JSON.stringify(selectedServices));
      const pending = hasSA && hasGRC ? ["grc"] : [];
      sessionStorage.setItem(getKey("pendingSteps"), JSON.stringify(pending));
      if (!hasSA) {
        sessionStorage.removeItem(getKey("domainSelected"));
        sessionStorage.removeItem(getKey("selectedFocusAreas"));
        sessionStorage.removeItem(getKey("selectedFocusLabels"));
        sessionStorage.removeItem(getKey("saSessionId"));
      }
      if (!hasGRC) {
        sessionStorage.removeItem(getKey("grcSelected"));
        sessionStorage.removeItem(getKey("selectedGrcFrameworks"));
        sessionStorage.removeItem(getKey("grcSessionId"));
      }
      try { window.dispatchEvent(new Event("navUpdate")); } catch {}
    } catch {}
    if (hasSA && hasGRC) {
      try { sessionStorage.setItem(getKey("currentPhase"), "sa"); } catch {}
      navigate("/domain", { state: { selectedServices, pendingSteps: ["grc"], sessionId } });
      return;
    }
    if (hasSA) {
      try { sessionStorage.setItem(getKey("currentPhase"), "sa"); } catch {}
      navigate("/domain", { state: { selectedServices, sessionId } });
      return;
    }
    if (hasGRC) {
      try { sessionStorage.setItem(getKey("currentPhase"), "grc"); } catch {}
      navigate("/grc", { state: { selectedServices, sessionId } });
      return;
    }
  };

  return (
    <>
      {/* Sidebar Navigation */}
      <PageNavigator currentPage="/service-selection" mode={isDarkMode ? "dark" : "light"} />

      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          padding: isMobile ? "20px 16px" : "40px 20px",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          marginLeft: isMobile ? "0" : "300px",
          boxSizing: "border-box",
          position: "relative",
        }}
      >
        {/* White Card Container */}
        <div
          style={{
            backgroundColor: colors.cardBackground,
            borderRadius: "20px",
            padding: isMobile ? "24px 20px" : "35px",
            boxShadow: "0 10px 40px rgba(0, 0, 0, 0.1)",
            border: `1px solid ${colors.border}`,
          }}
        >
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: isMobile ? "16px" : "20px" }}>
            <h1
              style={{
                fontSize: isMobile ? "1.5rem" : "2rem",
                fontWeight: "600",
                color: colors.text,
                margin: "0 0 12px 0",
                fontFamily: "'Poppins', 'Inter', 'Segoe UI', sans-serif",
              }}
            >
              Which services are you interested in?
            </h1>
            <p
              style={{
                fontSize: isMobile ? "0.875rem" : "1rem",
                color: colors.textSecondary,
                margin: 0,
                lineHeight: "1.6",
              }}
            >
              Select one or more service areas. You can choose multiple options.
            </p>
          </div>

          {/* Services Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(280px, 1fr))",
              gap: isMobile ? "16px" : "24px",
              marginBottom: isMobile ? "40px" : "60px",
              marginTop: isMobile ? "24px" : "40px",
            }}
          >
            {services.map((service) => {
              const isSelected = selectedServices.includes(service.id);

              const bgColor = isSelected
                ? isDarkMode
                  ? "linear-gradient(145deg, rgba(0,123,255,0.35), rgba(0,123,255,0.15))"
                  : "#e6f0ff"
                : colors.cardBackground;

              const borderColor = isSelected ? colors.primary : colors.border;
              const textColor = isSelected
                ? isDarkMode
                  ? "#ffffff"
                  : colors.text
                : colors.text;

              const subTextColor = isSelected
                ? isDarkMode
                  ? "rgba(255,255,255,0.85)"
                  : colors.textSecondary
                : colors.textSecondary;

              const iconColor = isSelected
                ? isDarkMode
                  ? "#ffffff"
                  : colors.primary
                : colors.primary;

              return (
                <div
                  key={service.id}
                  onClick={() => handleServiceSelect(service.id)}
                  onMouseEnter={() => setHoveredService(service.id)}
                  onMouseLeave={() => setHoveredService(null)}
                  style={{
                    padding: isMobile ? "24px 20px" : "32px 24px",
                    border: `2px solid ${borderColor}`,
                    borderRadius: "16px",
                    background: bgColor,
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    transform: isSelected ? "translateY(-2px)" : "translateY(0)",
                    boxShadow:
                      hoveredService === service.id
                        ? "0 0 15px rgba(0,123,255,0.3)"
                        : isSelected
                        ? "0 6px 20px rgba(0,123,255,0.2)"
                        : colors.shadow,
                    display: "flex",
                    flexDirection: "column",
                    gap: isMobile ? "16px" : "20px",
                  }}
                >
                  <div style={{ color: iconColor, display: "flex", alignItems: "center" }}>
                    <div style={{ fontSize: isMobile ? "24px" : "32px" }}>
                      {service.icon}
                    </div>
                  </div>

                  <div>
                    <h3
                      style={{
                        margin: "0 0 12px 0",
                        fontSize: isMobile ? "1.125rem" : "1.25rem",
                        fontWeight: "600",
                        color: textColor,
                        fontFamily: "'Poppins', 'Inter', 'Segoe UI', sans-serif",
                      }}
                    >
                      {service.title}
                    </h3>

                    <p
                      style={{
                        margin: 0,
                        fontSize: isMobile ? "0.875rem" : "0.95rem",
                        color: subTextColor,
                        lineHeight: "1.5",
                      }}
                    >
                      {service.description}
                    </p>
                  </div>

                  {isSelected && (
                    <div
                      style={{
                        marginTop: "auto",
                        fontSize: "1.4rem",
                        color: isDarkMode ? "#ffffff" : colors.primary,
                        display: "flex",
                        justifyContent: "flex-end",
                      }}
                    >
                      ✓
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Continue Button */}
        {selectedServices.length > 0 && (
          <div
            onClick={handleContinue}
            style={{
              position: "fixed",
              bottom: isMobile ? "20px" : "40px",
              right: isMobile ? "20px" : "40px",
              backgroundColor: colors.primary,
              color: "#fff",
              width: isMobile ? "50px" : "55px",
              height: isMobile ? "50px" : "55px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 4px 15px rgba(0,0,0,0.25)",
              transition: "all 0.3s ease",
              zIndex: 1000,
            }}
            title="Continue to Domain Selection"
          >
            <ArrowRight size={isMobile ? 22 : 26} />
          </div>
        )}
      </div>
    </>
  );
};

export default ServiceSelection;

