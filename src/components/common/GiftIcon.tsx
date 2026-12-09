import React from 'react';
import {
  Coffee,
  Crown,
  Flower2,
  Gem,
  Heart,
  Lamp,
  Music,
  Star,
} from 'lucide-react';
import { GiftItem } from '../../types';

export function GiftIcon({
  iconKey,
  className = 'h-6 w-6',
}: {
  iconKey: GiftItem['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'rose':
      return <Flower2 className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'lantern':
      return <Lamp className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'gem':
      return <Gem className={className} />;
    case 'crown':
      return <Crown className={className} />;
  }
}
