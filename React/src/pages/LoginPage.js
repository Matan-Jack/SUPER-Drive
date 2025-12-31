import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import FormField from "../components/FormField";
import "../styles/auth.css";

export default function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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

      const res = await fetch("http://localhost:3000/api/tokens", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      // Save JWT
      localStorage.setItem("token", data.token);

      // Go to main page after log in 
      navigate("/files");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Sign in" subtitle="Login to Drive system">
      <FormField label="Username" error={error && !username ? error : null}>
        <input
          className="field-input"
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={e => { setUsername(e.target.value);
                      setError("");}}
        />
      </FormField>

      <FormField label="Password" error={error && !password ? error : null}>
        <input
          className="field-input"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={e => { setPassword(e.target.value);
                      setError("");}}
        />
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
        onClick={() => navigate("/users")}
      >
        Don’t have an account? <span style={{ color: "var(--g-blue)" }}>Register</span>
      </p>
    </AuthCard>
  );
}
