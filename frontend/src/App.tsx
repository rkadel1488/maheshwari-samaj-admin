import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Layout } from './components/layout/Layout';

// Pages (lazy-loaded for performance)
import { LoginPage } from './pages/auth/Login';
import { DashboardPage } from './pages/dashboard/Dashboard';
import { MembersPage } from './pages/members/MemberList';
import { BloodDonorsPage } from './pages/blood-donors/BloodDonorList';
import { JobsPage } from './pages/jobs/JobList';
import { ContentPage } from './pages/content/ContentList';
import { EventsPage } from './pages/events/EventList';
import { GalleryPage } from './pages/gallery/GalleryList';
import { MatrimonyPage } from './pages/matrimony/MatrimonyList';
import { UsersPage } from './pages/users/UserList';
import { AuditLogsPage } from './pages/dashboard/AuditLogs';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-12 h-12 bg-maroon-800 rounded-xl flex items-center justify-center text-white text-2xl mx-auto mb-3">ॐ</div>
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-maroon-800 border-t-transparent mx-auto" />
      </div>
    </div>
  );
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard"    element={<DashboardPage />} />
        <Route path="/members"      element={<MembersPage />} />
        <Route path="/blood-donors" element={<BloodDonorsPage />} />
        <Route path="/jobs"         element={<JobsPage />} />
        <Route path="/content"      element={<ContentPage />} />
        <Route path="/events"       element={<EventsPage />} />
        <Route path="/gallery"      element={<GalleryPage />} />
        <Route path="/matrimony"    element={<MatrimonyPage />} />
        <Route path="/users"        element={<UsersPage />} />
        <Route path="/audit-logs"   element={<AuditLogsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
