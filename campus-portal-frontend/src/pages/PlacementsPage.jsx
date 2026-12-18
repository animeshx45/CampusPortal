import { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  CalendarDays,
  ExternalLink,
  GraduationCap,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { companiesApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  checkStudentEligibility,
  createEmptyTPcell,
  ROLES,
  toBackendDateTime,
  toInputDateTime,
} from '../models/entities';
import Badge from '../components/common/Badge';
import ConfirmModal from '../components/common/ConfirmModal';
import Modal from '../components/common/Modal';
import { CardGridSkeleton, EmptyState } from '../components/common/Skeletons';

export default function PlacementsPage() {
  const { user, hasRole } = useAuth();
  const toast = useToast();
  // Contollers.java: POST/PUT require TNP; DELETE allows TNP or ADMIN
  const canCreateOrEdit = hasRole(ROLES.TNP);
  const canDelete = hasRole(ROLES.TNP, ROLES.ADMIN);

  const [companies, setCompanies] = useState([]);
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createEmptyTPcell());
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedDrive, setSelectedDrive] = useState(null);

  const loadCompanies = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await companiesApi.getAll();
      setCompanies(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError('Unable to load placement drives right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...createEmptyTPcell(),
      postedBy: { email: user?.email || '' },
    });
    setModalOpen(true);
  };

  const openEditModal = (comp) => {
    setEditingId(comp.id);
    setForm({
      id: comp.id,
      companyName: comp.companyName || '',
      jobRole: comp.jobRole || '',
      packageLpa: comp.packageLpa ?? '',
      minCgpa: comp.minCgpa ?? '',
      allowedBranches: comp.allowedBranches || '',
      deadline: toInputDateTime(comp.deadline),
      applyLink: comp.applyLink || '',
      companyPosterUrl: comp.companyPosterUrl || '',
      postedBy: { email: comp.postedBy?.email || user?.email || '' },
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      companyName: form.companyName,
      jobRole: form.jobRole,
      packageLpa: form.packageLpa !== '' ? Number(form.packageLpa) : null,
      minCgpa: form.minCgpa !== '' ? Number(form.minCgpa) : null,
      allowedBranches: form.allowedBranches,
      deadline: toBackendDateTime(form.deadline),
      applyLink: form.applyLink,
      companyPosterUrl: form.companyPosterUrl || null,
      postedBy: { email: form.postedBy?.email || user?.email },
    };

    try {
      if (editingId) {
        await companiesApi.update(editingId, payload);
      } else {
        await companiesApi.create(payload);
      }
      setModalOpen(false);
      toast.success(editingId ? 'Placement drive updated.' : 'Placement drive posted.');
      await loadCompanies();
    } catch (err) {
      setError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'Failed to save placement drive.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeleting(true);
    try {
      await companiesApi.remove(confirmDeleteId);
      setCompanies((prev) => prev.filter((c) => c.id !== confirmDeleteId));
      toast.success('Placement drive deleted.');
      setConfirmDeleteId(null);
    } catch {
      setError('Failed to delete placement drive.');
    } finally {
      setDeleting(false);
    }
  };

  const visibleCompanies = companies.filter((comp) => {
    if (onlyEligible && user?.role === ROLES.STUDENT) {
      return checkStudentEligibility(comp, user).eligible;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[18.5px] font-semibold text-slate-900">Placement Drives</h1>
          <p className="text-[12.5px] text-slate-500 mt-0.5">
            Centralized campus recruitment opportunities, packages, and CGPA cutoffs.
          </p>
        </div>
        {canCreateOrEdit && (
          <button type="button" onClick={openCreateModal} className="syncra-btn-primary">
            <Plus className="w-3.5 h-3.5" />
            Add Company Drive
          </button>
        )}
      </div>

      {/* Student Eligibility Segmented Tab Bar */}
      {user?.role === ROLES.STUDENT && (
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/10">
          <button
            type="button"
            onClick={() => setOnlyEligible(false)}
            className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-all cursor-pointer ${
              !onlyEligible
                ? 'bg-white text-zinc-950 border border-zinc-200/80 shadow-xs dark:bg-[#18181C] dark:text-white dark:border-white/10 font-semibold'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white border border-transparent'
            }`}
          >
            All Drives
          </button>
          <button
            type="button"
            onClick={() => setOnlyEligible(true)}
            className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-all cursor-pointer ${
              onlyEligible
                ? 'bg-white text-zinc-950 border border-zinc-200/80 shadow-xs dark:bg-[#18181C] dark:text-white dark:border-white/10 font-semibold'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white border border-transparent'
            }`}
          >
            Eligible for Me
          </button>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Placement Cards Grid */}
      {loading ? (
        <CardGridSkeleton count={4} />
      ) : visibleCompanies.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No placement drives found"
          description={
            onlyEligible
              ? 'No active drives match your current branch and CGPA filter.'
              : 'New placement drives posted by the T&P Cell will appear here.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleCompanies.map((comp) => {
            const { eligible, reasons } = checkStudentEligibility(comp, user);
            return (
              <div
                key={comp.id}
                onClick={() => setSelectedDrive(comp)}
                className="syncra-card syncra-card-hover group overflow-hidden flex flex-col cursor-pointer"
              >
                {comp.companyPosterUrl ? (
                  <div className="overflow-hidden border-b border-slate-100 bg-slate-100">
                    <img
                      src={comp.companyPosterUrl}
                      alt={`${comp.companyName} poster`}
                      className="w-full h-[104px] object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="w-full h-13 bg-gradient-to-r from-zinc-100 to-zinc-50 dark:from-[#111113] dark:to-[#0B0B0D] border-b border-slate-100 flex items-center justify-between px-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6.5 h-6.5 rounded-md bg-white dark:bg-[#0B0B0D] border border-slate-200 text-slate-700 flex items-center justify-center">
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <Badge tone="teal">
                        {comp.packageLpa ? `${comp.packageLpa} LPA` : 'CTC TBA'}
                      </Badge>
                    </div>
                    {user?.role === ROLES.STUDENT && (
                      <Badge tone={eligible ? 'green' : 'red'}>
                        {eligible ? 'Eligible' : 'Not Eligible'}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="p-3.5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[13.5px] font-semibold text-slate-900 leading-snug truncate">
                        {comp.companyName}
                      </h3>
                      <p className="text-[12px] text-slate-600 mt-0.5 flex items-center gap-1.5">
                        <Briefcase className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{comp.jobRole}</span>
                      </p>
                    </div>
                    {comp.companyPosterUrl && (
                      <Badge tone="teal">
                        {comp.packageLpa ? `${comp.packageLpa} LPA` : 'CTC TBA'}
                      </Badge>
                    )}
                  </div>

                  {comp.companyPosterUrl && user?.role === ROLES.STUDENT && (
                    <div className="mt-2">
                      <Badge tone={eligible ? 'green' : 'red'}>
                        {eligible ? 'Eligible' : 'Not Eligible'}
                      </Badge>
                    </div>
                  )}

                  <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1 text-[11.5px] text-slate-500 flex-1">
                    <div className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        CGPA: <strong className="text-slate-700">{comp.minCgpa ?? 'None'}</strong>
                        {' • '}
                        {comp.allowedBranches || 'All'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {comp.deadline ? new Date(comp.deadline).toLocaleDateString() : 'Open'}
                      </span>
                    </div>
                    {user?.role === ROLES.STUDENT && !eligible && reasons.length > 0 && (
                      <p className="text-[11px] text-rose-600 pt-0.5 line-clamp-1">{reasons[0]}</p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-1.5">
                    {comp.applyLink ? (
                      <a
                        href={comp.applyLink}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="syncra-btn-primary flex-1 text-[12px] h-8"
                      >
                        Apply
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[11.5px] text-slate-400">Apply link TBA</span>
                    )}

                    {(canCreateOrEdit || canDelete) && (
                      <div className="flex items-center gap-1">
                        {canCreateOrEdit && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(comp);
                            }}
                            className="syncra-btn-ghost px-2 h-8"
                            title="Edit drive"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(comp.id);
                            }}
                            className="syncra-btn-ghost px-2 h-8 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Delete drive"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Placement Drive Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Placement Drive' : 'Post New Placement Drive'}
        subtitle="Create or update placement drive details"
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
                placeholder="Google"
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
                type="number"
                step="0.1"
                required
                value={form.packageLpa}
                onChange={(e) => setForm({ ...form, packageLpa: e.target.value })}
                placeholder="18.5"
                className="syncra-input"
              />
            </div>
            <div>
              <label className="syncra-field-label">Minimum CGPA</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                required
                value={form.minCgpa}
                onChange={(e) => setForm({ ...form, minCgpa: e.target.value })}
                placeholder="7.5"
                className="syncra-input"
              />
            </div>
          </div>

          <div>
            <label className="syncra-field-label">Allowed Branches (Comma-separated)</label>
            <input
              type="text"
              required
              value={form.allowedBranches}
              onChange={(e) => setForm({ ...form, allowedBranches: e.target.value })}
              placeholder="CSE, IT, ECE"
              className="syncra-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="syncra-field-label">Application Deadline</label>
              <input
                type="datetime-local"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="syncra-input"
              />
            </div>
            <div>
              <label className="syncra-field-label">Apply Link</label>
              <input
                type="url"
                required
                value={form.applyLink}
                onChange={(e) => setForm({ ...form, applyLink: e.target.value })}
                placeholder="https://careers.company.com/apply"
                className="syncra-input"
              />
            </div>
          </div>

          <div>
            <label className="syncra-field-label">Company Logo / Poster URL</label>
            <input
              type="url"
              value={form.companyPosterUrl}
              onChange={(e) => setForm({ ...form, companyPosterUrl: e.target.value })}
              placeholder="https://example.com/company-poster.jpg"
              className="syncra-input"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="syncra-btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="syncra-btn-primary">
              {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Post Drive'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete placement drive?"
        message="This will remove the recruitment drive listing for all students."
      />

      {/* Placement Drive Details Modal */}
      <Modal
        isOpen={Boolean(selectedDrive)}
        onClose={() => setSelectedDrive(null)}
        title={selectedDrive?.companyName || 'Placement Drive'}
        subtitle={selectedDrive?.jobRole || 'Recruitment Drive'}
        maxWidth="max-w-lg"
        closeOnBackdropClick
      >
        {selectedDrive && (() => {
          const { eligible, reasons } = checkStudentEligibility(selectedDrive, user);
          return (
            <div className="space-y-4">
              {selectedDrive.companyPosterUrl && (
                <div className="relative rounded-xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-[#111113]">
                  <img
                    src={selectedDrive.companyPosterUrl}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-25 dark:opacity-30 pointer-events-none"
                  />
                  <img
                    src={selectedDrive.companyPosterUrl}
                    alt={`${selectedDrive.companyName} poster`}
                    className="relative w-full max-h-64 object-contain mx-auto"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="teal">
                  {selectedDrive.packageLpa ? `${selectedDrive.packageLpa} LPA` : 'CTC TBA'}
                </Badge>
                {user?.role === ROLES.STUDENT && (
                  <Badge tone={eligible ? 'green' : 'red'}>
                    {eligible ? 'Eligible' : 'Not Eligible'}
                  </Badge>
                )}
              </div>

              {user?.role === ROLES.STUDENT && !eligible && reasons.length > 0 && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[12px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
                  {reasons.join(' • ')}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-3 flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                    <Briefcase className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Job Role
                    </p>
                    <p className="text-[12.5px] font-medium text-zinc-950 dark:text-white mt-0.5">
                      {selectedDrive.jobRole || 'Role TBA'}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-3 flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Min CGPA
                    </p>
                    <p className="text-[12.5px] font-medium text-zinc-950 dark:text-white mt-0.5">
                      {selectedDrive.minCgpa ?? 'No minimum'}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-3 flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                    <Building2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Allowed Branches
                    </p>
                    <p className="text-[12.5px] font-medium text-zinc-950 dark:text-white mt-0.5">
                      {selectedDrive.allowedBranches || 'All Branches'}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-3 flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                    <CalendarDays className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Deadline
                    </p>
                    <p className="text-[12.5px] font-medium text-zinc-950 dark:text-white mt-0.5">
                      {selectedDrive.deadline
                        ? new Date(selectedDrive.deadline).toLocaleString()
                        : 'Open'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3.5 border-t border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedDrive(null)}
                  className="syncra-btn-ghost"
                >
                  Close
                </button>
                {selectedDrive.applyLink && (
                  <a
                    href={selectedDrive.applyLink}
                    target="_blank"
                    rel="noreferrer"
                    className="syncra-btn-primary inline-flex items-center gap-1.5"
                  >
                    Apply Now
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
