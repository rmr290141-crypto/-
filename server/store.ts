import { hashPassword } from './security.ts';

export type ServerPlatformRole =
  | 'super_admin'
  | 'admin'
  | 'owner'
  | 'moderator'
  | 'user';

export interface ServerUserRecord {
  id: string;
  bondhuId: string;
  name: string;
  nameBn: string;
  phoneOrEmail: string;
  passwordHash: string;
  avatar: string;
  bio: string;
  bioBn: string;
  city: string;
  cityBn: string;
  platformRole: ServerPlatformRole;
  vipTier: 'none' | 'silver' | 'gold' | 'royal';
  diamonds: number;
  friendsCount: number;
  followersCount: number;
  giftsReceivedCount: number;
  joinedAt: string;
  status: 'online' | 'in_room' | 'busy' | 'offline';
  verified: boolean;
  suspended: boolean;
  banned: boolean;
  tokenVersion: number;
  assignedRoomIds: string[];
}

export interface ServerRoomRecord {
  id: string;
  title: string;
  titleBn: string;
  category: 'adda' | 'music' | 'poetry' | 'gaming' | 'tech';
  hostId: string;
  hostName: string;
  hostNameBn: string;
  isPrivate: boolean;
  totalSeats: 6 | 8;
  listenerCount: number;
  status: 'live' | 'closed';
}

