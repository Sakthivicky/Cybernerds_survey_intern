import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import styled from "styled-components";
import { FaRegBuilding, FaRegClipboard, FaGlobe, FaServer } from "react-icons/fa";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "@workos-inc/authkit-react";
import { useMobileMenu } from "../contexts/MobileMenuContext";

// --- Theme Configuration ---
const themes = {
  dark: {
    background: "rgba(30, 35, 40, 0.93)",
    border: "rgba(120, 130, 170, 0.11)",
    shadow: "0 6px 22px 0 rgba(21, 32, 72, 0.23)",
    labelColor: "#a6b6c3",
    textIdle: "#b2bdcb",
    textActive: "#cdd6e0",
    bgActive: "rgba(90,140,220,0.11)",
    bgHover: "rgba(90,130,210,0.14)",
    textHover: "#e3eafd",
    dotColor: "#5abaff",
    dotShadow: "0 0 4px #59bcff9a",
  },
  light: {
    background: "rgba(255, 255, 255, 0.85)", // Frosted glass effect
    border: "rgba(255, 255, 255, 0.8)",
    shadow: "0 8px 32px 0 rgba(31, 38, 135, 0.1)", // Soft shadow
    labelColor: "#64748b", // Slate-500
    textIdle: "#64748b",
    textActive: "#0284c7", // Sky-600
    bgActive: "rgba(14, 165, 233, 0.1)", // Sky-500/10
    bgHover: "rgba(14, 165, 233, 0.05)",
    textHover: "#0f172a", // Slate-900
    dotColor: "#0284c7",
    dotShadow: "0 0 6px rgba(2, 132, 199, 0.4)",
  },
};

// --- Styled Components ---

const Overlay = styled.div`
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 999;
  opacity: ${({ isOpen }) => (isOpen ? 1 : 0)};
  transition: opacity 0.3s ease;
  pointer-events: ${({ isOpen }) => (isOpen ? "auto" : "none")};

  @media (max-width: 768px) {
    display: block;
  }
`;

const Sidebar = styled.div`
  font-family: 'Poppins', 'Inter', 'Segoe UI', sans-serif !important;
  position: fixed;
  top: 50%;
  left: 38px;
  transform: translateY(-50%);
  width: 230px;
  
  /* Dynamic Background */
  background: ${({ mode }) => themes[mode].background};
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  
  border-radius: 18px;
  padding: 26px 20px 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  
  /* Dynamic Border & Shadow */
  border: 1px solid ${({ mode }) => themes[mode].border};
  box-shadow: ${({ mode }) => themes[mode].shadow};
  
  transition: all 0.3s ease;
  z-index: 1000;

  /* Mobile styles - drawer from left */
  @media (max-width: 768px) {
    top: 0;
    left: ${({ isOpen }) => (isOpen ? "0" : "-280px")};
    transform: translateY(0);
    height: 100vh;
    width: 280px;
    border-radius: 0;
    padding-top: 70px;
    box-shadow: ${({ isOpen, mode }) => 
      isOpen ? `4px 0 25px ${themes[mode].shadow}` : "none"};
  }
`;

const StepsLabel = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ mode }) => themes[mode].labelColor};
  margin-bottom: 6px;
  margin-left: 2px;
  opacity: 0.8;
  transition: color 0.3s ease;
`;

const NavItem = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 9px 8px 9px 4px;
  
  /* Dynamic Active/Idle Colors */
  background: ${({ active, mode }) => (active ? themes[mode].bgActive : "transparent")};
  color: ${({ active, mode }) => (active ? themes[mode].textActive : themes[mode].textIdle)};
  
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ mode }) => themes[mode].bgHover};
    color: ${({ mode }) => themes[mode].textHover};
  }

  .nav-content {
    display: flex;
    align-items: center;
    gap: 12px;
  }
`;

const Dot = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${({ mode }) => themes[mode].dotColor};
  box-shadow: ${({ mode }) => themes[mode].dotShadow};
  display: inline-block;
  animation: fadeIn 0.3s ease-in-out;

  @keyframes fadeIn {
    from { opacity: 0; transform: scale(0); }
    to { opacity: 1; transform: scale(1); }
  }
