/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ApplyCertificate from './pages/ApplyCertificate';
import ApplicationTracking from './pages/ApplicationTracking';
import CertificateDownload from './pages/CertificateDownload';
import AdminApplications from './pages/AdminApplications';
import VerificationPage from './pages/VerificationPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, profile, loading, isAdmin } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" />;

  return <>{children}</>;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify/:id" element={<VerificationPage />} />
            
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardSwitcher />
              </ProtectedRoute>
            } />
            
            <Route path="/apply/:type" element={
              <ProtectedRoute>
                <ApplyCertificate />
              </ProtectedRoute>
            } />
            
            <Route path="/tracking" element={
              <ProtectedRoute>
                <ApplicationTracking />
              </ProtectedRoute>
            } />
            
            <Route path="/download/:id" element={
              <ProtectedRoute>
                <CertificateDownload />
              </ProtectedRoute>
            } />

            <Route path="/admin/applications" element={
              <ProtectedRoute adminOnly>
                <AdminApplications />
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

function DashboardSwitcher() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <StudentDashboard />;
}

