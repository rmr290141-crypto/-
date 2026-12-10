import {
  AdminOverviewResponse,
  AdminPermissionRequest,
  AdminReport,
  AdminStatusResponse,
  AuditLogEntry,
  ChatAttachment,
  ChatMessage,
  DiamondPackage,
  DiamondTransaction,
  OwnerDashboardResponse,
  PaymentRequest,
  PaymentSettings,
  RoomRole,
  SystemSettings,
  User,
  VoiceRoom,
} from '../types';

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  wsUrl: import.meta.env.VITE_WS_URL || 'wss://api.chatbondhu.example/ws',
};

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  retryAfterSec?: number;
}

export interface AuthSessionResponse {
  accessToken: string;
  expiresInSec: number;
  user: User;
}

export interface RoomPermissionSet {
  canCloseRoom: boolean;
  canLockSeats: boolean;
  canPromoteAdmin: boolean;
  canPromoteModerator: boolean;
  canDemoteToSpeaker: boolean;
  canMuteOthers: boolean;
  canInviteToSeat: boolean;
  canKickFromSeat: boolean;
  canBanFromRoom: boolean;
  canSpeak: boolean;
}

export const ROOM_ROLE_PERMISSIONS: Record<RoomRole, RoomPermissionSet> = {
  owner: {
    canCloseRoom: true,
    canLockSeats: true,
    canPromoteAdmin: true,
    canPromoteModerator: true,
    canDemoteToSpeaker: true,
    canMuteOthers: true,
    canInviteToSeat: true,
    canKickFromSeat: true,
    canBanFromRoom: true,
    canSpeak: true,
  },
  admin: {
    canCloseRoom: false,
    canLockSeats: true,
    canPromoteAdmin: false,
    canPromoteModerator: true,
    canDemoteToSpeaker: true,
    canMuteOthers: true,
    canInviteToSeat: true,
    canKickFromSeat: true,
    canBanFromRoom: true,
    canSpeak: true,
  },
  moderator: {
    canCloseRoom: false,
    canLockSeats: false,
    canPromoteAdmin: false,
    canPromoteModerator: false,
    canDemoteToSpeaker: false,
    canMuteOthers: true,
    canInviteToSeat: true,
    canKickFromSeat: true,
    canBanFromRoom: true,
    canSpeak: true,
  },
  speaker: {
    canCloseRoom: false,
    canLockSeats: false,
    canPromoteAdmin: false,
    canPromoteModerator: false,
    canDemoteToSpeaker: false,
    canMuteOthers: false,
    canInviteToSeat: false,
    canKickFromSeat: false,
    canBanFromRoom: false,
    canSpeak: true,
  },
  listener: {
    canCloseRoom: false,
    canLockSeats: false,
    canPromoteAdmin: false,
    canPromoteModerator: false,
    canDemoteToSpeaker: false,
    canMuteOthers: false,
    canInviteToSeat: false,
    canKickFromSeat: false,
    canBanFromRoom: false,
    canSpeak: false,
  },
};

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toAsciiDigits(input: string): string {
  return input.replace(/[০-৯]/g, (ch) => {
    const idx = BENGALI_DIGITS.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

export function normalizePhoneNumber(input: string): string {
  const ascii = toAsciiDigits(input).trim();
  let stripped = ascii.replace(/[\s().-]/g, '');
  if (stripped.startsWith('00880')) {
    stripped = `+880${stripped.slice(5)}`;
  }
  if (stripped.startsWith('+88001') && stripped.length === 15) {
    stripped = `+880${stripped.slice(5)}`;
  } else if (stripped.startsWith('88001') && stripped.length === 14) {
    stripped = `+880${stripped.slice(4)}`;
  } else if (stripped.startsWith('8801') && stripped.length === 13) {
    stripped = `+${stripped}`;
  } else if (stripped.startsWith('01') && stripped.length === 11) {
    stripped = `+88${stripped}`;
  } else if (/^1[3-9]\d{8}$/.test(stripped)) {
    stripped = `+880${stripped}`;
  }
  return stripped;
}

export function validateEmailOrPhone(input: string): boolean {
  const ascii = toAsciiDigits(input).trim();
  if (!ascii) return false;
  if (ascii.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ascii.toLowerCase());
  }
  const normalized = normalizePhoneNumber(ascii);
  return /^\+8801[3-9]\d{8}$/.test(normalized) || /^\+?\d{7,15}$/.test(normalized);
}

export function validatePaymentPhone(input: string): boolean {
  const normalized = normalizePhoneNumber(input);
  return /^\+8801[3-9]\d{8}$/.test(normalized) || /^\+?\d{7,15}$/.test(normalized);
}

export function buildWhatsAppLink(phone: string): string {
  const digits = toAsciiDigits(phone).replace(/\D/g, '');
  const international =
    digits.startsWith('01') && digits.length === 11 ? `88${digits}` : digits;
  return `https://wa.me/${international}`;
}

async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    token?: string | null;
    body?: unknown;
  } = {},
): Promise<ServiceResult<T>> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (options.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }

    const res = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const json = await res.json().catch(() => ({ ok: false, error: 'NETWORK_ERROR' }));
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        error: json.error || `HTTP_${res.status}`,
        retryAfterSec: typeof json.retryAfterSec === 'number' ? json.retryAfterSec : undefined,
      };
    }
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: 'NETWORK_ERROR' };
  }
}

