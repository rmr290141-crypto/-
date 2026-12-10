export type Language = 'bn' | 'en';

export type AppRoute =
  | 'home'
  | 'chat'
  | 'friends'
  | 'rooms'
  | 'wallet'
  | 'vip'
  | 'profile'
  | 'owner'
  | 'admin';

export type PlatformRole =
  | 'user'
  | 'vip'
  | 'moderator'
  | 'owner'
  | 'admin'
  | 'super_admin';

export type RoomRole = 'owner' | 'admin' | 'moderator' | 'speaker' | 'listener';

export type VipTierId = 'none' | 'silver' | 'gold' | 'royal';

export type UserStatus = 'online' | 'in_room' | 'busy' | 'offline';

export interface User {
  id: string;
  bondhuId: string;
  name: string;
  nameBn: string;
  phoneOrEmail: string;
  avatar: string;
  bio: string;
  bioBn: string;
  city: string;
  cityBn: string;
  platformRole: PlatformRole;
  vipTier: VipTierId;
  diamonds: number;
  friendsCount: number;
  followersCount: number;
  giftsReceivedCount: number;
  joinedAt: string;
  status: UserStatus;
  suspended?: boolean;
  banned?: boolean;
  verified?: boolean;
  mustChangePassword?: boolean;
  ownerLocked?: boolean;
  adminApprovalStatus?: 'none' | 'pending' | 'approved' | 'rejected' | 'revoked';
  approvedByOwner?: boolean;
  approvedBy?: string;
  approvedAt?: string;
  assignedRoomIds?: string[];
}

export interface Friend {
  id: string;
  bondhuId: string;
  name: string;
  nameBn: string;
  avatar: string;
  status: UserStatus;
  lastSeen: string;
  lastSeenBn: string;
  vipTier: VipTierId;
  isFavorite: boolean;
  isPendingRequest?: boolean;
  unreadCount: number;
  bio: string;
  bioBn: string;
}

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface ChatAttachment {
  id: string;
  kind: 'image' | 'file';
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  previewUrl?: string;
  uploadState: 'staged' | 'uploaded';
}

export interface ChatMessage {
  id: string;
  friendId: string;
  sender: 'me' | 'them';
  type: 'text' | 'voice' | 'gift' | 'call_log' | 'image' | 'file';
  text: string;
  timestamp: string;
  status?: MessageStatus;
  durationSec?: number;
  giftName?: string;
  giftDiamonds?: number;
  callKind?: 'audio' | 'video';
  attachment?: ChatAttachment;
}

export interface VoiceSeat {
  seatNumber: number;
  userId: string | null;
  name: string | null;
  nameBn: string | null;
  avatar: string | null;
  role: RoomRole;
  isMuted: boolean;
  isSpeaking: boolean;
  isLocked: boolean;
  vipTier: VipTierId;
  receivedDiamonds: number;
}

export interface VoiceRoomMessage {
  id: string;
  senderName: string;
  senderRole: RoomRole;
  text: string;
  type: 'chat' | 'gift' | 'system';
  timestamp: string;
}

export interface VoiceRoomListener {
  userId: string;
  name: string;
  nameBn: string;
  avatar: string;
  role: RoomRole;
  handRaised: boolean;
  vipTier: VipTierId;
}

export interface BannedRoomMember {
  userId: string;
  name: string;
  nameBn: string;
  avatar?: string | null;
  bannedByRole: RoomRole;
  bannedAt: string;
}

export type VoiceRoomCategory = 'all' | 'adda' | 'music' | 'poetry' | 'gaming' | 'tech';

export type VoiceRoomStatus = 'live' | 'full' | 'private';

export interface VoiceRoomMediaItem {
  id: string;
  kind: 'audio' | 'video' | 'image' | 'youtube';
  title: string;
  url: string;
  youtubeId?: string;
  sharedBy: string;
  sharedAt: string;
}

export interface VoiceRoom {
  id: string;
  title: string;
  titleBn: string;
  category: Exclude<VoiceRoomCategory, 'all'>;
  hostId: string;
  hostName: string;
  hostNameBn: string;
  hostAvatar: string;
  isPrivate: boolean;
  roomStatus?: VoiceRoomStatus;
  totalSeats: 6 | 8;
  listenerCount: number;
  announcement: string;
  announcementBn: string;
  seats: VoiceSeat[];
  listeners: VoiceRoomListener[];
  messages: VoiceRoomMessage[];
  bannedUsers?: BannedRoomMember[];
  sharedMedia?: VoiceRoomMediaItem | null;
}

export interface RecentActivityItem {
  id: string;
  kind: 'message' | 'call' | 'room' | 'gift' | 'friend';
  title: string;
  titleBn: string;
  timeAgo: string;
  timeAgoBn: string;
}

