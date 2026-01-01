import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/auth.css";
import AuthCard from "../components/AuthCard";
import FormField from "../components/FormField";

export default function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (loading) return;
    setError("");

    if (!username || !password) {
      setError("Username and password are required");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Invalid username or password");}
        throw new Error("Login failed"); }
      localStorage.setItem("token", data.token);
      if (!localStorage.getItem("token") || localStorage.getItem("token") != data.token){
        throw new Error("Login failed"); }
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Sign in" subtitle="Sign in to your SUPER Drive account">
      <FormField label="Username">
        <input
          className="field-input"
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={e => {
            setUsername(e.target.value);
            setError("");
          }}
        />
      </FormField>

      <FormField label="Password">
        <div className="password-wrapper">
          <input
            className="field-input"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={e => {
            setPassword(e.target.value);
            setError("");
          }}
          />

          {password.length > 0 && (
          <span
            className={`password-eye ${showPassword ? "visible" : ""}`}
            onClick={() => setShowPassword(prev => !prev)}
          />
          )}
        </div>
      </FormField>


      {error && <div className="field-error">{error}</div>}

      <button
        className="primary-btn"
        type="button"
        onClick={handleLogin}
        disabled={loading}
      >
        {loading ? "Signing in..." : "Sign in"}
      </button>

      <p
        style={{
          marginTop: 14,
          fontSize: 13,
          color: "var(--g-muted)",
          textAlign: "center",
          cursor: "pointer"
        }}
        onClick={() => navigate("/register")}
      >
        Don’t have an account?{" "}
        <span style={{ color: "var(--g-blue)" }}>Register</span>
      </p>
    </AuthCard>
  );
}