`;

// --- Component ---
function PageNavigator({ currentPage, mode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  const { isMobileMenuOpen, closeMobileMenu, setIsMobileMenuOpen } = useMobileMenu();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [dynamicPages, setDynamicPages] = useState([
    { name: "Company Info", route: "/company-info", icon: <FaRegBuilding /> },
    { name: "Service Selection", route: "/service-selection", icon: <FaServer /> },
  ]);
  const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
  
  // Use provided mode or detect from theme context
  const themeMode = mode || (isDarkMode ? "dark" : "light");
  const uid = user?.id || user?.userId || user?.uid || user?.sub || "anon";
  const getKey = useCallback((k) => `${uid}:${k}`, [uid]);

  useEffect(() => {
    let selectedServices = [];
    let domainSelected = false;
    let grcSelected = false;
    try {
      const raw = sessionStorage.getItem(getKey("selectedServices"));
      selectedServices = Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
    } catch {}
    try {
      domainSelected = sessionStorage.getItem(getKey("domainSelected")) === "true";
    } catch {}
    try {
      grcSelected = sessionStorage.getItem(getKey("grcSelected")) === "true";
    } catch {}
    const pages = [
      { name: "Company Info", route: "/company-info", icon: <FaRegBuilding /> },
      { name: "Service Selection", route: "/service-selection", icon: <FaServer /> },
    ];
    if (selectedServices.includes("security-assessments")) {
      pages.push({ name: "Domain selection", route: "/domain", icon: <FaGlobe /> });
      if (domainSelected) {
        pages.push({ name: "Domain Questionnaire", route: "/questions", icon: <FaRegClipboard />, type: "sa" });
      }
    }
    if (selectedServices.includes("grc")) {
      pages.push({ name: "GRC", route: "/grc", icon: <FaRegClipboard /> });
      if (grcSelected) {
        pages.push({ name: "GRC Questionnaire", route: "/questions", icon: <FaRegClipboard />, type: "grc" });
      }
    }
    const order = (p) => {
      if (p.route === "/company-info") return 1;
      if (p.route === "/service-selection") return 2;
      if (p.route === "/domain") return 3;
      if (p.route === "/questions" && p.type === "sa") return 4;
      if (p.route === "/grc") return 5;
      if (p.route === "/questions" && p.type === "grc") return 6;
      return 100;
    };
    const ordered = [...pages].sort((a, b) => order(a) - order(b));
    setDynamicPages(ordered);
  }, [currentPage, location.pathname, getKey]);

  useEffect(() => {
    const handler = () => {
      let selectedServices = [];
      let domainSelected = false;
      let grcSelected = false;
      try {
        const raw = sessionStorage.getItem(getKey("selectedServices"));
        selectedServices = Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
      } catch {}
      try {
        domainSelected = sessionStorage.getItem(getKey("domainSelected")) === "true";
      } catch {}
      try {
        grcSelected = sessionStorage.getItem(getKey("grcSelected")) === "true";
      } catch {}
      const pages = [
        { name: "Company Info", route: "/company-info", icon: <FaRegBuilding /> },
        { name: "Service Selection", route: "/service-selection", icon: <FaServer /> },
      ];
      if (selectedServices.includes("security-assessments")) {
        pages.push({ name: "Domain selection", route: "/domain", icon: <FaGlobe /> });
        if (domainSelected) {
          pages.push({ name: "Domain Questionnaire", route: "/questions", icon: <FaRegClipboard />, type: "sa" });
        }
      }
      if (selectedServices.includes("grc")) {
        pages.push({ name: "GRC", route: "/grc", icon: <FaRegClipboard /> });
        if (grcSelected) {
          pages.push({ name: "GRC Questionnaire", route: "/questions", icon: <FaRegClipboard />, type: "grc" });
        }
      }
      const order = (p) => {
        if (p.route === "/company-info") return 1;
        if (p.route === "/service-selection") return 2;
        if (p.route === "/domain") return 3;
        if (p.route === "/questions" && p.type === "sa") return 4;
        if (p.route === "/grc") return 5;
        if (p.route === "/questions" && p.type === "grc") return 6;
        return 100;
      };
      const ordered = [...pages].sort((a, b) => order(a) - order(b));
      setDynamicPages(ordered);
    };
    // Call handler on mount to ensure initial state
    handler();
    window.addEventListener("navUpdate", handler);
    return () => window.removeEventListener("navUpdate", handler);
  }, [getKey]);

  // Update when location changes
  useEffect(() => {
    let selectedServices = [];
    let domainSelected = false;
    let grcSelected = false;
    try {
      const raw = sessionStorage.getItem(getKey("selectedServices"));
      selectedServices = Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
    } catch {}
    try {
      domainSelected = sessionStorage.getItem(getKey("domainSelected")) === "true";
    } catch {}
    try {
      grcSelected = sessionStorage.getItem(getKey("grcSelected")) === "true";
    } catch {}
    const pages = [
      { name: "Company Info", route: "/company-info", icon: <FaRegBuilding /> },
      { name: "Service Selection", route: "/service-selection", icon: <FaServer /> },
    ];
    if (selectedServices.includes("security-assessments")) {
      pages.push({ name: "Domain selection", route: "/domain", icon: <FaGlobe /> });
      if (domainSelected) {
        pages.push({ name: "Domain Questionnaire", route: "/questions", icon: <FaRegClipboard />, type: "sa" });
      }
    }
    if (selectedServices.includes("grc")) {
      pages.push({ name: "GRC", route: "/grc", icon: <FaRegClipboard /> });
      if (grcSelected) {
        pages.push({ name: "GRC Questionnaire", route: "/questions", icon: <FaRegClipboard />, type: "grc" });
      }
    }
    const order = (p) => {
      if (p.route === "/company-info") return 1;
      if (p.route === "/service-selection") return 2;
      if (p.route === "/domain") return 3;
      if (p.route === "/questions" && p.type === "sa") return 4;
      if (p.route === "/grc") return 5;
      if (p.route === "/questions" && p.type === "grc") return 6;
      return 100;
    };
    const ordered = [...pages].sort((a, b) => order(a) - order(b));
    setDynamicPages(ordered);
  }, [getKey, location.pathname]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setIsMobileMenuOpen]);

  // Close menu when clicking outside or navigating
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const handleNavClick = async (route, type) => {
    if (route !== "/questions" || !type) {
      navigate(route);
      if (isMobile) closeMobileMenu();
      return;
    }
    try {
      const clientRaw = sessionStorage.getItem(getKey("client"));
      const client = clientRaw ? JSON.parse(clientRaw) : null;
      const servicesRaw = sessionStorage.getItem(getKey("selectedServices"));
      const selectedServices = servicesRaw ? JSON.parse(servicesRaw) : [];
      const pendingRaw = sessionStorage.getItem(getKey("pendingSteps"));
      const pendingSteps = pendingRaw ? JSON.parse(pendingRaw) : [];
      let selectedTopics = [];
      let sessionId = null;
      let labels = [];
      if (type === "sa") {
        const labRaw = sessionStorage.getItem(getKey("selectedFocusLabels"));
        labels = labRaw ? JSON.parse(labRaw) : [];
        sessionId = sessionStorage.getItem(getKey("saSessionId")) || `sess-${Date.now()}-sa-${labels.join("|")}`;
        selectedTopics = labels;
      } else {
        const fwRaw = sessionStorage.getItem(getKey("selectedGrcFrameworks"));
        const selected = fwRaw ? JSON.parse(fwRaw) : [];
        labels = selected.map((id) => {
          if (id === "dpdp") return "DPDP Act";
          if (id === "gdpr") return "GDPR";
          if (id === "iso-9001") return "ISO 9001 QMS";
          if (id === "iso-27001") return "ISO 27001 ISMS";
          return id;
        });
        sessionId = sessionStorage.getItem(getKey("grcSessionId")) || `sess-${Date.now()}-grc-${labels.join("|")}`;
        selectedTopics = labels;
      }
      let resp = await fetch(`${API_BASE_URL}/api/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focusAreas: labels }),
      });
      let data = { questions: [] };
      if (resp.ok) {
        data = await resp.json();
      }
      navigate("/questions", {
        state: {
          questions: data.questions || [],
          selectedTopics,
          client,
          sessionId,
          pendingSteps,
          selectedServices,
          accumulatedTopics: selectedTopics
        },
      });
    } catch {
      navigate("/questions");
    } finally {
      if (isMobile) closeMobileMenu();
    }
  };

  return (
    <>
      {/* Overlay - only visible on mobile when menu is open */}
      <Overlay isOpen={isMobileMenuOpen} onClick={closeMobileMenu} />

      {/* Sidebar */}
      <Sidebar mode={themeMode} isOpen={isMobileMenuOpen}>
        <StepsLabel mode={themeMode}>STEPS</StepsLabel>
        {dynamicPages.map((page) => (
          <NavItem
            key={page.route}
            active={currentPage === page.route || currentPage?.includes(page.route)}
            mode={themeMode}
            onClick={() => handleNavClick(page.route, page.type)}
          >
            <span className="nav-content">
              {page.icon}
              {page.name}
            </span>
            {(currentPage === page.route || currentPage?.includes(page.route)) && <Dot mode={themeMode} />}
          </NavItem>
        ))}
      </Sidebar>
    </>
  );
}

export default PageNavigator;
