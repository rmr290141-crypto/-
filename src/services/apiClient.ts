import {
  AdminOverviewResponse,
  AdminReport,
  AdminStatusResponse,
  AuditLogEntry,
  ChatAttachment,
  ChatMessage,
  DiamondTransaction,
  OwnerDashboardResponse,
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

export function validateEmailOrPhone(input: string): boolean {
  const val = input.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[+]?[\d\s-]{7,18}$/;
  return emailRegex.test(val) || phoneRegex.test(val);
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
  ): Promise<ServiceResult<{ accessToken: string; expiresInSec: number }>> {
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

export const walletService = {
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
};
