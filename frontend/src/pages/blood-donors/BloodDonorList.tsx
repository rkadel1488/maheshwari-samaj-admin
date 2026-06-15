import React, { useEffect, useState, useCallback } from 'react';
import { Droplets, Plus } from 'lucide-react';
import { bloodDonorsApi, DonorStats } from '../../api/bloodDonors.api';
import { BloodDonor, BloodGroup, BLOOD_GROUP_LABELS } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { Pagination } from '../../components/ui/Pagination';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';
import toast from 'react-hot-toast';

const BLOOD_GROUP_OPTIONS = [
  { value: '', label: 'All Blood Groups' },
  ...Object.entries(BLOOD_GROUP_LABELS).map(([value, label]) => ({ value, label })),
];

const AVAILABILITY_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'true', label: 'Available' },
  { value: 'false', label: 'Not Available' },
];

export function BloodDonorsPage() {
  const { hasRole } = useAuth();
  const [donors, setDonors] = useState<BloodDonor[]>([]);
  const [stats, setStats] = useState<DonorStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 20 });
  const [bloodGroup, setBloodGroup] = useState('');
  const [availability, setAvailability] = useState('');

  const fetchDonors = useCallback(() => {
    setLoading(true);
    const params: Record<string, string | number | boolean> = { page, limit: 20 };
    if (bloodGroup) params.bloodGroup = bloodGroup;
    if (availability !== '') params.isAvailable = availability === 'true';
    bloodDonorsApi.list(params)
      .then((r) => {
        setDonors(r.data.data);
        setPagination({ total: r.data.pagination.total, pages: r.data.pagination.pages, limit: 20 });
      })
      .finally(() => setLoading(false));
  }, [page, bloodGroup, availability]);

  useEffect(() => { fetchDonors(); }, [fetchDonors]);
  useEffect(() => { bloodDonorsApi.stats().then((r) => setStats(r.data.data)); }, []);

  const columns = [
    { key: 'name', header: 'Donor', render: (d: BloodDonor) => (
      <div>
        <p className="font-medium text-gray-900">{d.member.name}</p>
        <p className="text-xs text-gray-500">{d.member.phone}</p>
      </div>
    )},
    { key: 'bloodGroup', header: 'Blood Group', render: (d: BloodDonor) => (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 rounded-full text-sm font-bold">
        <Droplets size={12} />
        {BLOOD_GROUP_LABELS[d.bloodGroup]}
      </span>
    )},
    { key: 'isAvailable', header: 'Status', render: (d: BloodDonor) => (
      <Badge variant={d.isAvailable ? 'success' : 'default'}>{d.isAvailable ? '✓ Available' : 'Not Available'}</Badge>
    )},
    { key: 'lastDonated', header: 'Last Donated', render: (d: BloodDonor) => (
      <span className="text-sm text-gray-500">{d.lastDonated ? formatDate(d.lastDonated) : '—'}</span>
    )},
    { key: 'ward', header: 'Area', render: (d: BloodDonor) => <span className="text-sm text-gray-500">{d.member.ward || '—'}</span> },
    { key: 'actions', header: '', render: (d: BloodDonor) => hasRole('COMMITTEE_ADMIN') ? (
      <Button
        variant={d.isAvailable ? 'outline' : 'secondary'}
        size="sm"
        onClick={async (e) => {
          e.stopPropagation();
          await bloodDonorsApi.toggleAvailability(d.id);
          toast.success(`Availability updated`);
          fetchDonors();
        }}
      >{d.isAvailable ? 'Mark Unavailable' : 'Mark Available'}</Button>
    ) : null },
  ];

  return (
    <div className="space-y-4">
      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.slice(0, 8).map((s) => (
          <div key={s.bloodGroup} className="bg-white rounded-xl border border-gray-100 p-4 text-center">
            <div className="text-2xl font-bold text-maroon-800">{BLOOD_GROUP_LABELS[s.bloodGroup]}</div>
            <div className="text-xs text-gray-500 mt-1">{s.available} available / {s.total} total</div>
          </div>
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Select options={BLOOD_GROUP_OPTIONS} value={bloodGroup} onChange={(e) => { setBloodGroup(e.target.value); setPage(1); }} className="w-44" />
          <Select options={AVAILABILITY_OPTIONS} value={availability} onChange={(e) => { setAvailability(e.target.value); setPage(1); }} className="w-36" />
        </div>
        <Table columns={columns} data={donors} loading={loading} emptyMessage="No donors registered" />
        <Pagination page={page} pages={pagination.pages} total={pagination.total} limit={pagination.limit} onPageChange={setPage} />
      </Card>
    </div>
  );
}
