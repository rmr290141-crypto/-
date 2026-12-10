import {
  getDatabaseFilePath,
  loadPersistedSnapshot,
  persistStoreToDisk,
} from './db.ts';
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
  mustChangePassword?: boolean;
  ownerLocked?: boolean;
  adminApprovalStatus?: 'none' | 'pending' | 'approved' | 'rejected' | 'revoked';
  approvedByOwner?: boolean;
  approvedBy?: string;
  approvedAt?: string;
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

export interface PaymentSettingsRecord {
  bkashNumber: string;
  nagadNumber: string;
  whatsappNumber: string;
  updatedAt: string;
  updatedBy: string;
}

export interface DiamondPackageRecord {
  id: string;
  name: string;
  nameBn: string;
  diamonds: number;
  bonusDiamonds: number;
  priceBdt: number;
  active: boolean;
  createdAt: string;
}

export interface PaymentRequestRecord {
  id: string;
  userId: string;
  userName: string;
  userBondhuId: string;
  userPhoneOrEmail: string;
  packageId: string;
  packageName: string;
  packageNameBn: string;
  diamonds: number;
  bonusDiamonds: number;
  amountBdt: number;
  method: 'bkash' | 'nagad';
  senderNumber: string;
  trxId: string;
  targetAccountNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  note?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface ServerDiamondTransaction {
  id: string;
  userId: string;
  userName: string;
  userBondhuId: string;
  type:
    | 'gift_sent'
    | 'gift_received'
    | 'bonus'
    | 'owner_grant'
    | 'owner_deduct'
    | 'payment_approved';
  title: string;
  titleBn: string;
  amount: number;
  balanceAfter: number;
  timestamp: string;
  counterparty?: string;
  actorName?: string;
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

export interface AdminPermissionRequestRecord {
  id: string;
  targetUserId: string;
  targetName: string;
  targetNameBn: string;
  targetBondhuId: string;
  targetPhoneOrEmail: string;
  currentRole: ServerPlatformRole;
  requestedRole: 'admin' | 'super_admin' | 'moderator';
  requestedById: string;
  requestedByName: string;
  requestedByRole: ServerPlatformRole;
  reason?: string;
  assignedRoomIds?: string[];
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewNote?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface AdminPermissionHistoryRecord {
  id: string;
  targetUserId: string;
  targetName: string;
  targetBondhuId: string;
  targetPhoneOrEmail: string;
  previousRole: ServerPlatformRole;
  newRole: ServerPlatformRole;
  action:
    | 'created_admin'
    | 'created_super_admin'
    | 'created_moderator'
    | 'requested'
    | 'approved'
    | 'rejected'
    | 'removed_admin'
    | 'removed_moderator'
    | 'blocked_attempt';
  actorId: string;
  actorName: string;
  actorRole: ServerPlatformRole;
  note?: string;
  timestamp: string;
}

export interface ServerStore {
  dbPath: string;
  adminClaimed: boolean;
  permanentOwnerLocked: boolean;
  users: ServerUserRecord[];
  rooms: ServerRoomRecord[];
  reports: ServerReportRecord[];
  settings: ServerSystemSettings;
  paymentSettings: PaymentSettingsRecord;
  diamondPackages: DiamondPackageRecord[];
  paymentRequests: PaymentRequestRecord[];
  transactions: ServerDiamondTransaction[];
  auditLogs: AuditLogEntry[];
  adminPermissionRequests: AdminPermissionRequestRecord[];
  adminPermissionHistory: AdminPermissionHistoryRecord[];
  revokedTokens: Set<string>;
}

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

export function normalizeIdentifier(input: string): string {
  const ascii = toAsciiDigits(input).trim();
  if (ascii.includes('@')) {
    return ascii.toLowerCase();
  }
  return normalizePhoneNumber(ascii);
}

export function isValidEmailOrPhone(input: string): boolean {
  const normalized = normalizeIdentifier(input);
  if (!normalized) return false;
  if (normalized.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
  }
  if (/^\+8801[3-9]\d{8}$/.test(normalized)) {
    return true;
  }
  return /^\+?\d{7,15}$/.test(normalized);
}

export function isValidPaymentPhone(input: string): boolean {
  const normalized = normalizePhoneNumber(input);
  return /^\+8801[3-9]\d{8}$/.test(normalized) || /^\+?\d{7,15}$/.test(normalized);
}

const AVATAR_1 = '/src/assets/images/avatar_user_1_1796810499191.jpg';
const AVATAR_2 = '/src/assets/images/avatar_user_2_1796810499485.jpg';
const AVATAR_3 = '/src/assets/images/avatar_user_3_1796810499713.jpg';
const AVATAR_4 = '/src/assets/images/avatar_user_4_1796810499571.jpg';

const SAMPLE_USER_IDS = new Set(['u-101', 'u-102', 'u-103', 'u-104']);
export const PERMANENT_OWNER_ID = 'u-owner-rakib';

export function getPermanentOwnerEmail(): string {
  return normalizeIdentifier(
    process.env.CHAT_BONDHU_OWNER_EMAIL?.trim() || 'rmr290141@gmail.com',
  );
}

function getSampleUserSeedPassword(): string {
  return process.env.CHAT_BONDHU_SAMPLE_USER_PASSWORD?.trim() || 'Bondhu@1234';
}

function buildSeedStore(dbPath: string): ServerStore {
  const samplePassword = getSampleUserSeedPassword();
  const users: ServerUserRecord[] = [
    {
      id: 'u-101',
      bondhuId: 'CB-88421',
      name: 'Tanvir Ahmed',
      nameBn: 'তানভীর আহমেদ',
      phoneOrEmail: 'tanvir@chatbondhu.example',
      passwordHash: hashPassword(samplePassword),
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
      passwordHash: hashPassword(samplePassword),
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
      passwordHash: hashPassword(samplePassword),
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
      adminApprovalStatus: 'approved',
      approvedByOwner: true,
      approvedBy: 'Rakib (Owner)',
      approvedAt: '2025-08-22T00:00:00.000Z',
      assignedRoomIds: ['room-1', 'room-2'],
    },
    {
      id: 'u-104',
      bondhuId: 'CB-77412',
      name: 'Mahfuzur Rahman',
      nameBn: 'মাহফুজুর রহমান',
      phoneOrEmail: 'mahfuz@chatbondhu.example',
      passwordHash: hashPassword(samplePassword),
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

  return {
    dbPath,
    adminClaimed: false,
    permanentOwnerLocked: true,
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
    paymentSettings: {
      bkashNumber: '01627230429',
      nagadNumber: '01627230429',
      whatsappNumber: '01605980679',
      updatedAt: new Date().toISOString(),
      updatedBy: 'System Default',
    },
    diamondPackages: [
      {
        id: 'pkg-1',
        name: 'Starter Pack',
        nameBn: 'স্টার্টার প্যাক',
        diamonds: 100,
        bonusDiamonds: 10,
        priceBdt: 120,
        active: true,
        createdAt: '2026-01-01',
      },
      {
        id: 'pkg-2',
        name: 'Community Pack',
        nameBn: 'কমিউনিটি প্যাক',
        diamonds: 500,
        bonusDiamonds: 65,
        priceBdt: 550,
        active: true,
        createdAt: '2026-01-01',
      },
      {
        id: 'pkg-3',
        name: 'Host Supporter Pack',
        nameBn: 'হোস্ট সাপোর্টার প্যাক',
        diamonds: 1200,
        bonusDiamonds: 200,
        priceBdt: 1250,
        active: true,
        createdAt: '2026-01-01',
      },
    ],
    paymentRequests: [],
    transactions: [
      {
        id: 'tx-init-1',
        userId: 'u-101',
        userName: 'Tanvir Ahmed',
        userBondhuId: 'CB-88421',
        type: 'bonus',
        title: 'Welcome Member Grant',
        titleBn: 'স্বাগতম সদস্য বোনাস',
        amount: 500,
        balanceAfter: 500,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'tx-init-2',
        userId: 'u-101',
        userName: 'Tanvir Ahmed',
        userBondhuId: 'CB-88421',
        type: 'gift_sent',
        title: 'Sent Warm Cha to Farhana Rahman',
        titleBn: 'ফারহানা রহমানকে এক কাপ চা পাঠানো হয়েছে',
        amount: -20,
        balanceAfter: 480,
        timestamp: new Date().toISOString(),
        counterparty: 'Farhana Rahman',
      },
    ],
    auditLogs: [
      {
        id: 'audit-init-1',
        actorId: 'system',
        actorName: 'Security Guard',
        actorRole: 'super_admin',
        action: 'Persistent database, RBAC, password hashing & rate limiter initialized',
        actionBn: 'স্থায়ী ডাটাবেজ, আরবিএসি, পাসওয়ার্ড হ্যাশিং ও রেট লিমিটার চালু হয়েছে',
        target: 'Platform Security',
        outcome: 'allowed',
        timestamp: new Date().toISOString(),
      },
    ],
    adminPermissionRequests: [],
    adminPermissionHistory: [
      {
        id: 'perm-init-1',
        targetUserId: 'u-103',
        targetName: 'Farhana Rahman',
        targetBondhuId: 'CB-61340',
        targetPhoneOrEmail: 'farhana@chatbondhu.example',
        previousRole: 'user',
        newRole: 'moderator',
        action: 'created_moderator',
        actorId: PERMANENT_OWNER_ID,
        actorName: 'Rakib',
        actorRole: 'owner',
        note: 'Initial Owner-approved room moderator',
        timestamp: '2025-08-22T00:00:00.000Z',
      },
    ],
    revokedTokens: new Set<string>(),
  };
}

export function createInitialStore(customDbPath?: string): ServerStore {
  const dbPath = customDbPath ?? getDatabaseFilePath();
  const base = buildSeedStore(dbPath);
  const persisted = loadPersistedSnapshot(dbPath);

  if (persisted) {
    base.adminClaimed = Boolean(persisted.adminClaimed);
    base.permanentOwnerLocked =
      persisted.permanentOwnerLocked !== undefined
        ? Boolean(persisted.permanentOwnerLocked)
        : true;
    base.users = persisted.users;
    base.rooms = persisted.rooms;
    if (Array.isArray(persisted.reports)) base.reports = persisted.reports;
    if (persisted.settings) base.settings = { ...base.settings, ...persisted.settings };
    if (persisted.paymentSettings) {
      base.paymentSettings = { ...base.paymentSettings, ...persisted.paymentSettings };
    }
    if (Array.isArray(persisted.diamondPackages)) {
      base.diamondPackages = persisted.diamondPackages;
    }
    if (Array.isArray(persisted.paymentRequests)) {
      base.paymentRequests = persisted.paymentRequests;
    }
    if (Array.isArray(persisted.transactions)) {
      base.transactions = persisted.transactions;
    }
    if (Array.isArray(persisted.auditLogs)) {
      base.auditLogs = persisted.auditLogs;
    }
    if (Array.isArray(persisted.adminPermissionRequests)) {
      base.adminPermissionRequests = persisted.adminPermissionRequests;
    }
    if (Array.isArray(persisted.adminPermissionHistory)) {
      base.adminPermissionHistory = persisted.adminPermissionHistory;
    }
    if (Array.isArray(persisted.revokedTokens)) {
      base.revokedTokens = new Set(persisted.revokedTokens);
    }

    // Repair any legacy sample users whose passwordHash was previously empty, hydrate missing arrays & ensure seeded moderator approval flag
    let repairedSampleHashes = false;
    const samplePassword = getSampleUserSeedPassword();
    for (const user of base.users) {
      if (!Array.isArray(user.assignedRoomIds)) {
        user.assignedRoomIds = [];
        repairedSampleHashes = true;
      }
      if (typeof user.tokenVersion !== 'number' || user.tokenVersion < 1) {
        user.tokenVersion = 1;
        repairedSampleHashes = true;
      }
      if (SAMPLE_USER_IDS.has(user.id) && (!user.passwordHash || !user.passwordHash.includes(':'))) {
        user.passwordHash = hashPassword(samplePassword);
        repairedSampleHashes = true;
      }
      if (user.id === 'u-103' && user.platformRole === 'moderator' && user.approvedByOwner !== true) {
        user.adminApprovalStatus = 'approved';
        user.approvedByOwner = true;
        user.approvedBy = 'Rakib (Owner)';
        repairedSampleHashes = true;
      }
    }
    if (repairedSampleHashes) {
      persistStoreToDisk(base, dbPath);
    }
  }

  let shouldPersist = !persisted;

  const envAdminEmail = normalizeIdentifier(
    process.env.CHAT_BONDHU_ADMIN_EMAIL?.trim() || 'superadmin@chatbondhu.local',
  );
  const envAdminPasscode = process.env.CHAT_BONDHU_ADMIN_PASSCODE?.trim();
  const hasSuperAdmin = base.users.some((u) => u.platformRole === 'super_admin');

  if (envAdminPasscode && envAdminPasscode.length > 0 && !hasSuperAdmin) {
    base.adminClaimed = true;
    base.users.unshift({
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
      adminApprovalStatus: 'approved',
      approvedByOwner: true,
      approvedBy: 'Server Environment Seed',
      approvedAt: new Date().toISOString(),
      assignedRoomIds: ['room-1', 'room-2', 'room-3', 'room-4'],
    });
    shouldPersist = true;
  }

  // Permanent Owner Lock: Seed Permanent Owner (Rakib) from server-side environment secret if not yet persisted
  const envOwnerEmail = getPermanentOwnerEmail();
  const envOwnerInitPass = process.env.CHAT_BONDHU_OWNER_INITIAL_PASSWORD?.trim();
  const existingOwner = base.users.find(
    (u) => u.id === PERMANENT_OWNER_ID || u.platformRole === 'owner',
  );

  if (!existingOwner && envOwnerInitPass && envOwnerInitPass.length >= 8) {
    base.permanentOwnerLocked = true;
    base.users = base.users.filter(
      (u) => normalizeIdentifier(u.phoneOrEmail) !== envOwnerEmail,
    );
    base.users.unshift({
      id: PERMANENT_OWNER_ID,
      bondhuId: 'CB-00002',
      name: 'Rakib',
      nameBn: 'রাকিব',
      phoneOrEmail: envOwnerEmail,
      passwordHash: hashPassword(envOwnerInitPass),
      avatar: AVATAR_4,
      bio: 'Permanent Owner & Platform Business Controller.',
      bioBn: 'স্থায়ী ওনার ও প্ল্যাটফর্ম ব্যবসায়িক নিয়ন্ত্রক।',
      city: 'Dhaka',
      cityBn: 'ঢাকা',
      platformRole: 'owner',
      vipTier: 'royal',
      diamonds: 10000,
      friendsCount: 52,
      followersCount: 1650,
      giftsReceivedCount: 240,
      joinedAt: '2025-01-15',
      status: 'online',
      verified: true,
      suspended: false,
      banned: false,
      tokenVersion: 1,
      mustChangePassword: true,
      ownerLocked: true,
      adminApprovalStatus: 'approved',
      approvedByOwner: true,
      approvedBy: 'Permanent Owner Lock',
      approvedAt: '2025-01-15T00:00:00.000Z',
      assignedRoomIds: ['room-1', 'room-2', 'room-3', 'room-4'],
    });
    shouldPersist = true;
  } else if (existingOwner) {
    // Keep Permanent Owner identity locked across restarts without overwriting rotated passwordHash
    let updatedMeta = false;
    if (process.env.CHAT_BONDHU_OWNER_EMAIL?.trim() && normalizeIdentifier(existingOwner.phoneOrEmail) !== envOwnerEmail) {
      existingOwner.phoneOrEmail = envOwnerEmail;
      updatedMeta = true;
    }
    if (!existingOwner.passwordHash && envOwnerInitPass && envOwnerInitPass.length >= 8) {
      existingOwner.passwordHash = hashPassword(envOwnerInitPass);
      existingOwner.mustChangePassword = true;
      updatedMeta = true;
    }
    if (existingOwner.ownerLocked !== true) {
      existingOwner.ownerLocked = true;
      updatedMeta = true;
    }
    if (!base.permanentOwnerLocked) {
      base.permanentOwnerLocked = true;
      updatedMeta = true;
    }
    if (updatedMeta) shouldPersist = true;
  }

  if (shouldPersist) {
    persistStoreToDisk(base, dbPath);
  }

  return base;
}

export function saveStore(store: ServerStore): void {
  persistStoreToDisk(store, store.dbPath);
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