export const authService = {
  async getAdminStatus(): Promise<ServiceResult<AdminStatusResponse>> {
    return apiRequest<AdminStatusResponse>('/auth/admin/status');
  },

  async bootstrapSuperAdmin(payload: {
    name: string;
    email: string;
    password: string;
  }): Promise<ServiceResult<AuthSessionResponse>> {
    return apiRequest<AuthSessionResponse>('/auth/admin/bootstrap', {
      method: 'POST',
      body: payload,
    });
  },

  async login(
    phoneOrEmail: string,
    password: string,
  ): Promise<ServiceResult<AuthSessionResponse>> {
    if (!validateEmailOrPhone(phoneOrEmail) || password.trim().length < 6) {
      return { ok: false, error: 'INVALID_CREDENTIALS_FORMAT' };
    }
    return apiRequest<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      body: { phoneOrEmail, password },
    });
  },

  async loginDemoStandardUser(): Promise<ServiceResult<AuthSessionResponse>> {
    return apiRequest<AuthSessionResponse>('/auth/demo-user', {
      method: 'POST',
    });
  },

  async loginAdmin(
    phoneOrEmail: string,
    password: string,
  ): Promise<ServiceResult<AuthSessionResponse>> {
    return apiRequest<AuthSessionResponse>('/auth/admin/login', {
      method: 'POST',
      body: { phoneOrEmail, password },
    });
  },

  async loginOwner(
    phoneOrEmail: string,
    password: string,
  ): Promise<ServiceResult<AuthSessionResponse>> {
    return apiRequest<AuthSessionResponse>('/auth/owner/login', {
      method: 'POST',
      body: { phoneOrEmail, password },
    });
  },

  async register(payload: {
    name: string;
    phoneOrEmail: string;
    password: string;
    city: string;
    avatar?: string;
  }): Promise<ServiceResult<AuthSessionResponse>> {
    if (
      payload.name.trim().length < 2 ||
      !validateEmailOrPhone(payload.phoneOrEmail) ||
      payload.password.trim().length < 6
    ) {
      return { ok: false, error: 'VALIDATION_FAILED' };
    }
    return apiRequest<AuthSessionResponse>('/auth/register', {
      method: 'POST',
      body: payload,
    });
  },

  async changePassword(
    token: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<ServiceResult<{ accessToken: string; expiresInSec: number; user?: User }>> {
    return apiRequest('/auth/change-password', {
      method: 'POST',
      token,
      body: { currentPassword, newPassword },
    });
  },

  async updateSelfProfile(
    token: string,
    patch: { name: string; city: string; bio: string },
  ): Promise<ServiceResult<{ user: User }>> {
    return apiRequest<{ user: User }>('/users/me', {
      method: 'PATCH',
      token,
      body: patch,
    });
  },

  async requestStaffPermission(
    token: string,
    payload: { requestedRole: 'admin' | 'moderator'; reason?: string },
  ): Promise<ServiceResult<{ permissionRequest: AdminPermissionRequest; user: User }>> {
    return apiRequest<{ permissionRequest: AdminPermissionRequest; user: User }>(
      '/auth/permission-request',
      {
        method: 'POST',
        token,
        body: payload,
      },
    );
  },

  async logout(token: string): Promise<ServiceResult<{ ok: true }>> {
    return apiRequest('/auth/logout', {
      method: 'POST',
      token,
    });
  },
};

