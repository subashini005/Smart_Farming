import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../LanguageContext";

const navigation = [
  { path: "/dashboard", key: "dashboard", icon: "bx-grid-alt" },
  { path: "/farm-details", key: "farmAnalysis", icon: "bx-layer" },
  { path: "/plant-growth", key: "plantGrowth", icon: "bx-trending-up" },
  { path: "/disease-detection", key: "disease", icon: "bx-leaf" },
  { path: "/weather-advisory", key: "weather", icon: "bx-cloud-sun" },
  { path: "/yield-prediction", key: "yield", icon: "bx-bar-chart-alt-2" },
  { path: "/contact", key: "contact", icon: "bx-envelope" },
];

export default function AppShell({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language, chooseLanguage, displayName } = useLanguage();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("smart-farming-theme") === "dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const username = displayName(location.state?.username || localStorage.getItem("smart-farming-user") || t("farmer"));

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("smart-farming-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);

  const logout = () => {
    localStorage.removeItem("smart-farming-user");
    setMobileMenuOpen(false);
    navigate("/");
  };

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <button
          className="mobile-menu-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-label={t("closeMenu")}
        />
      )}
      <aside className={`app-sidebar${mobileMenuOpen ? " mobile-sidebar-open" : ""}`} id="app-sidebar">
        <button className="brand-lockup" onClick={() => { setMobileMenuOpen(false); navigate("/dashboard"); }} aria-label={t("goToDashboard")}>
          <span className="brand-mark"><i className="bx bx-leaf" /></span>
          <span><strong>AgriSense</strong><small>{t("brandTagline")}</small></span>
        </button>
        <button
          className="mobile-sidebar-close"
          onClick={() => setMobileMenuOpen(false)}
          aria-label={t("closeMenu")}
        >
          <i className="bx bx-x" />
        </button>
        <div className="sidebar-label">{t("farmTools")}</div>
        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => isActive ? "active" : ""} onClick={() => setMobileMenuOpen(false)}>
              <i className={`bx ${item.icon}`} />
              <span>{t(item.key)}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-status"><span className="status-dot" /> {t("aiServicesOnline")}</div>
          <button className="sidebar-logout" onClick={logout}><i className="bx bx-log-out" /> {t("logout")}</button>
        </div>
      </aside>

      <main className="app-main">
        <header className="topbar">
          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(true)}
            aria-label={t("openMenu")}
            aria-expanded={mobileMenuOpen}
            aria-controls="app-sidebar"
          >
            <i className="bx bx-menu" />
          </button>
          <div className="breadcrumb"><span>AgriSense AI</span><i className="bx bx-chevron-right" /><strong>{t(navigation.find((item) => location.pathname === item.path)?.key || "dashboard")}</strong></div>
          <div className="topbar-actions">
            <button
              className="icon-button"
              onClick={() => setDarkMode((value) => !value)}
              aria-label={t(darkMode ? "toggleLightMode" : "toggleDarkMode")}
              title={t(darkMode ? "toggleLightMode" : "toggleDarkMode")}
            >
              <i className={`bx ${darkMode ? "bx-sun" : "bx-moon"}`} />
            </button>
            <button className="language-switch" onClick={() => chooseLanguage(language === "ta" ? "en" : "ta")}>
              {language === "ta" ? "EN" : "தமிழ்"}
            </button>
            <div className="user-chip"><span className="avatar">{username.charAt(0).toUpperCase()}</span><span className="user-name">{username}</span></div>
          </div>
        </header>
        <section className="app-content">{children}</section>
      </main>
    </div>
  );
}
