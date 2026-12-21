import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import EventsPage from './pages/EventsPage';
import ClubsPage from './pages/ClubsPage';
import PlacementsPage from './pages/PlacementsPage';
import PlacementStatisticsPage from './pages/PlacementStatisticsPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import SearchResultsPage from './pages/SearchResultsPage';
import ArchivesPage from './pages/ArchivesPage';
import CommunityPage from './pages/CommunityPage';
import ResumeAnalyzerPage from './pages/ResumeAnalyzerPage';
import ErrorBoundary from './components/common/ErrorBoundary';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#000000] text-[13px] text-zinc-500 dark:text-zinc-400">
        Loading CampusPortal...
      </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ErrorBoundary>
          <AuthProvider>
          <BrowserRouter>
            <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="clubs" element={<ClubsPage />} />
            <Route path="placements" element={<PlacementsPage />} />
            <Route path="placement-statistics" element={<PlacementStatisticsPage />} />
            <Route path="community" element={<CommunityPage />} />
            <Route path="resume-analyzer" element={<ResumeAnalyzerPage />} />
            <Route path="search" element={<SearchResultsPage />} />
            <Route path="archives" element={<ArchivesPage />} />
            <Route path="settings" element={<ProfileSettingsPage />} />
          </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        </AuthProvider>
      </ErrorBoundary>
      </ToastProvider>
    </ThemeProvider>
  );
}
