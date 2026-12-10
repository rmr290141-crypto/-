import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  CheckCircle2,
  Clock,
  Crown,
  Gem,
  History,
  Lock,
  Mic,
  Package,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { useApp } from '../context/AppContext';
import { DiamondPackage } from '../types';

export function OwnerConsolePage() {
  const {
    t,
    language,
    currentUser,
    ownerDashboard,
    enterVoiceRoom,
    setRoute,
    moderateOwnerUser,
    updatePaymentSettings,
    createDiamondPackage,
    updateDiamondPackage,
    adjustUserDiamonds,
    reviewPaymentRequest,
    createOwnerStaff,
    reviewAdminPermissionRequest,
    removeOwnerStaff,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'admins' | 'users' | 'payments' | 'requests' | 'diamonds' | 'rooms'>('admins');
  const [userSearch, setUserSearch] = useState('');

  // Admin & Moderator creation form (supports both New Account and Existing User)
  const [staffMode, setStaffMode] = useState<'new' | 'existing'>('new');
  const [staffRole, setStaffRole] = useState<'admin' | 'super_admin' | 'moderator'>('admin');
  const [staffExistingUserId, setStaffExistingUserId] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffEmailOrPhone, setStaffEmailOrPhone] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffNote, setStaffNote] = useState('');
  const [staffRooms, setStaffRooms] = useState<string[]>(['room-1', 'room-2']);
  const [staffFormError, setStaffFormError] = useState<string | null>(null);
  const [staffSubmitting, setStaffSubmitting] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [historySearch, setHistorySearch] = useState('');

  // Payment settings form
  const [bkashInput, setBkashInput] = useState('01627230429');
  const [nagadInput, setNagadInput] = useState('01627230429');
  const [whatsappInput, setWhatsappInput] = useState('01605980679');
  const [paySettingsError, setPaySettingsError] = useState<string | null>(null);

  // Diamond adjust form
  const [targetUserId, setTargetUserId] = useState('');
  const [diamondAction, setDiamondAction] = useState<'free_grant' | 'add' | 'deduct'>('free_grant');
  const [diamondAmount, setDiamondAmount] = useState('100');
  const [diamondReason, setDiamondReason] = useState('');
  const [diamondError, setDiamondError] = useState<string | null>(null);

  // New package form
  const [pkgName, setPkgName] = useState('');
  const [pkgNameBn, setPkgNameBn] = useState('');
  const [pkgDiamonds, setPkgDiamonds] = useState('250');
  const [pkgBonus, setPkgBonus] = useState('25');
  const [pkgPrice, setPkgPrice] = useState('280');
  const [pkgError, setPkgError] = useState<string | null>(null);

  // Inline package editing
  const [editingPkg, setEditingPkg] = useState<DiamondPackage | null>(null);

  useEffect(() => {
    if (ownerDashboard?.paymentSettings) {
      setBkashInput(ownerDashboard.paymentSettings.bkashNumber);
      setNagadInput(ownerDashboard.paymentSettings.nagadNumber);
      setWhatsappInput(ownerDashboard.paymentSettings.whatsappNumber);
    }
    if (ownerDashboard?.users?.length && !staffExistingUserId) {
      const candidate =
        ownerDashboard.users.find((u) => u.platformRole === 'user') ??
        ownerDashboard.users.find((u) => u.platformRole !== 'owner');
      if (candidate) setStaffExistingUserId(candidate.id);
    }
  }, [ownerDashboard, targetUserId, staffExistingUserId]);

  const isAuthorizedOwner = currentUser?.platformRole === 'owner';

  const allUsers = ownerDashboard?.users ?? [];
  const managedRooms = ownerDashboard?.managedRooms ?? [];
  const diamondPackages = ownerDashboard?.diamondPackages ?? [];
  const paymentRequests = ownerDashboard?.paymentRequests ?? [];
  const transactions = ownerDashboard?.transactions ?? [];
  const adminPermissionRequests = ownerDashboard?.adminPermissionRequests ?? [];
  const adminPermissionHistory = ownerDashboard?.adminPermissionHistory ?? [];
  const pendingCount = paymentRequests.filter((r) => r.status === 'pending').length;
  const pendingAdminRequests = adminPermissionRequests.filter((r) => r.status === 'pending');

  const allAdmins = useMemo(
    () =>
      allUsers.filter(
        (u) => u.platformRole === 'admin' || u.platformRole === 'super_admin',
      ),
    [allUsers],
  );

  const allModerators = useMemo(
    () => allUsers.filter((u) => u.platformRole === 'moderator'),
    [allUsers],
  );

  const eligibleUsersForPromotion = useMemo(
    () => allUsers.filter((u) => u.platformRole !== 'owner' && u.id !== currentUser?.id),
    [allUsers, currentUser?.id],
  );

  const filteredPermissionHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return adminPermissionHistory;
    return adminPermissionHistory.filter(
      (h) =>
        h.targetName.toLowerCase().includes(q) ||
        h.targetBondhuId.toLowerCase().includes(q) ||
        h.actorName.toLowerCase().includes(q) ||
        h.action.toLowerCase().includes(q) ||
        (h.note ?? '').toLowerCase().includes(q),
    );
  }, [adminPermissionHistory, historySearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return allUsers;
    return allUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.nameBn.toLowerCase().includes(q) ||
        u.bondhuId.toLowerCase().includes(q) ||
        u.phoneOrEmail.toLowerCase().includes(q),
    );
  }, [allUsers, userSearch]);

  if (!isAuthorizedOwner) {
    return (
      <section className="bg-white rounded-3xl border border-rose-200 p-8 max-w-xl mx-auto text-center space-y-3">
        <Lock className="h-10 w-10 text-rose-600 mx-auto" />
        <h2 className="text-xl font-bold text-[#1A1329]">{t.ownerConsole.accessDeniedTitle}</h2>
        <p className="text-sm text-[#53486B]">{t.ownerConsole.accessDeniedDesc}</p>
      </section>
    );
  }

  const handleSavePaymentSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaySettingsError(null);
    const res = await updatePaymentSettings({
      bkashNumber: bkashInput,
      nagadNumber: nagadInput,
      whatsappNumber: whatsappInput,
    });
    if (!res.ok) {
      setPaySettingsError(res.error ?? t.wallet.invalidPaymentPhoneError);
    }
  };

  const handleAdjustDiamonds = async (e: React.FormEvent) => {
    e.preventDefault();
    setDiamondError(null);
    const amount = Number.parseInt(diamondAmount, 10);
    if (!targetUserId || !Number.isInteger(amount) || amount <= 0) {
      setDiamondError(t.auth.invalidFields);
      return;
    }
    const res = await adjustUserDiamonds({
      userId: targetUserId,
      action: diamondAction,
      amount,
      reason: diamondReason,
    });
    if (!res.ok) {
      setDiamondError(
        res.error === 'INSUFFICIENT_USER_BALANCE'
          ? language === 'bn'
            ? 'ইউজারের ব্যালেন্সের চেয়ে বেশি ডায়মন্ড কাটা যাবে না।'
            : 'Cannot deduct more diamonds than user holds.'
          : res.error ?? t.auth.invalidFields,
      );
      return;
    }
    setDiamondReason('');
    showToast(
      language === 'bn' ? 'ডায়মন্ড ব্যালেন্স আপডেট হয়েছে' : 'Diamond balance updated',
    );
  };

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setPkgError(null);
    const diamonds = Number.parseInt(pkgDiamonds, 10);
    const bonusDiamonds = Number.parseInt(pkgBonus, 10) || 0;
    const priceBdt = Number.parseInt(pkgPrice, 10);
    if (!pkgName.trim() || !Number.isInteger(diamonds) || diamonds <= 0 || priceBdt <= 0) {
      setPkgError(t.auth.invalidFields);
      return;
    }
    const res = await createDiamondPackage({
      name: pkgName.trim(),
      nameBn: pkgNameBn.trim() || pkgName.trim(),
      diamonds,
      bonusDiamonds: Math.max(0, bonusDiamonds),
      priceBdt,
    });
    if (!res.ok) {
      setPkgError(res.error ?? t.auth.invalidFields);
      return;
    }
    setPkgName('');
    setPkgNameBn('');
    showToast(language === 'bn' ? 'নতুন প্যাকেজ তৈরি হয়েছে' : 'Package created');
  };

  const handleSaveEditedPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPkg) return;
    await updateDiamondPackage(editingPkg.id, {
      name: editingPkg.name,
      nameBn: editingPkg.nameBn,
      diamonds: editingPkg.diamonds,
      bonusDiamonds: editingPkg.bonusDiamonds,
      priceBdt: editingPkg.priceBdt,
      active: editingPkg.active,
    });
    setEditingPkg(null);
    showToast(language === 'bn' ? 'প্যাকেজ আপডেট হয়েছে' : 'Package updated');
  };

  const toggleStaffRoom = (roomId: string) => {
    setStaffRooms((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId],
    );
  };

  const handleCreateOrAppointStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffFormError(null);
    setStaffSubmitting(true);
    try {
      const res = await createOwnerStaff(
        staffMode === 'existing'
          ? {
              mode: 'existing',
              userId: staffExistingUserId,
              role: staffRole,
              assignedRoomIds: staffRole === 'moderator' ? staffRooms : undefined,
              note: staffNote.trim() || undefined,
            }
          : {
              mode: 'new',
              name: staffName.trim(),
              phoneOrEmail: staffEmailOrPhone.trim(),
              password: staffPassword,
              role: staffRole,
              assignedRoomIds: staffRole === 'moderator' ? staffRooms : undefined,
              note: staffNote.trim() || undefined,
            },
      );
      if (!res.ok) {
        setStaffFormError(res.error ?? t.auth.invalidFields);
        return;
      }
      setStaffName('');
      setStaffEmailOrPhone('');
      setStaffPassword('');
      setStaffNote('');
    } finally {
      setStaffSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <section className="bg-gradient-to-r from-[#1A1329] via-purple-900 to-pink-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-pink-300 flex items-center gap-1.5">
            <Crown className="h-4 w-4" />
            <span>{t.ownerConsole.roleBadge}</span>
          </p>
          <h2 className="text-2xl font-bold">{t.ownerConsole.title}</h2>
          <p className="text-sm text-purple-100/90 max-w-2xl">{t.ownerConsole.subtitle}</p>
        </div>
        <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 text-xs space-y-1 shrink-0">
          <div className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            <span>{language === 'bn' ? currentUser.nameBn : currentUser.name}</span>
          </div>
          <p className="font-mono text-purple-200">
            {currentUser.bondhuId} · {currentUser.platformRole}
          </p>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            {
              id: 'admins',
              label: `${t.ownerConsole.tabAdmins} (${pendingAdminRequests.length})`,
            },
            { id: 'users', label: `${t.ownerConsole.tabUsers} (${allUsers.length})` },
            { id: 'payments', label: t.ownerConsole.tabPayments },
            { id: 'requests', label: `${t.ownerConsole.tabRequests} (${pendingCount})` },
            { id: 'diamonds', label: t.ownerConsole.tabDiamonds },
            { id: 'rooms', label: `${t.ownerConsole.tabRooms} (${managedRooms.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-[#1A1329] text-white'
                : 'bg-white border border-[#EAE1F4] text-[#53486B] hover:bg-[#F5EFFB]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 0: Owner-Controlled Admin & Moderator Permission System (All 9 Options) */}
      {tab === 'admins' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#EAE1F4] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-base font-bold text-[#1A1329]">
                <ShieldCheck className="h-5 w-5 text-purple-600" />
                <h3>{t.ownerConsole.adminGovTitle}</h3>
              </div>
              <p className="text-xs text-[#53486B] max-w-2xl">{t.ownerConsole.adminGovSubtitle}</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold shrink-0">
              <span className="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-800 border border-purple-200">
                Admins: {allAdmins.length}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-pink-50 text-pink-800 border border-pink-200">
                Mods: {allModerators.length}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
                Pending: {pendingAdminRequests.length}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Option 1 & 5: Create New Admin / Create Moderator */}
            <form
              onSubmit={handleCreateOrAppointStaff}
              className="lg:col-span-5 bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-base font-bold text-[#1A1329]">
                <UserPlus className="h-5 w-5 text-pink-600" />
                <h3>
                  {staffRole === 'moderator'
                    ? t.ownerConsole.createModCardTitle
                    : t.ownerConsole.createAdminCardTitle}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4EFFA] rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setStaffMode('new');
                    setStaffFormError(null);
                  }}
                  className={`min-h-[38px] rounded-xl text-xs font-semibold transition-all ${
                    staffMode === 'new' ? 'bg-white text-[#1A1329] shadow-sm' : 'text-[#6E6287]'
                  }`}
                >
                  {t.ownerConsole.modeNewAccountLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStaffMode('existing');
                    setStaffFormError(null);
                  }}
                  className={`min-h-[38px] rounded-xl text-xs font-semibold transition-all ${
                    staffMode === 'existing'
                      ? 'bg-white text-[#1A1329] shadow-sm'
                      : 'text-[#6E6287]'
                  }`}
                >
                  {t.ownerConsole.modeExistingUserLabel}
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.ownerConsole.staffRoleLabel}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'admin', label: 'Admin' },
                      { id: 'super_admin', label: 'Super Admin' },
                      { id: 'moderator', label: 'Moderator' },
                    ] as const
                  ).map((roleOpt) => (
                    <button
                      key={roleOpt.id}
                      type="button"
                      onClick={() => setStaffRole(roleOpt.id)}
                      className={`min-h-[38px] px-2 rounded-xl text-xs font-semibold border transition-colors ${
                        staffRole === roleOpt.id
                          ? 'bg-[#1A1329] text-white border-[#1A1329]'
                          : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
                      }`}
                    >
                      {roleOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {staffMode === 'existing' ? (
                <div>
                  <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                    {t.ownerConsole.selectUserLabel}
                  </label>
                  <select
                    value={staffExistingUserId}
                    onChange={(e) => setStaffExistingUserId(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs font-semibold"
                  >
                    {eligibleUsersForPromotion.map((u) => (
                      <option key={u.id} value={u.id}>
                        {(language === 'bn' ? u.nameBn : u.name)} ({u.bondhuId}) — {u.platformRole}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                      {t.ownerConsole.staffNameLabel}
                    </label>
                    <input
                      type="text"
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      placeholder="e.g., Tanvir Admin"
                      className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                      {t.ownerConsole.staffEmailLabel}
                    </label>
                    <input
                      type="text"
                      value={staffEmailOrPhone}
                      onChange={(e) => setStaffEmailOrPhone(e.target.value)}
                      placeholder="admin@chatbondhu.com / 017..."
                      className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                      {t.ownerConsole.staffPasswordLabel}
                    </label>
                    <input
                      type="password"
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                    />
                  </div>
                </>
              )}

              {staffRole === 'moderator' && managedRooms.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                    {t.ownerConsole.assignedRoomsLabel}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {managedRooms.map((room) => {
                      const checked = staffRooms.includes(room.id);
                      return (
                        <label
                          key={room.id}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${
                            checked
                              ? 'bg-purple-50 border-purple-300 text-purple-900 font-semibold'
                              : 'bg-[#FAF8FC] border-[#EAE1F4] text-[#53486B]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleStaffRoom(room.id)}
                            className="accent-purple-600"
                          />
                          <span className="truncate">
                            {language === 'bn' ? room.titleBn : room.title}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.ownerConsole.staffNoteLabel}
                </label>
                <input
                  type="text"
                  value={staffNote}
                  onChange={(e) => setStaffNote(e.target.value)}
                  className="w-full min-h-[40px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                />
              </div>

              {staffFormError && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {staffFormError}
                </p>
              )}

              <button
                type="submit"
                disabled={staffSubmitting}
                className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95 disabled:opacity-60"
              >
                {staffRole === 'moderator'
                  ? t.ownerConsole.createModeratorBtn
                  : t.ownerConsole.createNewAdminBtn}
              </button>
            </form>

            {/* Option 2, 3 & 8: View Pending Requests + Approve Admin / Reject Admin */}
            <section className="lg:col-span-7 bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
              <div className="p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-base font-bold text-[#1A1329]">
                  <Clock className="h-5 w-5 text-amber-600" />
                  <h3>{t.ownerConsole.pendingRequestsTitle}</h3>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800">
                  {pendingAdminRequests.length}
                </span>
              </div>

              {pendingAdminRequests.length === 0 ? (
                <p className="p-6 text-sm text-[#6E6287] text-center">
                  {t.ownerConsole.noPendingAdminRequests}
                </p>
              ) : (
                pendingAdminRequests.map((req) => (
                  <div key={req.id} className="p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#1A1329]">
                          {language === 'bn' ? req.targetNameBn : req.targetName}{' '}
                          <span className="font-mono text-xs text-[#6E6287]">
                            ({req.targetBondhuId})
                          </span>
                        </p>
                        <p className="text-xs text-[#53486B]">
                          {req.targetPhoneOrEmail} · Requested by {req.requestedByName} (
                          {req.requestedByRole})
                        </p>
                      </div>
                      <span className="self-start px-2.5 py-1 rounded-lg bg-purple-100 text-purple-900 text-xs font-bold uppercase">
                        {req.requestedRole}
                      </span>
                    </div>

                    {req.reason && (
                      <p className="text-xs text-[#4E3D6E] bg-[#FAF8FC] border border-[#EAE1F4] rounded-xl px-3 py-2">
                        {req.reason}
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={reviewNotes[req.id] ?? ''}
                        onChange={(e) =>
                          setReviewNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder={t.ownerConsole.staffNoteLabel}
                        className="flex-1 min-h-[38px] px-3 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void reviewAdminPermissionRequest(
                            req.id,
                            'approved',
                            reviewNotes[req.id],
                            req.assignedRoomIds,
                          )
                        }
                        className="min-h-[38px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{t.ownerConsole.approveAdminBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void reviewAdminPermissionRequest(
                            req.id,
                            'rejected',
                            reviewNotes[req.id],
                          )
                        }
                        className="min-h-[38px] px-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>{t.ownerConsole.rejectAdminBtn}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>

          {/* Options 4, 6, 7: View All Admins + Remove Admin / View Moderators + Remove Moderator */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
              <div className="p-5 flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1A1329] flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-purple-600" />
                  <span>{t.ownerConsole.allAdminsTitle}</span>
                </h3>
                <span className="text-xs font-semibold text-[#6E6287]">{allAdmins.length}</span>
              </div>
              {allAdmins.length === 0 ? (
                <p className="p-6 text-sm text-[#6E6287] text-center">—</p>
              ) : (
                allAdmins.map((u) => {
                  const uName = language === 'bn' ? u.nameBn : u.name;
                  return (
                    <div
                      key={u.id}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar src={u.avatar} name={uName} size="sm" vipTier={u.vipTier} />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1A1329] truncate flex items-center gap-1.5">
                            <span>{uName}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 uppercase">
                              {u.platformRole}
                            </span>
                          </p>
                          <p className="text-xs text-[#6E6287] font-mono truncate">
                            {u.bondhuId} · {u.phoneOrEmail}
                          </p>
                          <p className="text-[11px] text-emerald-700 font-medium">
                            {u.approvedByOwner
                              ? `Approved by ${u.approvedBy ?? 'Rakib'}`
                              : 'Unapproved'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeOwnerStaff(u.id)}
                        className="min-h-[36px] px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-100 shrink-0"
                      >
                        {t.ownerConsole.removeAdminBtn}
                      </button>
                    </div>
                  );
                })
              )}
            </section>

            <section className="bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
              <div className="p-5 flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1A1329] flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-pink-600" />
                  <span>{t.ownerConsole.allModeratorsTitle}</span>
                </h3>
                <span className="text-xs font-semibold text-[#6E6287]">
                  {allModerators.length}
                </span>
              </div>
              {allModerators.length === 0 ? (
                <p className="p-6 text-sm text-[#6E6287] text-center">—</p>
              ) : (
                allModerators.map((u) => {
                  const uName = language === 'bn' ? u.nameBn : u.name;
                  return (
                    <div
                      key={u.id}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar src={u.avatar} name={uName} size="sm" vipTier={u.vipTier} />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1A1329] truncate">
                            {uName}
                          </p>
                          <p className="text-xs text-[#6E6287] font-mono truncate">
                            {u.bondhuId} · {u.phoneOrEmail}
                          </p>
                          <p className="text-[11px] text-[#53486B]">
                            Rooms: {(u.assignedRoomIds ?? []).join(', ') || 'None'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeOwnerStaff(u.id)}
                        className="min-h-[36px] px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-100 shrink-0"
                      >
                        {t.ownerConsole.removeModeratorBtn}
                      </button>
                    </div>
                  );
                })
              )}
            </section>
          </div>

          {/* Option 9: Admin Permission History */}
          <section className="bg-white rounded-3xl border border-[#EAE1F4] overflow-hidden">
            <div className="p-5 border-b border-[#F2ECF9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-base font-bold text-[#1A1329]">
                <History className="h-5 w-5 text-purple-600" />
                <h3>{t.ownerConsole.permissionHistoryTitle}</h3>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-[#8B7DA8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder={t.ownerConsole.searchUsersPlaceholder}
                  className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[#FAF8FC] border border-[#EAE1F4] text-xs"
                />
              </div>
            </div>
            <div className="divide-y divide-[#F5EFFB]">
              {filteredPermissionHistory.length === 0 ? (
                <p className="p-6 text-sm text-[#6E6287] text-center">
                  {t.ownerConsole.noPermissionHistory}
                </p>
              ) : (
                filteredPermissionHistory.map((h) => {
                  const isBlocked = h.action === 'blocked_attempt' || h.action === 'rejected';
                  const isRevoked =
                    h.action === 'removed_admin' || h.action === 'removed_moderator';
                  return (
                    <div
                      key={h.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                              isBlocked
                                ? 'bg-rose-50 text-rose-700'
                                : isRevoked
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {h.action}
                          </span>
                          <span className="font-bold text-[#1A1329]">
                            {h.targetName} ({h.targetBondhuId})
                          </span>
                          <span className="font-mono text-[#6E6287]">
                            {h.previousRole} → {h.newRole}
                          </span>
                        </div>
                        {h.note && <p className="text-[#4E3D6E]">{h.note}</p>}
                      </div>
                      <div className="text-left sm:text-right text-[#6E6287] shrink-0">
                        <p className="font-semibold">
                          {h.actorName} ({h.actorRole})
                        </p>
                        <p className="font-mono text-[11px]">
                          {new Date(h.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      )}

      {/* Tab 1: All Users Search + Suspend/Ban/Unban */}
      {tab === 'users' && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] overflow-hidden">
          <div className="p-4 border-b border-[#F2ECF9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-96">
              <Search className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={t.ownerConsole.searchUsersPlaceholder}
                className="w-full min-h-[42px] pl-10 pr-3 rounded-xl bg-[#FAF8FC] border border-[#EAE1F4] text-xs text-[#1A1329] focus:outline-none focus:border-purple-600"
              />
            </div>
            <p className="text-xs text-[#6E6287]">
              {filteredUsers.length} / {allUsers.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F2ECF9] text-xs text-[#6E6287] bg-[#FAF8FC]">
                  <th className="py-3 px-4 font-semibold">{t.profile.nameLabel}</th>
                  <th className="py-3 px-4 font-semibold">{t.admin.roleColumn}</th>
                  <th className="py-3 px-4 font-semibold text-right">{t.wallet.diamondsUnit}</th>
                  <th className="py-3 px-4 font-semibold">{t.admin.statusColumn}</th>
                  <th className="py-3 px-4 font-semibold text-right">{t.admin.actionsColumn}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EFFB] text-sm">
                {filteredUsers.map((u) => {
                  const uName = language === 'bn' ? u.nameBn : u.name;
                  const canModify =
                    u.id !== currentUser.id && u.platformRole !== 'owner';

                  return (
                    <tr key={u.id} className="hover:bg-[#FAF8FC]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar src={u.avatar} name={uName} size="sm" vipTier={u.vipTier} />
                          <div>
                            <p className="font-semibold text-[#1A1329] flex items-center gap-1.5">
                              <span>{uName}</span>
                              {u.verified && <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />}
                            </p>
                            <p className="text-xs text-[#6E6287] font-mono">
                              {u.bondhuId} · {u.phoneOrEmail}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-[#4E3D6E] uppercase">
                        {u.platformRole}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold">
                        {u.diamonds.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        {u.banned ? (
                          <span className="text-rose-800">{t.admin.bannedStatus}</span>
                        ) : u.suspended ? (
                          <span className="text-amber-700">{t.admin.suspendedStatus}</span>
                        ) : (
                          <span className="text-emerald-700">{t.admin.activeStatus}</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {canModify ? (
                            <>
                              <button
                                onClick={() => void moderateOwnerUser(u.id, 'verify')}
                                className="min-h-[34px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E] hover:bg-[#F5EFFB]"
                              >
                                {t.admin.verifyUser}
                              </button>
                              {u.suspended || u.banned ? (
                                <button
                                  onClick={() => void moderateOwnerUser(u.id, 'restore')}
                                  className="min-h-[34px] px-2.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
                                >
                                  {t.admin.restoreUser}
                                </button>
                              ) : (
                                <>
                                  <button
                                    onClick={() => void moderateOwnerUser(u.id, 'suspend')}
                                    className="min-h-[34px] px-2.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold"
                                  >
                                    {t.admin.suspendUser}
                                  </button>
                                  <button
                                    onClick={() => void moderateOwnerUser(u.id, 'ban')}
                                    className="min-h-[34px] px-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1"
                                  >
                                    <Ban className="h-3 w-3" />
                                    <span>{t.admin.banUser}</span>
                                  </button>
                                </>
                              )}
                            </>
                          ) : (
                            <span className="text-xs text-[#8B7DA8] font-medium">Protected</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 2: Payment & Contact Settings */}
      {tab === 'payments' && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 max-w-2xl space-y-5">
          <div className="flex items-center gap-2 text-base font-bold text-[#1A1329]">
            <Phone className="h-5 w-5 text-pink-600" />
            <h3>{t.ownerConsole.paymentSettingsTitle}</h3>
          </div>

          <form onSubmit={handleSavePaymentSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                {t.ownerConsole.bkashInputLabel}
              </label>
              <input
                type="text"
                value={bkashInput}
                onChange={(e) => setBkashInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                {t.ownerConsole.nagadInputLabel}
              </label>
              <input
                type="text"
                value={nagadInput}
                onChange={(e) => setNagadInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                {t.ownerConsole.whatsappInputLabel}
              </label>
              <input
                type="text"
                value={whatsappInput}
                onChange={(e) => setWhatsappInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm font-mono"
              />
            </div>

            {paySettingsError && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {paySettingsError}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95"
            >
              {t.ownerConsole.savePaymentSettingsBtn}
            </button>
          </form>

          {ownerDashboard?.paymentSettings && (
            <p className="text-xs text-[#6E6287]">
              Last updated by {ownerDashboard.paymentSettings.updatedBy} (
              {new Date(ownerDashboard.paymentSettings.updatedAt).toLocaleString()})
            </p>
          )}
        </section>
      )}

      {/* Tab 3: Payment Requests Review Queue */}
      {tab === 'requests' && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
          <div className="p-5">
            <h3 className="text-base font-bold text-[#1A1329]">{t.ownerConsole.requestsTitle}</h3>
          </div>
          {paymentRequests.length === 0 ? (
            <p className="p-6 text-sm text-[#6E6287] text-center">
              {t.wallet.noPaymentRequests}
            </p>
          ) : (
            paymentRequests.map((req) => (
              <div
                key={req.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#1A1329]">
                    {req.userName} ({req.userBondhuId}) ·{' '}
                    <span className="text-purple-700">
                      {req.diamonds + req.bonusDiamonds} {t.wallet.diamondsUnit}
                    </span>{' '}
                    (৳{req.amountBdt})
                  </p>
                  <p className="text-xs font-mono text-[#53486B]">
                    {req.method.toUpperCase()} · From: {req.senderNumber} → To:{' '}
                    {req.targetAccountNumber} · TrxID: {req.trxId}
                  </p>
                  <p className="text-[11px] text-[#6E6287]">
                    {new Date(req.createdAt).toLocaleString()}
                  </p>
                </div>

                {req.status === 'pending' ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => void reviewPaymentRequest(req.id, 'approved')}
                      className="min-h-[38px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t.ownerConsole.approveBtn}</span>
                    </button>
                    <button
                      onClick={() => void reviewPaymentRequest(req.id, 'rejected')}
                      className="min-h-[38px] px-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{t.ownerConsole.rejectBtn}</span>
                    </button>
                  </div>
                ) : (
                  <span
                    className={`self-start md:self-auto px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                      req.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {req.status === 'approved' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {req.status === 'approved'
                        ? t.wallet.statusApproved
                        : t.wallet.statusRejected}
                    </span>
                  </span>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* Tab 4: Diamond Adjustments, Packages CRUD & Full Ledger */}
      {tab === 'diamonds' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Adjust User Diamonds */}
            <form
              onSubmit={handleAdjustDiamonds}
              className="lg:col-span-5 bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-base font-bold text-[#1A1329]">
                <Gem className="h-5 w-5 text-pink-600" />
                <h3>{t.ownerConsole.diamondManageTitle}</h3>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.ownerConsole.selectUserLabel}
                </label>
                <select
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs font-semibold"
                >
                  {allUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {(language === 'bn' ? u.nameBn : u.name)} ({u.bondhuId}) — {u.diamonds} D
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.ownerConsole.diamondActionLabel}
                </label>
                <select
                  value={diamondAction}
                  onChange={(e) =>
                    setDiamondAction(e.target.value as 'free_grant' | 'add' | 'deduct')
                  }
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs font-semibold"
                >
                  <option value="free_grant">{t.ownerConsole.actionFreeGrant}</option>
                  <option value="add">{t.ownerConsole.actionAddDiamonds}</option>
                  <option value="deduct">{t.ownerConsole.actionDeductDiamonds}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.ownerConsole.diamondAmountLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  value={diamondAmount}
                  onChange={(e) => setDiamondAmount(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
                  {t.ownerConsole.diamondReasonLabel}
                </label>
                <input
                  type="text"
                  value={diamondReason}
                  onChange={(e) => setDiamondReason(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                />
              </div>

              {diamondError && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {diamondError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold"
              >
                {t.ownerConsole.applyDiamondBtn}
              </button>
            </form>

            {/* Diamond Packages Create & Manage */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-5">
              <div className="flex items-center gap-2 text-base font-bold text-[#1A1329]">
                <Package className="h-5 w-5 text-purple-600" />
                <h3>{t.ownerConsole.packagesManageTitle}</h3>
              </div>

              <form
                onSubmit={handleCreatePackage}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4]"
              >
                <input
                  type="text"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  placeholder={t.ownerConsole.packageNameLabel}
                  className="min-h-[40px] px-3 rounded-xl border border-[#E5D9F2] bg-white text-xs"
                />
                <input
                  type="text"
                  value={pkgNameBn}
                  onChange={(e) => setPkgNameBn(e.target.value)}
                  placeholder={t.ownerConsole.packageNameBnLabel}
                  className="min-h-[40px] px-3 rounded-xl border border-[#E5D9F2] bg-white text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={pkgDiamonds}
                  onChange={(e) => setPkgDiamonds(e.target.value)}
                  placeholder={t.ownerConsole.packageDiamondsLabel}
                  className="min-h-[40px] px-3 rounded-xl border border-[#E5D9F2] bg-white text-xs font-mono"
                />
                <input
                  type="number"
                  min={0}
                  value={pkgBonus}
                  onChange={(e) => setPkgBonus(e.target.value)}
                  placeholder={t.ownerConsole.packageBonusLabel}
                  className="min-h-[40px] px-3 rounded-xl border border-[#E5D9F2] bg-white text-xs font-mono"
                />
                <input
                  type="number"
                  min={1}
                  value={pkgPrice}
                  onChange={(e) => setPkgPrice(e.target.value)}
                  placeholder={t.ownerConsole.packagePriceLabel}
                  className="min-h-[40px] px-3 rounded-xl border border-[#E5D9F2] bg-white text-xs font-mono"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-xl bg-[#1A1329] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.ownerConsole.createPackageBtn}</span>
                </button>
                {pkgError && <p className="sm:col-span-2 text-xs text-rose-700">{pkgError}</p>}
              </form>

              <div className="space-y-2.5">
                {diamondPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-3.5 rounded-2xl border border-[#EAE1F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    {editingPkg?.id === pkg.id ? (
                      <form
                        onSubmit={handleSaveEditedPackage}
                        className="w-full grid grid-cols-2 sm:grid-cols-5 gap-2 items-center"
                      >
                        <input
                          type="text"
                          value={editingPkg.nameBn}
                          onChange={(e) =>
                            setEditingPkg({ ...editingPkg, nameBn: e.target.value })
                          }
                          className="min-h-[36px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs"
                        />
                        <input
                          type="number"
                          value={editingPkg.diamonds}
                          onChange={(e) =>
                            setEditingPkg({
                              ...editingPkg,
                              diamonds: Number.parseInt(e.target.value, 10) || 1,
                            })
                          }
                          className="min-h-[36px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs font-mono"
                        />
                        <input
                          type="number"
                          value={editingPkg.bonusDiamonds}
                          onChange={(e) =>
                            setEditingPkg({
                              ...editingPkg,
                              bonusDiamonds: Number.parseInt(e.target.value, 10) || 0,
                            })
                          }
                          className="min-h-[36px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs font-mono"
                        />
                        <input
                          type="number"
                          value={editingPkg.priceBdt}
                          onChange={(e) =>
                            setEditingPkg({
                              ...editingPkg,
                              priceBdt: Number.parseInt(e.target.value, 10) || 1,
                            })
                          }
                          className="min-h-[36px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs font-mono"
                        />
                        <button
                          type="submit"
                          className="min-h-[36px] px-3 rounded-lg bg-purple-600 text-white text-xs font-semibold"
                        >
                          {t.profile.saveProfileBtn}
                        </button>
                      </form>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm font-bold text-[#1A1329]">
                            {language === 'bn' ? pkg.nameBn : pkg.name}
                          </p>
                          <p className="text-xs text-[#53486B] font-mono tabular-nums">
                            {pkg.diamonds} + {pkg.bonusDiamonds} D · ৳{pkg.priceBdt}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                              pkg.active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {pkg.active
                              ? t.ownerConsole.packageActiveLabel
                              : t.ownerConsole.packageClosedLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingPkg(pkg)}
                            className="min-h-[34px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E]"
                          >
                            {t.profile.editProfileBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateDiamondPackage(pkg.id, { active: !pkg.active })
                            }
                            className="min-h-[34px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs font-semibold text-[#1A1329] hover:bg-[#F5EFFB]"
                          >
                            {pkg.active
                              ? t.ownerConsole.toggleCloseBtn
                              : t.ownerConsole.toggleActiveBtn}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Full Transaction History */}
          <section className="bg-white rounded-3xl border border-[#EAE1F4] overflow-hidden">
            <div className="p-5 border-b border-[#F2ECF9]">
              <h3 className="text-base font-bold text-[#1A1329]">{t.ownerConsole.ledgerTitle}</h3>
            </div>
            <div className="divide-y divide-[#F5EFFB]">
              {transactions.map((tx) => {
                const positive = tx.amount >= 0;
                return (
                  <div key={tx.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                          positive ? 'bg-emerald-50 text-emerald-700' : 'bg-pink-50 text-pink-700'
                        }`}
                      >
                        {positive ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1A1329] truncate">
                          {tx.userName ? `${tx.userName} (${tx.userBondhuId}) · ` : ''}
                          {language === 'bn' ? tx.titleBn : tx.title}
                        </p>
                        <p className="text-xs text-[#6E6287]">
                          {new Date(tx.timestamp).toLocaleString()}
                          {typeof tx.balanceAfter === 'number'
                            ? ` · Balance: ${tx.balanceAfter}`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-bold font-mono tabular-nums shrink-0 ${
                        positive ? 'text-emerald-700' : 'text-pink-700'
                      }`}
                    >
                      {positive ? `+${tx.amount}` : tx.amount}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Tab 5: Managed Rooms */}
      {tab === 'rooms' && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-base font-bold text-[#1A1329]">{t.ownerConsole.managedRoomsTitle}</h3>
            <button
              onClick={() => setRoute('rooms')}
              className="min-h-[38px] px-4 rounded-xl border border-[#E5D9F2] text-xs font-semibold text-purple-800 hover:bg-[#F5EFFB]"
            >
              {t.nav.rooms}
            </button>
          </div>

          {managedRooms.length === 0 ? (
            <p className="text-sm text-[#6E6287] py-6 text-center">
              {t.ownerConsole.noManagedRooms}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {managedRooms.map((room) => (
                <div
                  key={room.id}
                  className="rounded-2xl border border-[#EAE1F4] bg-[#FAF8FC] p-5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-[#6E6287] flex items-center gap-2">
                      <Mic className="h-3.5 w-3.5 text-pink-600" />
                      <span>{t.rooms.categories[room.category]}</span>
                      <span aria-hidden="true">·</span>
                      <Users className="h-3.5 w-3.5 text-purple-600" />
                      <span className="tabular-nums">{room.listenerCount}</span>
                    </p>
                    <h4 className="text-base font-bold text-[#1A1329] truncate">
                      {language === 'bn' ? room.titleBn : room.title}
                    </h4>
                    <p className="text-xs text-[#53486B]">
                      {language === 'bn' ? room.hostNameBn : room.hostName}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      enterVoiceRoom(room.id);
                      setRoute('rooms');
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95 whitespace-nowrap shrink-0"
                  >
                    {t.ownerConsole.openRoomBtn}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
