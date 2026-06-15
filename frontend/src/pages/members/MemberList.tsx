import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Download, RefreshCw } from 'lucide-react';
import { membersApi } from '../../api/members.api';
import { Member, MembershipType } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { Pagination } from '../../components/ui/Pagination';
import { Badge, StatusBadge } from '../../components/ui/Badge';
import { SearchInput } from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { MemberForm } from './MemberForm';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatBloodGroup, downloadBlob } from '../../utils/format';
import toast from 'react-hot-toast';

const MEMBERSHIP_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'ORDINARY', label: 'Ordinary' },
  { value: 'LIFE', label: 'Life' },
  { value: 'PATRON', label: 'Patron' },
];

export function MembersPage() {
  const { hasRole } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 20 });
  const [search, setSearch] = useState('');
  const [membershipType, setMembershipType] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);

  const fetchMembers = useCallback(() => {
    setLoading(true);
    membersApi.list({ page, limit: 20, ...(search && { search }), ...(membershipType && { membershipType }) })
      .then((r) => {
        setMembers(r.data.data);
        setPagination({ total: r.data.pagination.total, pages: r.data.pagination.pages, limit: r.data.pagination.limit });
      })
      .finally(() => setLoading(false));
  }, [page, search, membershipType]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  const handleExport = async () => {
    try {
      const r = await membersApi.export();
      downloadBlob(r.data as Blob, 'members.csv');
      toast.success('Members exported');
    } catch { /* handled by interceptor */ }
  };

  const columns = [
    { key: 'memberNumber', header: '#', render: (m: Member) => <span className="text-xs text-gray-400 font-mono">{m.memberNumber || '-'}</span> },
    { key: 'name', header: 'Name', render: (m: Member) => (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-maroon-100 flex items-center justify-center text-maroon-800 font-semibold text-xs flex-shrink-0">
          {m.name.charAt(0)}
        </div>
        <div>
          <p className="font-medium text-gray-900">{m.name}</p>
          <p className="text-xs text-gray-500">{m.phone}</p>
        </div>
      </div>
    )},
    { key: 'membershipType', header: 'Type', render: (m: Member) => <StatusBadge status={m.membershipType} /> },
    { key: 'ward', header: 'Ward', render: (m: Member) => <span className="text-gray-600">{m.ward || '-'}</span> },
    { key: 'bloodDonor', header: 'Blood', render: (m: Member) => m.bloodDonor ? (
      <Badge variant={m.bloodDonor.isAvailable ? 'success' : 'default'}>{formatBloodGroup(m.bloodDonor.bloodGroup)}</Badge>
    ) : <span className="text-gray-300">—</span> },
    { key: 'isActive', header: 'Status', render: (m: Member) => <StatusBadge status={m.isActive ? 'ACTIVE' : 'INACTIVE'} /> },
    { key: 'joinedAt', header: 'Joined', render: (m: Member) => <span className="text-xs text-gray-500">{formatDate(m.joinedAt)}</span> },
    { key: 'actions', header: '', render: (m: Member) => hasRole('COMMITTEE_ADMIN') ? (
      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
        <Button variant="ghost" size="sm" onClick={() => { setEditMember(m); setModalOpen(true); }}>Edit</Button>
        <Button
          variant={m.isActive ? 'outline' : 'secondary'}
          size="sm"
          onClick={async () => {
            await membersApi.toggleStatus(m.id);
            toast.success(`Member ${m.isActive ? 'deactivated' : 'activated'}`);
            fetchMembers();
          }}
        >{m.isActive ? 'Deactivate' : 'Activate'}</Button>
      </div>
    ) : null },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search by name, phone, number..." />
          <Select
            options={MEMBERSHIP_OPTIONS}
            value={membershipType}
            onChange={(e) => { setMembershipType(e.target.value); setPage(1); }}
            className="w-40"
          />
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" size="sm" icon={<RefreshCw size={14} />} onClick={fetchMembers}>Refresh</Button>
            {hasRole('COMMITTEE_ADMIN') && (
              <Button variant="outline" size="sm" icon={<Download size={14} />} onClick={handleExport}>Export CSV</Button>
            )}
            {hasRole('COMMITTEE_ADMIN') && (
              <Button icon={<Plus size={14} />} onClick={() => { setEditMember(null); setModalOpen(true); }}>Add Member</Button>
            )}
          </div>
        </div>
        <Table columns={columns} data={members} loading={loading} emptyMessage="No members found" />
        <Pagination page={page} pages={pagination.pages} total={pagination.total} limit={pagination.limit} onPageChange={setPage} />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editMember ? 'Edit Member' : 'Add New Member'} size="lg">
        <MemberForm
          member={editMember}
          onSuccess={() => { setModalOpen(false); fetchMembers(); }}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
