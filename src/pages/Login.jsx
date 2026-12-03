import { useState } from "react";
import { Navigate } from "react-router-dom";

import { signInWithGoogle } from "../firebase";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

// Small icons used on this page
function CapIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m2 9 10-5 10 5-10 5z" />
      <path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" />
    </svg>
  );
}

function FeatureIcon({ name }) {
  const shapes = {
    calendar: (
      <>
        <rect x="3" y="4.5" width="18" height="16" rx="3" />
        <path d="M8 2.5v4M16 2.5v4M3 10h18" />
        <path d="m9 15 2 2 4-4" />
      </>
    ),
    chart: (
      <>
        <path d="M5 20V11M12 20V4M19 20v-6" />
        <path d="M2 20h20" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="3" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        <path d="M3 13h18" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

const FEATURES = [
  {
    icon: "calendar",
    color: "",
    title: "Attendance and bunk calculator",
    text: "Know exactly how many classes you can skip.",
  },
  {
    icon: "chart",
    color: "violet",
    title: "Marks zones and study tracker",
    text: "Safe, Improve or Danger at a glance, with notes for every unit.",
  },
  {
    icon: "briefcase",
    color: "pink",
    title: "Job deadline dashboard",
    text: "Track applications and see what expires soon.",
  },
];

function Login() {
  const { user, loading } = useAuth();

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleGoogleLogin() {
    try {
      setError("");
      setSaving(true);

      await signInWithGoogle();
    } catch (err) {
      console.error("Login failed:", err);
      setError(err.message || "Google login failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="auth-page">
      <div className="auth-grid-bg" />
      <div className="auth-glow auth-glow-left" />
      <div className="auth-glow auth-glow-right" />

      {/* Left side: what the app does */}
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="logo-mark">
            <CapIcon />
          </span>
          Student Hub
        </div>

        <h1 className="auth-title">
          Everything a student needs,{" "}
          <span className="gradient-text">in one hub.</span>
        </h1>

        <p className="auth-sub">
          Track attendance, marks, study progress and job deadlines from one
          clean dashboard, on your laptop or your phone.
        </p>

        <ul className="auth-features">
          {FEATURES.map((feature) => (
            <li className="auth-feature" key={feature.title}>
              <span className={`feature-icon ${feature.color}`}>
                <FeatureIcon name={feature.icon} />
              </span>
              <div>
                <p className="feature-title">{feature.title}</p>
                <p className="feature-sub">{feature.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Right side: sign in card */}
      <section>
        <div className="auth-card">
          <h2>Welcome</h2>
          <p className="auth-card-sub">Sign in to open your Student Hub.</p>

          <button
            className="google-btn"
            onClick={handleGoogleLogin}
            disabled={saving}
          >
            {saving ? <span className="spinner" /> : <GoogleLogo />}
            {saving ? "Signing in..." : "Continue with Google"}
          </button>

          {error && (
            <p role="alert" className="auth-error">
              {error}
            </p>
          )}

          <div className="auth-note">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="10.5" width="16" height="10" rx="2.5" />
              <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
            </svg>
            <p>
              New here? Your account is created automatically the first time
              you continue with Google. Your data stays private to you.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Login;