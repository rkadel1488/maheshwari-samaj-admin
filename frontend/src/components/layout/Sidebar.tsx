import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Droplets, Briefcase, Newspaper,
  Calendar, Image, Heart, UserCog, LogOut, ChevronLeft, ChevronRight,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

const navItems = [
  { to: '/dashboard',      icon: LayoutDashboard, label: 'Dashboard',      roles: ['VIEWER'] },
  { to: '/members',        icon: Users,           label: 'Members',        roles: ['VIEWER'] },
  { to: '/blood-donors',   icon: Droplets,        label: 'Blood Donors',   roles: ['VIEWER'] },
  { to: '/jobs',           icon: Briefcase,       label: 'Job Portal',     roles: ['VIEWER'] },
  { to: '/content',        icon: Newspaper,       label: 'Announcements',  roles: ['EDITOR'] },
  { to: '/events',         icon: Calendar,        label: 'Events',         roles: ['EDITOR'] },
  { to: '/gallery',        icon: Image,           label: 'Gallery',        roles: ['EDITOR'] },
  { to: '/matrimony',      icon: Heart,           label: 'Matrimony',      roles: ['VIEWER'] },
  { to: '/users',          icon: UserCog,         label: 'Users & Roles',  roles: ['SUPER_ADMIN'] },
  { to: '/audit-logs',     icon: Activity,        label: 'Audit Logs',     roles: ['SUPER_ADMIN'] },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={cn(
      'fixed left-0 top-0 h-full bg-maroon-800 text-white flex flex-col transition-all duration-300 z-40',
      collapsed ? 'w-16' : 'w-64'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-maroon-700">
        <div className="flex-shrink-0 w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center text-maroon-900 font-bold text-sm">
          ॐ
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold leading-tight text-white">Maheshwari Samaj</p>
            <p className="text-xs text-maroon-300">Biratnagar Admin</p>
          </div>
        )}
        <button
          onClick={onToggle}
          className={cn('ml-auto p-1 rounded hover:bg-maroon-700 transition-colors flex-shrink-0', collapsed && 'mx-auto')}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        {navItems
          .filter((item) => hasRole(...item.roles))
          .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg transition-all duration-150 text-sm font-medium group',
                    isActive
                      ? 'bg-gold-500 text-maroon-900'
                      : 'text-maroon-200 hover:bg-maroon-700 hover:text-white',
                    collapsed && 'justify-center px-2'
                  )
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-maroon-700 p-3">
        {!collapsed && user && (
          <div className="px-2 pb-3">
            <p className="text-xs text-white font-medium truncate">{user.name}</p>
            <p className="text-xs text-maroon-300 capitalize">{user.role.replace(/_/g, ' ').toLowerCase()}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2 rounded-lg text-maroon-200 hover:bg-maroon-700 hover:text-white transition-colors text-sm',
            collapsed && 'justify-center'
          )}
          title="Logout"
        >
          <LogOut size={16} className="flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
