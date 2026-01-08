import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@workos-inc/authkit-react";
import { useTheme } from "../../contexts/ThemeContext";
import PageNavigator from "../PageNavigator";
import { ArrowRight } from "lucide-react";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default function GRCFrameworkSelection() {
  const { user } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [client, setClient] = useState(null);
  const [selected, setSelected] = useState([]);
  const [hovered, setHovered] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const [error, setError] = useState(null);
  const uid = user?.id || user?.userId || user?.uid || user?.sub || "anon";
  const getKey = React.useCallback((k) => `${uid}:${k}`, [uid]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 600);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const frameworks = useMemo(
    () => [
      {
        id: "dpdp",
        label: "DPDP Act",
        description: "Digital Personal Data Protection compliance for India.",
        image: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      },
      {
        id: "gdpr",
        label: "GDPR",
        description: "EU General Data Protection Regulation compliance.",
        image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      },
      {
        id: "iso-9001",
        label: "ISO 9001 QMS",
        description: "Quality Management System requirements and controls.",
        image: "https://images.unsplash.com/photo-1523958203904-cdcb402031fd?q=80&w=1200&auto=format&fit=crop",
      },
      {
        id: "iso-27001",
        label: "ISO 27001 ISMS",
        description: "Information Security Management System best practices.",
        image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      },
    ],
    []
  );

  const fallbackFor = (label) =>
    `https://placehold.co/800x500?text=${encodeURIComponent(label)}`;

  useEffect(() => {
    const initClient = async () => {
      if (!user) return;
      try {
        setError(null);
        const userInfo = {
          email: user.email,
          firstName:
            user.firstName ||
            user.profile?.first_name ||
            user.profile?.given_name ||
            (user.email ? user.email.split("@")[0] : ""),
          lastName:
            user.lastName ||
            user.profile?.last_name ||
            user.profile?.family_name ||
            "",
        };
        let resp = await fetch(`${API_BASE_URL}/api/clients/auth/callback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workosUserId: user.id || user.userId || user.uid || user.sub,
            workosOrganizationId: user.organizationId || "default-org",
            userInfo,
          }),
        });
        if (!resp.ok) {
          const params = new URLSearchParams({
            workosUserId: user.id || user.userId || user.uid || user.sub || "",
            workosOrganizationId: user.organizationId || "default-org",
            email: user.email || "",
            firstName: userInfo.firstName || "",
            lastName: userInfo.lastName || "",
            name: user.profile?.name || "",
          }).toString();
          resp = await fetch(`${API_BASE_URL}/api/clients/auth/callback?${params}`);
          if (!resp.ok) {
            const t = await resp.text();
            throw new Error(t || "Failed to authenticate client");
          }
        }
        const data = await resp.json();
        setClient(data.client);
        try { sessionStorage.setItem(getKey("client"), JSON.stringify(data.client)); } catch {}
      } catch (e) {
        setError("Failed to initialize client");
      } finally {}
    };
    initClient();
  }, [user, getKey]);

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        sessionStorage.setItem(getKey("selectedGrcFrameworks"), JSON.stringify(next));
        sessionStorage.setItem(getKey("grcSelected"), String(next.length > 0));
        try { window.dispatchEvent(new Event("navUpdate")); } catch {}
      } catch {}
      return next;
    });
  };
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(getKey("selectedGrcFrameworks"));
      const parsed = JSON.parse(raw || "[]");
      if (Array.isArray(parsed)) {
        setSelected(parsed);
      }
    } catch {}
  }, [getKey]);

  const handleContinue = async () => {
    if (selected.length === 0) return;
    try {
      setError(null);
      const accumulatedTopics = Array.isArray(location.state?.accumulatedTopics) ? location.state.accumulatedTopics : [];
      const labels = selected.map((id) => frameworks.find((f) => f.id === id)?.label).filter(Boolean);
      const canonical = [];
      labels.forEach((l) => {
        const k = l.toLowerCase();
        if (k.includes("dpdp") || k.includes("dpdpa")) {
          canonical.push("DPDPA Act", "DPDP Act", "DPDPA");
        } else if (k.includes("gdpr")) {
          canonical.push("GDPR");
        } else if (k.includes("9001")) {
          canonical.push("ISO 9001", "ISO 9001 QMS");
        } else if (k.includes("27001")) {
          canonical.push("ISO 27001", "ISO 27001 ISMS");
        } else {
          canonical.push(l);
        }
      });
      let resp = await fetch(`${API_BASE_URL}/api/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focusAreas: canonical }),
      });
      if (!resp.ok) throw new Error("Failed to fetch questions");
      let json = await resp.json();
      if (!json.questions || json.questions.length === 0) {
        try {
          const clientId = client?.id || client?._id;
          if (clientId) {
            const existing = Array.isArray(location.state?.accumulatedTopics) ? location.state.accumulatedTopics : [];
            const merged = Array.from(new Set([...(existing || []), ...canonical]));
            await fetch(`${API_BASE_URL}/api/clients/${clientId}/focus-areas`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ focusAreas: merged }),
            });
            const qresp = await fetch(`${API_BASE_URL}/api/clients/${clientId}/questions`);
            if (qresp.ok) {
              json = await qresp.json();
            }
          }
        } catch {}
      }
      const sessionId = `sess-${Date.now()}-grc-${labels.join("|")}`;
      const pendingSteps = Array.isArray(location.state?.pendingSteps) ? location.state.pendingSteps : [];
      const selectedServices = Array.isArray(location.state?.selectedServices) ? location.state.selectedServices : [];
      const unionLabels = Array.from(new Set([...(accumulatedTopics || []), ...labels]));
      try {
        if (Array.isArray(selectedServices)) {
          sessionStorage.setItem(getKey("selectedServices"), JSON.stringify(selectedServices));
        }
        sessionStorage.setItem(getKey("pendingSteps"), JSON.stringify(pendingSteps || []));
        sessionStorage.setItem(getKey("currentPhase"), "grc");
        sessionStorage.setItem(getKey("grcSelected"), "true");
        sessionStorage.setItem(getKey("selectedGrcFrameworks"), JSON.stringify(selected || []));
        sessionStorage.setItem(getKey("grcSessionId"), sessionId);
        try { window.dispatchEvent(new Event("navUpdate")); } catch {}
      } catch {}
      navigate("/questions", {
        state: {
          questions: json.questions || [],
          selectedTopics: unionLabels,
          client,
          sessionId,
          pendingSteps,
          selectedServices,
          accumulatedTopics: unionLabels,
          accumulatedAnswers: Array.isArray(location.state?.accumulatedAnswers) ? {} : (location.state?.accumulatedAnswers || {})
        },
      });
    } catch (e) {
      setError("Failed to load questions");
    } finally {}
  };

  return (
    <>
      <PageNavigator currentPage="/service-selection" />
      <div
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          padding: isMobile ? "20px 16px" : "30px 16px",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          boxSizing: "border-box",
          position: "relative",
          marginLeft: isMobile ? "0" : "300px",
          marginTop: isMobile ? "-10px" : "-20px",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: isMobile ? "8px" : "12px" }}>
          <h1
            style={{
              margin: 0,
              fontSize: isMobile ? "1.5rem" : "2rem",
              fontWeight: 700,
              color: colors.text,
              letterSpacing: "0.5px",
              fontFamily: "'Poppins', 'Inter', 'Segoe UI', sans-serif",
            }}
          >
            Choose GRC Frameworks
          </h1>
          <p
            style={{
              fontSize: isMobile ? "0.9rem" : "1rem",
              color: colors.textSecondary,
              margin: 0,
              lineHeight: "1.6",
            }}
          >
            Select one or more frameworks to load the relevant questions.
          </p>
        </div>

        {error && (
          <div
            style={{
              marginBottom: "16px",
              color: colors.error,
              textAlign: "center",
            }}
          >
            {error}
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(260px, 1fr))",
            gap: isMobile ? "14px" : "18px",
            marginBottom: isMobile ? "40px" : "60px",
            marginTop: isMobile ? "6px" : "8px",
          }}
        >
          {frameworks.map((fw) => {
            const isSelected = selected.includes(fw.id);
            const bgColor = isSelected
              ? isDarkMode
                ? "linear-gradient(145deg, rgba(0,123,255,0.35), rgba(0,123,255,0.15))"
                : "#e6f0ff"
              : colors.cardBackground;
            const borderColor = isSelected ? colors.primary : colors.border;
            const subTextColor = isSelected
              ? isDarkMode
                ? "rgba(255,255,255,0.85)"
                : colors.textSecondary
              : colors.textSecondary;
            return (
              <div
                key={fw.id}
                onClick={() => toggleSelect(fw.id)}
                onMouseEnter={() => setHovered(fw.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  padding: isMobile ? "14px" : "16px",
                  border: `2px solid ${borderColor}`,
                  borderRadius: "16px",
                  background: bgColor,
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  transform: isSelected ? "translateY(-2px)" : "translateY(0)",
                  boxShadow:
                    hovered === fw.id
                      ? "0 0 15px rgba(0,123,255,0.3)"
                      : isSelected
                      ? "0 6px 20px rgba(0,123,255,0.2)"
                      : colors.shadow,
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: isMobile ? "140px" : "160px",
                    borderRadius: "12px",
                    overflow: "hidden",
                    backgroundColor: isDarkMode ? "#1f2937" : "#f3f4f6",
                  }}
                >
                  <img
                    src={fw.image}
                    alt={fw.label}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackFor(fw.label);
                    }}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <h3
                      style={{
                        margin: "0 0 6px 0",
                        fontSize: isMobile ? "1rem" : "1.1rem",
                        fontWeight: "600",
                        color: isDarkMode ? "#ffffff" : colors.text,
                      }}
                    >
                      {fw.label}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: isMobile ? "0.8rem" : "0.9rem",
                        color: subTextColor,
                        lineHeight: "1.4",
                      }}
                    >
                      {fw.description}
                    </p>
                  </div>
                  {isSelected && (
                    <div
                      style={{
                        marginLeft: "12px",
                        fontSize: "1.4rem",
                        color: isDarkMode ? "#ffffff" : colors.primary,
                      }}
                    >
                      ✓
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {selected.length > 0 && (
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
}

