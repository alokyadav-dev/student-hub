import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { ToastProvider } from "./components/Toast";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Subjects from "./pages/Subjects";
import Attendance from "./pages/Attendance";
import Jobs from "./pages/Jobs";
import Marks from "./pages/Marks";
import Study from "./pages/Study";

function App() {
  const location = useLocation();
  const { user } = useAuth();

  const isLoginPage = location.pathname === "/login";

  // Sidebar and top/bottom bars only for a logged-in user
  const showShell = !isLoginPage && !!user;

  return (
    <ToastProvider>
    <div className={showShell ? "app-layout" : "plain-layout"}>
      {showShell && <Navbar />}

      <main className={showShell ? "main-app" : "main-plain"}>
        {/* key = the page fades in again on every route change */}
        <div
          key={location.pathname}
          className={showShell ? "page page-fade" : undefined}
        >
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />

            <Route
              path="/subjects"
              element={
                <ProtectedRoute>
                  <Subjects />
                </ProtectedRoute>
              }
            />

            <Route
              path="/attendance"
              element={
                <ProtectedRoute>
                  <Attendance />
                </ProtectedRoute>
              }
            />

            <Route
              path="/jobs"
              element={
                <ProtectedRoute>
                  <Jobs />
                </ProtectedRoute>
              }
            />

            <Route
              path="/marks"
              element={
                <ProtectedRoute>
                  <Marks />
                </ProtectedRoute>
              }
            />

            <Route
              path="/study"
              element={
                <ProtectedRoute>
                  <Study />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
    </ToastProvider>
  );
}

export default App;