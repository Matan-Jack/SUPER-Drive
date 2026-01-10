import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";

import AuthCard from "../components/AuthCard";
import FormField from "../components/FormField";
import "../styles/auth.css";
import ThemeToggle from "../components/dashboard/features/ThemeToggle";

/**
 * ===========================
 * Constants aligned with backend
 * ===========================
 */

// Username rules:
const usernameRe = /^[A-Za-z][A-Za-z0-9_]*$/;

// Password rules:
const passwordRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^\s]+$/;

// Name rules:
const nameRe = /^[\p{L}][\p{L}\p{M} '’-]*[\p{L}]$/u;

// Image rules:
const dataUrlRe = /^data:(image\/(png|jpeg|jpg|gif|webp));base64,(.+)$/i;

// Backend "real image bytes" limit (decoded bytes)
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB

// Transport limit (JSON request body limit).
// Match server: app.use(express.json({ limit: 4 * 1024 * 1024 }))
const MAX_JSON_PAYLOAD_BYTES = 4 * 1024 * 1024; // 4MB

/**
 * Return exact UTF-8 byte length of a string.
 * Used to estimate how big the JSON request body will be BEFORE sending it.
 */
function utf8BytesLength(str) {
  return new TextEncoder().encode(str).length;
}

/**
 * Estimate how many bytes base64 decodes into.
 * Matches: Buffer.from(base64, 'base64').length (approximately, without decoding).
 *
 * Base64 math:
 * - every 4 chars -3 bytes
 * - '=' padding reduces the final bytes
 */
function estimateDecodedBytesFromBase64(base64) {
  if (!base64) return 0;

  // Remove any whitespace just in case (shouldn't exist in a DataURL, but defensive)
  const cleaned = base64.replace(/\s/g, "");
  const padding = cleaned.endsWith("==") ? 2 : cleaned.endsWith("=") ? 1 : 0;

  return Math.floor((cleaned.length * 3) / 4) - padding;
}

/**
 * Validate an image DataURL exactly like the backend does:
 * - pattern data:image/(png|jpeg|jpg|gif|webp);base64,...
 * - base64 must represent non empty decoded data
 * - decoded bytes <= 2MB
 */
function validateImageDataUrl(dataUrl) {
  const t = (dataUrl || "").trim();
  if (!t) return "Image is required.";
  if (typeof t !== "string") return "Image must be valid.";

  const m = t.match(dataUrlRe);
  if (!m) {
    return "Invalid image: must be a base64 data URL (png/jpg/jpeg/gif/webp).";
  }

  const base64 = m[3];
  const decodedBytes = estimateDecodedBytesFromBase64(base64);

  if (!decodedBytes || decodedBytes <= 0) {
    return "Invalid image: empty data.";
  }

  if (decodedBytes > MAX_IMAGE_BYTES) {
    return "Invalid image: file too large (max 2MB).";
  }

  return "";
}

export default function RegisterPage() {
  const nav = useNavigate();

  // values
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [displayName, setDisplayName] = useState("");

  // image: stored as DataURL (base64) for sending to backend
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

  // ===========================
  // Field validators (mirror backend)
  // ===========================

  function validateUsername(v) {
    const t = v.trim();
    if (!t) return "Username is required.";

    // Backend length check (done BEFORE regex)
    if (t.length < 3 || t.length > 20) {
      return "Invalid username: must be 3-20 characters.";
    }

    // Backend regex check
    if (!usernameRe.test(t)) {
      return "Invalid username: must start with a letter and contain only letters/digits/_";
    }

    return "";
  }

  function validatePassword(v) {
    if (!v) return "Password is required.";

    // Backend length check
    if (v.length < 8 || v.length > 64) {
      return "Invalid password: must be 8-64 characters.";
    }

    // Backend regex check
    if (!passwordRe.test(v)) {
      return "Invalid password: must include upper+lower+digit and contain no spaces.";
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

    // Backend length check
    if (t.length < 2 || t.length > 50) {
      return "Invalid name: must be 2-50 characters.";
    }

    // Backend regex check
    if (!nameRe.test(t)) {
      return "Invalid name: letters only (Heb/Eng ok), may include spaces / ' / -";
    }

    return "";
  }

  function validateImage(v) {
    // Delegate to the exact backend like validator
    return validateImageDataUrl(v);
  }

  // ===========================
  // onChange handlers
  // ===========================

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

  /**
   * Image file selection handler:
   * - Validate file exists
   * - Validate it is an image/*
   * - Early check by file.size (fast UX)
   * - Convert to DataURL (base64)
   * - Validate DataURL with backend like rules (type + decoded bytes)
   */
  async function onPickImage(file) {
    setServerErr("");

    if (!file) {
      setImageDataUrl("");
      setImageFileName("No file chosen");
      setImageErr("Image is required.");
      return;
    }

    setImageFileName(file.name);

    // Basic mime type check (backend still enforces strict types)
    if (!file.type || !file.type.startsWith("image/")) {
      setImageDataUrl("");
      setImageErr("Image must be a valid image file (png/jpg/jpeg/gif/webp).");
      return;
    }

    // Early check: real file bytes on disk
    if (file.size > MAX_IMAGE_BYTES) {
      setImageDataUrl("");
      setImageErr("Invalid image: file too large (max 2MB).");
      return;
    }

    // Convert file - DataURL
    const dataUrl = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = reject;
      r.readAsDataURL(file);
    });

    // Validate the produced DataURL exactly like backend
    const err = validateImageDataUrl(dataUrl);
    if (err) {
      setImageDataUrl("");
      setImageErr(err);
      return;
    }

    setImageDataUrl(dataUrl);
    setImageErr("");
  }

  // ===========================
  // Derived state: form validity
  // ===========================
  const formValid = useMemo(() => {
    return (
      !validateUsername(username) &&
      !validatePassword(password) &&
      !validatePassword2(password2, password) &&
      !validateName(displayName) &&
      !validateImage(imageDataUrl)
    );
  }, [username, password, password2, displayName, imageDataUrl]);

  // ===========================
  // Submit handler
  // ===========================
  async function onSubmit(e) {
    e.preventDefault();
    setServerErr("");

    // Validate again before sending (safety)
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

    // Build payload (trim username/name like backend does)
    const payload = {
      username: username.trim(),
      password,
      name: displayName.trim(),
      image: imageDataUrl.trim(),
    };

    // ---------------------------------------------------------
    // Transport guard: estimate JSON payload size BEFORE sending.
    // Why: prevent server side "PayloadTooLargeError" from express.json().
    // Note: project convention uses HTTP 400 for too  large payloads,
    // but we still prefer to block in the client for better UX.
    // ---------------------------------------------------------
    const jsonStr = JSON.stringify(payload);
    const jsonBytes = utf8BytesLength(jsonStr);

    if (jsonBytes > MAX_JSON_PAYLOAD_BYTES) {
      setImageErr("Upload is too large. Please choose a smaller image.");
      return;
    }

    // Send request to backend
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStr,
    });

    if (res.status === 201) {
      setSuccess(true);
      confetti({ particleCount: 140, spread: 70, origin: { y: 0.7 } });
      setTimeout(() => nav("/login"), 1200);
      return;
    }

    // Attempt to read backend error response (expected: { error: "..." })
    let data = null;
    try {
      data = await res.json();
    } catch {}

    const errorMsg = data?.error || "Registration failed.";

    // If server reports image-related errors, attach them to the image field
    if (errorMsg.toLowerCase().includes("image") || errorMsg.toLowerCase().includes("too large")) {
      setImageErr(errorMsg);
      return;
    }

    // If server reports duplicate username, attach it to username field
    if (errorMsg.toLowerCase().includes("username already exists")) {
      setUsernameErr("Username already exists. Please choose another one.");
      return;
    }

    // Otherwise, show as a general server error
    setServerErr(errorMsg);
  }

  // ===========================
  // Success screen
  // ===========================
  if (success) {
    return (
      <>
      <div style={{ position: "absolute", top: "20px", right: "20px" }}>
        <ThemeToggle />
      </div>
      <AuthCard title="Congratulations!" subtitle="Your registration was successful.">
        <div className="success-box">Redirecting to login…</div>
      </AuthCard>
      </>
    );
  }

  // ===========================
  // Main UI (unchanged)
  // ===========================
  return (
    <>
    <div style={{ position: "absolute", top: "20px", right: "20px" }}>
      <ThemeToggle />
    </div>
    <AuthCard title="Create account" subtitle="Register to SUPER Drive system">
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
        <div className="form-rules" style={{ fontSize: "0.75rem", marginTop: "4px", lineHeight: "1.3", color: "#666" }}>
          <strong>Username must:</strong> be 3–20 characters long, start with a letter (a–z, A–Z), and contain only letters, numbers, or underscores (_).
        </div>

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
        <div className="form-rules" style={{ fontSize: "0.75rem", marginTop: "4px", lineHeight: "1.3", color: "#666" }}>
          <strong>Password must:</strong> be 8–64 characters long, include at least one uppercase letter, one lowercase letter, one number, and not contain spaces.
        </div>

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
    </>
  );
}
