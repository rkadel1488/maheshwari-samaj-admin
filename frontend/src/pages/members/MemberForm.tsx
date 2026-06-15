import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Member, MemberFormData } from '../../types';
import { membersApi } from '../../api/members.api';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

interface Props {
  member?: Member | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const MEMBERSHIP_OPTIONS = [
  { value: 'ORDINARY', label: 'Ordinary Member' },
  { value: 'LIFE', label: 'Life Member' },
  { value: 'PATRON', label: 'Patron Member' },
];

const GOTRA_OPTIONS = [
  { value: '', label: 'Select Gotra' },
  { value: 'Kashyap', label: 'Kashyap' }, { value: 'Garg', label: 'Garg' },
  { value: 'Somani', label: 'Somani' }, { value: 'Maheshwari', label: 'Maheshwari' },
  { value: 'Agarwal', label: 'Agarwal' }, { value: 'Other', label: 'Other' },
];

export function MemberForm({ member, onSuccess, onCancel }: Props) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<MemberFormData>({
    defaultValues: member ? {
      name: member.name, phone: member.phone, email: member.email || '',
      address: member.address || '', ward: member.ward || '',
      membershipType: member.membershipType, gotra: member.gotra || '',
      occupation: member.occupation || '', spouseName: member.spouseName || '',
    } : { membershipType: 'ORDINARY' },
  });

  const onSubmit = async (data: MemberFormData) => {
    setLoading(true);
    try {
      if (member) {
        await membersApi.update(member.id, data);
        toast.success('Member updated successfully');
      } else {
        await membersApi.create(data);
        toast.success('Member registered successfully');
      }
      onSuccess();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Full Name" required error={errors.name?.message} {...register('name', { required: 'Name is required' })} />
        <Input label="Phone Number" required error={errors.phone?.message} {...register('phone', { required: 'Phone is required' })} />
        <Input label="Email Address" type="email" {...register('email')} />
        <Select label="Membership Type" options={MEMBERSHIP_OPTIONS} required {...register('membershipType')} />
        <Input label="Address" {...register('address')} />
        <Input label="Ward / Area" placeholder="e.g. Ward 10" {...register('ward')} />
        <Select label="Gotra" options={GOTRA_OPTIONS} {...register('gotra')} />
        <Input label="Occupation" {...register('occupation')} />
        <Input label="Spouse Name" {...register('spouseName')} className="md:col-span-2" />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} className="flex-1 justify-center">Cancel</Button>
        <Button type="submit" loading={loading} className="flex-1 justify-center">
          {member ? 'Update Member' : 'Register Member'}
        </Button>
      </div>
    </form>
  );
}
