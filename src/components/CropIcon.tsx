import React from 'react';
import {
  Bug,
  CircleDot,
  Droplets,
  Flower2,
  HelpCircle,
  Leaf,
  Sprout,
  TrendingDown,
  Wheat,
} from 'lucide-react';
import type { CropId, SymptomOption } from '../types/agrinext';

export const CropIcon: React.FC<{ cropId: CropId; className?: string }> = ({
  cropId,
  className = 'w-7 h-7 text-light-primary',
}) => {
  switch (cropId) {
    case 'tomato':
      return <CircleDot className={className} aria-hidden="true" />;
    case 'wheat':
      return <Wheat className={className} aria-hidden="true" />;
    case 'rice':
      return <Sprout className={className} aria-hidden="true" />;
    case 'cotton':
      return <Flower2 className={className} aria-hidden="true" />;
    case 'mustard':
      return <Flower2 className={className} aria-hidden="true" />;
    case 'unknown':
      return <HelpCircle className={className} aria-hidden="true" />;
    default:
      return <Leaf className={className} aria-hidden="true" />;
  }
};

export const SymptomIcon: React.FC<{ icon: SymptomOption['icon']; className?: string }> = ({
  icon,
  className = 'w-6 h-6 text-light-primary shrink-0',
}) => {
  switch (icon) {
    case 'spots':
      return <CircleDot className={className} aria-hidden="true" />;
    case 'yellow':
      return <Leaf className={className} aria-hidden="true" />;
    case 'insects':
      return <Bug className={className} aria-hidden="true" />;
    case 'wilting':
      return <Droplets className={className} aria-hidden="true" />;
    case 'curl':
      return <Sprout className={className} aria-hidden="true" />;
    case 'stunted':
      return <TrendingDown className={className} aria-hidden="true" />;
    case 'fruit':
      return <Flower2 className={className} aria-hidden="true" />;
    default:
      return <HelpCircle className={className} aria-hidden="true" />;
  }
};