export interface ServerReportRecord {
  id: string;
  targetType: 'user' | 'voice_room' | 'message';
  targetId: string;
  targetName: string;
  reason: string;
  reasonBn: string;
  reportedBy: string;
  severity: 'low' | 'medium' | 'high';
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface ServerSystemSettings {
  publicRegistrationEnabled: boolean;
  maintenanceBanner: string;
  maintenanceBannerBn: string;
  maxDefaultSeats: 6 | 8;
  rateLimitMaxAttempts: number;
  strictOwnerVerification: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: ServerPlatformRole | 'anonymous';
  action: string;
  actionBn: string;
  target: string;
  outcome: 'allowed' | 'denied';
  timestamp: string;
}

export interface ServerStore {
  adminClaimed: boolean;
  users: ServerUserRecord[];
  rooms: ServerRoomRecord[];
  reports: ServerReportRecord[];
  settings: ServerSystemSettings;
  auditLogs: AuditLogEntry[];
  revokedTokens: Set<string>;
}

const AVATAR_1 = '/src/assets/images/avatar_user_1_1796810499191.jpg';
const AVATAR_2 = '/src/assets/images/avatar_user_2_1796810499485.jpg';
const AVATAR_3 = '/src/assets/images/avatar_user_3_1796810499713.jpg';
const AVATAR_4 = '/src/assets/images/avatar_user_4_1796810499571.jpg';

export function createInitialStore(): ServerStore {
  const envAdminEmail = process.env.CHAT_BONDHU_ADMIN_EMAIL?.trim() || 'superadmin@chatbondhu.local';
  const envAdminPasscode = process.env.CHAT_BONDHU_ADMIN_PASSCODE?.trim();

  const users: ServerUserRecord[] = [
    {
      id: 'u-101',
      bondhuId: 'CB-88421',
      name: 'Tanvir Ahmed',
      nameBn: 'তানভীর আহমেদ',
      phoneOrEmail: 'tanvir@chatbondhu.example',
      passwordHash: '',
      avatar: AVATAR_2,
      bio: 'Love evening voice adda, acoustic music, and tech talks.',
      bioBn: 'সন্ধ্যার আড্ডা, অ্যাকুস্টিক গান আর প্রযুক্তির গল্প ভালোবাসি।',
      city: 'Dhaka',
      cityBn: 'ঢাকা',
      platformRole: 'user',
      vipTier: 'none',
      diamonds: 480,
      friendsCount: 24,
      followersCount: 186,
      giftsReceivedCount: 42,
      joinedAt: '2025-11-12',
      status: 'online',
      verified: true,
      suspended: false,
      banned: false,
      tokenVersion: 1,
      assignedRoomIds: [],
    },
    {
      id: 'u-102',
      bondhuId: 'CB-10099',
      name: 'Nusrat Jahan',
      nameBn: 'নুসরাত জাহান',
      phoneOrEmail: 'nusrat@chatbondhu.example',
      passwordHash: '',
      avatar: AVATAR_1,
      bio: 'Host of Dhaka Poetry & Acoustic Evenings.',
      bioBn: 'ঢাকা কবিতা ও সুরের আসরের নিয়মিত সঞ্চালক।',
      city: 'Sylhet',
      cityBn: 'সিলেট',
      platformRole: 'user',
      vipTier: 'royal',
      diamonds: 2450,
      friendsCount: 84,
      followersCount: 1420,
      giftsReceivedCount: 318,
      joinedAt: '2025-06-03',
      status: 'online',
      verified: true,
      suspended: false,
      banned: false,
      tokenVersion: 1,
      assignedRoomIds: ['room-1'],
    },
    {
      id: 'u-103',
      bondhuId: 'CB-61340',
      name: 'Farhana Rahman',
      nameBn: 'ফারহানা রহমান',
      phoneOrEmail: 'farhana@chatbondhu.example',
      passwordHash: '',
      avatar: AVATAR_3,
      bio: 'Assigned room moderator for music & poetry evenings.',
      bioBn: 'গান ও কবিতার রুমের নির্ধারিত মডারেটর।',
      city: 'Dhaka',
      cityBn: 'ঢাকা',
      platformRole: 'moderator',
      vipTier: 'gold',
      diamonds: 1120,
      friendsCount: 63,
      followersCount: 540,
      giftsReceivedCount: 215,
      joinedAt: '2025-08-22',
      status: 'in_room',
      verified: true,
      suspended: false,
      banned: false,
      tokenVersion: 1,
      assignedRoomIds: ['room-1', 'room-2'],
    },
    {
      id: 'u-104',
      bondhuId: 'CB-77412',
      name: 'Mahfuzur Rahman',
      nameBn: 'মাহফুজুর রহমান',
      phoneOrEmail: 'mahfuz@chatbondhu.example',
      passwordHash: '',
      avatar: AVATAR_4,
      bio: 'Tech community speaker',
      bioBn: 'টেক কমিউনিটি স্পিকার',
      city: 'Rajshahi',
      cityBn: 'রাজশাহী',
      platformRole: 'user',
      vipTier: 'silver',
      diamonds: 310,
      friendsCount: 19,
      followersCount: 105,
      giftsReceivedCount: 28,
      joinedAt: '2026-01-05',
      status: 'online',
      verified: false,
      suspended: false,
      banned: false,
      tokenVersion: 1,
      assignedRoomIds: [],
    },
  ];

  let adminClaimed = false;
  if (envAdminPasscode && envAdminPasscode.length > 0) {
    adminClaimed = true;
    users.unshift({
      id: 'u-001',
      bondhuId: 'CB-00001',
      name: 'Super Administrator',
      nameBn: 'সুপার অ্যাডমিনিস্ট্রেটর',
      phoneOrEmail: envAdminEmail,
      passwordHash: hashPassword(envAdminPasscode),
      avatar: AVATAR_4,
      bio: 'Platform Safety Lead & Super Administrator.',
      bioBn: 'প্ল্যাটফর্ম নিরাপত্তা ও সুপার অ্যাডমিন।',
      city: 'Dhaka',
      cityBn: 'ঢাকা',
      platformRole: 'super_admin',
      vipTier: 'royal',
      diamonds: 5000,
      friendsCount: 48,
      followersCount: 890,
      giftsReceivedCount: 112,
      joinedAt: '2025-01-15',
      status: 'online',
      verified: true,
      suspended: false,
      banned: false,
      tokenVersion: 1,
      assignedRoomIds: ['room-1', 'room-2', 'room-3', 'room-4'],
    });
  }

  return {
    adminClaimed,
    users,
    rooms: [
      {
        id: 'room-1',
        title: 'Dhaka Evening Tea & Adda',
        titleBn: 'ঢাকার সন্ধ্যার চা ও গল্পের আড্ডা',
        category: 'adda',
        hostId: 'u-102',
        hostName: 'Nusrat Jahan',
        hostNameBn: 'নুসরাত জাহান',
        isPrivate: false,
        totalSeats: 8,
        listenerCount: 38,
        status: 'live',
      },
      {
        id: 'room-2',
        title: 'Acoustic Rabindra & Bangla Folk',
        titleBn: 'রবীন্দ্রসংগীত ও আধুনিক গানের আসর',
        category: 'music',
        hostId: 'u-103',
        hostName: 'Farhana Rahman',
        hostNameBn: 'ফারহানা রহমান',
        isPrivate: false,
        totalSeats: 6,
        listenerCount: 54,
        status: 'live',
      },
      {
        id: 'room-3',
        title: 'React, AI & Career Q&A',
        titleBn: 'টেক ক্যারিয়ার ও প্রোগ্রামিং আড্ডা',
        category: 'tech',
        hostId: 'u-104',
        hostName: 'Mahfuzur Rahman',
        hostNameBn: 'মাহফুজুর রহমান',
        isPrivate: false,
        totalSeats: 6,
        listenerCount: 22,
        status: 'live',
      },
      {
        id: 'room-4',
        title: 'Kobita O Golper Ashor',
        titleBn: 'কবিতা ও ছোটগল্পের আসর',
        category: 'poetry',
        hostId: 'u-102',
        hostName: 'Nusrat Jahan',
        hostNameBn: 'নুসরাত জাহান',
        isPrivate: false,
        totalSeats: 6,
        listenerCount: 19,
        status: 'live',
      },
    ],
    reports: [
      {
        id: 'rep-1',
        targetType: 'voice_room',
        targetId: 'room-1',
        targetName: 'Dhaka Evening Tea & Adda',
        reason: 'Off-topic spam in room chat feed',
        reasonBn: 'রুম চ্যাটে অপ্রাসঙ্গিক স্প্যাম মন্তব্য',
        reportedBy: 'Farhana Rahman',
        severity: 'medium',
        status: 'open',
        createdAt: '12m ago',
      },
      {
        id: 'rep-2',
        targetType: 'user',
        targetId: 'u-104',
        targetName: 'Mahfuzur Rahman (CB-77412)',
        reason: 'Unverified promotional link shared',
        reasonBn: 'অননুমোদিত প্রচারণামূলক লিংক শেয়ার',
        reportedBy: 'Nusrat Jahan',
        severity: 'low',
        status: 'open',
        createdAt: '48m ago',
      },
    ],
    settings: {
      publicRegistrationEnabled: true,
      maintenanceBanner: '',
      maintenanceBannerBn: '',
      maxDefaultSeats: 8,
      rateLimitMaxAttempts: 5,
      strictOwnerVerification: true,
    },
    auditLogs: [
      {
        id: 'audit-init-1',
        actorId: 'system',
        actorName: 'Security Guard',
        actorRole: 'super_admin',
        action: 'Server-side RBAC, password hashing & rate limiter initialized',
        actionBn: 'সার্ভার-সাইড আরবিএসি, পাসওয়ার্ড হ্যাশিং ও রেট লিমিটার চালু হয়েছে',
        target: 'Platform Security',
        outcome: 'allowed',
        timestamp: new Date().toISOString(),
      },
    ],
    revokedTokens: new Set<string>(),
  };
}

export function sanitizeUserForSelf(u: ServerUserRecord) {
  const { passwordHash: _pw, tokenVersion: _tv, ...safe } = u;
  return safe;
}

export function sanitizeUserForAdmin(u: ServerUserRecord) {
  const { passwordHash: _pw, tokenVersion: _tv, ...safe } = u;
  return safe;
}

export function sanitizeUserPublic(u: ServerUserRecord) {
  return {
    id: u.id,
    bondhuId: u.bondhuId,
    name: u.name,
    nameBn: u.nameBn,
    avatar: u.avatar,
    city: u.city,
    cityBn: u.cityBn,
    vipTier: u.vipTier,
    status: u.status,
    verified: u.verified,
  };
}
