import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  CheckCircle2,
  Clock,
  Crown,
  Gem,
  Lock,
  Mic,
  Search,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { useApp } from '../context/AppContext';
import { BACKEND_CONTRACTS } from '../data/mockData';

export function AdminDashboardPage() {
  const {
    t,
    language,
    currentUser,
    adminUsers,
    adminRooms,
    voiceRooms,
    reports,
    auditLogs,
    adminPermissionRequests,
    adminPaymentRequests,
    adminTransactions,
    systemSettings,
    moderateAdminUser,
    nominateStaffForOwnerApproval,
    closeVoiceRoom,
    resolveReport,
    updateSystemSettings,
  } = useApp();

  const [tab, setTab] = useState<
    'users' | 'rooms' | 'reports' | 'payments' | 'audit' | 'settings' | 'architecture'
  >('users');
  const [userSearch, setUserSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditOutcome, setAuditOutcome] = useState<'all' | 'allowed' | 'denied'>('all');

  const [publicRegDraft, setPublicRegDraft] = useState(systemSettings.publicRegistrationEnabled);
  const [strictOwnerDraft, setStrictOwnerDraft] = useState(systemSettings.strictOwnerVerification);
  const [maxSeatsDraft, setMaxSeatsDraft] = useState<6 | 8>(systemSettings.maxDefaultSeats);
  const [bannerDraft, setBannerDraft] = useState(systemSettings.maintenanceBanner);
  const [bannerBnDraft, setBannerBnDraft] = useState(systemSettings.maintenanceBannerBn);

  useEffect(() => {
    setPublicRegDraft(systemSettings.publicRegistrationEnabled);
    setStrictOwnerDraft(systemSettings.strictOwnerVerification);
    setMaxSeatsDraft(systemSettings.maxDefaultSeats);
    setBannerDraft(systemSettings.maintenanceBanner);
    setBannerBnDraft(systemSettings.maintenanceBannerBn);
  }, [systemSettings]);

  const isAuthorizedAdmin =
    (currentUser?.platformRole === 'super_admin' || currentUser?.platformRole === 'admin') &&
    currentUser?.approvedByOwner === true &&
    currentUser?.adminApprovalStatus === 'approved';
  const isSuperAdmin = currentUser?.platformRole === 'super_admin';

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return adminUsers;
    return adminUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.nameBn.toLowerCase().includes(q) ||
        u.bondhuId.toLowerCase().includes(q) ||
        u.phoneOrEmail.toLowerCase().includes(q),
    );
  }, [adminUsers, userSearch]);

  const filteredLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((entry) => {
      if (auditOutcome !== 'all' && entry.outcome !== auditOutcome) return false;
      if (!q) return true;
      return (
        entry.actorName.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.actionBn.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditSearch, auditOutcome]);

  if (!isAuthorizedAdmin) {
    return (
      <section className="bg-white rounded-3xl border border-rose-200 p-8 max-w-xl mx-auto text-center space-y-3">
        <Lock className="h-10 w-10 text-rose-600 mx-auto" />
        <h2 className="text-xl font-bold text-[#1A1329]">{t.admin.accessDeniedTitle}</h2>
        <p className="text-sm text-[#53486B]">{t.admin.accessDeniedDesc}</p>
      </section>
    );
  }

  const roomsList = adminRooms.length > 0 ? adminRooms : voiceRooms.map((r) => ({
    id: r.id,
    title: r.title,
    titleBn: r.titleBn,
    category: r.category,
    hostId: r.hostId,
    hostName: r.hostName,
    hostNameBn: r.hostNameBn,
    isPrivate: r.isPrivate,
    totalSeats: r.totalSeats,
    listenerCount: r.listenerCount,
    status: 'live' as const,
  }));

  const openReportsCount = reports.filter((r) => r.status === 'open').length;
  const totalDiamonds = adminUsers.reduce((acc, u) => acc + u.diamonds, 0);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSystemSettings({
      publicRegistrationEnabled: publicRegDraft,
      strictOwnerVerification: strictOwnerDraft,
      maxDefaultSeats: maxSeatsDraft,
      maintenanceBanner: bannerDraft,
      maintenanceBannerBn: bannerBnDraft,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1A1329]">{t.admin.title}</h2>
          <p className="text-sm text-[#53486B] mt-1">{t.admin.subtitle}</p>
        </div>
        <span className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-[#1A1329] text-white text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>{currentUser.platformRole}</span>
        </span>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#EAE1F4] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#6E6287]">
            <span>{t.admin.kpiUsers}</span>
            <Users className="h-4 w-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-[#1A1329] font-mono tabular-nums">
            {adminUsers.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE1F4] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#6E6287]">
            <span>{t.admin.kpiRooms}</span>
            <Mic className="h-4 w-4 text-pink-600" />
          </div>
          <p className="text-2xl font-bold text-[#1A1329] font-mono tabular-nums">
            {roomsList.filter((r) => r.status === 'live').length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE1F4] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#6E6287]">
            <span>{t.admin.kpiReports}</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-[#1A1329] font-mono tabular-nums">
            {openReportsCount}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE1F4] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#6E6287]">
            <span>{t.admin.kpiDiamonds}</span>
            <Gem className="h-4 w-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-[#1A1329] font-mono tabular-nums">
            {totalDiamonds.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Console Sub-Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'users', label: t.admin.tabUsers },
            { id: 'rooms', label: t.admin.tabRooms },
            { id: 'reports', label: `${t.admin.tabReports} (${openReportsCount})` },
            { id: 'payments', label: `${t.admin.tabPayments} (${adminPaymentRequests.length})` },
            { id: 'audit', label: `${t.admin.tabAuditLogs} (${auditLogs.length})` },
            ...(isSuperAdmin ? [{ id: 'settings' as const, label: t.admin.tabSettings }] : []),
            { id: 'architecture', label: t.admin.tabArchitecture },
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

      {/* Tab 1: User Directory & RBAC Role Governance */}
      {tab === 'users' && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] overflow-hidden">
          <div className="p-4 border-b border-[#F2ECF9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={t.admin.searchUsers}
                className="w-full min-h-[40px] pl-10 pr-3 rounded-xl bg-[#FAF8FC] border border-[#EAE1F4] text-xs text-[#1A1329] focus:outline-none focus:border-purple-600"
              />
            </div>
            <p className="text-xs text-[#6E6287] flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>{t.admin.ownerApprovalGateNote}</span>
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
                  const isStaffOrOwner =
                    u.platformRole === 'owner' ||
                    u.platformRole === 'super_admin' ||
                    u.platformRole === 'admin' ||
                    u.platformRole === 'moderator';
                  const canModerateTarget = u.id !== currentUser.id && !isStaffOrOwner;
                  const hasPendingApproval = adminPermissionRequests.some(
                    (req) => req.targetUserId === u.id && req.status === 'pending',
                  );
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
                          {canModerateTarget && (
                            <button
                              onClick={() => void moderateAdminUser(u.id, 'verify')}
                              className="min-h-[34px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E] hover:bg-[#F5EFFB] whitespace-nowrap"
                            >
                              {t.admin.verifyUser}
                            </button>
                          )}

                          {/* Only Permanent Owner Rakib can approve/remove Admin, Super Admin, and Moderator roles */}
                          {u.platformRole === 'owner' ? (
                            <span className="min-h-[34px] px-2.5 rounded-lg bg-[#1A1329] text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap">
                              <Crown className="h-3 w-3 text-pink-400" />
                              <span>{t.admin.permanentOwnerLockedBadge}</span>
                            </span>
                          ) : isStaffOrOwner ? (
                            <span className="min-h-[34px] px-2.5 rounded-lg bg-[#FAF8FC] border border-[#E5D9F2] text-[#53486B] text-xs font-semibold flex items-center gap-1 whitespace-nowrap">
                              <Lock className="h-3 w-3 text-purple-600" />
                              <span>{t.admin.ownerControlledBadge}</span>
                            </span>
                          ) : isSuperAdmin ? (
                            hasPendingApproval ? (
                              <span className="min-h-[34px] px-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-1 whitespace-nowrap">
                                <Clock className="h-3 w-3" />
                                <span>{t.profile.staffStatusPending}</span>
                              </span>
                            ) : (
                              <>
                                <button
                                  onClick={() =>
                                    void nominateStaffForOwnerApproval({
                                      userId: u.id,
                                      requestedRole: 'moderator',
                                      reason: 'Nominated by Super Admin via Console',
                                    })
                                  }
                                  className="min-h-[34px] px-2.5 rounded-lg border border-[#E5D9F2] text-xs font-semibold text-purple-800 hover:bg-[#F5EFFB] whitespace-nowrap"
                                >
                                  {t.admin.nominateModBtn}
                                </button>
                                <button
                                  onClick={() =>
                                    void nominateStaffForOwnerApproval({
                                      userId: u.id,
                                      requestedRole: 'admin',
                                      reason: 'Nominated by Super Admin via Console',
                                    })
                                  }
                                  className="min-h-[34px] px-2.5 rounded-lg border border-purple-200 bg-purple-50 text-xs font-semibold text-purple-900 hover:bg-purple-100 whitespace-nowrap"
                                >
                                  {t.admin.nominateAdminBtn}
                                </button>
                              </>
                            )
                          ) : null}

                          {canModerateTarget && (
                            <>
                              {u.suspended || u.banned ? (
                                <button
                                  onClick={() => void moderateAdminUser(u.id, 'restore')}
                                  className="min-h-[34px] px-2.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold whitespace-nowrap"
                                >
                                  {t.admin.restoreUser}
                                </button>
                              ) : (
                                <>
                                  <button
                                    onClick={() => void moderateAdminUser(u.id, 'suspend')}
                                    className="min-h-[34px] px-2.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold whitespace-nowrap"
                                  >
                                    {t.admin.suspendUser}
                                  </button>
                                  <button
                                    onClick={() => void moderateAdminUser(u.id, 'ban')}
                                    className="min-h-[34px] px-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                                  >
                                    <Ban className="h-3 w-3" />
                                    <span>{t.admin.banUser}</span>
                                  </button>
                                </>
                              )}
                            </>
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

      {/* Tab 2: Live Voice Rooms Moderation */}
      {tab === 'rooms' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roomsList.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-2xl border border-[#EAE1F4] p-5 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-xs text-[#6E6287]">
                  {t.rooms.categories[room.category]} · {room.listenerCount}{' '}
                  {t.home.listenersLabel}
                </p>
                <h3 className="text-base font-bold text-[#1A1329] truncate mt-0.5">
                  {language === 'bn' ? room.titleBn : room.title}
                </h3>
                <p className="text-xs text-[#53486B] mt-0.5">
                  {language === 'bn' ? room.hostNameBn : room.hostName}
                </p>
              </div>
              {room.status === 'closed' ? (
                <span className="text-xs font-semibold text-[#6E6287] px-3 py-1.5 rounded-xl bg-[#F4EFFA]">
                  {t.admin.roomClosedBadge}
                </span>
              ) : (
                <button
                  onClick={() => void closeVoiceRoom(room.id)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-100 whitespace-nowrap shrink-0"
                >
                  {t.admin.closeRoom}
                </button>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Tab 3: Safety Reports Queue */}
      {tab === 'reports' && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
          {reports.map((report) => (
            <div
              key={report.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#6E6287]">
                  <span className="font-semibold text-[#1A1329]">{report.targetName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{report.createdAt}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold uppercase">{report.severity}</span>
                </div>
                <p className="text-sm text-[#4E3D6E]">
                  {language === 'bn' ? report.reasonBn : report.reason}
                </p>
                <p className="text-xs text-[#6E6287]">Reported by: {report.reportedBy}</p>
              </div>

              {report.status === 'open' ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => void resolveReport(report.id, 'resolved')}
                    className="min-h-[38px] px-3.5 rounded-xl bg-purple-600 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{t.admin.resolveReport}</span>
                  </button>
                  <button
                    onClick={() => void resolveReport(report.id, 'dismissed')}
                    className="min-h-[38px] px-3.5 rounded-xl border border-[#E5D9F2] text-[#53486B] text-xs font-semibold flex items-center gap-1.5"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>{t.admin.dismissReport}</span>
                  </button>
                </div>
              ) : (
                <span className="text-xs font-semibold text-emerald-700 capitalize">
                  {report.status}
                </span>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Tab 3b: Payment Requests & Full Diamond Ledger */}
      {tab === 'payments' && (
        <div className="space-y-6">
          <section className="bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
            <div className="p-5">
              <h3 className="text-base font-bold text-[#1A1329]">{t.ownerConsole.requestsTitle}</h3>
            </div>
            {adminPaymentRequests.length === 0 ? (
              <p className="p-6 text-sm text-[#6E6287] text-center">
                {t.wallet.noPaymentRequests}
              </p>
            ) : (
              adminPaymentRequests.map((req) => (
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
                      {req.method.toUpperCase()} · {req.senderNumber} → {req.targetAccountNumber} · TrxID: {req.trxId}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                      req.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : req.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {req.status === 'approved' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : req.status === 'rejected' ? (
                      <XCircle className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {req.status === 'approved'
                        ? t.wallet.statusApproved
                        : req.status === 'rejected'
                        ? t.wallet.statusRejected
                        : t.wallet.statusPending}
                    </span>
                  </span>
                </div>
              ))
            )}
          </section>

          <section className="bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
            <div className="p-5">
              <h3 className="text-base font-bold text-[#1A1329]">{t.ownerConsole.ledgerTitle}</h3>
            </div>
            {adminTransactions.map((tx) => {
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
          </section>
        </div>
      )}

      {/* Tab 4: Admin & Security Activity Log */}
      {tab === 'audit' && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] overflow-hidden">
          <div className="p-4 border-b border-[#F2ECF9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1A1329]">
              <Activity className="h-4 w-4 text-purple-600" />
              <h3>{t.admin.auditTitle}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-[#8B7DA8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder={t.admin.auditSearchPlaceholder}
                  className="min-h-[38px] pl-9 pr-3 rounded-xl bg-[#FAF8FC] border border-[#EAE1F4] text-xs text-[#1A1329]"
                />
              </div>
              <select
                value={auditOutcome}
                onChange={(e) =>
                  setAuditOutcome(e.target.value as 'all' | 'allowed' | 'denied')
                }
                className="min-h-[38px] px-3 rounded-xl bg-[#FAF8FC] border border-[#EAE1F4] text-xs font-semibold text-[#4E3D6E]"
              >
                <option value="all">{t.admin.auditAllOutcomes}</option>
                <option value="allowed">{t.admin.auditAllowed}</option>
                <option value="denied">{t.admin.auditDenied}</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-[#F5EFFB]">
            {filteredLogs.map((entry) => (
              <div
                key={entry.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`font-semibold px-2 py-0.5 rounded-md ${
                        entry.outcome === 'allowed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {entry.outcome === 'allowed' ? t.admin.auditAllowed : t.admin.auditDenied}
                    </span>
                    <span className="font-bold text-[#1A1329]">{entry.actorName}</span>
                    <span className="font-mono text-[#6E6287] uppercase">{entry.actorRole}</span>
                  </div>
                  <p className="text-sm text-[#4E3D6E]">
                    {language === 'bn' ? entry.actionBn : entry.action}
                  </p>
                </div>
                <div className="text-left sm:text-right text-[#6E6287] font-mono shrink-0">
                  <p>{entry.target}</p>
                  <p className="text-[11px]">{new Date(entry.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab 5: Super Admin System Settings */}
      {tab === 'settings' && isSuperAdmin && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-5 max-w-2xl">
          <div className="flex items-center gap-2 text-base font-bold text-[#1A1329]">
            <Settings className="h-5 w-5 text-purple-600" />
            <h3>{t.admin.settingsTitle}</h3>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <label className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4] cursor-pointer">
              <span className="text-sm font-medium text-[#1A1329]">{t.admin.settingsPublicReg}</span>
              <input
                type="checkbox"
                checked={publicRegDraft}
                onChange={(e) => setPublicRegDraft(e.target.checked)}
                className="h-5 w-5 accent-purple-600"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4] cursor-pointer">
              <span className="text-sm font-medium text-[#1A1329]">{t.admin.settingsStrictOwner}</span>
              <input
                type="checkbox"
                checked={strictOwnerDraft}
                onChange={(e) => setStrictOwnerDraft(e.target.checked)}
                className="h-5 w-5 accent-purple-600"
              />
            </label>

            <div>
              <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                {t.admin.settingsMaxSeats}
              </label>
              <div className="flex gap-2">
                {([6, 8] as const).map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setMaxSeatsDraft(count)}
                    className={`min-h-[42px] px-5 rounded-xl text-sm font-semibold border ${
                      maxSeatsDraft === count
                        ? 'bg-[#1A1329] text-white border-[#1A1329]'
                        : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
                    }`}
                  >
                    {count} {t.home.seatsLabel}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                {t.admin.settingsBannerLabel} (বাংলা / English)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={bannerBnDraft}
                  onChange={(e) => setBannerBnDraft(e.target.value)}
                  placeholder={t.admin.settingsBannerPlaceholder}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                />
                <input
                  type="text"
                  value={bannerDraft}
                  onChange={(e) => setBannerDraft(e.target.value)}
                  placeholder="English banner notice..."
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold hover:opacity-95"
            >
              {t.admin.saveSettingsBtn}
            </button>
          </form>
        </section>
      )}

      {/* Tab 6: Security & Backend Readiness */}
      {tab === 'architecture' && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Server className="h-5 w-5 text-purple-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-bold text-[#1A1329]">{t.admin.architectureTitle}</h3>
              <p className="text-sm text-[#53486B] mt-1">{t.admin.architectureDesc}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F2ECF9] text-xs text-[#6E6287]">
                  <th className="py-2.5 pr-4 font-semibold">Module</th>
                  <th className="py-2.5 pr-4 font-semibold">Protocol</th>
                  <th className="py-2.5 pr-4 font-semibold">Endpoint Contract</th>
                  <th className="py-2.5 font-semibold">Security & Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EFFB] text-xs">
                {BACKEND_CONTRACTS.map((c) => (
                  <tr key={c.path}>
                    <td className="py-3 pr-4 font-semibold text-[#1A1329] whitespace-nowrap">
                      {c.module}
                    </td>
                    <td className="py-3 pr-4 font-mono font-bold text-purple-700">{c.method}</td>
                    <td className="py-3 pr-4 font-mono text-[#4E3D6E] whitespace-nowrap">
                      {c.path}
                    </td>
                    <td className="py-3 text-[#53486B]">{c.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
