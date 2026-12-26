import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import WorkspaceLayout from './pages/WorkspaceLayout';
import DashboardPage from './pages/DashboardPage';
import NoteEditorPage from './pages/NoteEditorPage';
import WorldViewPage from './pages/WorldViewPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<WorkspaceLayout />}>
                  <Route path="/" element={<DashboardPage filter="all" />} />
                  <Route path="/pinned" element={<DashboardPage filter="pinned" />} />
                  <Route path="/reminders" element={<DashboardPage filter="reminders" />} />
                  <Route path="/flowcharts" element={<DashboardPage filter="canvas" />} />
                  <Route path="/diagrams" element={<DashboardPage filter="mermaid" />} />
                  <Route path="/world" element={<WorldViewPage />} />
                  <Route path="/notes/:id" element={<NoteEditorPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Analytics />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
