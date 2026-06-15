import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { contentApi } from '../../api/content.api';
import { usePolling } from '../../hooks/usePolling';
import { CommunityPost } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, StatusBadge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const TYPE_OPTIONS = [{ value: '', label: 'All Types' }, { value: 'ANNOUNCEMENT', label: 'Announcements' }, { value: 'NEWS', label: 'News' }, { value: 'NOTICE', label: 'Notices' }];
const STATUS_OPTIONS = [{ value: '', label: 'All Status' }, { value: 'DRAFT', label: 'Draft' }, { value: 'PUBLISHED', label: 'Published' }, { value: 'ARCHIVED', label: 'Archived' }];
const POST_TYPE_OPTIONS = [{ value: 'ANNOUNCEMENT', label: 'Announcement' }, { value: 'NEWS', label: 'News' }, { value: 'NOTICE', label: 'Notice' }];
const POST_STATUS_OPTIONS = [{ value: 'DRAFT', label: 'Draft' }, { value: 'PUBLISHED', label: 'Publish Now' }, { value: 'ARCHIVED', label: 'Archived' }];

const TYPE_COLORS: Record<string, 'info' | 'success' | 'warning'> = { ANNOUNCEMENT: 'info', NEWS: 'success', NOTICE: 'warning' };

export function ContentPage() {
  const { hasRole } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editPost, setEditPost] = useState<CommunityPost | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchPosts = useCallback(() => {
    setLoading(true);
    contentApi.list({ ...(type && { type }), ...(status && { status }) })
      .then((r) => setPosts(r.data.data))
      .finally(() => setLoading(false));
  }, [type, status]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);
  usePolling(fetchPosts, 30_000);

  const { register, handleSubmit, reset, setValue } = useForm<Partial<CommunityPost>>({
    defaultValues: { type: 'ANNOUNCEMENT', status: 'DRAFT' },
  });

  const openEdit = (post: CommunityPost) => {
    setEditPost(post);
    reset({ title: post.title, content: post.content, type: post.type, status: post.status });
    setModalOpen(true);
  };

  const onSubmit = async (data: Partial<CommunityPost>) => {
    if (editPost) { await contentApi.update(editPost.id, data); toast.success('Post updated'); }
    else { await contentApi.create(data); toast.success('Post created'); }
    setModalOpen(false); setEditPost(null); fetchPosts();
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Select options={TYPE_OPTIONS} value={type} onChange={(e) => setType(e.target.value)} className="w-40" />
          <Select options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value)} className="w-36" />
          {hasRole('EDITOR') && (
            <Button className="ml-auto" icon={<Plus size={14} />} onClick={() => { setEditPost(null); reset({ type: 'ANNOUNCEMENT', status: 'DRAFT' }); setModalOpen(true); }}>New Post</Button>
          )}
        </div>

        {loading ? <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-maroon-800 border-t-transparent" /></div>
        : <div className="space-y-3">
          {posts.length === 0 && <p className="text-center text-gray-400 py-8">No posts found</p>}
          {posts.map((post) => (
            <div key={post.id} className="border border-gray-100 rounded-xl p-4 bg-white hover:shadow-sm transition-shadow">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Badge variant={TYPE_COLORS[post.type] || 'default'}>{post.type}</Badge>
                    <StatusBadge status={post.status} />
                  </div>
                  <h3 className="font-semibold text-gray-900">{post.title}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{post.content}</p>
                  <p className="text-xs text-gray-400 mt-2">{post.publishedAt ? `Published ${formatDate(post.publishedAt)}` : `Created ${formatDate(post.createdAt)}`}</p>
                </div>
                {hasRole('EDITOR') && (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" icon={<Edit2 size={13} />} onClick={() => openEdit(post)} />
                    <Button variant="ghost" size="sm" icon={<Trash2 size={13} />} onClick={() => setDeleteId(post.id)} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editPost ? 'Edit Post' : 'New Post'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Title" required {...register('title')} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" options={POST_TYPE_OPTIONS} {...register('type')} />
            <Select label="Status" options={POST_STATUS_OPTIONS} {...register('status')} />
          </div>
          <Textarea label="Content" rows={6} required {...register('content')} />
          <div className="flex gap-3">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" className="flex-1 justify-center">{editPost ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await contentApi.delete(deleteId!); toast.success('Post deleted'); setDeleteId(null); fetchPosts(); }} title="Delete Post" message="Delete this post permanently?" />
    </div>
  );
}
