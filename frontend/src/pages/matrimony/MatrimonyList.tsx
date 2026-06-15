import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Heart, CheckCircle, XCircle } from 'lucide-react';
import { matrimonyApi } from '../../api/matrimony.api';
import { MatrimonyProfile, MatrimonyStatus } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, StatusBadge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [{ value: '', label: 'All' }, { value: 'PENDING', label: 'Pending' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }];
const GENDER_OPTIONS = [{ value: '', label: 'All' }, { value: 'MALE', label: 'Male' }, { value: 'FEMALE', label: 'Female' }];

export function MatrimonyPage() {
  const { hasRole } = useAuth();
  const [profiles, setProfiles] = useState<MatrimonyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [gender, setGender] = useState('');
  const [selected, setSelected] = useState<MatrimonyProfile | null>(null);

  const fetchProfiles = useCallback(() => {
    setLoading(true);
    matrimonyApi.list({ ...(status && { status }), ...(gender && { gender }) })
      .then((r) => setProfiles(r.data.data))
      .finally(() => setLoading(false));
  }, [status, gender]);

  useEffect(() => { fetchProfiles(); }, [fetchProfiles]);

  const handleStatus = async (id: string, newStatus: MatrimonyStatus) => {
    await matrimonyApi.updateStatus(id, newStatus);
    toast.success(`Profile ${newStatus.toLowerCase()}`);
    setSelected(null);
    fetchProfiles();
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Select options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value)} className="w-36" />
          <Select options={GENDER_OPTIONS} value={gender} onChange={(e) => setGender(e.target.value)} className="w-32" />
        </div>

        {loading ? <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-maroon-800 border-t-transparent" /></div>
        : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {profiles.length === 0 && <p className="text-gray-400 col-span-full py-8 text-center">No profiles found</p>}
          {profiles.map((p) => (
            <div key={p.id} onClick={() => setSelected(p)} className="border border-gray-100 rounded-xl p-5 bg-white hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-maroon-50 flex items-center justify-center flex-shrink-0">
                  {p.photo ? <img src={p.photo} alt={p.name} className="w-12 h-12 rounded-full object-cover" /> : <Heart size={20} className="text-maroon-800" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 truncate">{p.name}</h3>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{p.gender} · Age {new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear()}</p>
                  <p className="text-xs text-gray-500">{p.education} · {p.profession}</p>
                  <p className="text-xs text-gray-400 mt-1">{p.location}{p.gotra ? ` · ${p.gotra}` : ''}</p>
                  {p._count && <p className="text-xs text-gold-600 mt-1 font-medium">{p._count.interests} interest(s)</p>}
                </div>
              </div>
            </div>
          ))}
        </div>}
      </Card>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Profile Details" size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Name:</span> <span className="font-medium">{selected.name}</span></div>
              <div><span className="text-gray-500">Gender:</span> <span className="font-medium">{selected.gender}</span></div>
              <div><span className="text-gray-500">DOB:</span> <span className="font-medium">{formatDate(selected.dateOfBirth)}</span></div>
              <div><span className="text-gray-500">Gotra:</span> <span className="font-medium">{selected.gotra || '—'}</span></div>
              <div><span className="text-gray-500">Education:</span> <span className="font-medium">{selected.education}</span></div>
              <div><span className="text-gray-500">Profession:</span> <span className="font-medium">{selected.profession}</span></div>
              <div><span className="text-gray-500">Location:</span> <span className="font-medium">{selected.location}</span></div>
              <div><span className="text-gray-500">Contact:</span> <span className="font-medium">{selected.contactPhone}</span></div>
            </div>
            {selected.familyBackground && <div><p className="text-xs text-gray-500 mb-1">Family Background</p><p className="text-sm text-gray-700">{selected.familyBackground}</p></div>}
            {selected.partnerPrefs && <div><p className="text-xs text-gray-500 mb-1">Partner Preferences</p><div className="text-sm text-gray-700 space-y-1">{Object.entries(selected.partnerPrefs).filter(([_, v]) => v).map(([k, v]) => <p key={k}><span className="capitalize text-gray-500">{k}:</span> {String(v)}</p>)}</div></div>}
            {hasRole('COMMITTEE_ADMIN') && selected.status === 'PENDING' && (
              <div className="flex gap-3 pt-2 border-t">
                <Button variant="danger" icon={<XCircle size={14} />} onClick={() => handleStatus(selected.id, 'REJECTED')} className="flex-1 justify-center">Reject</Button>
                <Button icon={<CheckCircle size={14} />} onClick={() => handleStatus(selected.id, 'APPROVED')} className="flex-1 justify-center">Approve</Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