export interface CallSession {
  id: string;
  type: 'audio' | 'video';
  peerId: string;
  peerName: string;
  peerNameBn: string;
  peerAvatar: string;
  videoPortrait?: string;
  status: 'ringing' | 'connected' | 'ended';
  isMuted: boolean;
  isSpeakerOn: boolean;
  isCameraOn: boolean;
  startedAt: number;
}

export interface GiftItem {
  id: string;
  name: string;
  nameBn: string;
  diamonds: number;
  category: 'classic' | 'romantic' | 'royal';
  accentColor: string;
  iconKey: 'rose' | 'heart' | 'coffee' | 'crown' | 'music' | 'star' | 'gem' | 'lantern';
}

export interface DiamondPackagePreview {
  id: string;
  diamonds: number;
  bonusDiamonds: number;
  label: string;
  labelBn: string;
  referenceTier: string;
}

export interface PaymentSettings {
  bkashNumber: string;
  nagadNumber: string;
  whatsappNumber: string;
  updatedAt: string;
  updatedBy: string;
}

export interface DiamondPackage {
  id: string;
  name: string;
  nameBn: string;
  diamonds: number;
  bonusDiamonds: number;
  priceBdt: number;
  active: boolean;
  createdAt: string;
}

export interface PaymentRequest {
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

export interface DiamondTransaction {
  id: string;
  userId?: string;
  userName?: string;
  userBondhuId?: string;
  type:
    | 'gift_sent'
    | 'gift_received'
    | 'bonus'
    | 'preview_topup'
    | 'owner_grant'
    | 'owner_deduct'
    | 'payment_approved';
  title: string;
  titleBn: string;
  amount: number;
  balanceAfter?: number;
  timestamp: string;
  counterparty?: string;
  actorName?: string;
}

export interface VipPlan {
  id: Exclude<VipTierId, 'none'>;
  name: string;
  nameBn: string;
  audience: string;
  audienceBn: string;
  monthlyDiamondsRef: number;
  yearlyDiamondsRef: number;
  dailyBonusDiamonds: number;
  perks: { en: string; bn: string }[];
  accentGradient: string;
}

export interface AdminReport {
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

export interface BackendEndpointContract {
  module: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'WS';
  path: string;
  purpose: string;
  authRequired: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: PlatformRole | 'anonymous';
  action: string;
  actionBn: string;
  target: string;
  outcome: 'allowed' | 'denied';
  timestamp: string;
}

export interface SystemSettings {
  publicRegistrationEnabled: boolean;
  maintenanceBanner: string;
  maintenanceBannerBn: string;
  maxDefaultSeats: 6 | 8;
  rateLimitMaxAttempts: number;
  strictOwnerVerification: boolean;
}

export interface AdminStatusResponse {
  adminSetupRequired: boolean;
  publicRegistrationEnabled: boolean;
  maintenanceBanner: string;
  maintenanceBannerBn: string;
}

export interface AdminPermissionRequest {
  id: string;
  targetUserId: string;
  targetName: string;
  targetNameBn: string;
  targetBondhuId: string;
  targetPhoneOrEmail: string;
  currentRole: PlatformRole;
  requestedRole: 'admin' | 'super_admin' | 'moderator';
  requestedById: string;
  requestedByName: string;
  requestedByRole: PlatformRole;
  reason?: string;
  assignedRoomIds?: string[];
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewNote?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface AdminPermissionHistoryEntry {
  id: string;
  targetUserId: string;
  targetName: string;
  targetBondhuId: string;
  targetPhoneOrEmail: string;
  previousRole: PlatformRole;
  newRole: PlatformRole;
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
  actorRole: PlatformRole;
  note?: string;
  timestamp: string;
}

export interface AdminOverviewResponse {
  users: User[];
  rooms: Array<{
    id: string;
    title: string;
    titleBn: string;
    category: Exclude<VoiceRoomCategory, 'all'>;
    hostId: string;
    hostName: string;
    hostNameBn: string;
    isPrivate: boolean;
    totalSeats: 6 | 8;
    listenerCount: number;
    status: 'live' | 'closed';
  }>;
  reports: AdminReport[];
  settings: SystemSettings;
  auditLogs: AuditLogEntry[];
  adminPermissionRequests?: AdminPermissionRequest[];
  paymentSettings?: PaymentSettings;
  diamondPackages?: DiamondPackage[];
  paymentRequests?: PaymentRequest[];
  transactions?: DiamondTransaction[];
}

export interface OwnerDashboardResponse {
  owner: User;
  managedRooms: AdminOverviewResponse['rooms'];
  users: User[];
  paymentSettings: PaymentSettings;
  diamondPackages: DiamondPackage[];
  paymentRequests: PaymentRequest[];
  transactions: DiamondTransaction[];
  adminPermissionRequests: AdminPermissionRequest[];
  adminPermissionHistory: AdminPermissionHistoryEntry[];
  auditLogs: AuditLogEntry[];
}