export const chatService = {
  async sendMessage(message: ChatMessage): Promise<ServiceResult<ChatMessage>> {
    return { ok: true, data: { ...message, status: 'sent' } };
  },

  async prepareAttachmentUpload(file: File): Promise<ServiceResult<ChatAttachment>> {
    const isImage = file.type.startsWith('image/');
    const previewUrl = isImage ? URL.createObjectURL(file) : undefined;
    return {
      ok: true,
      data: {
        id: `att-${Date.now()}`,
        kind: isImage ? 'image' : 'file',
        fileName: file.name,
        fileSizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        previewUrl,
        uploadState: 'staged',
      },
    };
  },
};

export const voiceRoomService = {
  async createRoom(room: VoiceRoom): Promise<ServiceResult<VoiceRoom>> {
    return { ok: true, data: room };
  },

  getPermissions(role: RoomRole): RoomPermissionSet {
    return ROOM_ROLE_PERMISSIONS[role];
  },

  canManageRole(actorRole: RoomRole, targetRole: RoomRole): boolean {
    const rank: Record<RoomRole, number> = {
      owner: 5,
      admin: 4,
      moderator: 3,
      speaker: 2,
      listener: 1,
    };
    if (actorRole === 'owner') return targetRole !== 'owner';
    if (actorRole === 'admin') return rank[targetRole] < rank.admin;
    if (actorRole === 'moderator') return rank[targetRole] <= rank.speaker;
    return false;
  },
};

export interface WalletOverviewResponse {
  diamonds: number;
  paymentSettings: PaymentSettings;
  packages: DiamondPackage[];
  paymentRequests: PaymentRequest[];
  transactions: DiamondTransaction[];
}

