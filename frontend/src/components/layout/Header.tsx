import React from 'react';
import { Bell, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAnnouncements } from '../../context/AnnouncementContext';
import { formatRole } from '../../utils/format';

interface HeaderProps {
  sidebarCollapsed: boolean;
  title?: string;
}

export function Header({ sidebarCollapsed, title }: HeaderProps) {
  const { user } = useAuth();
  const { unseenCount } = useAnnouncements();

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center gap-4 px-6 sticky top-0 z-30">
      {title && <h1 className="text-lg font-semibold text-gray-900 mr-4">{title}</h1>}
      <div className="relative hidden md:block ml-auto">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Quick search..."
          className="pl-9 pr-4 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-maroon-700 w-48 focus:w-64 transition-all"
        />
      </div>
      <button className="ml-auto md:ml-4 p-2 rounded-lg hover:bg-gray-100 relative">
        <Bell size={18} className="text-gray-500" />
        {unseenCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-gold-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unseenCount > 9 ? '9+' : unseenCount}
          </span>
        )}
      </button>
      {user && (
        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="w-8 h-8 rounded-full bg-maroon-800 flex items-center justify-center text-white text-sm font-semibold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-900 leading-tight">{user.name}</p>
            <p className="text-xs text-gray-500">{formatRole(user.role)}</p>
          </div>
        </div>
      )}
    </header>
  );
}
