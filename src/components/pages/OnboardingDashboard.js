import React, { useState, useEffect } from "react";
import { useAuth } from "@workos-inc/authkit-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import LoadingSpinner from "../common/LoadingSpinner";
import FocusAreaSelection from "../onboarding/FocusAreaSelection";
import { useCallback } from "react";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// Robust fetch with retry and backoff
const fetchWithRetry = async (url, options = {}, attempts = 3, backoffMs = 500) => {
  let error = null;
  for (let i = 0; i < attempts; i++) {
    try {
      const resp = await fetch(url, options);
      if (resp.ok) return resp;
      error = new Error(`HTTP ${resp.status}: ${await resp.text()}`);
    } catch (e) {
      error = e;
    }
    await new Promise(r => setTimeout(r, backoffMs * Math.pow(2, i)));
  }
  throw error || new Error("Network error");
};

// Fallback domains if backend is unreachable
const FALLBACK_DOMAINS = [
  { name: "Network", icon: "🕸️", description: "Network assessments and reviews" },
  { name: "Cloud", icon: "☁️", description: "Cloud posture and configuration audits" },
  { name: "WebApp", icon: "🌐", description: "Web application security testing" },
  { name: "MobileApp", icon: "📱", description: "Mobile application security testing" },
  { name: "Secure Code Review", icon: "🧪", description: "Static/dynamic secure code analysis" },
  { name: "API", icon: "🔗", description: "API security testing and validation" },
  { name: "Configuration Audit", icon: "⚙️", description: "Infrastructure configuration audits" },
  { name: "Firewall Review", icon: "🧱", description: "Firewall ruleset and policy review" },
  { name: "Architecture Review", icon: "🏗️", description: "Design and threat modeling review" },
].map(d => ({
  id: d.name.toLowerCase().replace(/\s+/g, "-"),
  label: d.name,
  icon: d.icon,
  description: d.description
}));

// ------------------ HELPER FUNCTIONS ------------------
const extractFirstName = (user) => {
  if (user?.firstName) return user.firstName;
  if (user?.profile?.first_name) return user.profile.first_name;
  if (user?.profile?.given_name) return user.profile.given_name;
  if (user?.profile?.name) return user.profile.name.split(" ")[0] || "";
  if (user?.email) return user.email.split("@")[0];
  return "";
};

const extractLastName = (user) => {
  if (user?.lastName) return user.lastName;
  if (user?.profile?.last_name) return user.profile.last_name;
  if (user?.profile?.family_name) return user.profile.family_name;
  if (user?.profile?.name) {
    const parts = user.profile.name.split(" ");
    return parts.slice(1).join(" ") || "";
  }
  return "";
};

