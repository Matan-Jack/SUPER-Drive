import { useEffect } from "react";
import "../styles/auth.css";
import { useTheme } from "./dashboard/context/ThemeContext";
import logoLight from "../logo-white.png";
import logoDark from "../logo-dark.png";

export default function AuthCard({ title, subtitle, children }) {
  const { theme } = useTheme();

  // Preload images to prevent flickering when switching themes
  useEffect(() => {
    const img1 = new Image();
    img1.src = logoLight;
    const img2 = new Image();
    img2.src = logoDark;
  }, []);

  const logoSrc = theme === 'dark' ? logoDark : logoLight;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img 
            src={logoSrc} 
            alt="Super Drive Logo" 
            style={{ width: '100px', marginBottom: '15px' }} 
          />
          <div className="auth-logo">SUPER Drive</div>
          <h2 className="auth-title">{title}</h2>
          {subtitle ? <p className="auth-subtitle">{subtitle}</p> : null}
        </div>
        {children}
      </div>
    </div>
  );
}
