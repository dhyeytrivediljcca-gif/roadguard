import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import { HazardCategory } from '../types/hazard';

interface HazardImageProps {
  src: string;
  alt: string;
  category: HazardCategory;
  className?: string;
}

export const HazardImage: React.FC<HazardImageProps> = ({
  src,
  alt,
  category,
  className = 'w-full h-44 object-cover',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569] ${className}`}
      >
        <Camera className="w-6 h-6 text-[#0B1F3A] mb-1.5" />
        <span className="text-xs font-medium text-[#0F172A]">{category} Evidence</span>
        <span className="text-[11px] text-[#64748B]">Demo visual placeholder</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
