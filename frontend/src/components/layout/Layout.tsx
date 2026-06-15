import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { AnnouncementProvider } from '../../context/AnnouncementContext';
import { cn } from '../../utils/cn';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':    'Dashboard',
  '/members':      'Member Directory',
  '/blood-donors': 'Blood Donor Registry',
  '/jobs':         'Job Portal',
  '/content':      'Announcements & Notices',
  '/events':       'Events',
  '/gallery':      'Photo Gallery',
  '/matrimony':    'Matrimony',
  '/users':        'Users & Roles',
  '/audit-logs':   'Audit Logs',
};

export function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'Admin';

  return (
    <AnnouncementProvider>
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        <div className={cn('flex-1 flex flex-col transition-all duration-300', collapsed ? 'ml-16' : 'ml-64')}>
          <Header sidebarCollapsed={collapsed} title={title} />
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </AnnouncementProvider>
  );
}
