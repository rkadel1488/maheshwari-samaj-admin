import React from 'react';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color?: 'maroon' | 'gold' | 'green' | 'blue' | 'purple' | 'red';
  trend?: { value: number; label: string };
}

const colorMap = {
  maroon: 'bg-maroon-50 text-maroon-800',
  gold:   'bg-gold-50 text-gold-700',
  green:  'bg-green-50 text-green-700',
  blue:   'bg-blue-50 text-blue-700',
  purple: 'bg-purple-50 text-purple-700',
  red:    'bg-red-50 text-red-700',
};

export function StatCard({ title, value, subtitle, icon, color = 'maroon', trend }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
          {trend && (
            <p className={cn('text-xs mt-2 font-medium', trend.value >= 0 ? 'text-green-600' : 'text-red-600')}>
              {trend.value >= 0 ? '▲' : '▼'} {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </div>
        <div className={cn('p-3 rounded-xl', colorMap[color])}>
          {icon}
        </div>
      </div>
    </div>
  );
}