export const walletService = {
  async getPublicConfig(): Promise<
    ServiceResult<{ paymentSettings: PaymentSettings; packages: DiamondPackage[] }>
  > {
    return apiRequest('/payments/config');
  },

  async getOverview(token: string): Promise<ServiceResult<WalletOverviewResponse>> {
    return apiRequest<WalletOverviewResponse>('/wallet/overview', { token });
  },

  async submitPaymentRequest(
    token: string,
    payload: {
      packageId: string;
      method: 'bkash' | 'nagad';
      senderNumber: string;
      trxId: string;
    },
  ): Promise<ServiceResult<{ paymentRequest: PaymentRequest }>> {
    return apiRequest<{ paymentRequest: PaymentRequest }>('/wallet/payment-requests', {
      method: 'POST',
      token,
      body: payload,
    });
  },

  async sendVirtualGiftServer(
    token: string,
    payload: {
      cost: number;
      recipientName: string;
      giftName: string;
      giftNameBn: string;
    },
  ): Promise<ServiceResult<{ newBalance: number; transaction: DiamondTransaction }>> {
    return apiRequest<{ newBalance: number; transaction: DiamondTransaction }>(
      '/wallet/gifts/send',
      {
        method: 'POST',
        token,
        body: payload,
      },
    );
  },

  async sendVirtualGift(params: {
    senderBalance: number;
    cost: number;
    recipientName: string;
    giftName: string;
    giftNameBn: string;
  }): Promise<ServiceResult<{ newBalance: number; transaction: DiamondTransaction }>> {
    if (params.senderBalance < params.cost) {
      return { ok: false, error: 'INSUFFICIENT_DIAMONDS' };
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const transaction: DiamondTransaction = {
      id: `tx-${Date.now()}`,
      type: 'gift_sent',
      title: `Sent ${params.giftName} to ${params.recipientName}`,
      titleBn: `${params.recipientName}-কে ${params.giftNameBn} পাঠানো হয়েছে`,
      amount: -params.cost,
      timestamp: `Today · ${hh}:${mm}`,
      counterparty: params.recipientName,
    };
    return {
      ok: true,
      data: {
        newBalance: params.senderBalance - params.cost,
        transaction,
      },
    };
  },
};

export const adminService = {
  async getOverview(token: string): Promise<ServiceResult<AdminOverviewResponse>> {
    return apiRequest<AdminOverviewResponse>('/admin/overview', { token });
  },

  async getAuditLogs(token: string): Promise<ServiceResult<{ auditLogs: AuditLogEntry[] }>> {
    return apiRequest<{ auditLogs: AuditLogEntry[] }>('/admin/audit-logs', { token });
  },

  async moderateUser(
    token: string,
    userId: string,
    action: 'suspend' | 'ban' | 'restore' | 'verify',
  ): Promise<ServiceResult<{ user: User }>> {
    return apiRequest<{ user: User }>(`/admin/users/${userId}/moderation`, {
      method: 'PATCH',
      token,
      body: { action },
    });
  },

  async assignRole(
    token: string,
    userId: string,
    role: 'admin' | 'moderator' | 'user',
  ): Promise<ServiceResult<{ user: User }>> {
    return apiRequest<{ user: User }>(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      token,
      body: { role },
    });
  },

  async requestStaffApproval(
    token: string,
    payload: {
      userId: string;
      requestedRole: 'admin' | 'super_admin' | 'moderator';
      reason?: string;
      assignedRoomIds?: string[];
    },
  ): Promise<ServiceResult<{ permissionRequest: AdminPermissionRequest }>> {
    return apiRequest<{ permissionRequest: AdminPermissionRequest }>(
      '/admin/permission-requests',
      {
        method: 'POST',
        token,
        body: payload,
      },
    );
  },

  async appointOwner(
    token: string,
    userId: string,
    ownerPassword: string,
  ): Promise<ServiceResult<{ user: User }>> {
    return apiRequest<{ user: User }>(`/admin/users/${userId}/owner`, {
      method: 'POST',
      token,
      body: { ownerPassword },
    });
  },

  async removeOwner(
    token: string,
    userId: string,
  ): Promise<ServiceResult<{ user: User }>> {
    return apiRequest<{ user: User }>(`/admin/users/${userId}/owner`, {
      method: 'DELETE',
      token,
    });
  },

  async closeRoom(token: string, roomId: string): Promise<ServiceResult<{ room: unknown }>> {
    return apiRequest(`/admin/rooms/${roomId}/close`, {
      method: 'POST',
      token,
    });
  },

  async resolveReport(
    token: string,
    reportId: string,
    status: 'resolved' | 'dismissed',
  ): Promise<ServiceResult<{ report: AdminReport }>> {
    return apiRequest<{ report: AdminReport }>(`/admin/reports/${reportId}`, {
      method: 'PATCH',
      token,
      body: { status },
    });
  },

  async updateSettings(
    token: string,
    patch: Partial<SystemSettings>,
  ): Promise<ServiceResult<{ settings: SystemSettings }>> {
    return apiRequest<{ settings: SystemSettings }>('/admin/settings', {
      method: 'PATCH',
      token,
      body: patch,
    });
  },
};

