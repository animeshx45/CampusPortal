import { useState } from 'react';
import { Camera, Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BRANCH_OPTIONS, ROLES } from '../models/entities';

/**
 * Profile & Settings page:
 * Single clean card with Avatar, Basic Info, Academic Profile, and Change Password.
 */
export default function ProfileSettingsPage() {
  const { user, updateLocalUser, hasRole } = useAuth();
  const toast = useToast();
  const canEditProfile = hasRole(ROLES.STUDENT);
  const canChangePassword = hasRole(ROLES.STUDENT, ROLES.ADMIN);

  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [branch, setBranch] = useState(user?.branch || '');
  const [cgpa, setCgpa] = useState(user?.cgpa ?? '');
  const [graduationYear, setGraduationYear] = useState(user?.graduation_year ?? '');
  const [role] = useState(user?.role || ROLES.STUDENT);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showRepeat, setShowRepeat] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const profilePhotoUrl = user?.profilePictureUrl || user?.ProfilePictureUrl || '';

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    setFeedback({ type: '', message: '' });
    try {
      const uploadRes = await authApi.uploadProfilePhoto(file);
      const returnedText = typeof uploadRes?.data === 'string' ? uploadRes.data.trim() : '';
      if (returnedText.startsWith('http')) {
        updateLocalUser({ profilePictureUrl: returnedText });
      } else {
        const meRes = await authApi.getMe();
        if (meRes?.data && typeof meRes.data === 'object') {
          updateLocalUser(meRes.data);
        }
      }
      toast.success('Profile photo updated.');
    } catch (err) {
      toast.error(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'Failed to upload profile photo.'
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const displayName = name || email?.split('@')[0] || 'User';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    if (!canEditProfile && !canChangePassword) return;

    if (!canEditProfile && canChangePassword && (!oldPassword || !newPassword)) {
      setFeedback({ type: 'error', message: 'Please enter both your old and new password.' });
      return;
    }

    if (newPassword && !oldPassword) {
      setFeedback({ type: 'error', message: 'Please enter your current (old) password.' });
      return;
    }

    if (newPassword && newPassword !== repeatPassword) {
      setFeedback({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    setSaving(true);
    const updatedProfile = {
      name,
      email,
      branch,
      cgpa: cgpa !== '' ? Number(cgpa) : null,
      graduation_year: graduationYear !== '' ? Number(graduationYear) : null,
      role,
    };

    try {
      if (canEditProfile) {
        const profileRes = await authApi.updateProfile(updatedProfile);
        const savedProfile =
          profileRes?.data && typeof profileRes.data === 'object'
            ? profileRes.data
            : updatedProfile;
        updateLocalUser(savedProfile);
      }

      if (canChangePassword && newPassword) {
        await authApi.changePassword(updatedProfile, oldPassword, newPassword);
        setOldPassword('');
        setNewPassword('');
        setRepeatPassword('');
      }
      const successMsg = canEditProfile
        ? 'Profile updated successfully.'
        : 'Password updated successfully.';
      setFeedback({ type: 'success', message: successMsg });
      toast.success(successMsg);
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'Unable to save changes. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="max-w-[700px] mx-auto space-y-4">
      {feedback.message && (
        <div
          className={`p-3.5 rounded-xl border text-[13px] ${
            feedback.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300'
              : feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300'
              : 'bg-sky-50 border-sky-200 text-sky-800 dark:bg-sky-950/40 dark:border-sky-900 dark:text-sky-300'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Main Profile Card */}
      <div className="syncra-card overflow-hidden">
        <div className="syncra-card-header">General Information</div>

        <div className="p-5 space-y-5">
          {/* Avatar Row (LinkedIn / Instagram style circular profile photo) */}
          <div className="flex items-center gap-4 sm:gap-5">
            <label
              className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full cursor-pointer group shrink-0"
              title="Click to change profile photo"
            >
              <div className="w-full h-full rounded-full overflow-hidden bg-zinc-950 dark:bg-white text-white dark:text-black text-[22px] sm:text-[26px] font-semibold flex items-center justify-center ring-2 ring-zinc-200 dark:ring-white/15 ring-offset-2 ring-offset-white dark:ring-offset-[#0B0B0D]">
                {profilePhotoUrl ? (
                  <img
                    src={profilePhotoUrl}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <span className="absolute inset-0 rounded-full bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-5 h-5" />
              </span>

              <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black border-2 border-white dark:border-[#0B0B0D] shadow-md flex items-center justify-center">
                <Camera className="w-3.5 h-3.5" />
              </span>

              <input
                type="file"
                accept="image/*"
                disabled={uploadingPhoto}
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>

            <div className="min-w-0">
              <p className="text-[16px] font-semibold text-zinc-950 dark:text-white truncate">
                {displayName}
              </p>
              <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                {uploadingPhoto ? 'Uploading photo...' : email || 'CampusPortal Account'}
              </p>
              <p className="text-[11.5px] text-zinc-400 dark:text-zinc-500 mt-1">
                Click photo to update
              </p>
            </div>
          </div>

          {/* BASIC INFO (Visible to all; editable only for STUDENT) */}
          <div className="pt-2 border-t border-slate-100 space-y-4">
            <p className="syncra-section-label">Basic Info</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="syncra-field-label">Full Name</label>
                <input
                  type="text"
                  readOnly={!canEditProfile}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className={`syncra-input ${
                    !canEditProfile
                      ? 'bg-zinc-100 text-zinc-500 dark:bg-[#111113] dark:text-zinc-500 cursor-not-allowed'
                      : ''
                  }`}
                />
              </div>
              <div>
                <label className="syncra-field-label">Email</label>
                <input
                  type="email"
                  readOnly
                  value={email}
                  className="syncra-input bg-zinc-100 text-zinc-500 dark:bg-[#111113] dark:text-zinc-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* ACADEMIC PROFILE (STUDENT only) */}
          {canEditProfile && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <p className="syncra-section-label">Academic Profile</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="syncra-field-label">Branch</label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="syncra-input"
                  >
                    <option value="">Select branch</option>
                    {BRANCH_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="syncra-field-label">CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    placeholder="8.50"
                    className="syncra-input"
                  />
                </div>

                <div>
                  <label className="syncra-field-label">Graduation Year</label>
                  <input
                    type="number"
                    min="2000"
                    max="2035"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    placeholder="2027"
                    className="syncra-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* CHANGE PASSWORD (STUDENT & ADMIN only) */}
          {canChangePassword && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <p className="syncra-section-label">Change Password</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="syncra-field-label">Old Password</label>
                  <div className="relative">
                    <input
                      type={showOld ? 'text' : 'password'}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="syncra-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOld((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-neutral-200"
                    >
                      {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="syncra-field-label">New Password</label>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="syncra-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-neutral-200"
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="syncra-field-label">Repeat New Password</label>
                  <div className="relative">
                    <input
                      type={showRepeat ? 'text' : 'password'}
                      value={repeatPassword}
                      onChange={(e) => setRepeatPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="syncra-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRepeat((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-neutral-200"
                    >
                      {showRepeat ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {(canEditProfile || canChangePassword) && (
            <div className="pt-2 flex justify-end">
              <button type="submit" disabled={saving} className="syncra-btn-primary px-5">
                {saving
                  ? 'Saving...'
                  : canEditProfile
                  ? 'Save All Changes'
                  : 'Update Password'}
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
