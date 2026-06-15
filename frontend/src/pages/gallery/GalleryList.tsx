import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { galleryApi } from '../../api/gallery.api';
import { GalleryImage } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { useAuth } from '../../context/AuthContext';
import { useForm } from 'react-hook-form';
import { cn } from '../../utils/cn';
import toast from 'react-hot-toast';

export function GalleryPage() {
  const { hasRole } = useAuth();
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [albums, setAlbums] = useState<string[]>([]);
  const [activeAlbum, setActiveAlbum] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchImages = useCallback(() => {
    setLoading(true);
    galleryApi.list(activeAlbum || undefined)
      .then((r) => { setImages(r.data.data.images); setAlbums(r.data.data.albums as string[]); })
      .finally(() => setLoading(false));
  }, [activeAlbum]);

  useEffect(() => { fetchImages(); }, [fetchImages]);

  const { register, handleSubmit, reset } = useForm<Partial<GalleryImage>>();

  const onSubmit = async (data: Partial<GalleryImage>) => {
    await galleryApi.add(data);
    toast.success('Image added');
    setModalOpen(false); reset(); fetchImages();
  };

  const albumOptions = [{ value: '', label: 'All Albums' }, ...albums.map((a) => ({ value: a, label: a }))];

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setActiveAlbum('')}
              className={cn('px-3 py-1.5 rounded-lg text-sm font-medium transition-colors', !activeAlbum ? 'bg-maroon-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}
            >All</button>
            {albums.map((album) => (
              <button
                key={album}
                onClick={() => setActiveAlbum(album)}
                className={cn('px-3 py-1.5 rounded-lg text-sm font-medium transition-colors', activeAlbum === album ? 'bg-maroon-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}
              >{album}</button>
            ))}
          </div>
          {hasRole('EDITOR') && (
            <Button className="ml-auto" icon={<Plus size={14} />} onClick={() => { reset(); setModalOpen(true); }}>Add Image</Button>
          )}
        </div>

        {loading ? <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-maroon-800 border-t-transparent" /></div>
        : images.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <ImageIcon size={40} className="mb-3" />
            <p>No photos yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {images.map((img) => (
              <div key={img.id} className="relative group rounded-xl overflow-hidden border border-gray-100 bg-gray-50 aspect-square">
                <img src={img.url} alt={img.caption || ''} className="w-full h-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                  {img.caption && <p className="text-white text-xs text-center px-2 line-clamp-2">{img.caption}</p>}
                  {hasRole('EDITOR') && (
                    <button onClick={() => setDeleteId(img.id)} className="p-1.5 bg-red-600 rounded-lg text-white hover:bg-red-700">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                {img.album && (
                  <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">{img.album}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Photo" size="sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Image URL" required placeholder="https://..." {...register('url')} />
          <Input label="Caption" {...register('caption')} />
          <Input label="Album Name" placeholder="e.g. Mahotsav 2082" {...register('album')} />
          <div className="flex gap-3">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" className="flex-1 justify-center">Add Photo</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await galleryApi.delete(deleteId!); toast.success('Photo removed'); setDeleteId(null); fetchImages(); }} title="Remove Photo" message="Remove this photo from the gallery?" />
    </div>
  );
}