// ------------------ MAIN COMPONENT ------------------
const OnboardingDashboard = () => {
  const { user } = useAuth();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const uid = user?.id || user?.userId || user?.uid || user?.sub || 'anon';
  const getKey = useCallback((k) => `${uid}:${k}`, [uid]);

  const [client, setClient] = useState(null);
  const [focusAreas, setFocusAreas] = useState([]); // ✅ dynamic domains here
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [location.pathname]);

  // Fetch client and domains
  useEffect(() => {
    const initializeDashboard = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        setError(null);

        // 1️⃣ Authenticate or create client
        const userInfo = {
          email: user.email,
          firstName: extractFirstName(user),
          lastName: extractLastName(user),
        };

        let clientResponse = await fetchWithRetry(`${API_BASE_URL}/api/clients/auth/callback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workosUserId: user.id || user.userId || user.uid || user.sub,
            workosOrganizationId: user.organizationId || "default-org",
            userInfo,
          }),
        }, 2, 400);

        if (!clientResponse.ok) {
          // Fallback: try GET for environments where POST body may be blocked
          const params = new URLSearchParams({
            workosUserId: user.id || user.userId || user.uid || user.sub || '',
            workosOrganizationId: user.organizationId || 'default-org',
            email: user.email || '',
            firstName: extractFirstName(user),
            lastName: extractLastName(user),
            name: user.profile?.name || ''
          }).toString();
          clientResponse = await fetchWithRetry(`${API_BASE_URL}/api/clients/auth/callback?${params}`, {}, 2, 400);
          if (!clientResponse.ok) {
            const errText = await clientResponse.text();
            throw new Error(`Failed to authenticate client: ${errText}`);
          }
        }

        const clientData = await clientResponse.json();
        if (!clientData.client?.id)
          throw new Error("Invalid client data received");

        setClient(clientData.client);
        try { sessionStorage.setItem(getKey("client"), JSON.stringify(clientData.client)); } catch {}

        // 2️⃣ Fetch focus areas dynamically
        let formatted = [];
        try {
          const domainResponse = await fetchWithRetry(`${API_BASE_URL}/api/domains`, {}, 3, 500);
          const domains = await domainResponse.json();
          formatted = (Array.isArray(domains) ? domains : []).map((d) => ({
            id: d.slug || String(d.name || "").toLowerCase().replace(/\s+/g, "-"),
            label: d.name || "Domain",
            icon: d.icon || "🌐",
            description: d.description || "Specialized solutions and consulting",
          }));
        } catch {
          formatted = FALLBACK_DOMAINS;
        }
        // Ensure we always have domains
        if (!formatted || formatted.length === 0) {
          formatted = FALLBACK_DOMAINS;
        }
        setFocusAreas(formatted);
        // Check if there are previously selected focus areas and set domainSelected
        try {
          const selectedAreas = sessionStorage.getItem(getKey("selectedFocusAreas"));
          const parsed = JSON.parse(selectedAreas || "[]");
          if (Array.isArray(parsed) && parsed.length > 0) {
            sessionStorage.setItem(getKey("domainSelected"), "true");
            try { window.dispatchEvent(new Event("navUpdate")); } catch {}
          }
        } catch {}
        // ensure top after data loads
        try { window.scrollTo({ top: 0, left: 0, behavior: "auto" }); } catch {}
      } catch (err) {
        console.error("Error initializing dashboard:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
        try { window.scrollTo({ top: 0, left: 0, behavior: "auto" }); } catch {}
      }
    };

    initializeDashboard();
  }, [user, getKey]);

  // Handle focus area selection → fetch filtered questions
  const handleFocusAreaSelection = async (selectedAreaIds) => {
    try {
      setIsLoading(true);
      setError(null);
      const sessionId =
        (location.state && location.state.sessionId) ||
        `sess-${Date.now()}-${selectedAreaIds.join('|')}`;

      const selectedLabels = selectedAreaIds
        .map((id) => focusAreas.find((fa) => fa.id === id)?.label)
        .filter(Boolean);

      console.log("✅ User selected focus areas:", selectedLabels);

      // Do not persist selection yet; store at final submission

      const response = await fetch(`${API_BASE_URL}/api/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focusAreas: selectedLabels }),
      });

      if (!response.ok) throw new Error("Failed to fetch filtered questions");

      const data = await response.json();
      const pendingSteps = Array.isArray(location.state?.pendingSteps) ? location.state.pendingSteps : [];
      const selectedServices = Array.isArray(location.state?.selectedServices) ? location.state.selectedServices : [];
      try {
        if (Array.isArray(selectedServices) && selectedServices.length > 0) {
          sessionStorage.setItem(getKey("selectedServices"), JSON.stringify(selectedServices));
        }
        sessionStorage.setItem(getKey("pendingSteps"), JSON.stringify(pendingSteps || []));
        sessionStorage.setItem(getKey("currentPhase"), "sa");
        sessionStorage.setItem(getKey("domainSelected"), "true");
        sessionStorage.setItem(getKey("selectedFocusAreas"), JSON.stringify(selectedAreaIds || []));
        sessionStorage.setItem(getKey("selectedFocusLabels"), JSON.stringify(selectedLabels || []));
        sessionStorage.setItem(getKey("saSessionId"), sessionId);
        try { window.dispatchEvent(new Event("navUpdate")); } catch {}
      } catch {}
      navigate("/questions", {
        state: {
          questions: data.questions || [],
          selectedTopics: selectedLabels,
          selectedTopicSlugs: selectedAreaIds,
          accumulatedTopics: selectedLabels,
          client,
          sessionId,
          pendingSteps,
          selectedServices,
        },
      });
    } catch (err) {
      console.error("Error fetching filtered questions:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------ UI STATES ------------------
  if (isLoading) return <LoadingSpinner />;

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          backgroundColor: colors.background,
          color: colors.text,
          padding: "20px",
        }}
      >
        <h2 style={{ color: colors.error }}>⚠️ {error}</h2>
        <button
          style={{
            padding: "10px 20px",
            backgroundColor: colors.primary,
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  // ------------------ MAIN RENDER ------------------
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: colors.background,
        color: colors.text,
      }}
    >
      <FocusAreaSelection
        focusAreas={focusAreas}
        onSelection={handleFocusAreaSelection}
        isLoading={isLoading}
      />
    </div>
  );
};

export default OnboardingDashboard;
