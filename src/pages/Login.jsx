
import { useState } from "react";
import { Navigate } from "react-router-dom";

import { signInWithGoogle } from "../firebase";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

function Login() {
  const { user, loading } = useAuth();

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleGoogleLogin() {
    try {
      setError("");
      setSaving(true);

      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed:", error);
      setError(error.message || "Google login failed. Please try again.");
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
    <div
      style={{
        minHeight: "75vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: "420px",
          textAlign: "center",
          padding: "32px 24px",
        }}
      >
        <h1 style={{ color: "var(--primary)", marginBottom: "12px" }}>
          Student Hub
        </h1>

        <p style={{ color: "var(--muted)", marginBottom: "28px" }}>
          Manage your attendance, marks, studies and job applications in one
          place.
        </p>

        <button
          className="button"
          onClick={handleGoogleLogin}
          disabled={saving}
          style={{ width: "100%" }}
        >
          {saving ? "Signing in..." : "Continue with Google"}
        </button>

        {error && (
          <p
            role="alert"
            style={{
              color: "var(--red)",
              marginTop: "18px",
              fontSize: "14px",
            }}
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default Login;
