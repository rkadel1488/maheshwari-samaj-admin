import React, { useEffect, useState, useCallback } from 'react';
import { Plus, ToggleLeft, ToggleRight } from 'lucide-react';
import { usersApi } from '../../api/users.api';
import { User, Role } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { Badge, StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { formatDate, formatRole } from '../../utils/format';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const ROLE_OPTIONS = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'COMMITTEE_ADMIN', label: 'Committee Admin' },
  { value: 'EDITOR', label: 'Editor' },
  { value: 'VIEWER', label: 'Viewer' },
];

const ROLE_COLORS: Record<Role, 'danger' | 'warning' | 'info' | 'default'> = {
  SUPER_ADMIN: 'danger', COMMITTEE_ADMIN: 'warning', EDITOR: 'info', VIEWER: 'default',
};

interface UserWithActive extends User { isActive?: boolean; }

export function UsersPage() {
  const [users, setUsers] = useState<UserWithActive[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchUsers = useCallback(() => {
    setLoading(true);
    usersApi.list().then((r) => setUsers(r.data.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<{ name: string; email: string; phone: string; password: string; role: Role }>();

  const onSubmit = async (data: { name: string; email: string; phone: string; password: string; role: Role }) => {
    await usersApi.create(data);
    toast.success('User created');
    setModalOpen(false); reset(); fetchUsers();
  };

  const columns = [
    { key: 'name', header: 'Name', render: (u: UserWithActive) => (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-maroon-800 flex items-center justify-center text-white text-xs font-bold">{u.name.charAt(0)}</div>
        <div><p className="font-medium text-gray-900">{u.name}</p><p className="text-xs text-gray-500">{u.email}</p></div>
      </div>
    )},
    { key: 'phone', header: 'Phone', render: (u: UserWithActive) => <span className="text-sm text-gray-600">{u.phone || '—'}</span> },
    { key: 'role', header: 'Role', render: (u: UserWithActive) => <Badge variant={ROLE_COLORS[u.role]}>{formatRole(u.role)}</Badge> },
    { key: 'isActive', header: 'Status', render: (u: UserWithActive) => <StatusBadge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} /> },
    { key: 'actions', header: '', render: (u: UserWithActive) => (
      <Button
        variant="ghost"
        size="sm"
        icon={u.isActive ? <ToggleRight size={16} className="text-green-500" /> : <ToggleLeft size={16} className="text-gray-400" />}
        onClick={async (e) => {
          e.stopPropagation();
          await usersApi.toggleStatus(u.id);
          toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}`);
          fetchUsers();
        }}
      >{u.isActive ? 'Active' : 'Inactive'}</Button>
    )},
  ];

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">{users.length} users</p>
          <Button icon={<Plus size={14} />} onClick={() => { reset(); setModalOpen(true); }}>Add User</Button>
        </div>
        <Table columns={columns} data={users} loading={loading} emptyMessage="No users found" />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create User" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full Name" required {...register('name', { required: true })} error={errors.name && 'Required'} />
          <Input label="Email" type="email" required {...register('email', { required: true })} error={errors.email && 'Required'} />
          <Input label="Phone" {...register('phone')} />
          <Select label="Role" options={ROLE_OPTIONS} required {...register('role')} />
          <Input label="Password" type="password" required placeholder="Min 8 characters" {...register('password', { required: true, minLength: 8 })} error={errors.password && 'Min 8 characters'} />
          <div className="flex gap-3">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" className="flex-1 justify-center">Create User</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
