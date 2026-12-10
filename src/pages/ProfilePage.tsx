import React, { useState } from 'react';
import {
  Crown,
  Edit3,
  Gem,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { useApp } from '../context/AppContext';

export function ProfilePage() {
  const {
    t,
    language,
    setLanguage,
    currentUser,
    updateUserProfile,
    changePassword,
    requestStaffPermission,
    preferences,
    togglePreference,
    setRoute,
    logout,
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editBio, setEditBio] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMessage, setPwMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const [applyRole, setApplyRole] = useState<'moderator' | 'admin'>('moderator');
  const [applyReason, setApplyReason] = useState('');
  const [applyFeedback, setApplyFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [applySubmitting, setApplySubmitting] = useState(false);

  if (!currentUser) return null;

  const displayName = language === 'bn' ? currentUser.nameBn : currentUser.name;
  const displayCity = language === 'bn' ? currentUser.cityBn : currentUser.city;
  const displayBio = language === 'bn' ? currentUser.bioBn : currentUser.bio;

  const isPrivilegedAdmin =
    (currentUser.platformRole === 'super_admin' || currentUser.platformRole === 'admin') &&
    currentUser.approvedByOwner === true &&
    currentUser.adminApprovalStatus === 'approved';
  const isPrivilegedOwner = currentUser.platformRole === 'owner';

  const handleStaffApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyFeedback(null);
    setApplySubmitting(true);
    try {
      const res = await requestStaffPermission(applyRole, applyReason.trim() || undefined);
      if (res.ok) {
        setApplyReason('');
        setApplyFeedback({ ok: true, text: t.profile.staffStatusPending });
      } else {
        setApplyFeedback({ ok: false, text: res.error ?? t.auth.invalidFields });
      }
    } finally {
      setApplySubmitting(false);
    }
  };

  const openEditor = () => {
    setEditName(displayName);
    setEditCity(displayCity);
    setEditBio(displayBio);
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({
      name: editName.trim() || displayName,
      city: editCity.trim() || displayCity,
      bio: editBio.trim() || displayBio,
    });
    setIsEditing(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    const minLen =
      currentUser.platformRole === 'super_admin' ||
      currentUser.platformRole === 'admin' ||
      currentUser.platformRole === 'owner'
        ? 8
        : 6;
    if (newPassword.trim().length < minLen) {
      setPwMessage({ ok: false, text: t.auth.passwordLengthError });
      return;
    }
    setPwSubmitting(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setPwMessage({ ok: true, text: t.profile.passwordUpdatedSuccess });
      } else {
        setPwMessage({ ok: false, text: res.error ?? t.profile.passwordIncorrectError });
      }
    } finally {
      setPwSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Profile Identity Header */}
      <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Avatar
              src={currentUser.avatar}
              name={displayName}
              size="xl"
              vipTier={currentUser.vipTier}
              status="online"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl font-bold text-[#1A1329]">{displayName}</h2>
                <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-[#F4EFFA] text-purple-800">
                  {currentUser.platformRole}
                </span>
              </div>
              <p className="text-xs text-[#6E6287] font-mono">
                {t.profile.bondhuIdLabel}: {currentUser.bondhuId} ·{' '}
                <span className="inline-flex items-center gap-1 font-sans">
                  <MapPin className="h-3 w-3" />
                  {displayCity}
                </span>
              </p>
              <p className="text-sm text-[#53486B] max-w-lg pt-1">{displayBio}</p>
            </div>
          </div>

          <button
            onClick={openEditor}
            className="min-h-[42px] px-4 rounded-xl border border-[#E5D9F2] hover:bg-[#F5EFFB] text-xs font-semibold text-[#4E3D6E] flex items-center gap-2 whitespace-nowrap self-start"
          >
            <Edit3 className="h-4 w-4" />
            <span>{t.profile.editProfileBtn}</span>
          </button>
        </div>

        {/* Social Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#F4EFFA]">
          <div className="p-3.5 rounded-2xl bg-[#FAF8FC]">
            <p className="text-xs text-[#6E6287]">{t.profile.friendsLabel}</p>
            <p className="text-xl font-bold text-[#1A1329] tabular-nums mt-0.5">
              {currentUser.friendsCount}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAF8FC]">
            <p className="text-xs text-[#6E6287]">{t.profile.followersLabel}</p>
            <p className="text-xl font-bold text-[#1A1329] tabular-nums mt-0.5">
              {currentUser.followersCount}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAF8FC]">
            <p className="text-xs text-[#6E6287]">{t.profile.giftsReceivedLabel}</p>
            <p className="text-xl font-bold text-[#1A1329] tabular-nums mt-0.5">
              {currentUser.giftsReceivedCount}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAF8FC]">
            <p className="text-xs text-[#6E6287]">{t.wallet.diamondsUnit}</p>
            <p className="text-xl font-bold text-pink-700 tabular-nums mt-0.5 flex items-center gap-1.5">
              <Gem className="h-4 w-4" />
              <span>{currentUser.diamonds.toLocaleString()}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Language, Role Portals & Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1A1329]">
            <Globe className="h-4 w-4 text-purple-600" />
            <h3>{t.profile.languageSectionTitle}</h3>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setLanguage('bn')}
              className={`min-h-[46px] rounded-xl text-sm font-semibold border transition-colors ${
                language === 'bn'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white border-transparent'
                  : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
              }`}
            >
              বাংলা (Primary)
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`min-h-[46px] rounded-xl text-sm font-semibold border transition-colors ${
                language === 'en'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white border-transparent'
                  : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
              }`}
            >
              English
            </button>
          </div>

          <div className="pt-3 border-t border-[#F4EFFA] flex flex-wrap gap-2">
            <button
              onClick={() => setRoute('vip')}
              className="min-h-[42px] px-4 rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-900 text-xs font-semibold flex items-center gap-2"
            >
              <Crown className="h-4 w-4 text-pink-600" />
              <span>{t.nav.vip}</span>
            </button>
            {isPrivilegedOwner && (
              <button
                onClick={() => setRoute('owner')}
                className="min-h-[42px] px-4 rounded-xl bg-[#1A1329] hover:bg-[#2C2144] text-white text-xs font-semibold flex items-center gap-2"
              >
                <KeyRound className="h-4 w-4 text-pink-400" />
                <span>{t.profile.openOwnerBtn}</span>
              </button>
            )}
            {isPrivilegedAdmin && (
              <button
                onClick={() => setRoute('admin')}
                className="min-h-[42px] px-4 rounded-xl bg-[#1A1329] hover:bg-[#2C2144] text-white text-xs font-semibold flex items-center gap-2"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>{t.profile.openAdminBtn}</span>
              </button>
            )}
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#1A1329]">{t.profile.preferencesTitle}</h3>
          <div className="space-y-3">
            {(
              [
                { key: 'notifyCalls', label: t.profile.notifyCallsLabel },
                { key: 'notifyRooms', label: t.profile.notifyRoomsLabel },
                { key: 'showOnlineStatus', label: t.profile.privateStatusLabel },
              ] as const
            ).map((pref) => (
              <div key={pref.key} className="flex items-center justify-between gap-4">
                <span className="text-sm text-[#4E3D6E]">{pref.label}</span>
                <button
                  role="switch"
                  aria-checked={preferences[pref.key]}
                  onClick={() => togglePreference(pref.key)}
                  className={`h-7 w-12 rounded-full transition-colors p-1 flex items-center ${
                    preferences[pref.key] ? 'bg-purple-600 justify-end' : 'bg-[#DDD3EC] justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#F4EFFA]">
            <button
              onClick={() => void logout()}
              className="w-full min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.profile.signOutBtn}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Owner-Controlled Staff Application Card (Users cannot become Admin/Moderator without Rakib's approval) */}
      {!isPrivilegedOwner && !isPrivilegedAdmin && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1A1329]">
              <ShieldCheck className="h-4 w-4 text-purple-600" />
              <h3>{t.profile.staffApplyTitle}</h3>
            </div>
            {currentUser.adminApprovalStatus && currentUser.adminApprovalStatus !== 'none' && (
              <span
                className={`self-start px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  currentUser.adminApprovalStatus === 'approved'
                    ? 'bg-emerald-50 text-emerald-700'
                    : currentUser.adminApprovalStatus === 'pending'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {currentUser.adminApprovalStatus === 'pending'
                  ? t.profile.staffStatusPending
                  : currentUser.adminApprovalStatus === 'approved'
                  ? t.profile.staffStatusApproved
                  : currentUser.adminApprovalStatus === 'revoked'
                  ? t.profile.staffStatusRevoked
                  : t.profile.staffStatusRejected}
              </span>
            )}
          </div>

          <p className="text-xs text-[#53486B]">{t.profile.staffApplySubtitle}</p>

          {currentUser.adminApprovalStatus !== 'pending' && (
            <form onSubmit={handleStaffApply} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.profile.staffApplyRoleLabel}
                </label>
                <select
                  value={applyRole}
                  onChange={(e) => setApplyRole(e.target.value as 'moderator' | 'admin')}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs font-semibold"
                >
                  <option value="moderator">Moderator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.profile.staffApplyReasonLabel}
                </label>
                <input
                  type="text"
                  value={applyReason}
                  onChange={(e) => setApplyReason(e.target.value)}
                  placeholder={t.profile.staffApplyReasonPlaceholder}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                />
              </div>

              {applyFeedback && (
                <p
                  className={`sm:col-span-3 text-xs font-medium rounded-xl px-3.5 py-2 border ${
                    applyFeedback.ok
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {applyFeedback.text}
                </p>
              )}

              <div className="sm:col-span-3 flex justify-end">
                <button
                  type="submit"
                  disabled={applySubmitting}
                  className="min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold disabled:opacity-60"
                >
                  {t.profile.staffApplyBtn}
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* Password Security Card */}
      <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#1A1329]">
          <Lock className="h-4 w-4 text-purple-600" />
          <h3>{t.profile.changePasswordTitle}</h3>
        </div>

        <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
              {t.profile.currentPasswordLabel}
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
              {t.profile.newPasswordLabel}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm"
            />
          </div>

          {pwMessage && (
            <p
              className={`sm:col-span-2 text-xs font-medium rounded-xl px-3.5 py-2.5 border ${
                pwMessage.ok
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {pwMessage.text}
            </p>
          )}

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={pwSubmitting}
              className="min-h-[44px] px-5 rounded-xl bg-[#1A1329] hover:bg-[#2C2144] text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {t.profile.changePasswordBtn}
            </button>
          </div>
        </form>
      </section>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#EAE1F4] w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1329]">{t.profile.editProfileBtn}</h3>
              <button
                onClick={() => setIsEditing(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F5EFFB] flex items-center justify-center text-[#6E6287]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.profile.nameLabel}
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.profile.cityLabel}
                </label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.profile.bioLabel}
                </label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E5D9F2] text-sm font-semibold text-[#53486B]"
                >
                  {t.rooms.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold"
                >
                  {t.profile.saveProfileBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
