import { useEffect, useState } from 'react';
import { CalendarDays, ExternalLink, MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { clubsApi, eventsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  createEmptyEvent,
  EVENT_CATEGORIES,
  ROLES,
  toBackendDateTime,
  toInputDateTime,
} from '../models/entities';
import Badge from '../components/common/Badge';
import ConfirmModal from '../components/common/ConfirmModal';
import Modal from '../components/common/Modal';
import { CardGridSkeleton, EmptyState } from '../components/common/Skeletons';

export default function EventsPage() {
  const { hasRole } = useAuth();
  const toast = useToast();
  const canManage = hasRole(ROLES.CLUB_COORDINATOR, ROLES.ADMIN);

  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createEmptyEvent());
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const fetchEvents = async (category) => {
    setLoading(true);
    setError('');
    try {
      const res =
        category === 'ALL'
          ? await eventsApi.getAll()
          : await eventsApi.getByCategory(category);
      setEvents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'Unable to load events right now. Please try again.'
      );
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    clubsApi
      .getAll()
      .then((res) => setClubs(Array.isArray(res.data) ? res.data : []))
      .catch(() => setClubs([]));
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...createEmptyEvent(),
      club: { id: clubs[0]?.id || '' },
    });
    setModalOpen(true);
  };

  const openEditModal = (ev) => {
    setEditingId(ev.id);
    setForm({
      id: ev.id,
      name: ev.name || '',
      description: ev.description || '',
      category: ev.category || 'Workshop',
      venue: ev.venue || '',
      eventDate: toInputDateTime(ev.eventDate),
      posterUrl: ev.posterUrl || '',
      registrationLink: ev.registrationLink || '',
      club: { id: ev.club?.id || '' },
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      venue: form.venue,
      eventDate: toBackendDateTime(form.eventDate),
      posterUrl: form.posterUrl,
      registrationLink: form.registrationLink,
      club: { id: Number(form.club.id) },
    };

    try {
      if (editingId) {
        await eventsApi.update(editingId, { ...payload, id: editingId });
      } else {
        await eventsApi.create(payload);
      }
      setModalOpen(false);
      toast.success(editingId ? 'Event updated.' : 'Event created.');
      await fetchEvents(selectedCategory);
    } catch (err) {
      setError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'Failed to save event. Make sure a valid Club is selected.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeleting(true);
    try {
      await eventsApi.remove(confirmDeleteId);
      setEvents((prev) => prev.filter((item) => item.id !== confirmDeleteId));
      toast.success('Event deleted.');
      setConfirmDeleteId(null);
    } catch {
      setError('Failed to delete event.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[18.5px] font-semibold text-slate-900">Campus Events</h1>
          <p className="text-[12.5px] text-slate-500 mt-0.5">
            Discover workshops, hackathons, seminars, and club activities.
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={openCreateModal} className="syncra-btn-primary">
            <Plus className="w-3.5 h-3.5" />
            Add Event
          </button>
        )}
      </div>

      {/* Category Segmented Tab Bar */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/10">
        {['ALL', ...EVENT_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-white text-zinc-950 border border-zinc-200/80 shadow-xs dark:bg-[#18181C] dark:text-white dark:border-white/10 font-semibold'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white border border-transparent'
            }`}
          >
            {cat === 'ALL' ? 'All Events' : cat}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-[12.5px] text-amber-800 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-300">
          {error}
        </div>
      )}

      {/* Event Cards Grid */}
      {loading ? (
        <CardGridSkeleton count={4} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No events found"
          description="No campus events match the selected category right now."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {events.map((ev) => (
            <div
              key={ev.id}
              onClick={() => setSelectedEvent(ev)}
              className="syncra-card syncra-card-hover group overflow-hidden flex flex-col cursor-pointer"
            >
              {ev.posterUrl ? (
                <div className="overflow-hidden border-b border-slate-100 bg-slate-100">
                  <img
                    src={ev.posterUrl}
                    alt={ev.name}
                    className="w-full h-[104px] object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
              ) : (
                <div className="w-full h-13 bg-gradient-to-r from-zinc-100 to-zinc-50 dark:from-[#111113] dark:to-[#0B0B0D] border-b border-slate-100 flex items-center justify-between px-3.5">
                  <Badge tone="teal">{ev.category || 'Event'}</Badge>
                  <span className="text-[11px] text-slate-500 font-medium truncate max-w-[105px]">
                    {ev.club?.name || 'Campus Club'}
                  </span>
                </div>
              )}

              <div className="p-3.5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[13.5px] font-semibold text-slate-900 leading-snug line-clamp-1">
                    {ev.name}
                  </h3>
                  {ev.posterUrl && <Badge tone="teal">{ev.category}</Badge>}
                </div>

                <p className="text-[12px] text-slate-600 mt-1 line-clamp-2 flex-1">
                  {ev.description || 'No description provided.'}
                </p>

                <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1 text-[11.5px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {ev.eventDate ? new Date(ev.eventDate).toLocaleString() : 'Date TBA'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{ev.venue || 'Venue TBA'}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-1.5">
                  {ev.registrationLink ? (
                    <a
                      href={ev.registrationLink}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="syncra-btn-primary flex-1 text-[12px] h-8"
                    >
                      Register
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[11.5px] text-slate-400">Open entry</span>
                  )}

                  {canManage && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(ev);
                        }}
                        className="syncra-btn-ghost px-2 h-8"
                        title="Edit event"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(ev.id);
                        }}
                        className="syncra-btn-ghost px-2 h-8 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Event Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Update Event' : 'Create New Event'}
        subtitle="Create or update campus event details"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="syncra-field-label">Event Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="HackCampus 2026"
              className="syncra-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="syncra-field-label">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="syncra-input"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="syncra-field-label">Organizing Club</label>
              <select
                required
                value={form.club.id}
                onChange={(e) => setForm({ ...form, club: { id: e.target.value } })}
                className="syncra-input"
              >
                <option value="">Select club</option>
                {clubs.map((club) => (
                  <option key={club.id} value={club.id}>
                    {club.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="syncra-field-label">Venue</label>
              <input
                type="text"
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="Main Auditorium"
                className="syncra-input"
              />
            </div>
            <div>
              <label className="syncra-field-label">Event Date &amp; Time</label>
              <input
                type="datetime-local"
                required
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                className="syncra-input"
              />
            </div>
          </div>

          <div>
            <label className="syncra-field-label">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Event highlights, speakers, and eligibility..."
              className="syncra-textarea"
            />
          </div>

          <div>
            <label className="syncra-field-label">Poster Image URL</label>
            <input
              type="url"
              value={form.posterUrl}
              onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
              placeholder="https://example.com/poster.jpg"
              className="syncra-input"
            />
          </div>

          <div>
            <label className="syncra-field-label">Registration Link</label>
            <input
              type="url"
              value={form.registrationLink}
              onChange={(e) => setForm({ ...form, registrationLink: e.target.value })}
              placeholder="https://forms.gle/..."
              className="syncra-input"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="syncra-btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="syncra-btn-primary">
              {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete event?"
        message="This will permanently remove the event from the campus portal."
      />

      {/* Event Details Modal */}
      <Modal
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.name || 'Event Details'}
        subtitle={selectedEvent?.club?.name || 'Campus Event'}
        maxWidth="max-w-lg"
        closeOnBackdropClick
      >
        {selectedEvent && (
          <div className="space-y-4">
            {selectedEvent.posterUrl && (
              <div className="relative rounded-xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-[#111113]">
                <img
                  src={selectedEvent.posterUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-25 dark:opacity-30 pointer-events-none"
                />
                <img
                  src={selectedEvent.posterUrl}
                  alt={selectedEvent.name}
                  className="relative w-full max-h-64 object-contain mx-auto"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="teal">{selectedEvent.category || 'Event'}</Badge>
                {selectedEvent.club?.name && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 text-[11.5px] font-medium text-zinc-700 dark:text-zinc-300">
                    <Users className="w-3 h-3 text-zinc-500 dark:text-zinc-400" />
                    {selectedEvent.club.name}
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/60 dark:bg-white/[0.02] p-3.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                About Event
              </p>
              <p className="text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                {selectedEvent.description || 'No description provided.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-3 flex items-start gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                  <CalendarDays className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Date &amp; Time
                  </p>
                  <p className="text-[12.5px] font-medium text-zinc-950 dark:text-white mt-0.5">
                    {selectedEvent.eventDate
                      ? new Date(selectedEvent.eventDate).toLocaleString()
                      : 'Date TBA'}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-3 flex items-start gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Venue
                  </p>
                  <p className="text-[12.5px] font-medium text-zinc-950 dark:text-white mt-0.5">
                    {selectedEvent.venue || 'Venue TBA'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3.5 border-t border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="syncra-btn-ghost"
              >
                Close
              </button>
              {selectedEvent.registrationLink && (
                <a
                  href={selectedEvent.registrationLink}
                  target="_blank"
                  rel="noreferrer"
                  className="syncra-btn-primary inline-flex items-center gap-1.5"
                >
                  Register Now
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

