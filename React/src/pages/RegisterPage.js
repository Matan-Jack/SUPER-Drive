// src/pages/RegisterPage.js
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";

import AuthCard from "../components/AuthCard";
import FormField from "../components/FormField";
import "../styles/auth.css";

async function registerUser({ username, password, name, image }) {
  const res = await fetch(`/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, name, image }),
  });

  if (res.status === 201) return { ok: true };

  let data = null;
  try {
    data = await res.json();
  } catch {}

  return {
    ok: false,
    status: res.status,
    error: data?.error || "Registration failed",
  };
}

const usernameRe = /^[A-Za-z][A-Za-z0-9_]{2,19}$/;
const passwordRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^\s]{8,64}$/;
const nameRe = /^[\p{L}][\p{L}\p{M} '’-]{0,48}[\p{L}]$/u;

const MAX_IMG_BYTES = 2 * 1024 * 1024;

export default function RegisterPage() {
  const nav = useNavigate();

  // values
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [displayName, setDisplayName] = useState("");

  // image: נשמור כ-DataURL לשליחה לשרת
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [imageFileName, setImageFileName] = useState("No file chosen");

  // errors
  const [usernameErr, setUsernameErr] = useState("");
  const [passwordErr, setPasswordErr] = useState("");
  const [password2Err, setPassword2Err] = useState("");
  const [nameErr, setNameErr] = useState("");
  const [imageErr, setImageErr] = useState("");
  const [serverErr, setServerErr] = useState("");

  const [success, setSuccess] = useState(false);

  // validators
  function validateUsername(v) {
    const t = v.trim();
    if (!t) return "Username is required.";
    if (!usernameRe.test(t)) {
      return "Username must be 3-20 chars, start with a letter, and contain only letters/digits/_";
    }
    return "";
  }

  function validatePassword(v) {
    if (!v) return "Password is required.";
    if (!passwordRe.test(v)) {
      return "Password must be 8-64 chars, include upper+lower+digit, and contain no spaces.";
    }
    return "";
  }

  function validatePassword2(v, p1) {
    if (!v) return "Password confirmation is required.";
    if (v !== p1) return "Passwords do not match.";
    return "";
  }

  function validateName(v) {
    const t = v.trim();
    if (!t) return "Display name is required.";
    if (t.length < 2 || t.length > 50 || !nameRe.test(t)) {
      return "Name must be 2-50 letters (Heb/Eng ok) and may include spaces / ' / -";
    }
    return "";
  }

  function validateImage(dataUrl) {
    if (!dataUrl) return "Image is required.";
    if (typeof dataUrl !== "string") return "Image must be valid.";
    if (!dataUrl.startsWith("data:image/")) return "Image must be a valid image format.";
    return "";
  }

  // onChange handlers
  function onUsernameChange(v) {
    setUsername(v);
    setUsernameErr(validateUsername(v));
    setServerErr("");
  }

  function onPasswordChange(v) {
    setPassword(v);
    setPasswordErr(validatePassword(v));
    if (password2) setPassword2Err(validatePassword2(password2, v));
    setServerErr("");
  }

  function onPassword2Change(v) {
    setPassword2(v);
    setPassword2Err(validatePassword2(v, password));
    setServerErr("");
  }

  function onNameChange(v) {
    setDisplayName(v);
    setNameErr(validateName(v));
    setServerErr("");
  }

  async function onPickImage(file) {
    setServerErr("");

    if (!file) {
      setImageDataUrl("");
      setImageFileName("No file chosen");
      setImageErr("Image is required.");
      return;
    }

    setImageFileName(file.name);

    if (!file.type || !file.type.startsWith("image/")) {
      setImageDataUrl("");
      setImageErr("Image must be a valid image file (png/jpg/jpeg/gif/webp).");
      return;
    }

    if (file.size > MAX_IMG_BYTES) {
      setImageDataUrl("");
      setImageErr("Image is too large (max 2MB).");
      return;
    }

    const dataUrl = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = reject;
      r.readAsDataURL(file);
    });

    if (!dataUrl.startsWith("data:image/")) {
      setImageDataUrl("");
      setImageErr("Image must be a valid image format.");
      return;
    }

    setImageDataUrl(dataUrl);
    setImageErr("");
  }

  const formValid = useMemo(() => {
    return (
      !validateUsername(username) &&
      !validatePassword(password) &&
      !validatePassword2(password2, password) &&
      !validateName(displayName) &&
      !validateImage(imageDataUrl)
    );
  }, [username, password, password2, displayName, imageDataUrl]);

  async function onSubmit(e) {
    
    e.preventDefault();
    setServerErr("");

    // validate again before send
    const u = validateUsername(username);
    const p = validatePassword(password);
    const p2 = validatePassword2(password2, password);
    const n = validateName(displayName);
    const im = validateImage(imageDataUrl);

    setUsernameErr(u);
    setPasswordErr(p);
    setPassword2Err(p2);
    setNameErr(n);
    setImageErr(im);

    if (u || p || p2 || n || im) return;

    const result = await registerUser({
      username: username.trim(),
      password,
      name: displayName.trim(),
      image: imageDataUrl,
    });

    if (!result.ok) {
      if ((result.error || "").toLowerCase().includes("username already exists")) {
        setUsernameErr("Username already exists. Please choose another one.");
      } else {
        setServerErr(result.error || "Registration failed.");
      }
      return;
    }

    setSuccess(true);
    confetti({ particleCount: 140, spread: 70, origin: { y: 0.7 } });

    setTimeout(() => nav("/login"), 1200);
  }

  if (success) {
    return (
      <AuthCard title="Congratulations!" subtitle="Your registration was successful.">
        <div className="success-box">Redirecting to login…</div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Create account" subtitle="Register to Drive system">
      <form onSubmit={onSubmit}>
        {serverErr ? <div className="server-error">{serverErr}</div> : null}

        <FormField label="Username" error={usernameErr}>
          <input
            className="field-input"
            type="text"
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            placeholder="Enter username"
            autoComplete="username"
          />
        </FormField>

        <FormField label="Password" error={passwordErr}>
          <input
            className="field-input"
            type="password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="Enter password"
            autoComplete="new-password"
          />
        </FormField>

        <FormField label="Confirm password" error={password2Err}>
          <input
            className="field-input"
            type="password"
            value={password2}
            onChange={(e) => onPassword2Change(e.target.value)}
            placeholder="Repeat password"
            autoComplete="new-password"
          />
        </FormField>

        <FormField label="Display name" error={nameErr}>
          <input
            className="field-input"
            type="text"
            value={displayName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
          />
        </FormField>

        <FormField label="Image" error={imageErr}>
          <input
            id="imageInput"
            className="file-input-hidden"
            type="file"
            accept="image/*"
            onChange={(e) => onPickImage(e.target.files?.[0])}
          />
          <div className="file-row">
            <label className="file-btn" htmlFor="imageInput">
              Choose file
            </label>
            <span className="file-name">{imageFileName}</span>
          </div>

          {imageDataUrl ? (
            <img
              src={imageDataUrl}
              alt="preview"
              style={{
                marginTop: 10,
                width: 64,
                height: 64,
                borderRadius: 10,
                border: "1px solid var(--g-border)",
                objectFit: "cover",
              }}
            />
          ) : null}
        </FormField>

        <button className="primary-btn" type="submit" disabled={!formValid}>
          Register
        </button>

        {!formValid ? <div className="hint">Fill all fields correctly to enable registration.</div> : null}
      </form>
    </AuthCard>
  );
}
