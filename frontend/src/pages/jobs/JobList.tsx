import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, MapPin, Clock, Building2 } from 'lucide-react';
import { jobsApi } from '../../api/jobs.api';
import { usePolling } from '../../hooks/usePolling';
import { Job, JobStatus } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, StatusBadge } from '../../components/ui/Badge';
import { SearchInput } from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Select';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { JobForm } from './JobForm';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export function JobsPage() {
  const { hasRole } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editJob, setEditJob] = useState<Job | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchJobs = useCallback(() => {
    setLoading(true);
    jobsApi.list({ ...(search && { search }), ...(status && { status }) })
      .then((r) => setJobs(r.data.data))
      .finally(() => setLoading(false));
  }, [search, status]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);
  usePolling(fetchJobs, 30_000);

  const handleDelete = async () => {
    if (!deleteId) return;
    await jobsApi.delete(deleteId);
    toast.success('Job deleted');
    setDeleteId(null);
    fetchJobs();
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => setSearch(v)} placeholder="Search jobs..." />
          <Select options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value)} className="w-36" />
          {hasRole('COMMITTEE_ADMIN') && (
            <Button className="ml-auto" icon={<Plus size={14} />} onClick={() => { setEditJob(null); setModalOpen(true); }}>Post Job</Button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-maroon-800 border-t-transparent" /></div>
        ) : (
          <div className="grid gap-4">
            {jobs.length === 0 && <p className="text-center text-gray-400 py-8">No jobs found</p>}
            {jobs.map((job) => (
              <div key={job.id} className="border border-gray-100 rounded-xl p-5 hover:shadow-sm transition-shadow bg-white">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{job.title}</h3>
                      <StatusBadge status={job.status} />
                      <Badge variant="info">{job.employmentType}</Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 flex-wrap">
                      <span className="flex items-center gap-1"><Building2 size={13} />{job.company}</span>
                      <span className="flex items-center gap-1"><MapPin size={13} />{job.location}</span>
                      <span className="flex items-center gap-1"><Clock size={13} />Deadline: {formatDate(job.deadline)}</span>
                      {job._count && <Badge variant="default">{job._count.applications} applications</Badge>}
                    </div>
                  </div>
                  {hasRole('COMMITTEE_ADMIN') && (
                    <div className="flex gap-2 flex-shrink-0">
                      {job.status === 'PENDING' && (
                        <Button size="sm" variant="secondary" onClick={async () => {
                          await jobsApi.updateStatus(job.id, 'APPROVED');
                          toast.success('Job approved'); fetchJobs();
                        }}>Approve</Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => { setEditJob(job); setModalOpen(true); }}>Edit</Button>
                      <Button size="sm" variant="danger" icon={<Trash2 size={13} />} onClick={() => setDeleteId(job.id)} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editJob ? 'Edit Job' : 'Post New Job'} size="lg">
        <JobForm job={editJob} onSuccess={() => { setModalOpen(false); fetchJobs(); }} onCancel={() => setModalOpen(false)} />
      </Modal>

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Job"
        message="Are you sure you want to delete this job posting? This action cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  );
}
