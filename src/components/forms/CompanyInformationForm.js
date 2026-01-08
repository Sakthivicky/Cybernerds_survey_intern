import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { validateCompanyForm } from "../../utils/formValidation";
import { useAuth } from "@workos-inc/authkit-react";
import PageNavigator from "../PageNavigator";
import {
  FORM_FIELDS,
  INDUSTRY_OPTIONS,
  COMPANY_SIZE_OPTIONS,
  FORM_PLACEHOLDERS,
} from "../../constants/appConstants";

const API_URL = "http://localhost:5000/api/company-draft";

// ------ Main Company Information Form ------
const CompanyInformationForm = () => {
  const { user } = useAuth();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPage = location.pathname;

  const FALLBACK_COUNTRY_OPTIONS = [
    { iso: "IN", code: "+91", label: "India", flagUrl: "https://flagcdn.com/w40/in.png" },
    { iso: "US", code: "+1", label: "United States", flagUrl: "https://flagcdn.com/w40/us.png" },
    { iso: "GB", code: "+44", label: "United Kingdom", flagUrl: "https://flagcdn.com/w40/gb.png" },
    { iso: "AU", code: "+61", label: "Australia", flagUrl: "https://flagcdn.com/w40/au.png" },
    { iso: "SG", code: "+65", label: "Singapore", flagUrl: "https://flagcdn.com/w40/sg.png" },
    { iso: "AE", code: "+971", label: "UAE", flagUrl: "https://flagcdn.com/w40/ae.png" },
    { iso: "JP", code: "+81", label: "Japan", flagUrl: "https://flagcdn.com/w40/jp.png" },
  ];

  const [formData, setFormData] = useState({
    [FORM_FIELDS.COMPANY_NAME]: "",
    [FORM_FIELDS.INDUSTRY]: "",
    [FORM_FIELDS.COMPANY_SIZE]: "",
    [FORM_FIELDS.CONTACT_NAME]: "",
    [FORM_FIELDS.EMAIL]: "",
    [FORM_FIELDS.PRIMARY_LOCATION]: "",
    [FORM_FIELDS.PHONE]: "",
    [FORM_FIELDS.TARGET_AUDIENCE]: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const [lastSaved, setLastSaved] = useState(null);
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
  const [phoneLocal, setPhoneLocal] = useState("");
  const [countryOptions, setCountryOptions] = useState(FALLBACK_COUNTRY_OPTIONS);
  const [selectedFlagUrl, setSelectedFlagUrl] = useState(FALLBACK_COUNTRY_OPTIONS[0].flagUrl);

  // Fetch existing draft on mount
  useEffect(() => {
    if (!user) return;
    const fetchDraft = async () => {
      try {
        const res = await fetch(`${API_URL}?workosUserId=${user.id}`);
        const data = await res.json();
        if (data.draft) {
          setFormData({
            [FORM_FIELDS.COMPANY_NAME]: data.draft.companyName || "",
            [FORM_FIELDS.INDUSTRY]: data.draft.industry || "",
            [FORM_FIELDS.COMPANY_SIZE]: data.draft.companySize || "",
            [FORM_FIELDS.CONTACT_NAME]: data.draft.contactName || "",
            [FORM_FIELDS.EMAIL]: data.draft.email || "",
            [FORM_FIELDS.PRIMARY_LOCATION]: data.draft.primaryLocation || "",
            [FORM_FIELDS.PHONE]: data.draft.phone || "",
            [FORM_FIELDS.TARGET_AUDIENCE]: data.draft.targetAudience || "",
          });
          if (data.draft.phone) {
            const digits = String(data.draft.phone).trim();
            const match = digits.match(/^(\+\d{1,4})\s*(.*)$/);
            if (match) {
              setPhoneCountryCode(match[1]);
              setPhoneLocal(match[2]);
              const found = countryOptions.find(c => c.code === match[1]);
              if (found?.flagUrl) setSelectedFlagUrl(found.flagUrl);
            } else {
              setPhoneLocal(digits.replace(/^\+/, ""));
            }
          }
        }
      } catch (err) {
        console.error("❌ Failed to load draft:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDraft();
  }, [user, countryOptions]);

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const resp = await fetch("https://restcountries.com/v3.1/all?fields=name,flags,idd,cca2");
        if (!resp.ok) throw new Error("Failed to fetch countries");
        const json = await resp.json();
        const mapped = json
          .map(c => {
            const root = c?.idd?.root || "";
            const suffix = Array.isArray(c?.idd?.suffixes) && c.idd.suffixes.length > 0 ? c.idd.suffixes[0] : "";
            const dial = (root + suffix).trim();
            if (!dial || !dial.startsWith("+")) return null;
            return {
              iso: (c.cca2 || "").toUpperCase(),
              code: dial,
              label: c?.name?.common || "",
              flagUrl: c?.flags?.png || c?.flags?.svg || ""
            };
          })
          .filter(Boolean)
          .sort((a, b) => a.label.localeCompare(b.label));
        if (mapped.length > 0) {
          setCountryOptions(mapped);
          const current = mapped.find(m => m.iso === "IN") || mapped[0];
          if (current) {
            setSelectedFlagUrl(current.flagUrl);
            setPhoneCountryCode(current.code);
          }
        }
      } catch {
        // keep fallback silently
      }
    };
    loadCountries();
  }, []); 

  // Auto-save to backend (debounced)
  useEffect(() => {
    if (isLoading || !user) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workosUserId: user.id,
            email: user.email,
            ...formData,
          }),
        });
        if (res.ok) {
          setLastSaved(new Date().toLocaleTimeString());
        }
      } catch (err) {
        console.error("❌ Auto-save failed:", err);
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [formData, isLoading, user]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 600);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    // Capitalize first letter of Company Name and Contact Name
    if (name === FORM_FIELDS.COMPANY_NAME || name === FORM_FIELDS.CONTACT_NAME) {
      newValue = value.replace(/\b\w/g, (l) => l.toUpperCase());
    }

    setFormData((prev) => ({ ...prev, [name]: newValue }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePhoneLocalChange = (e) => {
    const raw = e.target.value;
    const val = raw.replace(/[^\d\s-]/g, '');
    setPhoneLocal(val);
    const combined = `${phoneCountryCode} ${val}`.trim();
    setFormData((prev) => ({ ...prev, [FORM_FIELDS.PHONE]: combined }));
    if (errors[FORM_FIELDS.PHONE]) setErrors((prev) => ({ ...prev, [FORM_FIELDS.PHONE]: "" }));
  };

  const handlePhoneCountryChange = (e) => {
    const code = e.target.value;
    setPhoneCountryCode(code);
    const found = countryOptions.find(c => c.code === code);
    if (found?.flagUrl) setSelectedFlagUrl(found.flagUrl);
    const combined = `${code} ${phoneLocal}`.trim();
    setFormData((prev) => ({ ...prev, [FORM_FIELDS.PHONE]: combined }));
    if (errors[FORM_FIELDS.PHONE]) setErrors((prev) => ({ ...prev, [FORM_FIELDS.PHONE]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const validation = validateCompanyForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setIsSubmitting(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workosUserId: user.id,
          email: user.email,
          ...formData,
        }),
      });
      if (res.ok) {
        navigate("/service-selection");
      }
    } catch (err) {
      console.error("❌ Submission failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = (fieldName) => ({
    width: "100%",
    padding: isMobile ? "10px 12px" : "12px 16px",
    border: `2px solid ${errors[fieldName] ? colors.danger : colors.border}`,
    borderRadius: "12px",
    fontSize: isMobile ? "14px" : "16px",
    backgroundColor: colors.surfaceSecondary,
    color: colors.text,
    transition: "all 0.3s ease",
    outline: "none",
    boxSizing: "border-box",
  });

  const labelStyle = {
    display: "block",
    marginBottom: "8px",
    fontWeight: "600",
    color: colors.text,
    fontSize: isMobile ? "14px" : "16px",
  };

  const errorStyle = {
    color: colors.danger,
    fontSize: isMobile ? "12px" : "14px",
    marginTop: "5px",
    display: "block",
  };

  if (isLoading)
    return (
      <p style={{ textAlign: "center", marginTop: "50px", color: colors.text }}>
        ⏳ Loading saved company info...
      </p>
    );

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-start",
        alignItems: "flex-start",
        paddingTop: "40px"
      }}
    >
      {/* Sidebar Navigation */}
      <PageNavigator currentPage={currentPage} />

      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Main Content */}
      <div style={{ 
        flex: 1, 
        display: "flex", 
        justifyContent: "center", 
        marginLeft: isMobile ? "0" : "68px",
        padding: isMobile ? "20px 16px" : "0",
        width: "100%",
        maxWidth: isMobile ? "100%" : "none"
      }}>
        <div
          style={{
            backgroundColor: colors.surface,
            padding: isMobile ? "24px 20px" : "40px",
            borderRadius: "16px",
            border: `1px solid ${colors.border}`,
            boxShadow: colors.shadow,
            width: isMobile ? "100%" : "700px",
            transition: "all 0.3s ease",
            marginBottom: isMobile ? "40px" : "80px"
          }}
        >
          <h2
            style={{
              marginTop: 0,
              color: colors.text,
              fontSize: isMobile ? "1.25rem" : "1.875rem",
              fontWeight: "600",
              marginBottom: "8px",
              textAlign: isMobile ? "center" : "left",
            }}
          >
            Tell us about your company
          </h2>
          <p
            style={{
              fontSize: isMobile ? "0.875rem" : "1rem",
              color: colors.textSecondary,
              marginBottom: isMobile ? "24px" : "32px",
              textAlign: isMobile ? "center" : "left",
            }}
          >
            Help us understand your organization to provide tailored recommendations.
          </p>

          {lastSaved && (
            <p
              style={{
                fontSize: "13px",
                color: colors.textSecondary,
                textAlign: "center",
                marginBottom: "15px",
              }}
            >
              💾 Last auto-saved at {lastSaved}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: isMobile ? "24px" : "32px" }}>
              <h3 style={{ fontSize: isMobile ? "1rem" : "1.125rem", fontWeight: "600", color: colors.text, marginBottom: isMobile ? "16px" : "20px" }}>
                Company Information
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? "16px" : "20px" }}>
                <div style={{ gridColumn: isMobile ? "auto" : "1 / -1" }}>
                  <label style={labelStyle}>Company Name</label>
                  <input
                    type="text"
                    name={FORM_FIELDS.COMPANY_NAME}
                    value={formData[FORM_FIELDS.COMPANY_NAME]}
                    onChange={handleInputChange}
                    style={inputStyle(FORM_FIELDS.COMPANY_NAME)}
                    placeholder={FORM_PLACEHOLDERS.COMPANY_NAME}
                  />
                  {errors[FORM_FIELDS.COMPANY_NAME] && <span style={errorStyle}>{errors[FORM_FIELDS.COMPANY_NAME]}</span>}
                </div>
                <div>
                  <label style={labelStyle}>Industry</label>
                  <select
                    name={FORM_FIELDS.INDUSTRY}
                    value={formData[FORM_FIELDS.INDUSTRY]}
                    onChange={handleInputChange}
                    style={{ ...inputStyle(FORM_FIELDS.INDUSTRY), cursor: "pointer" }}
                  >
                    {INDUSTRY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors[FORM_FIELDS.INDUSTRY] && <span style={errorStyle}>{errors[FORM_FIELDS.INDUSTRY]}</span>}
                </div>
                <div style={{ position: "relative" }}>
                  <label style={labelStyle}>Company Size</label>
                  <select
                    name={FORM_FIELDS.COMPANY_SIZE}
                    value={formData[FORM_FIELDS.COMPANY_SIZE]}
                    onChange={handleInputChange}
                    style={{ ...inputStyle(FORM_FIELDS.COMPANY_SIZE), cursor: "pointer" }}
                  >
                    <option value="" disabled>Select company size</option>
                    {COMPANY_SIZE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors[FORM_FIELDS.COMPANY_SIZE] && <span style={errorStyle}>{errors[FORM_FIELDS.COMPANY_SIZE]}</span>}
                </div>
              </div>
            </div>

            {/* Contact Information Section */}
            <div style={{ marginBottom: isMobile ? "24px" : "32px" }}>
              <h3
                style={{
                  fontSize: isMobile ? "1rem" : "1.125rem",
                  fontWeight: "600",
                  color: colors.text,
                  marginBottom: isMobile ? "16px" : "20px",
                }}
              >
                Contact Information
              </h3>

              {/* Contact Name */}
              <div style={{ marginBottom: isMobile ? "16px" : "20px" }}>
                <label style={labelStyle}>Contact Name</label>
                <input
                  type="text"
                  name={FORM_FIELDS.CONTACT_NAME}
                  value={formData[FORM_FIELDS.CONTACT_NAME]}
                  onChange={handleInputChange}
                  style={inputStyle(FORM_FIELDS.CONTACT_NAME)}
                  placeholder={FORM_PLACEHOLDERS.CONTACT_NAME}
                />
                {errors[FORM_FIELDS.CONTACT_NAME] && (
                  <span style={errorStyle}>{errors[FORM_FIELDS.CONTACT_NAME]}</span>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
                <div>
                  <label style={labelStyle}>Email Address</label>
                  <input
                    type="email"
                    name={FORM_FIELDS.EMAIL}
                    value={formData[FORM_FIELDS.EMAIL]}
                    onChange={handleInputChange}
                    style={inputStyle(FORM_FIELDS.EMAIL)}
                    placeholder={FORM_PLACEHOLDERS.EMAIL}
                  />
                  {errors[FORM_FIELDS.EMAIL] && <span style={errorStyle}>{errors[FORM_FIELDS.EMAIL]}</span>}
                </div>
                <div>
                  <label style={labelStyle}>Primary Location</label>
                  <input
                    type="text"
                    name={FORM_FIELDS.PRIMARY_LOCATION}
                    value={formData[FORM_FIELDS.PRIMARY_LOCATION]}
                    onChange={handleInputChange}
                    style={inputStyle(FORM_FIELDS.PRIMARY_LOCATION)}
                    placeholder={FORM_PLACEHOLDERS.PRIMARY_LOCATION}
                  />
                  {errors[FORM_FIELDS.PRIMARY_LOCATION] && <span style={errorStyle}>{errors[FORM_FIELDS.PRIMARY_LOCATION]}</span>}
                </div>
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={labelStyle}>Phone Number</label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  {selectedFlagUrl && (
                    <img
                      src={selectedFlagUrl}
                      alt="flag"
                      style={{ width: 20, height: 14, borderRadius: "2px", objectFit: "cover", border: `1px solid ${colors.border}` }}
                    />
                  )}
                  <select
                    value={phoneCountryCode}
                    onChange={handlePhoneCountryChange}
                    style={{
                      ...inputStyle(FORM_FIELDS.PHONE),
                      width: isMobile ? "96px" : "110px",
                      padding: isMobile ? "8px 10px" : "8px 12px",
                      fontSize: isMobile ? "13px" : "14px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center"
                    }}
                  >
                    {countryOptions.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.iso} {opt.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    value={phoneLocal}
                    onChange={handlePhoneLocalChange}
                    style={{ 
                      ...inputStyle(FORM_FIELDS.PHONE),
                      ...(isMobile ? { flex: 1 } : { width: "240px" }),
                      padding: isMobile ? "8px 10px" : "6px 10px",
                      fontSize: isMobile ? "13px" : "13px",
                      borderRadius: "8px"
                    }}
                    placeholder="Enter phone number"
                  />
                </div>
                {errors[FORM_FIELDS.PHONE] && <span style={errorStyle}>{errors[FORM_FIELDS.PHONE]}</span>}
              </div>
            </div>

            {/* Target Audience */}
            <div style={{ marginBottom: isMobile ? "24px" : "32px" }}>
              <label style={labelStyle}>Target Audience</label>
              <textarea
                name={FORM_FIELDS.TARGET_AUDIENCE}
                value={formData[FORM_FIELDS.TARGET_AUDIENCE]}
                onChange={handleInputChange}
                rows={isMobile ? 3 : 4}
                style={{ ...inputStyle(FORM_FIELDS.TARGET_AUDIENCE), resize: "vertical" }}
                placeholder={FORM_PLACEHOLDERS.TARGET_AUDIENCE}
              />
              {errors[FORM_FIELDS.TARGET_AUDIENCE] && (
                <span style={errorStyle}>{errors[FORM_FIELDS.TARGET_AUDIENCE]}</span>
              )}
            </div>

            {/* Submit */}
            <div style={{ 
              display: "flex", 
              justifyContent: isMobile ? "center" : "flex-end", 
              marginTop: isMobile ? "24px" : "32px" 
            }}>
              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  background: isSubmitting
                    ? `linear-gradient(135deg, ${colors.textSecondary} 0%, ${colors.border} 100%)`
                    : colors.primary,
                  color: "white",
                  border: "none",
                  padding: isMobile ? "14px 32px" : "14px 32px",
                  borderRadius: "8px",
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  fontSize: isMobile ? "15px" : "16px",
                  fontWeight: "600",
                  boxShadow: colors.shadow,
                  transition: "all 0.3s ease",
                  opacity: isSubmitting ? 0.7 : 1,
                  width: isMobile ? "100%" : "auto",
                  minWidth: isMobile ? "auto" : "180px",
                }}
              >
                {isSubmitting ? "Saving..." : "Continue to Services"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompanyInformationForm;