export const ownerService = {
  async getDashboard(token: string): Promise<ServiceResult<OwnerDashboardResponse>> {
    return apiRequest<OwnerDashboardResponse>('/owner/dashboard', { token });
  },

  async searchUsers(token: string, q: string): Promise<ServiceResult<{ users: User[] }>> {
    const query = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
    return apiRequest<{ users: User[] }>(`/owner/users${query}`, { token });
  },

  async moderateUser(
    token: string,
    userId: string,
    action: 'suspend' | 'ban' | 'restore' | 'verify',
  ): Promise<ServiceResult<{ user: User }>> {
    return apiRequest<{ user: User }>(`/owner/users/${userId}/moderation`, {
      method: 'PATCH',
      token,
      body: { action },
    });
  },

  async updatePaymentSettings(
    token: string,
    payload: { bkashNumber: string; nagadNumber: string; whatsappNumber: string },
  ): Promise<ServiceResult<{ paymentSettings: PaymentSettings }>> {
    return apiRequest<{ paymentSettings: PaymentSettings }>('/owner/payment-settings', {
      method: 'PATCH',
      token,
      body: payload,
    });
  },

  async createPackage(
    token: string,
    payload: {
      name: string;
      nameBn: string;
      diamonds: number;
      bonusDiamonds: number;
      priceBdt: number;
      active?: boolean;
    },
  ): Promise<ServiceResult<{ package: DiamondPackage }>> {
    return apiRequest<{ package: DiamondPackage }>('/owner/packages', {
      method: 'POST',
      token,
      body: payload,
    });
  },

  async updatePackage(
    token: string,
    packageId: string,
    payload: Partial<Omit<DiamondPackage, 'id' | 'createdAt'>>,
  ): Promise<ServiceResult<{ package: DiamondPackage }>> {
    return apiRequest<{ package: DiamondPackage }>(`/owner/packages/${packageId}`, {
      method: 'PATCH',
      token,
      body: payload,
    });
  },

  async adjustDiamonds(
    token: string,
    payload: {
      userId: string;
      action: 'free_grant' | 'add' | 'deduct';
      amount: number;
      reason?: string;
    },
  ): Promise<ServiceResult<{ user: User; transaction: DiamondTransaction }>> {
    return apiRequest<{ user: User; transaction: DiamondTransaction }>(
      '/owner/diamonds/adjust',
      {
        method: 'POST',
        token,
        body: payload,
      },
    );
  },

  async reviewPaymentRequest(
    token: string,
    requestId: string,
    decision: 'approved' | 'rejected',
    note?: string,
  ): Promise<ServiceResult<{ paymentRequest: PaymentRequest; user?: User }>> {
    return apiRequest<{ paymentRequest: PaymentRequest; user?: User }>(
      `/owner/payment-requests/${requestId}`,
      {
        method: 'PATCH',
        token,
        body: { decision, note },
      },
    );
  },

  async createStaff(
    token: string,
    payload: {
      mode: 'new' | 'existing';
      userId?: string;
      name?: string;
      phoneOrEmail?: string;
      password?: string;
      role: 'admin' | 'super_admin' | 'moderator';
      assignedRoomIds?: string[];
      note?: string;
    },
  ): Promise<ServiceResult<{ user: User }>> {
    return apiRequest<{ user: User }>('/owner/staff/create', {
      method: 'POST',
      token,
      body: payload,
    });
  },

  async reviewPermissionRequest(
    token: string,
    requestId: string,
    decision: 'approved' | 'rejected',
    note?: string,
    assignedRoomIds?: string[],
  ): Promise<ServiceResult<{ permissionRequest: AdminPermissionRequest; user?: User }>> {
    return apiRequest<{ permissionRequest: AdminPermissionRequest; user?: User }>(
      `/owner/permission-requests/${requestId}/review`,
      {
        method: 'POST',
        token,
        body: { decision, note, assignedRoomIds },
      },
    );
  },

  async removeStaff(token: string, userId: string): Promise<ServiceResult<{ user: User }>> {
    return apiRequest<{ user: User }>(`/owner/staff/${userId}`, {
      method: 'DELETE',
      token,
    });
  },
};
