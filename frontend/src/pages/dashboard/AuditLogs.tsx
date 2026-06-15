import React, { useEffect, useState } from 'react';
import { dashboardApi } from '../../api/dashboard.api';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Pagination } from '../../components/ui/Pagination';
import { AuditLog } from '../../types';
import { formatDateTime } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';

const ACTION_VARIANTS: Record<string, 'success' | 'danger' | 'warning' | 'info' | 'default'> = {
  CREATE: 'success', UPDATE: 'info', DELETE: 'danger', ACTIVATE: 'success', DEACTIVATE: 'warning',
};

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  useEffect(() => {
    setLoading(true);
    dashboardApi.auditLogs({ page, limit: 30 })
      .then((r) => {
        setLogs(r.data.data);
        setPagination({ total: r.data.pagination.total, pages: r.data.pagination.pages });
      })
      .finally(() => setLoading(false));
  }, [page]);

  const columns = [
    { key: 'user', header: 'User', render: (row: AuditLog) => <span className="font-medium">{row.user.name}</span> },
    { key: 'action', header: 'Action', render: (row: AuditLog) => (
      <Badge variant={ACTION_VARIANTS[row.action] || 'default'}>{row.action}</Badge>
    )},
    { key: 'entity', header: 'Entity', render: (row: AuditLog) => (
      <span className="text-gray-600">{row.entity}{row.entityId ? ` · ${row.entityId.slice(0, 8)}...` : ''}</span>
    )},
    { key: 'createdAt', header: 'Time', render: (row: AuditLog) => (
      <span className="text-gray-500 text-xs">{formatDateTime(row.createdAt)}</span>
    )},
  ];

  return (
    <Card title="Audit Logs" subtitle="Track all admin actions">
      <Table columns={columns} data={logs} loading={loading} emptyMessage="No audit logs found" />
      <Pagination page={page} pages={pagination.pages} total={pagination.total} limit={30} onPageChange={setPage} />
    </Card>
  );
}
