import React, { useState } from 'react';
import { Crown } from 'lucide-react';
import { UserStatus, VipTierId } from '../../types';

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  vipTier?: VipTierId;
  status?: UserStatus;
  showSpeakingRing?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export function Avatar({
  src,
  name,
  size = 'md',
  vipTier = 'none',
  status,
  showSpeakingRing = false,
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const ringClass =
    vipTier === 'royal'
      ? 'ring-2 ring-pink-500 ring-offset-2 ring-offset-white'
      : vipTier === 'gold'
      ? 'ring-2 ring-purple-600 ring-offset-2 ring-offset-white'
      : vipTier === 'silver'
      ? 'ring-2 ring-purple-300 ring-offset-1 ring-offset-white'
      : '';

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center">
      {showSpeakingRing && (
        <span
          aria-hidden="true"
          className="voice-speaking-ring absolute inset-0 rounded-full border-2 border-pink-500"
        />
      )}
      <div
        className={`${SIZE_CLASSES[size]} ${ringClass} overflow-hidden rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center font-semibold text-purple-900`}
      >
        {src && !imgError ? (
          <img
            src={src}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initials || 'CB'}</span>
        )}
      </div>
      {vipTier === 'royal' && (
        <span
          title="Royal VIP"
          className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-sm"
        >
          <Crown className="h-3 w-3" />
        </span>
      )}
      {status && status !== 'offline' && (
        <span
          aria-label={status}
          className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
            status === 'online'
              ? 'bg-emerald-500'
              : status === 'in_room'
              ? 'bg-pink-500'
              : 'bg-amber-500'
          }`}
        />
      )}
    </div>
  );
}
