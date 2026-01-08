import React, { useState, useEffect } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "@workos-inc/authkit-react";
import { Sun, Moon, LogOut, ArrowLeft, Menu, X, Shield } from "lucide-react";
import { APP_CONFIG } from "../../constants/appConstants";
import { useNavigate, useLocation } from "react-router-dom";
import { useMobileMenu } from "../../contexts/MobileMenuContext";

const AppHeader = () => {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isMobileMenuOpen, toggleMobileMenu } = useMobileMenu();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const [isAdmin, setIsAdmin] = useState(false);
  const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 600);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function checkAdmin() {
      try {
        if (!user) {
          if (!cancelled) setIsAdmin(false);
          return;
        }
        const body = {
          workosUserId: user.id || user.userId || user.uid || user.sub,
          workosOrganizationId: user.organizationId || "default-org",
          userInfo: {
            email: user.email || "",
            firstName: user.profile?.first_name || "",
            lastName: user.profile?.last_name || ""
          }
        };
        const resp = await fetch(`${API_BASE_URL}/api/clients/auth/callback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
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

  const handleSignOut = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await signOut();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const uid = user?.id || user?.userId || user?.uid || user?.sub || 'anon';
  const getKey = (k) => `${uid}:${k}`;

  const iconButtonStyle = {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSecondary,
    border: `1px solid ${colors.border}`,
    cursor: "pointer",
    transition: "all 0.25s ease",
    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
  };

  const hoverEffect = (e) => {
    e.currentTarget.style.backgroundColor = colors.primary + "20";
    e.currentTarget.style.transform = "translateY(-1px)";
  };

  const resetHover = (e) => {
    e.currentTarget.style.backgroundColor = colors.surfaceSecondary;
    e.currentTarget.style.transform = "translateY(0)";
  };

  const showBackButton = location.pathname !== "/company-info";

  // ✅ Define navbar background contrast
  const navbarBackground = isDarkMode
  ? colors.surface
  : "linear-gradient(135deg, rgba(232, 240, 254, 0.95) 0%, rgba(255, 255, 255, 0.95) 100%)";

  const computeSteps = () => {
    let services = [];
    try {
      const raw = sessionStorage.getItem(getKey("selectedServices"));
      services = Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
    } catch {}
    const steps = ["/company-info", "/service-selection"];
    if (services.includes("security-assessments")) {
      steps.push("/domain", "/questions");
    }
    if (services.includes("grc")) {
      steps.push("/grc", "/questions");
    }
    steps.push("/onboarding-complete");
    return steps;
  };
  const steps = computeSteps();
  const stepLabels = {
    "/company-info": "Company Info",
    "/service-selection": "Services",
    "/domain": "Domain",
    "/grc": "GRC",
    "/questions": "Questions",
    "/onboarding-complete": "Complete",
  };
  const computeActiveIndex = () => {
    const path = location.pathname;
    if (path === "/questions") {
      const count = steps.filter((s) => s === "/questions").length;
      if (count <= 1) return steps.indexOf("/questions");
      let pending = [];
      try {
        const raw = sessionStorage.getItem(getKey("pendingSteps"));
        pending = Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
      } catch {}
      if (pending.includes("grc")) return steps.indexOf("/questions");
      const last = steps.lastIndexOf("/questions");
      return last >= 0 ? last : steps.indexOf("/questions");
    }
    const idx = steps.indexOf(path);
    if (idx >= 0) return idx;
    const approx =
      path.startsWith("/domain")
        ? steps.indexOf("/domain")
        : path.startsWith("/grc")
        ? steps.indexOf("/grc")
        : path.startsWith("/company-info")
        ? steps.indexOf("/company-info")
        : path.startsWith("/service-selection")
        ? steps.indexOf("/service-selection")
        : path.startsWith("/onboarding-complete")
        ? steps.indexOf("/onboarding-complete")
        : -1;
    return approx >= 0 ? approx : 0;
  };
  const activeIndex = computeActiveIndex();
  const percent =
    steps.length > 1 ? Math.round((activeIndex / (steps.length - 1)) * 100) : 0;

  return (
    <>
      {/* Fixed rounded navbar */}
      <div
        style={{
          width: isMobile ? "92%" : "90%",
          maxWidth: "1200px",
          margin: "0 auto",
          padding: isMobile ? "10px" : "12px 20px",
          borderRadius: "20px",
          background: navbarBackground, // ✅ improved contrast for light mode
          backdropFilter: "blur(8px)",
          boxShadow: isDarkMode
          ? "0 4px 20px rgba(0,0,0,0.25)"
          : "0 6px 25px rgba(0, 105, 255, 0.3)", // ✅ subtle bluish shadow
          transition: "all 0.3s ease",
          position: "fixed",
          top: "30px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 1000,
        }}
      >
        <nav
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Left: Hamburger (mobile) / Back + Title */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {/* Hamburger Menu Button - only on mobile */}
            {isMobile && (
              <div
                style={{
                  ...iconButtonStyle,
                  width: "38px",
                  height: "38px",
                  borderRadius: "10px",
                }}
                onClick={toggleMobileMenu}
                onMouseEnter={hoverEffect}
                onMouseLeave={resetHover}
                title="Toggle Menu"
              >
                {isMobileMenuOpen ? (
                  <X size={18} color={colors.text} />
                ) : (
                  <Menu size={18} color={colors.text} />
                )}
              </div>
            )}

            {/* Back Button - only on desktop when not on company-info */}
            {!isMobile && showBackButton && (
              <div
                style={{
                  ...iconButtonStyle,
                  width: "38px",
                  height: "38px",
                  borderRadius: "10px",
                }}
                onClick={() => navigate(-1)}
                onMouseEnter={hoverEffect}
                onMouseLeave={resetHover}
                title="Go Back"
              >
                <ArrowLeft size={18} color={colors.text} />
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "1.4rem" }}>📊</span>
              <h2
                style={{
                  color: colors.text,
                  margin: 0,
                  fontSize: isMobile ? "1.1rem" : "1.4rem",
                  fontWeight: "600",
                }}
              >
                {APP_CONFIG.NAME}
              </h2>
            </div>
          </div>

          {/* Right: Theme + Sign out */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {isAdmin && (
              <div
                style={iconButtonStyle}
                onClick={() => navigate('/admin')}
                onMouseEnter={hoverEffect}
                onMouseLeave={resetHover}
                title="Admin Portal"
              >
                <Shield size={18} color={colors.primary} />
              </div>
            )}

            <div
              style={iconButtonStyle}
              onClick={toggleTheme}
              onMouseEnter={hoverEffect}
              onMouseLeave={resetHover}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? (
                <Moon size={18} color={colors.text} />
              ) : (
                <Sun size={18} color={colors.text} />
              )}
            </div>

            <div
              style={iconButtonStyle}
              onClick={handleSignOut}
              onMouseEnter={hoverEffect}
              onMouseLeave={resetHover}
              title="Sign Out"
            >
              <LogOut size={18} color={colors.danger} />
            </div>
          </div>
        </nav>
      </div>

      {/* Spacer so content clears the fixed navbar */}
      <div style={{ height: isMobile ? "80px" : "100px" }} />
      <div
        style={{
          width: isMobile ? "92%" : "90%",
          maxWidth: "1200px",
          margin: "0 auto",
          padding: isMobile ? "8px 4px 0" : "10px 6px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
            marginBottom: "6px",
            color: colors.textSecondary,
            fontSize: isMobile ? "0.8rem" : "0.9rem",
            fontWeight: 600,
          }}
        >
          <span>{percent}%</span>
          <span>
            {stepLabels[steps[activeIndex]] || "Progress"} ({activeIndex + 1}/
            {steps.length})
          </span>
        </div>
        <div
          style={{
            width: "100%",
            height: 6,
            borderRadius: 4,
            backgroundColor: colors.border,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${percent}%`,
              height: "100%",
              background: colors.primary,
              transition: "width 0.3s ease",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "6px",
            marginTop: "6px",
          }}
        >
          {steps.map((s, i) => (
            <div
              key={`${s}-${i}`}
              style={{
                flex: 1,
                height: 2,
                borderRadius: 2,
                backgroundColor:
                  i <= activeIndex ? colors.primary : colors.border,
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default AppHeader;
