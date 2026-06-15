import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Job } from '../../types';
import { jobsApi } from '../../api/jobs.api';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

interface Props { job?: Job | null; onSuccess: () => void; onCancel: () => void; }

const EMPLOYMENT_OPTIONS = [
  { value: 'Full-time', label: 'Full-time' },
  { value: 'Part-time', label: 'Part-time' },
  { value: 'Contract', label: 'Contract' },
  { value: 'Internship', label: 'Internship' },
];

type FormData = Omit<Job, 'id' | 'createdAt' | 'status' | '_count'>;

export function JobForm({ job, onSuccess, onCancel }: Props) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    defaultValues: job ? {
      title: job.title, company: job.company, location: job.location,
      description: job.description, salaryRange: job.salaryRange || '',
      employmentType: job.employmentType, contactDetails: job.contactDetails,
      deadline: job.deadline.slice(0, 16), category: job.category || '',
    } : {},
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      if (job) { await jobsApi.update(job.id, data); toast.success('Job updated'); }
      else { await jobsApi.create(data); toast.success('Job posted successfully'); }
      onSuccess();
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Job Title" required {...register('title', { required: true })} error={errors.title && 'Required'} />
        <Input label="Company / Organization" required {...register('company', { required: true })} error={errors.company && 'Required'} />
        <Input label="Location" required {...register('location', { required: true })} />
        <Select label="Employment Type" options={EMPLOYMENT_OPTIONS} required {...register('employmentType')} />
        <Input label="Salary Range" placeholder="e.g. NPR 20,000 - 30,000" {...register('salaryRange')} />
        <Input label="Category" placeholder="e.g. IT, Healthcare, Business" {...register('category')} />
        <Input label="Application Deadline" type="datetime-local" required {...register('deadline', { required: true })} />
        <Input label="Contact Details" required {...register('contactDetails', { required: true })} />
      </div>
      <Textarea label="Job Description" required rows={5} {...register('description', { required: true })} error={errors.description && 'Required'} />
      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onCancel} className="flex-1 justify-center">Cancel</Button>
        <Button type="submit" loading={loading} className="flex-1 justify-center">{job ? 'Update Job' : 'Post Job'}</Button>
      </div>
    </form>
  );
}
