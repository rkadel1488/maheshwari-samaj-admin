import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Edit2, Calendar, MapPin } from 'lucide-react';
import { eventsApi } from '../../api/events.api';
import { Event } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export function EventsPage() {
  const { hasRole } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<Event | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchEvents = useCallback(() => {
    setLoading(true);
    eventsApi.list().then((r) => setEvents(r.data.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const { register, handleSubmit, reset } = useForm<Partial<Event>>();

  const openEdit = (event: Event) => {
    setEditEvent(event);
    reset({ title: event.title, description: event.description, date: event.date?.slice(0, 16), venue: event.venue, time: event.time, category: event.category });
    setModalOpen(true);
  };

  const onSubmit = async (data: Partial<Event>) => {
    if (editEvent) { await eventsApi.update(editEvent.id, data); toast.success('Event updated'); }
    else { await eventsApi.create(data); toast.success('Event created'); }
    setModalOpen(false); setEditEvent(null); fetchEvents();
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">{events.length} events</p>
          {hasRole('EDITOR') && (
            <Button icon={<Plus size={14} />} onClick={() => { setEditEvent(null); reset({}); setModalOpen(true); }}>Add Event</Button>
          )}
        </div>
        {loading ? <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-maroon-800 border-t-transparent" /></div>
        : <div className="grid gap-3">
          {events.length === 0 && <p className="text-center text-gray-400 py-8">No events found</p>}
          {events.map((event) => (
            <div key={event.id} className="flex items-start gap-4 p-4 border border-gray-100 rounded-xl bg-white hover:shadow-sm transition-shadow">
              <div className="flex-shrink-0 w-14 h-14 bg-maroon-50 rounded-xl flex flex-col items-center justify-center">
                <Calendar size={16} className="text-maroon-800" />
                <span className="text-xs text-maroon-700 font-bold mt-0.5">{new Date(event.date).getDate()}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{event.title}</h3>
                  {event.category && <Badge variant="info">{event.category}</Badge>}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                  <span>{formatDate(event.date)}{event.time ? ` · ${event.time}` : ''}</span>
                  {event.venue && <span className="flex items-center gap-0.5"><MapPin size={11} />{event.venue}</span>}
                </div>
                {event.description && <p className="text-sm text-gray-500 mt-1 line-clamp-1">{event.description}</p>}
              </div>
              {hasRole('EDITOR') && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" icon={<Edit2 size={13} />} onClick={() => openEdit(event)} />
                  <Button variant="ghost" size="sm" icon={<Trash2 size={13} />} onClick={() => setDeleteId(event.id)} />
                </div>
              )}
            </div>
          ))}
        </div>}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editEvent ? 'Edit Event' : 'Add Event'} size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Event Title" required {...register('title')} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Date & Time" type="datetime-local" required {...register('date')} />
            <Input label="Venue" {...register('venue')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Time Display" placeholder="e.g. 10:00 AM" {...register('time')} />
            <Input label="Category" placeholder="e.g. Cultural" {...register('category')} />
          </div>
          <Textarea label="Description" rows={3} {...register('description')} />
          <div className="flex gap-3">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" className="flex-1 justify-center">{editEvent ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await eventsApi.delete(deleteId!); toast.success('Event deleted'); setDeleteId(null); fetchEvents(); }} title="Delete Event" message="Delete this event?" />
    </div>
  );
}
