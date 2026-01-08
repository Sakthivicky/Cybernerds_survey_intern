import React, { useState, useEffect } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "@workos-inc/authkit-react";
import { ArrowRight } from "lucide-react";
import PageNavigator from "../../components/PageNavigator"; // 👈 ADDED

const FocusAreaSelection = ({ focusAreas, onSelection, isLoading }) => {
  const { colors, isDarkMode } = useTheme();
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const uid = user?.id || user?.userId || user?.uid || user?.sub || 'anon';
  const getKey = React.useCallback((k) => `${uid}:${k}`, [uid]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 600);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, []);

  const [selectedAreas, setSelectedAreas] = useState([]);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(getKey("selectedFocusAreas"));
      const parsed = JSON.parse(raw || "[]");
      if (Array.isArray(parsed)) {
        setSelectedAreas(parsed);
        // Dispatch navUpdate when loading previously selected areas
        if (parsed.length > 0) {
          try { window.dispatchEvent(new Event("navUpdate")); } catch {}
        }
      }
    } catch {}
  }, [getKey]);

  const [hoveredArea, setHoveredArea] = useState(null);

  const handleAreaToggle = (areaId) => {
    setSelectedAreas((prev) => {
      const next = prev.includes(areaId) ? prev.filter((id) => id !== areaId) : [...prev, areaId];
      try {
        sessionStorage.setItem(getKey("selectedFocusAreas"), JSON.stringify(next));
        const labels = next.map(id => {
          const a = focusAreas.find(f => f.id === id);
          return a ? a.label : id;
        });
        sessionStorage.setItem(getKey("selectedFocusLabels"), JSON.stringify(labels));
        sessionStorage.setItem(getKey("domainSelected"), String(next.length > 0));
        try { window.dispatchEvent(new Event("navUpdate")); } catch {}
      } catch {}
      return next;
    });
  };

  const handleContinue = () => {
    if (selectedAreas.length > 0) {
      onSelection(selectedAreas);
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", color: colors.text, marginTop: "100px" }}>
        ⏳ Loading focus areas...
      </div>
    );
  }

  return (
    <>
      {/* LEFT SIDE NAVIGATION */}
      <PageNavigator currentPage="/domain" />

      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          padding: isMobile ? "20px 16px" : "30px 16px",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          boxSizing: "border-box",
          position: "relative",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: isMobile ? "24px" : "40px" }}>
          <p
            style={{
              fontSize: isMobile ? "0.875rem" : "1rem",
              color: colors.textSecondary,
              margin: 0,
              lineHeight: "1.6",
              maxWidth: "600px",
              marginInline: "auto",
            }}
          >
            Please select one or more focus areas that best describe your project needs.
          </p>
        </div>

        {/* Focus Areas Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(260px, 1fr))",
            gap: isMobile ? "12px" : "16px",
            marginBottom: isMobile ? "40px" : "50px",
          }}
        >
          {focusAreas.map((area) => {
            const isSelected = selectedAreas.includes(area.id);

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

            return (
              <div
                key={area.id}
                onClick={() => handleAreaToggle(area.id)}
                onMouseEnter={() => setHoveredArea(area.id)}
                onMouseLeave={() => setHoveredArea(null)}
                style={{
                  padding: isMobile ? "18px 16px" : "22px 20px",
                  border: `2px solid ${borderColor}`,
                  borderRadius: "16px",
                  background: bgColor,
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  transform: isSelected ? "translateY(-2px)" : "translateY(0)",
                  boxShadow:
                    hoveredArea === area.id
                      ? "0 0 15px rgba(0,123,255,0.3)"
                      : isSelected
                      ? "0 6px 20px rgba(0,123,255,0.2)"
                      : colors.shadow,
                  display: "flex",
                  alignItems: "center",
                  gap: isMobile ? "12px" : "16px",
                }}
              >
                <div style={{ fontSize: isMobile ? "1.5rem" : "2rem", opacity: 0.9 }}>{area.icon}</div>

                <div style={{ flex: 1 }}>
                  <h3
                    style={{
                      margin: "0 0 6px 0",
                      fontSize: isMobile ? "1rem" : "1.1rem",
                      fontWeight: "600",
                      color: textColor,
                    }}
                  >
                    {area.label}
                  </h3>

                  {area.description && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: isMobile ? "0.8rem" : "0.9rem",
                        color: subTextColor,
                        lineHeight: "1.4",
                      }}
                    >
                      {area.description}
                    </p>
                  )}
                </div>

                {isSelected && (
                  <div
                    style={{
                      marginLeft: "auto",
                      fontSize: "1.4rem",
                      color: isDarkMode ? "#ffffff" : colors.primary,
                    }}
                  >
                    ✓
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Continue Button */}
        {selectedAreas.length > 0 && (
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
            title="Go to Next Page"
          >
            <ArrowRight size={isMobile ? 22 : 26} />
          </div>
        )}
      </div>
    </>
  );
};

export default FocusAreaSelection;
