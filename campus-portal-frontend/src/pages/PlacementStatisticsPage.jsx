import { useEffect, useState } from 'react';
import { BarChart3, Pencil, Plus, Trash2 } from 'lucide-react';
import { companiesApi, placementStatsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createEmptyPlacementStat, ROLES } from '../models/entities';
import ConfirmModal from '../components/common/ConfirmModal';
import Modal from '../components/common/Modal';
import { EmptyState, ListRowsSkeleton } from '../components/common/Skeletons';
import PlacementAnalyticsCharts from '../components/placements/PlacementAnalyticsCharts';

export default function PlacementStatisticsPage() {
  const { hasRole } = useAuth();
  const toast = useToast();
  const canManage = hasRole(ROLES.TNP, ROLES.ADMIN);

  const [stats, setStats] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createEmptyPlacementStat());
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, companiesRes] = await Promise.allSettled([
        placementStatsApi.getAll(),
        companiesApi.getAll(),
      ]);
      if (statsRes.status === 'fulfilled') {
        setStats(Array.isArray(statsRes.value.data) ? statsRes.value.data : []);
      } else {
        setError('Unable to load placement statistics right now. Please try again later.');
      }
      if (companiesRes.status === 'fulfilled') {
        setCompanies(Array.isArray(companiesRes.value.data) ? companiesRes.value.data : []);
      }
    } catch {
      setError('Unable to load placement statistics right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(createEmptyPlacementStat());
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      id: item.id,
      companyName: item.companyName || '',
      jobRole: item.jobRole || '',
      packageLpa: item.packageLpa ?? '',
      studentsSelected: item.studentsSelected ?? '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      packageLpa: String(form.packageLpa).trim(),
      studentsSelected: String(form.studentsSelected).trim(),
    };

    try {
      if (editingId) {
        await placementStatsApi.update(editingId, payload);
      } else {
        await placementStatsApi.create(payload);
      }
      setModalOpen(false);
      toast.success(editingId ? 'Statistic updated.' : 'Statistic added.');
      await loadStats();
    } catch (err) {
      setError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'Failed to save placement statistic.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setError('');
    setDeleting(true);
    try {
      await placementStatsApi.remove(confirmDeleteId);
      setStats((prev) => prev.filter((s) => s.id !== confirmDeleteId));
      toast.success('Placement statistic deleted.');
      setConfirmDeleteId(null);
    } catch {
      setError('Failed to delete placement statistic.');
    } finally {
      setDeleting(false);
    }
  };

  // Summary metrics
  const totalPlaced = stats.reduce((sum, item) => {
    const count = parseInt(item.studentsSelected, 10);
    return sum + (Number.isFinite(count) && count > 0 ? count : 0);
  }, 0);

  const validPackages = stats
    .map((s) => parseFloat(s.packageLpa))
    .filter((n) => Number.isFinite(n) && n > 0);

  const highestPackage = validPackages.length > 0 ? Math.max(...validPackages) : 0;
  const averagePackage =
    validPackages.length > 0
      ? (validPackages.reduce((sum, val) => sum + val, 0) / validPackages.length).toFixed(2)
      : '0.00';

  return (
    <div className="space-y-4">
      {/* Main Floating Table Container */}
      <div className="syncra-card p-5 space-y-4">
        {/* Top Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-[19px] font-bold tracking-tight text-slate-900">
              Placement Statistics
            </h1>
            <span className="text-[12.5px] font-medium tabular-nums text-slate-400">
              {loading ? '...' : `${stats.length} companies • ${totalPlaced} placed`}
            </span>
          </div>

          {canManage && (
            <button type="button" onClick={openCreateModal} className="syncra-btn-primary">
              <Plus className="w-3.5 h-3.5" />
              Add Statistics
            </button>
          )}
        </div>

        {/* Summary Strip on Top */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
          <div className="px-3.5 py-2.5 rounded-lg bg-zinc-100 dark:bg-[#111113] border border-zinc-200/70 dark:border-white/[0.08]">
            <p className="text-slate-500">Total Final Placed</p>
            <p className="text-[15px] font-bold tabular-nums text-slate-900 mt-0.5">
              {loading ? '—' : `${totalPlaced} students`}
            </p>
          </div>
          <div className="px-3.5 py-2.5 rounded-lg bg-zinc-100 dark:bg-[#111113] border border-zinc-200/70 dark:border-white/[0.08]">
            <p className="text-slate-500">Recruiters</p>
            <p className="text-[15px] font-bold tabular-nums text-slate-900 mt-0.5">
              {loading ? '—' : `${stats.length} companies`}
            </p>
          </div>
          <div className="px-3.5 py-2.5 rounded-lg bg-zinc-100 dark:bg-[#111113] border border-zinc-200/70 dark:border-white/[0.08]">
            <p className="text-slate-500">Highest Package</p>
            <p className="text-[15px] font-bold tabular-nums text-slate-900 mt-0.5">
              {loading ? '—' : `${highestPackage} LPA`}
            </p>
          </div>
          <div className="px-3.5 py-2.5 rounded-lg bg-zinc-100 dark:bg-[#111113] border border-zinc-200/70 dark:border-white/[0.08]">
            <p className="text-slate-500">Average Package</p>
            <p className="text-[15px] font-bold tabular-nums text-slate-900 mt-0.5">
              {loading ? '—' : `${averagePackage} LPA`}
            </p>
          </div>
        </div>

        {!loading && stats.length > 0 && (
          <PlacementAnalyticsCharts
            stats={stats}
            companies={companies}
            averagePackage={averagePackage}
            highestPackage={highestPackage}
          />
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Raw Floating Card-Row Table (No Tier, No Filters) */}
        {loading ? (
          <ListRowsSkeleton count={5} />
        ) : stats.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No placement statistics recorded yet"
            description="Official company-wise hiring statistics will appear here once added."
            action={
              canManage ? (
                <button type="button" onClick={openCreateModal} className="syncra-btn-primary">
                  <Plus className="w-4 h-4" />
                  Add First Statistic
                </button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-separate border-spacing-y-2.5">
              <thead>
                <tr className="text-[11.5px] font-medium text-slate-400 dark:text-neutral-500">
                  <th className="px-4 pb-1 font-medium">Company</th>
                  <th className="px-4 pb-1 font-medium">Job Role</th>
                  <th className="px-4 pb-1 font-medium">Package</th>
                  <th className="px-4 pb-1 font-medium">Students Selected</th>
                  {canManage && <th className="px-4 pb-1 font-medium text-right">Actions</th>}
                </tr>
              </thead>

              <tbody>
                {stats.map((item) => (
                  <tr
                    key={item.id}
                    className="bg-zinc-100/80 dark:bg-[#111113] hover:bg-zinc-200/70 dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <td className="px-4 py-3 rounded-l-lg text-[13px] font-semibold text-slate-900">
                      {item.companyName}
                    </td>

                    <td className="px-4 py-3 text-[12.5px] text-slate-600">{item.jobRole}</td>

                    <td className="px-4 py-3 text-[12.5px] font-semibold tabular-nums text-slate-900">
                      {item.packageLpa ? `${item.packageLpa} LPA` : 'TBA'}
                    </td>

                    <td
                      className={`px-4 py-3 text-[12.5px] font-medium tabular-nums text-slate-700 ${
                        !canManage ? 'rounded-r-lg' : ''
                      }`}
                    >
                      {item.studentsSelected || '0'} students
                    </td>

                    {canManage && (
                      <td className="px-4 py-3 rounded-r-lg text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="syncra-btn-ghost h-8 px-2.5"
                            title="Edit statistic"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="syncra-btn-ghost h-8 px-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Delete statistic"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Placement Statistic Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Placement Statistic' : 'Add Placement Statistic'}
        subtitle="Add or update company placement statistics"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="syncra-field-label">Company Name</label>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="Microsoft"
                className="syncra-input"
              />
            </div>
            <div>
              <label className="syncra-field-label">Job Role</label>
              <input
                type="text"
                required
                value={form.jobRole}
                onChange={(e) => setForm({ ...form, jobRole: e.target.value })}
                placeholder="Software Engineer"
                className="syncra-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="syncra-field-label">Package (LPA)</label>
              <input
                type="text"
                required
                value={form.packageLpa}
                onChange={(e) => setForm({ ...form, packageLpa: e.target.value })}
                placeholder="18.5"
                className="syncra-input"
              />
            </div>
            <div>
              <label className="syncra-field-label">Students Selected</label>
              <input
                type="number"
                min="0"
                required
                value={form.studentsSelected}
                onChange={(e) => setForm({ ...form, studentsSelected: e.target.value })}
                placeholder="12"
                className="syncra-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="syncra-btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="syncra-btn-primary">
              {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Add Statistic'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete statistic?"
        message="This will remove the company hiring statistic record."
      />
    </div>
  );
}
