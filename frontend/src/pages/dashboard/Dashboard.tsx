import React, { useEffect, useState } from 'react';
import { Users, Droplets, Briefcase, Heart, Calendar, Activity } from 'lucide-react';
import { dashboardApi } from '../../api/dashboard.api';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DashboardStats } from '../../types';
import { formatDate, formatBloodGroup } from '../../utils/format';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const BLOOD_COLORS = ['#8B1A1A', '#C9A84C', '#1d4ed8', '#059669', '#7c3aed', '#db2777', '#ea580c', '#0891b2'];

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats()
      .then((r) => setStats(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="h-10 w-10 animate-spin rounded-full border-3 border-maroon-800 border-t-transparent" />
    </div>
  );

  if (!stats) return null;

  const memberTypeData = stats.members.byType.map((m) => ({
    name: m.membershipType,
    value: m._count,
  }));

  const bloodGroupData = stats.bloodDonors.byGroup
    .filter((b) => b.isAvailable)
    .map((b) => ({ name: formatBloodGroup(b.bloodGroup), value: b._count }));

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Members"
          value={stats.members.total}
          subtitle={`${stats.members.active} active`}
          icon={<Users size={22} />}
          color="maroon"
        />
        <StatCard
          title="Blood Donors"
          value={stats.bloodDonors.available}
          subtitle={`of ${stats.bloodDonors.total} registered`}
          icon={<Droplets size={22} />}
          color="red"
        />
        <StatCard
          title="Active Jobs"
          value={stats.jobs.active}
          subtitle={`${stats.jobs.pending} pending review`}
          icon={<Briefcase size={22} />}
          color="blue"
        />
        <StatCard
          title="Matrimony Profiles"
          value={stats.matrimony.approved}
          subtitle={`${stats.matrimony.pending} awaiting approval`}
          icon={<Heart size={22} />}
          color="purple"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Membership Distribution">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={memberTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                {memberTypeData.map((_, i) => (
                  <Cell key={i} fill={['#8B1A1A', '#C9A84C', '#1d4ed8'][i % 3]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Available Blood Donors by Group">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={bloodGroupData} barSize={28}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" name="Available Donors" radius={[4, 4, 0, 0]}>
                {bloodGroupData.map((_, i) => <Cell key={i} fill={BLOOD_COLORS[i % BLOOD_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Upcoming Events" subtitle="Next 30 days" action={
          <Badge variant="info">{stats.upcomingEvents.length} events</Badge>
        }>
          {stats.upcomingEvents.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No upcoming events</p>
          ) : (
            <ul className="space-y-3">
              {stats.upcomingEvents.map((event) => (
                <li key={event.id} className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-maroon-50 rounded-lg flex flex-col items-center justify-center">
                    <Calendar size={14} className="text-maroon-800" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{event.title}</p>
                    <p className="text-xs text-gray-500">{formatDate(event.date)} {event.venue ? `· ${event.venue}` : ''}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent Activity">
          {stats.recentActivity.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No recent activity</p>
          ) : (
            <ul className="space-y-3">
              {stats.recentActivity.slice(0, 6).map((log) => (
                <li key={log.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Activity size={12} className="text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">{log.user.name}</span>{' '}
                      <span className="text-gray-500">{log.action.toLowerCase()} {log.entity}</span>
                    </p>
                    <p className="text-xs text-gray-400">{formatDate(log.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
