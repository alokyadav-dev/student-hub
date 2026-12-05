import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Loader from "./components/Loader";
import ErrorBoundary from "./components/ErrorBoundary";
import { ToastProvider } from "./components/Toast";
import { ConfirmProvider } from "./components/ConfirmDialog";
import { useAuth } from "./context/AuthContext";

// Every page is loaded only when it is opened (faster first load)
const Login = lazy(() => import("./pages/Login"));
const Home = lazy(() => import("./pages/Home"));
const Subjects = lazy(() => import("./pages/Subjects"));
const Attendance = lazy(() => import("./pages/Attendance"));
const Jobs = lazy(() => import("./pages/Jobs"));
const Marks = lazy(() => import("./pages/Marks"));
const Study = lazy(() => import("./pages/Study"));

// Browser tab title for every page
const TITLES = {
  "/login": "Sign in",
  "/": "Home",
  "/subjects": "Subjects",
  "/attendance": "Attendance",
  "/jobs": "Jobs",
  "/marks": "Marks",
  "/study": "Study",
};

function App() {
  const location = useLocation();
  const { user } = useAuth();

  const isLoginPage = location.pathname === "/login";

  // Sidebar and top/bottom bars only for a logged-in user
  const showShell = !isLoginPage && !!user;

  // Update the tab title when the page changes
  useEffect(() => {
    const title = TITLES[location.pathname];
    document.title = title ? `${title} | Student Hub` : "Student Hub";
  }, [location.pathname]);

  return (
    <ErrorBoundary>
      <ToastProvider>
        <ConfirmProvider>
          <div className={showShell ? "app-layout" : "plain-layout"}>
            {showShell && <Navbar />}

            <main className={showShell ? "main-app" : "main-plain"}>
              {/* key = the page fades in again on every route change */}
              <div
                key={location.pathname}
                className={showShell ? "page page-fade" : undefined}
              >
                <Suspense fallback={<Loader />}>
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
                </Suspense>
              </div>
            </main>
          </div>
        </ConfirmProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;