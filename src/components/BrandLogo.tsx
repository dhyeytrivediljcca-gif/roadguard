import React from 'react';

interface BrandLogoProps {
  collapsed?: boolean;
  variant?: 'navy' | 'light';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  collapsed = false,
  variant = 'navy',
}) => {
  const isNavy = variant === 'navy';
  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
          isNavy
            ? 'bg-[#132D52] border border-[#60A5FA]/35'
            : 'bg-[#0B1F3A] border border-[#0B1F3A]'
        }`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L20 6.2V12.4C20 17.1 16.6 20.8 12 22C7.4 20.8 4 17.1 4 12.4V6.2L12 2.5Z"
            stroke="#60A5FA"
            strokeWidth="1.75"
          />
          <path
            d="M9.2 17L11.2 8.5H12.8L14.8 17"
            stroke="#93C5FD"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 10.5V15.5"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeDasharray="1.8 2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!collapsed && (
        <span
          className={`text-[15px] font-bold tracking-tight whitespace-nowrap shrink-0 ${
            isNavy ? 'text-[#FFFFFF]' : 'text-[#0B1F3A]'
          }`}
        >
          ROADGUARD{' '}
          <span className={isNavy ? 'text-[#60A5FA] font-semibold' : 'text-[#1D4ED8] font-semibold'}>
            AI
          </span>
        </span>
      )}
    </div>
  );
};
