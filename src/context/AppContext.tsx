import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ASSETS,
  INITIAL_FRIENDS,
  INITIAL_MESSAGES,
  INITIAL_RECENT_ACTIVITY,
  INITIAL_TRANSACTIONS,
  INITIAL_VOICE_ROOMS,
} from '../data/catalog';
import { TranslationBundle, translations } from '../i18n/translations';
import {
  adminService,
  authService,
  chatService,
  ownerService,
  validateEmailOrPhone,
  voiceRoomService,
  walletService,
} from '../services/apiClient';
import {
  AdminOverviewResponse,
  AdminPermissionRequest,
  AdminReport,
  AdminStatusResponse,
  AppRoute,
  AuditLogEntry,
  CallSession,
  ChatAttachment,
  ChatMessage,
  DiamondPackage,
  DiamondTransaction,
  Friend,
  GiftItem,
  Language,
  OwnerDashboardResponse,
  PaymentRequest,
  PaymentSettings,
  RecentActivityItem,
  RoomRole,
  SystemSettings,
  User,
  VipTierId,
  VoiceRoom,
  VoiceRoomCategory,
  VoiceRoomMediaItem,
} from '../types';

interface AppPreferences {
  notifyCalls: boolean;
  notifyRooms: boolean;
  showOnlineStatus: boolean;
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: TranslationBundle;
  currentUser: User | null;
  accessToken: string | null;
  adminStatus: AdminStatusResponse;
  refreshAdminStatus: () => Promise<void>;
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  login: (phoneOrEmail: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: {
    name: string;
    phoneOrEmail: string;
    password: string;
    city: string;
    avatar?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginDemoUser: () => Promise<{ ok: boolean; error?: string }>;
  bootstrapSuperAdmin: (payload: {
    name: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginAdmin: (phoneOrEmail: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginOwner: (phoneOrEmail: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  friends: Friend[];
  selectedFriendId: string;
  setSelectedFriendId: (id: string) => void;
  messages: ChatMessage[];
  sendMessage: (
    friendId: string,
    text: string,
    type?: ChatMessage['type'],
    attachment?: ChatAttachment,
  ) => Promise<void>;
  acceptFriendRequest: (friendId: string) => void;
  declineFriendRequest: (friendId: string) => void;
  addFriendByName: (nameOrId: string) => void;
  recentActivities: RecentActivityItem[];
  voiceRooms: VoiceRoom[];
  activeRoomId: string | null;
  activeRoom: VoiceRoom | null;
  enterVoiceRoom: (roomId: string) => void;
  leaveVoiceRoom: () => void;
  closeVoiceRoom: (roomId: string) => Promise<void>;
  createVoiceRoom: (input: {
    title: string;
    category: Exclude<VoiceRoomCategory, 'all'>;
    totalSeats: 6 | 8;
    isPrivate: boolean;
    announcement: string;
  }) => Promise<void>;
  activeRoomRole: RoomRole;
  setPreviewRoomRole: (role: RoomRole) => void;
  takeSeat: (seatNumber: number) => void;
  stepDownFromSeat: () => void;
  toggleSelfMic: () => void;
  toggleSeatLock: (seatNumber: number) => void;
  manageSeatMember: (
    seatNumber: number,
    action: 'promote_admin' | 'promote_mod' | 'demote_speaker' | 'toggle_mute' | 'kick' | 'ban',
  ) => void;
  inviteListenerToSeat: (listenerId: string) => void;
  banListenerFromRoom: (listenerId: string) => void;
  unbanRoomMember: (userId: string) => void;
  toggleHandRaise: () => void;
  sendRoomChat: (text: string) => void;
  sendRoomGift: (gift: GiftItem, targetName: string) => Promise<{ ok: boolean; message?: string }>;
  shareRoomMedia: (media: Omit<VoiceRoomMediaItem, 'id' | 'sharedBy' | 'sharedAt'>) => void;
  clearRoomMedia: () => void;
  activeCall: CallSession | null;
  startCall: (friend: Friend, type: 'audio' | 'video') => void;
  endCall: () => void;
  toggleCallMute: () => void;
  toggleCallSpeaker: () => void;
  toggleCallCamera: () => void;
  switchCallType: () => void;
  paymentSettings: PaymentSettings;
  diamondPackages: DiamondPackage[];
  paymentRequests: PaymentRequest[];
  transactions: DiamondTransaction[];
  refreshWalletOverview: () => Promise<void>;
  submitPaymentRequest: (payload: {
    packageId: string;
    method: 'bkash' | 'nagad';
    senderNumber: string;
    trxId: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  sendGiftToFriend: (
    gift: GiftItem,
    recipientName: string,
    friendId?: string,
  ) => Promise<{ ok: boolean; message?: string }>;
  activateVipPreview: (tier: Exclude<VipTierId, 'none'>, dailyBonus: number) => void;
  deactivateVipPreview: () => void;
  updateUserProfile: (patch: { name: string; city: string; bio: string }) => Promise<void>;
  preferences: AppPreferences;
  togglePreference: (key: keyof AppPreferences) => void;
  adminUsers: User[];
  adminRooms: AdminOverviewResponse['rooms'];
  reports: AdminReport[];
  auditLogs: AuditLogEntry[];
  adminPermissionRequests: AdminPermissionRequest[];
  adminPaymentRequests: PaymentRequest[];
  adminTransactions: DiamondTransaction[];
  systemSettings: SystemSettings;
  adminLoading: boolean;
  refreshAdminOverview: () => Promise<void>;
  moderateAdminUser: (
    userId: string,
    action: 'suspend' | 'ban' | 'restore' | 'verify',
  ) => Promise<void>;
  assignAdminRole: (userId: string, role: 'admin' | 'moderator' | 'user') => Promise<void>;
  nominateStaffForOwnerApproval: (payload: {
    userId: string;
    requestedRole: 'admin' | 'super_admin' | 'moderator';
    reason?: string;
    assignedRoomIds?: string[];
  }) => Promise<{ ok: boolean; error?: string }>;
  requestStaffPermission: (
    requestedRole: 'admin' | 'moderator',
    reason?: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  appointOwner: (userId: string, ownerPassword: string) => Promise<{ ok: boolean; error?: string }>;
  removeOwner: (userId: string) => Promise<void>;
  resolveReport: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  updateSystemSettings: (patch: Partial<SystemSettings>) => Promise<void>;
  ownerDashboard: OwnerDashboardResponse | null;
  refreshOwnerDashboard: () => Promise<void>;
  createOwnerStaff: (payload: {
    mode: 'new' | 'existing';
    userId?: string;
    name?: string;
    phoneOrEmail?: string;
    password?: string;
    role: 'admin' | 'super_admin' | 'moderator';
    assignedRoomIds?: string[];
    note?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  reviewAdminPermissionRequest: (
    requestId: string,
    decision: 'approved' | 'rejected',
    note?: string,
    assignedRoomIds?: string[],
  ) => Promise<{ ok: boolean; error?: string }>;
  removeOwnerStaff: (userId: string) => Promise<{ ok: boolean; error?: string }>;
  moderateOwnerUser: (
    userId: string,
    action: 'suspend' | 'ban' | 'restore' | 'verify',
  ) => Promise<{ ok: boolean; error?: string }>;
  updatePaymentSettings: (payload: {
    bkashNumber: string;
    nagadNumber: string;
    whatsappNumber: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  createDiamondPackage: (payload: {
    name: string;
    nameBn: string;
    diamonds: number;
    bonusDiamonds: number;
    priceBdt: number;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateDiamondPackage: (
    packageId: string,
    payload: Partial<Omit<DiamondPackage, 'id' | 'createdAt'>>,
  ) => Promise<{ ok: boolean; error?: string }>;
  adjustUserDiamonds: (payload: {
    userId: string;
    action: 'free_grant' | 'add' | 'deduct';
    amount: number;
    reason?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  reviewPaymentRequest: (
    requestId: string,
    decision: 'approved' | 'rejected',
    note?: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_SETTINGS: SystemSettings = {
  publicRegistrationEnabled: true,
  maintenanceBanner: '',
  maintenanceBannerBn: '',
  maxDefaultSeats: 8,
  rateLimitMaxAttempts: 5,
  strictOwnerVerification: true,
};

const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  bkashNumber: '01627230429',
  nagadNumber: '01627230429',
  whatsappNumber: '01605980679',
  updatedAt: '',
  updatedBy: '',
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('bn');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  // Bearer session token stays strictly in React memory (never localStorage/sessionStorage).
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [route, setRouteState] = useState<AppRoute>('home');

  const [adminStatus, setAdminStatus] = useState<AdminStatusResponse>({
    adminSetupRequired: false,
    publicRegistrationEnabled: true,
    maintenanceBanner: '',
    maintenanceBannerBn: '',
  });

  const [friends, setFriends] = useState<Friend[]>(INITIAL_FRIENDS);
  const [selectedFriendId, setSelectedFriendId] = useState<string>(INITIAL_FRIENDS[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);

  const [voiceRooms, setVoiceRooms] = useState<VoiceRoom[]>(INITIAL_VOICE_ROOMS);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [previewRoomRole, setPreviewRoomRole] = useState<RoomRole | null>(null);
  const [handRaisedSelf, setHandRaisedSelf] = useState(false);

  const [activeCall, setActiveCall] = useState<CallSession | null>(null);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>(
    DEFAULT_PAYMENT_SETTINGS,
  );
  const [diamondPackages, setDiamondPackages] = useState<DiamondPackage[]>([]);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);
  const [transactions, setTransactions] = useState<DiamondTransaction[]>(INITIAL_TRANSACTIONS);

  const [preferences, setPreferences] = useState<AppPreferences>({
    notifyCalls: true,
    notifyRooms: true,
    showOnlineStatus: true,
  });

  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [adminRooms, setAdminRooms] = useState<AdminOverviewResponse['rooms']>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [adminPermissionRequests, setAdminPermissionRequests] = useState<AdminPermissionRequest[]>([]);
  const [adminPaymentRequests, setAdminPaymentRequests] = useState<PaymentRequest[]>([]);
  const [adminTransactions, setAdminTransactions] = useState<DiamondTransaction[]>([]);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [adminLoading, setAdminLoading] = useState(false);
  const [ownerDashboard, setOwnerDashboard] = useState<OwnerDashboardResponse | null>(null);

  const [recentActivities, setRecentActivities] =
    useState<RecentActivityItem[]>(INITIAL_RECENT_ACTIVITY);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = useMemo(() => translations[language], [language]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const mapAuthError = useCallback(
    (code?: string): string => {
      switch (code) {
        case 'RATE_LIMITED':
          return t.auth.rateLimitedError;
        case 'USE_PRIVILEGED_PORTAL':
          return t.auth.usePrivilegedPortalError;
        case 'UNAUTHORIZED_ADMIN_LOGIN':
          return t.auth.unauthorizedAdminError;
        case 'UNAUTHORIZED_OWNER_LOGIN':
          return t.auth.unauthorizedOwnerError;
        case 'ACCOUNT_SUSPENDED':
          return t.auth.accountSuspendedError;
        case 'ACCOUNT_BANNED':
          return t.auth.accountBannedError;
        case 'ACCOUNT_ALREADY_EXISTS':
          return t.auth.accountExistsError;
        case 'PRIVILEGED_REGISTRATION_FORBIDDEN':
          return t.auth.privilegedRegBlockedError;
        case 'REGISTRATION_DISABLED':
          return t.auth.registrationDisabledNote;
        case 'INVALID_CREDENTIALS':
          return t.auth.invalidCredentialsError;
        case 'INVALID_CREDENTIALS_FORMAT':
        case 'INVALID_IDENTIFIER':
          return t.auth.identifierInvalidError;
        case 'WEAK_PASSWORD':
          return t.auth.passwordLengthError;
        case 'INVALID_NAME':
          return t.auth.nameRequiredError;
        case 'CURRENT_PASSWORD_INCORRECT':
          return t.profile.passwordIncorrectError;
        case 'DUPLICATE_TRX_ID':
          return t.wallet.duplicateTrxError;
        case 'INVALID_TRX_ID':
          return t.wallet.invalidTrxError;
        case 'INVALID_PAYMENT_PHONE':
          return t.wallet.invalidPaymentPhoneError;
        case 'INSUFFICIENT_DIAMONDS':
          return t.wallet.insufficientDiamonds;
        case 'OWNER_SECRET_NOT_CONFIGURED':
          return t.auth.ownerSecretNotConfiguredError;
        case 'PERMANENT_OWNER_EMAIL_RESERVED':
          return t.auth.permanentOwnerEmailReservedError;
        case 'NEW_PASSWORD_MUST_DIFFER':
          return t.auth.newPasswordMustDifferError;
        case 'PASSWORD_CHANGE_REQUIRED':
          return t.auth.mandatoryPasswordTitle;
        case 'OWNER_APPROVAL_REQUIRED':
          return t.auth.ownerApprovalRequiredError;
        case 'REQUEST_ALREADY_PENDING':
          return t.profile.staffRequestAlreadyPendingError;
        case 'WEAK_ADMIN_PASSWORD':
          return t.ownerConsole.staffPasswordLabel;
        case 'WEAK_NEW_PASSWORD':
          return t.auth.passwordLengthError;
        case 'OWNER_LOCKED_PERMANENT':
        case 'CANNOT_MODIFY_PERMANENT_OWNER':
          return t.admin.permanentOwnerLockedBadge;
        case 'NETWORK_ERROR':
          return t.auth.networkError;
        case 'INVALID_JSON_BODY':
        case 'API_ROUTE_NOT_FOUND':
        case 'INTERNAL_SERVER_ERROR':
          return t.auth.serverError;
        default:
          if (code && code.startsWith('HTTP_5')) {
            return t.auth.serverError;
          }
          return t.auth.invalidFields;
      }
    },
    [t],
  );

  const refreshAdminStatus = useCallback(async () => {
    const res = await authService.getAdminStatus();
    if (res.ok && res.data) {
      setAdminStatus({
        adminSetupRequired: res.data.adminSetupRequired,
        publicRegistrationEnabled: res.data.publicRegistrationEnabled,
        maintenanceBanner: res.data.maintenanceBanner,
        maintenanceBannerBn: res.data.maintenanceBannerBn,
      });
    }
  }, []);

  const refreshPublicPaymentConfig = useCallback(async () => {
    const res = await walletService.getPublicConfig();
    if (res.ok && res.data) {
      setPaymentSettings(res.data.paymentSettings);
      setDiamondPackages(res.data.packages);
    }
  }, []);

  const refreshWalletOverview = useCallback(async () => {
    if (!accessToken) return;
    const res = await walletService.getOverview(accessToken);
    if (res.ok && res.data) {
      setPaymentSettings(res.data.paymentSettings);
      setDiamondPackages(res.data.packages);
      setPaymentRequests(res.data.paymentRequests);
      setTransactions(res.data.transactions);
      setCurrentUser((prev) =>
        prev ? { ...prev, diamonds: res.data!.diamonds } : null,
      );
    }
  }, [accessToken]);

  useEffect(() => {
    void refreshAdminStatus();
    void refreshPublicPaymentConfig();
  }, [refreshAdminStatus, refreshPublicPaymentConfig]);

  useEffect(() => {
    if (accessToken && !currentUser?.mustChangePassword) {
      void refreshWalletOverview();
    }
  }, [accessToken, currentUser?.mustChangePassword, refreshWalletOverview]);

  const setRoute = useCallback(
    (nextRoute: AppRoute) => {
      if (
        nextRoute === 'admin' &&
        ((currentUser?.platformRole !== 'super_admin' &&
          currentUser?.platformRole !== 'admin') ||
          !currentUser?.approvedByOwner ||
          currentUser?.adminApprovalStatus !== 'approved')
      ) {
        showToast(t.admin.accessDeniedDesc);
        return;
      }
      if (nextRoute === 'owner' && currentUser?.platformRole !== 'owner') {
        showToast(t.ownerConsole.accessDeniedDesc);
        return;
      }
      setRouteState(nextRoute);
    },
    [currentUser, showToast, t],
  );

  const recordActivity = (
    kind: RecentActivityItem['kind'],
    title: string,
    titleBn: string,
  ) => {
    setRecentActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        kind,
        title,
        titleBn,
        timeAgo: 'Just now',
        timeAgoBn: 'এইমাত্র',
      },
      ...prev.slice(0, 5),
    ]);
  };

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  const login = async (phoneOrEmail: string, password: string) => {
    if (!validateEmailOrPhone(phoneOrEmail)) {
      return { ok: false, error: t.auth.identifierInvalidError };
    }
    if (password.trim().length < 6) {
      return { ok: false, error: t.auth.passwordLengthError };
    }
    const res = await authService.login(phoneOrEmail, password);
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    setAccessToken(res.data.accessToken);
    setCurrentUser(res.data.user);
    setRouteState('home');
    return { ok: true };
  };

  const register = async (payload: {
    name: string;
    phoneOrEmail: string;
    password: string;
    city: string;
    avatar?: string;
  }) => {
    if (payload.name.trim().length < 2) {
      return { ok: false, error: t.auth.nameRequiredError };
    }
    if (!validateEmailOrPhone(payload.phoneOrEmail)) {
      return { ok: false, error: t.auth.identifierInvalidError };
    }
    if (payload.password.trim().length < 6) {
      return { ok: false, error: t.auth.passwordLengthError };
    }
    const res = await authService.register({
      name: payload.name,
      phoneOrEmail: payload.phoneOrEmail,
      password: payload.password,
      city: payload.city,
      avatar: payload.avatar,
    });
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    setAccessToken(res.data.accessToken);
    setCurrentUser(res.data.user);
    setRouteState('home');
    return { ok: true };
  };

  const loginDemoUser = async () => {
    const res = await authService.loginDemoStandardUser();
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    setAccessToken(res.data.accessToken);
    setCurrentUser(res.data.user);
    setRouteState('home');
    return { ok: true };
  };

  const bootstrapSuperAdmin = async (payload: {
    name: string;
    email: string;
    password: string;
  }) => {
    const res = await authService.bootstrapSuperAdmin(payload);
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    setAccessToken(res.data.accessToken);
    setCurrentUser(res.data.user);
    await refreshAdminStatus();
    setRouteState('admin');
    return { ok: true };
  };

  const loginAdmin = async (phoneOrEmail: string, password: string) => {
    const res = await authService.loginAdmin(phoneOrEmail, password);
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    setAccessToken(res.data.accessToken);
    setCurrentUser(res.data.user);
    setRouteState('admin');
    return { ok: true };
  };

  const loginOwner = async (phoneOrEmail: string, password: string) => {
    const res = await authService.loginOwner(phoneOrEmail, password);
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    setAccessToken(res.data.accessToken);
    setCurrentUser(res.data.user);
    setRouteState('owner');
    return { ok: true };
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!accessToken) return { ok: false, error: t.auth.invalidFields };
    const res = await authService.changePassword(accessToken, currentPassword, newPassword);
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    setAccessToken(res.data.accessToken);
    if (res.data.user) {
      setCurrentUser(res.data.user);
    } else {
      setCurrentUser((prev) => (prev ? { ...prev, mustChangePassword: false } : null));
    }
    showToast(t.profile.passwordUpdatedSuccess);
    return { ok: true };
  };

  const logout = async () => {
    if (accessToken) {
      await authService.logout(accessToken);
    }
    setAccessToken(null);
    setCurrentUser(null);
      setAdminUsers([]);
    setAdminRooms([]);
    setReports([]);
    setAuditLogs([]);
    setAdminPermissionRequests([]);
    setAdminPaymentRequests([]);
    setAdminTransactions([]);
    setPaymentRequests([]);
    setTransactions(INITIAL_TRANSACTIONS);
    setOwnerDashboard(null);
    setActiveRoomId(null);
    setActiveCall(null);
    setRouteState('home');
  };

  const refreshAdminOverview = useCallback(async () => {
    if (
      !accessToken ||
      (currentUser?.platformRole !== 'super_admin' && currentUser?.platformRole !== 'admin') ||
      !currentUser?.approvedByOwner ||
      currentUser?.adminApprovalStatus !== 'approved'
    ) {
      return;
    }
    setAdminLoading(true);
    try {
      const res = await adminService.getOverview(accessToken);
      if (res.ok && res.data) {
        setAdminUsers(res.data.users);
        setAdminRooms(res.data.rooms);
        setReports(res.data.reports);
        setAuditLogs(res.data.auditLogs);
        setAdminPermissionRequests(res.data.adminPermissionRequests ?? []);
        setSystemSettings(res.data.settings);
        if (res.data.paymentSettings) setPaymentSettings(res.data.paymentSettings);
        if (res.data.paymentRequests) setAdminPaymentRequests(res.data.paymentRequests);
        if (res.data.transactions) setAdminTransactions(res.data.transactions);
      }
    } finally {
      setAdminLoading(false);
    }
  }, [accessToken, currentUser]);

  const refreshOwnerDashboard = useCallback(async () => {
    if (
      !accessToken ||
      currentUser?.platformRole !== 'owner' ||
      currentUser?.mustChangePassword
    ) {
      return;
    }
    const res = await ownerService.getDashboard(accessToken);
    if (res.ok && res.data) {
      setOwnerDashboard(res.data);
      setPaymentSettings(res.data.paymentSettings);
    }
  }, [accessToken, currentUser?.platformRole, currentUser?.mustChangePassword]);

  useEffect(() => {
    if (currentUser?.mustChangePassword) return;
    if (route === 'admin') {
      void refreshAdminOverview();
    } else if (route === 'owner') {
      void refreshOwnerDashboard();
    } else if (route === 'wallet') {
      void refreshWalletOverview();
    }
  }, [route, currentUser?.mustChangePassword, refreshAdminOverview, refreshOwnerDashboard, refreshWalletOverview]);

  const sendMessage = async (
    friendId: string,
    text: string,
    type: ChatMessage['type'] = 'text',
    attachment?: ChatAttachment,
  ) => {
    if (!text.trim() && type === 'text' && !attachment) return;
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    const msgId = `m-${Date.now()}`;
    const resolvedType: ChatMessage['type'] = attachment
      ? attachment.kind === 'image'
        ? 'image'
        : 'file'
      : type;
    const newMsg: ChatMessage = {
      id: msgId,
      friendId,
      sender: 'me',
      type: resolvedType,
      text:
        resolvedType === 'voice'
          ? language === 'bn'
            ? 'ভয়েস নোট'
            : 'Voice note'
          : text.trim() || (attachment?.fileName ?? ''),
      durationSec: resolvedType === 'voice' ? 12 : undefined,
      timestamp,
      status: 'sending',
      attachment: attachment ? { ...attachment, uploadState: 'uploaded' } : undefined,
    };
    setMessages((prev) => [...prev, newMsg]);
    await chatService.sendMessage(newMsg);

    window.setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, status: 'sent' } : m)),
      );
    }, 250);
    window.setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, status: 'delivered' } : m)),
      );
    }, 700);
    window.setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, status: 'read' } : m)),
      );
    }, 1500);

    const peer = friends.find((f) => f.id === friendId);
    if (peer) {
      recordActivity(
        'message',
        `Sent a message to ${peer.name}`,
        `${peer.nameBn}-কে বার্তা পাঠিয়েছেন`,
      );
    }

    setFriends((prev) =>
      prev.map((f) => (f.id === friendId ? { ...f, unreadCount: 0 } : f)),
    );
  };

  const acceptFriendRequest = (friendId: string) => {
    setFriends((prev) =>
      prev.map((f) =>
        f.id === friendId
          ? {
              ...f,
              isPendingRequest: false,
              lastSeen: 'Active now',
              lastSeenBn: 'এখন সক্রিয়',
            }
          : f,
      ),
    );
    showToast(language === 'bn' ? 'বন্ধু অনুরোধ গৃহীত হয়েছে' : 'Friend request accepted');
  };

  const declineFriendRequest = (friendId: string) => {
    setFriends((prev) => prev.filter((f) => f.id !== friendId));
  };

  const addFriendByName = (nameOrId: string) => {
    if (!nameOrId.trim()) return;
    const newFriend: Friend = {
      id: `f-${Date.now()}`,
      bondhuId: nameOrId.startsWith('CB-')
        ? nameOrId.trim()
        : `CB-${Math.floor(10000 + Math.random() * 89999)}`,
      name: nameOrId.trim(),
      nameBn: nameOrId.trim(),
      avatar: ASSETS.avatar4,
      status: 'online',
      lastSeen: 'Added just now',
      lastSeenBn: 'এইমাত্র যুক্ত হয়েছেন',
      vipTier: 'none',
      isFavorite: false,
      unreadCount: 0,
      bio: 'Connected on Chat Bondhu.',
      bioBn: 'চ্যাট বন্ধুতে যুক্ত হয়েছেন।',
    };
    setFriends((prev) => [newFriend, ...prev]);
    setSelectedFriendId(newFriend.id);
    showToast(language === 'bn' ? 'নতুন বন্ধু তালিকায় যুক্ত হয়েছে' : 'Friend added to your list');
  };

  const activeRoom = useMemo(
    () => voiceRooms.find((r) => r.id === activeRoomId) ?? null,
    [voiceRooms, activeRoomId],
  );

  const activeRoomRole = useMemo<RoomRole>(() => {
    if (!activeRoom || !currentUser) return 'listener';
    if (previewRoomRole) return previewRoomRole;
    if (activeRoom.hostId === currentUser.id) return 'owner';
    const seated = activeRoom.seats.find((s) => s.userId === currentUser.id);
    if (seated) return seated.role;
    return 'listener';
  }, [activeRoom, currentUser, previewRoomRole]);

  const enterVoiceRoom = (roomId: string) => {
    const room = voiceRooms.find((r) => r.id === roomId);
    if (!room) return;
    setActiveRoomId(roomId);
    if (currentUser && room.hostId === currentUser.id) {
      setPreviewRoomRole('owner');
    } else {
      setPreviewRoomRole(null);
    }
    setHandRaisedSelf(false);
  };

  const leaveVoiceRoom = () => {
    if (activeRoomId && currentUser) {
      setVoiceRooms((prev) =>
        prev.map((room) => {
          if (room.id !== activeRoomId) return room;
          return {
            ...room,
            seats: room.seats.map((s) =>
              s.userId === currentUser.id && s.role !== 'owner'
                ? {
                    ...s,
                    userId: null,
                    name: null,
                    nameBn: null,
                    avatar: null,
                    role: 'speaker',
                    isMuted: false,
                    isSpeaking: false,
                  }
                : s,
            ),
          };
        }),
      );
    }
    setActiveRoomId(null);
    setPreviewRoomRole(null);
  };

  const closeVoiceRoom = async (roomId: string) => {
    if (
      accessToken &&
      (currentUser?.platformRole === 'super_admin' || currentUser?.platformRole === 'admin')
    ) {
      const res = await adminService.closeRoom(accessToken, roomId);
      if (res.ok) {
        await refreshAdminOverview();
      }
    }
    setVoiceRooms((prev) => prev.filter((r) => r.id !== roomId));
    if (activeRoomId === roomId) {
      setActiveRoomId(null);
      setPreviewRoomRole(null);
    }
    showToast(language === 'bn' ? 'ভয়েস রুম বন্ধ করা হয়েছে' : 'Voice room closed');
  };

  const createVoiceRoom = async (input: {
    title: string;
    category: Exclude<VoiceRoomCategory, 'all'>;
    totalSeats: 6 | 8;
    isPrivate: boolean;
    announcement: string;
  }) => {
    if (!currentUser) return;
    const seats = Array.from({ length: input.totalSeats }, (_, idx) => {
      if (idx === 0) {
        return {
          seatNumber: 1,
          userId: currentUser.id,
          name: currentUser.name,
          nameBn: currentUser.nameBn,
          avatar: currentUser.avatar,
          role: 'owner' as RoomRole,
          isMuted: false,
          isSpeaking: true,
          isLocked: false,
          vipTier: currentUser.vipTier,
          receivedDiamonds: 0,
        };
      }
      return {
        seatNumber: idx + 1,
        userId: null,
        name: null,
        nameBn: null,
        avatar: null,
        role: 'speaker' as RoomRole,
        isMuted: false,
        isSpeaking: false,
        isLocked: false,
        vipTier: 'none' as VipTierId,
        receivedDiamonds: 0,
      };
    });

    const newRoom: VoiceRoom = {
      id: `room-${Date.now()}`,
      title: input.title.trim() || 'Community Adda',
      titleBn: input.title.trim() || 'বন্ধুদের আড্ডা রুম',
      category: input.category,
      hostId: currentUser.id,
      hostName: currentUser.name,
      hostNameBn: currentUser.nameBn,
      hostAvatar: currentUser.avatar,
      isPrivate: input.isPrivate,
      totalSeats: input.totalSeats,
      listenerCount: 1,
      announcement: input.announcement.trim() || 'Welcome to the room!',
      announcementBn: input.announcement.trim() || 'সকলকে স্বাগতম! ভদ্রতা বজায় রাখুন।',
      seats,
      listeners: [],
      messages: [
        {
          id: `rm-${Date.now()}`,
          senderName: language === 'bn' ? currentUser.nameBn : currentUser.name,
          senderRole: 'owner',
          text:
            language === 'bn'
              ? 'নতুন ভয়েস রুম শুরু হয়েছে। সবাইকে স্বাগতম!'
              : 'Room is now live. Welcome everyone!',
          type: 'system',
          timestamp: 'Now',
        },
      ],
    };
    await voiceRoomService.createRoom(newRoom);
    setVoiceRooms((prev) => [newRoom, ...prev]);
    setActiveRoomId(newRoom.id);
    setPreviewRoomRole('owner');
  };

  const takeSeat = (seatNumber: number) => {
    if (!activeRoom || !currentUser) return;
    const targetSeat = activeRoom.seats.find((s) => s.seatNumber === seatNumber);
    if (!targetSeat || targetSeat.isLocked || targetSeat.userId) return;

    const assignedRole: RoomRole =
      activeRoomRole === 'owner' || activeRoomRole === 'admin' || activeRoomRole === 'moderator'
        ? activeRoomRole
        : 'speaker';

    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          seats: room.seats.map((s) => {
            if (s.userId === currentUser.id) {
              return {
                ...s,
                userId: null,
                name: null,
                nameBn: null,
                avatar: null,
                role: 'speaker',
                isMuted: false,
                isSpeaking: false,
              };
            }
            if (s.seatNumber === seatNumber) {
              return {
                ...s,
                userId: currentUser.id,
                name: currentUser.name,
                nameBn: currentUser.nameBn,
                avatar: currentUser.avatar,
                role: assignedRole,
                isMuted: false,
                isSpeaking: true,
                vipTier: currentUser.vipTier,
              };
            }
            return s;
          }),
        };
      }),
    );
    setHandRaisedSelf(false);
  };

  const stepDownFromSeat = () => {
    if (!activeRoom || !currentUser) return;
    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          seats: room.seats.map((s) =>
            s.userId === currentUser.id
              ? {
                  ...s,
                  userId: null,
                  name: null,
                  nameBn: null,
                  avatar: null,
                  role: 'speaker',
                  isMuted: false,
                  isSpeaking: false,
                }
              : s,
          ),
        };
      }),
    );
  };

  const toggleSelfMic = () => {
    if (!activeRoom || !currentUser) return;
    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          seats: room.seats.map((s) =>
            s.userId === currentUser.id
              ? { ...s, isMuted: !s.isMuted, isSpeaking: s.isMuted }
              : s,
          ),
        };
      }),
    );
  };

  const toggleSeatLock = (seatNumber: number) => {
    if (!activeRoom) return;
    if (activeRoomRole !== 'owner' && activeRoomRole !== 'admin') {
      showToast(t.voiceRoom.noPermission);
      return;
    }
    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          seats: room.seats.map((s) =>
            s.seatNumber === seatNumber && !s.userId
              ? { ...s, isLocked: !s.isLocked }
              : s,
          ),
        };
      }),
    );
  };

  const manageSeatMember = (
    seatNumber: number,
    action: 'promote_admin' | 'promote_mod' | 'demote_speaker' | 'toggle_mute' | 'kick' | 'ban',
  ) => {
    if (!activeRoom) return;
    const seat = activeRoom.seats.find((s) => s.seatNumber === seatNumber);
    if (!seat || !seat.userId) return;

    if (!voiceRoomService.canManageRole(activeRoomRole, seat.role)) {
      showToast(t.voiceRoom.noPermission);
      return;
    }

    if (action === 'promote_admin' && activeRoomRole !== 'owner') {
      showToast(t.voiceRoom.noPermission);
      return;
    }

    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        const nextBanned =
          action === 'ban' && seat.userId
            ? [
                ...(room.bannedUsers ?? []).filter((b) => b.userId !== seat.userId),
                {
                  userId: seat.userId,
                  name: seat.name ?? 'Member',
                  nameBn: seat.nameBn ?? 'সদস্য',
                  avatar: seat.avatar,
                  bannedByRole: activeRoomRole,
                  bannedAt: 'Now',
                },
              ]
            : room.bannedUsers;

        return {
          ...room,
          bannedUsers: nextBanned,
          seats: room.seats.map((s) => {
            if (s.seatNumber !== seatNumber) return s;
            if (action === 'promote_admin') return { ...s, role: 'admin' };
            if (action === 'promote_mod') return { ...s, role: 'moderator' };
            if (action === 'demote_speaker') return { ...s, role: 'speaker' };
            if (action === 'toggle_mute') {
              return { ...s, isMuted: !s.isMuted, isSpeaking: s.isMuted };
            }
            if (action === 'kick' || action === 'ban') {
              return {
                ...s,
                userId: null,
                name: null,
                nameBn: null,
                avatar: null,
                role: 'speaker',
                isMuted: false,
                isSpeaking: false,
              };
            }
            return s;
          }),
        };
      }),
    );

    if (action === 'ban') {
      showToast(
        language === 'bn' ? 'সদস্যকে রুম থেকে ব্যান করা হয়েছে' : 'Member banned from room',
      );
    }
  };

  const banListenerFromRoom = (listenerId: string) => {
    if (!activeRoom) return;
    if (!voiceRoomService.getPermissions(activeRoomRole).canBanFromRoom) {
      showToast(t.voiceRoom.noPermission);
      return;
    }
    const listener = activeRoom.listeners.find((l) => l.userId === listenerId);
    if (!listener) return;
    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          listeners: room.listeners.filter((l) => l.userId !== listenerId),
          bannedUsers: [
            ...(room.bannedUsers ?? []).filter((b) => b.userId !== listenerId),
            {
              userId: listener.userId,
              name: listener.name,
              nameBn: listener.nameBn,
              avatar: listener.avatar,
              bannedByRole: activeRoomRole,
              bannedAt: 'Now',
            },
          ],
        };
      }),
    );
    showToast(
      language === 'bn' ? 'শ্রোতাকে রুম থেকে ব্যান করা হয়েছে' : 'Listener banned from room',
    );
  };

  const unbanRoomMember = (userId: string) => {
    if (!activeRoom) return;
    if (!voiceRoomService.getPermissions(activeRoomRole).canBanFromRoom) {
      showToast(t.voiceRoom.noPermission);
      return;
    }
    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          bannedUsers: (room.bannedUsers ?? []).filter((b) => b.userId !== userId),
        };
      }),
    );
  };

  const inviteListenerToSeat = (listenerId: string) => {
    if (!activeRoom) return;
    if (activeRoomRole !== 'owner' && activeRoomRole !== 'admin' && activeRoomRole !== 'moderator') {
      showToast(t.voiceRoom.noPermission);
      return;
    }
    const listener = activeRoom.listeners.find((l) => l.userId === listenerId);
    const openSeat = activeRoom.seats.find((s) => !s.userId && !s.isLocked);
    if (!listener || !openSeat) return;

    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          listeners: room.listeners.filter((l) => l.userId !== listenerId),
          seats: room.seats.map((s) =>
            s.seatNumber === openSeat.seatNumber
              ? {
                  ...s,
                  userId: listener.userId,
                  name: listener.name,
                  nameBn: listener.nameBn,
                  avatar: listener.avatar,
                  role: 'speaker',
                  isMuted: false,
                  isSpeaking: true,
                  vipTier: listener.vipTier,
                }
              : s,
          ),
        };
      }),
    );
  };

  const toggleHandRaise = () => {
    setHandRaisedSelf((prev) => !prev);
    showToast(
      !handRaisedSelf
        ? language === 'bn'
          ? 'কথা বলার জন্য হাত তোলা হয়েছে'
          : 'Hand raised for speaker queue'
        : language === 'bn'
        ? 'হাত নামানো হয়েছে'
        : 'Hand lowered',
    );
  };

  const sendRoomChat = (text: string) => {
    if (!activeRoom || !currentUser || !text.trim()) return;
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          messages: [
            ...room.messages,
            {
              id: `rm-${Date.now()}`,
              senderName: language === 'bn' ? currentUser.nameBn : currentUser.name,
              senderRole: activeRoomRole,
              text: text.trim(),
              type: 'chat',
              timestamp,
            },
          ],
        };
      }),
    );
  };

  const sendRoomGift = async (gift: GiftItem, targetName: string) => {
    if (!activeRoom || !currentUser) return { ok: false };
    const result = accessToken
      ? await walletService.sendVirtualGiftServer(accessToken, {
          cost: gift.diamonds,
          recipientName: targetName,
          giftName: gift.name,
          giftNameBn: gift.nameBn,
        })
      : await walletService.sendVirtualGift({
          senderBalance: currentUser.diamonds,
          cost: gift.diamonds,
          recipientName: targetName,
          giftName: gift.name,
          giftNameBn: gift.nameBn,
        });
    if (!result.ok || !result.data) {
      showToast(t.wallet.insufficientDiamonds);
      return { ok: false, message: t.wallet.insufficientDiamonds };
    }
    const { newBalance, transaction } = result.data;
    setCurrentUser((prev) => (prev ? { ...prev, diamonds: newBalance } : null));
    setTransactions((prev) => [transaction, ...prev]);

    const giftLabel = language === 'bn' ? gift.nameBn : gift.name;
    const senderDisplay = language === 'bn' ? currentUser.nameBn : currentUser.name;
    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          seats: room.seats.map((s) =>
            s.seatNumber === 1
              ? { ...s, receivedDiamonds: s.receivedDiamonds + gift.diamonds }
              : s,
          ),
          messages: [
            ...room.messages,
            {
              id: `rm-gift-${Date.now()}`,
              senderName: senderDisplay,
              senderRole: activeRoomRole,
              text:
                language === 'bn'
                  ? `${targetName}-কে ${giftLabel} (${gift.diamonds} ডায়মন্ড) উপহার দিয়েছেন`
                  : `Sent ${giftLabel} (${gift.diamonds} diamonds) to ${targetName}`,
              type: 'gift',
              timestamp: 'Now',
            },
          ],
        };
      }),
    );
    showToast(t.voiceRoom.giftSentToast);
    return { ok: true };
  };

  const shareRoomMedia = (
    media: Omit<VoiceRoomMediaItem, 'id' | 'sharedBy' | 'sharedAt'>,
  ) => {
    if (!activeRoom || !currentUser) return;
    const senderDisplay = language === 'bn' ? currentUser.nameBn : currentUser.name;
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    const item: VoiceRoomMediaItem = {
      ...media,
      id: `media-${Date.now()}`,
      sharedBy: senderDisplay,
      sharedAt: timestamp,
    };
    setVoiceRooms((prev) =>
      prev.map((room) => {
        if (room.id !== activeRoom.id) return room;
        return {
          ...room,
          sharedMedia: item,
          messages: [
            ...room.messages,
            {
              id: `rm-media-${Date.now()}`,
              senderName: senderDisplay,
              senderRole: activeRoomRole,
              text:
                language === 'bn'
                  ? `মিডিয়া স্টেজে শেয়ার করেছেন: ${item.title}`
                  : `Shared to media stage: ${item.title}`,
              type: 'system',
              timestamp,
            },
          ],
        };
      }),
    );
  };

  const clearRoomMedia = () => {
    if (!activeRoom) return;
    setVoiceRooms((prev) =>
      prev.map((room) =>
        room.id === activeRoom.id ? { ...room, sharedMedia: null } : room,
      ),
    );
  };

  const startCall = (friend: Friend, type: 'audio' | 'video') => {
    const call: CallSession = {
      id: `call-${Date.now()}`,
      type,
      peerId: friend.id,
      peerName: friend.name,
      peerNameBn: friend.nameBn,
      peerAvatar: friend.avatar,
      videoPortrait: ASSETS.videoPortrait,
      status: 'ringing',
      isMuted: false,
      isSpeakerOn: type === 'video',
      isCameraOn: type === 'video',
      startedAt: Date.now(),
    };
    setActiveCall(call);
    window.setTimeout(() => {
      setActiveCall((prev) =>
        prev && prev.id === call.id ? { ...prev, status: 'connected', startedAt: Date.now() } : prev,
      );
    }, 1500);
  };

  const endCall = () => {
    if (activeCall) {
      const peerId = activeCall.peerId;
      const callKind = activeCall.type;
      setMessages((prev) => [
        ...prev,
        {
          id: `m-call-${Date.now()}`,
          friendId: peerId,
          sender: 'me',
          type: 'call_log',
          callKind,
          text:
            callKind === 'video'
              ? language === 'bn'
                ? 'ভিডিও কল সম্পন্ন'
                : 'Video call completed'
              : language === 'bn'
              ? 'অডিও কল সম্পন্ন'
              : 'Audio call completed',
          timestamp: 'Now',
        },
      ]);
    }
    setActiveCall(null);
  };

  const toggleCallMute = () =>
    setActiveCall((prev) => (prev ? { ...prev, isMuted: !prev.isMuted } : null));
  const toggleCallSpeaker = () =>
    setActiveCall((prev) => (prev ? { ...prev, isSpeakerOn: !prev.isSpeakerOn } : null));
  const toggleCallCamera = () =>
    setActiveCall((prev) => (prev ? { ...prev, isCameraOn: !prev.isCameraOn } : null));
  const switchCallType = () =>
    setActiveCall((prev) =>
      prev
        ? {
            ...prev,
            type: prev.type === 'audio' ? 'video' : 'audio',
            isCameraOn: prev.type === 'audio',
          }
        : null,
    );

  const submitPaymentRequest = async (payload: {
    packageId: string;
    method: 'bkash' | 'nagad';
    senderNumber: string;
    trxId: string;
  }) => {
    if (!accessToken) return { ok: false, error: t.auth.invalidFields };
    const res = await walletService.submitPaymentRequest(accessToken, payload);
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    await refreshWalletOverview();
    showToast(t.wallet.paymentPendingTitle);
    return { ok: true };
  };

  const sendGiftToFriend = async (gift: GiftItem, recipientName: string, friendId?: string) => {
    if (!currentUser) return { ok: false };
    const res = accessToken
      ? await walletService.sendVirtualGiftServer(accessToken, {
          cost: gift.diamonds,
          recipientName,
          giftName: gift.name,
          giftNameBn: gift.nameBn,
        })
      : await walletService.sendVirtualGift({
          senderBalance: currentUser.diamonds,
          cost: gift.diamonds,
          recipientName,
          giftName: gift.name,
          giftNameBn: gift.nameBn,
        });
    if (!res.ok || !res.data) {
      showToast(t.wallet.insufficientDiamonds);
      return { ok: false, message: t.wallet.insufficientDiamonds };
    }
    setCurrentUser((prev) => (prev ? { ...prev, diamonds: res.data!.newBalance } : null));
    setTransactions((prev) => [res.data!.transaction, ...prev]);
    if (friendId) {
      setMessages((prev) => [
        ...prev,
        {
          id: `m-gift-${Date.now()}`,
          friendId,
          sender: 'me',
          type: 'gift',
          giftName: language === 'bn' ? gift.nameBn : gift.name,
          giftDiamonds: gift.diamonds,
          text: `${language === 'bn' ? gift.nameBn : gift.name}`,
          timestamp: 'Now',
        },
      ]);
    }
    showToast(t.wallet.giftSuccess);
    return { ok: true };
  };

  const activateVipPreview = (tier: Exclude<VipTierId, 'none'>, dailyBonus: number) => {
    if (!currentUser) return;
    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            vipTier: tier,
            diamonds: prev.diamonds + dailyBonus,
          }
        : null,
    );
    showToast(
      language === 'bn'
        ? `ভিআইপি প্রিভিউ (${tier.toUpperCase()}) চালু হয়েছে +${dailyBonus} বোনাস`
        : `VIP Preview (${tier.toUpperCase()}) active +${dailyBonus} bonus`,
    );
  };

  const deactivateVipPreview = () => {
    setCurrentUser((prev) => (prev ? { ...prev, vipTier: 'none' } : null));
  };

  const updateUserProfile = async (patch: { name: string; city: string; bio: string }) => {
    if (accessToken) {
      const res = await authService.updateSelfProfile(accessToken, patch);
      if (res.ok && res.data?.user) {
        setCurrentUser(res.data.user);
        showToast(language === 'bn' ? 'প্রোফাইল আপডেট হয়েছে' : 'Profile updated');
        return;
      }
    }
    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            name: patch.name,
            nameBn: patch.name,
            city: patch.city,
            cityBn: patch.city,
            bio: patch.bio,
            bioBn: patch.bio,
          }
        : null,
    );
    showToast(language === 'bn' ? 'প্রোফাইল আপডেট হয়েছে' : 'Profile updated');
  };

  const togglePreference = (key: keyof AppPreferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const moderateAdminUser = async (
    userId: string,
    action: 'suspend' | 'ban' | 'restore' | 'verify',
  ) => {
    if (!accessToken) return;
    const res = await adminService.moderateUser(accessToken, userId, action);
    if (!res.ok) {
      showToast(mapAuthError(res.error));
      return;
    }
    await refreshAdminOverview();
  };

  const assignAdminRole = async (
    userId: string,
    role: 'admin' | 'moderator' | 'user',
  ) => {
    if (!accessToken) return;
    const res = await adminService.assignRole(accessToken, userId, role);
    if (!res.ok) {
      showToast(mapAuthError(res.error));
      return;
    }
    await refreshAdminOverview();
  };

  const nominateStaffForOwnerApproval = async (payload: {
    userId: string;
    requestedRole: 'admin' | 'super_admin' | 'moderator';
    reason?: string;
    assignedRoomIds?: string[];
  }) => {
    if (!accessToken) return { ok: false, error: t.admin.accessDeniedDesc };
    const res = await adminService.requestStaffApproval(accessToken, payload);
    if (!res.ok) {
      const msg = mapAuthError(res.error);
      showToast(msg);
      return { ok: false, error: msg };
    }
    await refreshAdminOverview();
    showToast(t.admin.nominationSentToast);
    return { ok: true };
  };

  const requestStaffPermission = async (
    requestedRole: 'admin' | 'moderator',
    reason?: string,
  ) => {
    if (!accessToken) return { ok: false, error: t.auth.invalidFields };
    const res = await authService.requestStaffPermission(accessToken, { requestedRole, reason });
    if (!res.ok || !res.data) {
      const msg = mapAuthError(res.error);
      showToast(msg);
      return { ok: false, error: msg };
    }
    setCurrentUser(res.data.user);
    showToast(t.profile.staffStatusPending);
    return { ok: true };
  };

  const appointOwner = async (userId: string, ownerPassword: string) => {
    if (!accessToken) return { ok: false, error: t.admin.accessDeniedDesc };
    const res = await adminService.appointOwner(accessToken, userId, ownerPassword);
    if (!res.ok) {
      return { ok: false, error: res.error || t.admin.superAdminOnlyNote };
    }
    await refreshAdminOverview();
    showToast(
      language === 'bn'
        ? 'সুরক্ষিত ওনার নিয়োগ সম্পন্ন হয়েছে'
        : 'Protected Owner appointed',
    );
    return { ok: true };
  };

  const removeOwner = async (userId: string) => {
    if (!accessToken) return;
    const res = await adminService.removeOwner(accessToken, userId);
    if (!res.ok) {
      showToast(t.admin.superAdminOnlyNote);
      return;
    }
    await refreshAdminOverview();
    showToast(
      language === 'bn' ? 'ওনার ক্ষমতা প্রত্যাহার করা হয়েছে' : 'Owner privilege revoked',
    );
  };

  const resolveReport = async (
    reportId: string,
    status: 'resolved' | 'dismissed',
  ) => {
    if (!accessToken) return;
    const res = await adminService.resolveReport(accessToken, reportId, status);
    if (res.ok) {
      await refreshAdminOverview();
    }
  };

  const updateSystemSettings = async (patch: Partial<SystemSettings>) => {
    if (!accessToken) return;
    const res = await adminService.updateSettings(accessToken, patch);
    if (!res.ok) {
      showToast(t.admin.superAdminOnlyNote);
      return;
    }
    await refreshAdminOverview();
    await refreshAdminStatus();
    showToast(
      language === 'bn' ? 'সিস্টেম সেটিংস সংরক্ষিত হয়েছে' : 'System settings saved',
    );
  };

  const moderateOwnerUser = async (
    userId: string,
    action: 'suspend' | 'ban' | 'restore' | 'verify',
  ) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.moderateUser(accessToken, userId, action);
    if (!res.ok) {
      const errMsg = res.error || t.ownerConsole.accessDeniedDesc;
      showToast(errMsg);
      return { ok: false, error: errMsg };
    }
    await refreshOwnerDashboard();
    return { ok: true };
  };

  const updatePaymentSettings = async (payload: {
    bkashNumber: string;
    nagadNumber: string;
    whatsappNumber: string;
  }) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.updatePaymentSettings(accessToken, payload);
    if (!res.ok || !res.data) {
      return { ok: false, error: mapAuthError(res.error) };
    }
    setPaymentSettings(res.data.paymentSettings);
    await refreshOwnerDashboard();
    showToast(t.ownerConsole.paymentSettingsSaved);
    return { ok: true };
  };

  const createDiamondPackage = async (payload: {
    name: string;
    nameBn: string;
    diamonds: number;
    bonusDiamonds: number;
    priceBdt: number;
  }) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.createPackage(accessToken, payload);
    if (!res.ok) {
      return { ok: false, error: res.error || t.auth.invalidFields };
    }
    await refreshOwnerDashboard();
    await refreshPublicPaymentConfig();
    return { ok: true };
  };

  const updateDiamondPackage = async (
    packageId: string,
    payload: Partial<Omit<DiamondPackage, 'id' | 'createdAt'>>,
  ) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.updatePackage(accessToken, packageId, payload);
    if (!res.ok) {
      return { ok: false, error: res.error || t.auth.invalidFields };
    }
    await refreshOwnerDashboard();
    await refreshPublicPaymentConfig();
    return { ok: true };
  };

  const adjustUserDiamonds = async (payload: {
    userId: string;
    action: 'free_grant' | 'add' | 'deduct';
    amount: number;
    reason?: string;
  }) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.adjustDiamonds(accessToken, payload);
    if (!res.ok) {
      return { ok: false, error: res.error || t.auth.invalidFields };
    }
    await refreshOwnerDashboard();
    await refreshWalletOverview();
    return { ok: true };
  };

  const reviewPaymentRequest = async (
    requestId: string,
    decision: 'approved' | 'rejected',
    note?: string,
  ) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.reviewPaymentRequest(accessToken, requestId, decision, note);
    if (!res.ok) {
      return { ok: false, error: res.error || t.auth.invalidFields };
    }
    await refreshOwnerDashboard();
    await refreshWalletOverview();
    return { ok: true };
  };

  const createOwnerStaff = async (payload: {
    mode: 'new' | 'existing';
    userId?: string;
    name?: string;
    phoneOrEmail?: string;
    password?: string;
    role: 'admin' | 'super_admin' | 'moderator';
    assignedRoomIds?: string[];
    note?: string;
  }) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.createStaff(accessToken, payload);
    if (!res.ok) {
      const msg = mapAuthError(res.error);
      return { ok: false, error: msg };
    }
    await refreshOwnerDashboard();
    showToast(
      payload.role === 'moderator'
        ? t.ownerConsole.createModeratorBtn
        : t.ownerConsole.createNewAdminBtn,
    );
    return { ok: true };
  };

  const reviewAdminPermissionRequest = async (
    requestId: string,
    decision: 'approved' | 'rejected',
    note?: string,
    assignedRoomIds?: string[],
  ) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.reviewPermissionRequest(
      accessToken,
      requestId,
      decision,
      note,
      assignedRoomIds,
    );
    if (!res.ok) {
      const msg = mapAuthError(res.error);
      showToast(msg);
      return { ok: false, error: msg };
    }
    await refreshOwnerDashboard();
    showToast(
      decision === 'approved'
        ? t.ownerConsole.approveAdminBtn
        : t.ownerConsole.rejectAdminBtn,
    );
    return { ok: true };
  };

  const removeOwnerStaff = async (userId: string) => {
    if (!accessToken) return { ok: false, error: t.ownerConsole.accessDeniedDesc };
    const res = await ownerService.removeStaff(accessToken, userId);
    if (!res.ok) {
      const msg = mapAuthError(res.error);
      showToast(msg);
      return { ok: false, error: msg };
    }
    await refreshOwnerDashboard();
    showToast(
      language === 'bn'
        ? 'অ্যাডমিন/মডারেটর ক্ষমতা তাৎক্ষণিক বাতিল করা হয়েছে'
        : 'Staff permissions revoked immediately',
    );
    return { ok: true };
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        currentUser,
        accessToken,
        adminStatus,
        refreshAdminStatus,
        route,
        setRoute,
        login,
        register,
        loginDemoUser,
        bootstrapSuperAdmin,
        loginAdmin,
        loginOwner,
        changePassword,
        logout,
        friends,
        selectedFriendId,
        setSelectedFriendId,
        messages,
        sendMessage,
        acceptFriendRequest,
        declineFriendRequest,
        addFriendByName,
        recentActivities,
        voiceRooms,
        activeRoomId,
        activeRoom,
        enterVoiceRoom,
        leaveVoiceRoom,
        closeVoiceRoom,
        createVoiceRoom,
        activeRoomRole,
        setPreviewRoomRole: (role) => setPreviewRoomRole(role),
        takeSeat,
        stepDownFromSeat,
        toggleSelfMic,
        toggleSeatLock,
        manageSeatMember,
        inviteListenerToSeat,
        banListenerFromRoom,
        unbanRoomMember,
        toggleHandRaise,
        sendRoomChat,
        sendRoomGift,
        shareRoomMedia,
        clearRoomMedia,
        activeCall,
        startCall,
        endCall,
        toggleCallMute,
        toggleCallSpeaker,
        toggleCallCamera,
        switchCallType,
        paymentSettings,
        diamondPackages,
        paymentRequests,
        transactions,
        refreshWalletOverview,
        submitPaymentRequest,
        sendGiftToFriend,
        activateVipPreview,
        deactivateVipPreview,
        updateUserProfile,
        preferences,
        togglePreference,
        adminUsers,
        adminRooms,
        reports,
        auditLogs,
        adminPermissionRequests,
        adminPaymentRequests,
        adminTransactions,
        systemSettings,
        adminLoading,
        refreshAdminOverview,
        moderateAdminUser,
        assignAdminRole,
        nominateStaffForOwnerApproval,
        requestStaffPermission,
        appointOwner,
        removeOwner,
        resolveReport,
        updateSystemSettings,
        ownerDashboard,
        refreshOwnerDashboard,
        createOwnerStaff,
        reviewAdminPermissionRequest,
        removeOwnerStaff,
        moderateOwnerUser,
        updatePaymentSettings,
        createDiamondPackage,
        updateDiamondPackage,
        adjustUserDiamonds,
        reviewPaymentRequest,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
