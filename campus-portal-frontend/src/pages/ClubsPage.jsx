import { useEffect, useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import { clubsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CLUB_CATEGORIES, createEmptyClub, ROLES } from '../models/entities';
import Badge from '../components/common/Badge';
import ConfirmModal from '../components/common/ConfirmModal';
import Modal from '../components/common/Modal';
import { CardGridSkeleton, EmptyState } from '../components/common/Skeletons';

export default function ClubsPage() {
  const { hasRole } = useAuth();
  const toast = useToast();
  // Contollers.java L39 restricts POST /api/clubs to ADMIN
  const canAddClub = hasRole(ROLES.ADMIN);

  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(createEmptyClub());
  const [submitting, setSubmitting] = useState(false);
  const [confirmClub, setConfirmClub] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadClubs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await clubsApi.getAll();
      setClubs(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError('Unable to load clubs right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClubs();
  }, []);

  const handleCreateClub = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await clubsApi.create({
        name: form.name,
        description: form.description,
        category: form.category,
        coordinatorId: form.coordinatorId ? Number(form.coordinatorId) : null,
      });
      setModalOpen(false);
      setForm(createEmptyClub());
      toast.success('Club created.');
      await loadClubs();
    } catch {
      setError('Failed to create club. Ensure club name is unique and you are signed in as ADMIN.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmClub) return;
    setError('');
    setDeleting(true);
    try {
      await clubsApi.remove(confirmClub);
      setClubs((prev) => prev.filter((item) => item.id !== confirmClub.id));
      toast.success(`Deleted "${confirmClub.name}".`);
      setConfirmClub(null);
    } catch (err) {
      const data = err.response?.data;
      setError(
        (typeof data === 'string' && data) ||
          data?.message ||
          (data?.error ? `${err.response.status}: ${data.error}` : '') ||
          'Failed to delete club.'
      );
      setConfirmClub(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[18.5px] font-semibold text-slate-900">Campus Clubs</h1>
          <p className="text-[12.5px] text-slate-500 mt-0.5">
            Official student clubs and societies hosting events across campus.
          </p>
        </div>
        {canAddClub && (
          <button type="button" onClick={() => setModalOpen(true)} className="syncra-btn-primary">
            <Plus className="w-3.5 h-3.5" />
            Add Club
          </button>
        )}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <CardGridSkeleton count={3} columns="md:grid-cols-2 lg:grid-cols-3" />
      ) : clubs.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clubs found"
          description={
            canAddClub
              ? 'Click "Add Club" to register the first student organization.'
              : 'Registered campus clubs will appear here.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clubs.map((club) => (
            <div key={club.id} className="syncra-card syncra-card-hover p-4 sm:p-4.5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="w-8.5 h-8.5 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <Badge tone="blue">{club.category || 'Club'}</Badge>
                </div>

                <h3 className="text-[14px] font-semibold text-slate-900 mt-2.5">{club.name}</h3>
                <p className="text-[12.5px] text-slate-600 mt-1">
                  {club.description || 'Student-led campus organization.'}
                </p>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11.5px] text-slate-500">
                <div className="flex items-center gap-3">
                  <span>Club ID: #{club.id}</span>
                  {club.coordinatorId && <span>Coordinator ID: {club.coordinatorId}</span>}
                </div>
                {canAddClub && (
                  <button
                    type="button"
                    onClick={() => setConfirmClub(club)}
                    className="syncra-btn-ghost h-8 px-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Delete club"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin Add Club Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register New Club"
        subtitle="Add a new campus club or student organization"
      >
        <form onSubmit={handleCreateClub} className="space-y-4">
          <div>
            <label className="syncra-field-label">Club Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Coding & AI Society"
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
                {CLUB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="syncra-field-label">Coordinator ID (Optional)</label>
              <input
                type="number"
                value={form.coordinatorId}
                onChange={(e) => setForm({ ...form, coordinatorId: e.target.value })}
                placeholder="e.g. 101"
                className="syncra-input"
              />
            </div>
          </div>

          <div>
            <label className="syncra-field-label">Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief overview of club activities..."
              className="syncra-textarea"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="syncra-btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="syncra-btn-primary">
              {submitting ? 'Creating...' : 'Create Club'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(confirmClub)}
        onClose={() => setConfirmClub(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete club?"
        message={`This will permanently remove "${confirmClub?.name || 'this club'}" from CampusPortal.`}
      />
    </div>
  );
}

