import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  showText = true,
  light = false,
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* BCET Shield Motif SVG */}
      <div
        className={`${sizeClasses[size]} rounded-xl flex items-center justify-center shadow-md ${
          light ? 'bg-white text-bcet-navy' : 'bg-bcet-navy text-bcet-cyan'
        } border border-bcet-cyan/30 flex-shrink-0 transition-transform duration-200 hover:scale-105`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-3/4 h-3/4"
        >
          {/* Shield Outline */}
          <path
            d="M20 4L34 9V19C34 27.5 28 34.5 20 37C12 34.5 6 27.5 6 19V9L20 4Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Graduation Cap */}
          <path
            d="M20 11L28 15L20 19L12 15L20 11Z"
            fill="currentColor"
            fillOpacity="0.25"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M15 17V22C15 23.5 17.2 25 20 25C22.8 25 25 23.5 25 22V17"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Open Book Lines */}
          <path
            d="M16 28C18 27.5 20 28.5 20 28.5C20 28.5 22 27.5 24 28"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M20 28.5V33"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-extrabold tracking-tight ${
              size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg'
            } ${light ? 'text-white' : 'text-bcet-navy'}`}
          >
            BCET <span className="text-bcet-cyan font-bold">AUTOMATION</span>
          </span>
          <span
            className={`text-[10px] tracking-wider uppercase font-medium line-clamp-1 ${
              light ? 'text-blue-200' : 'text-bcet-muted'
            }`}
          >
            Bengal College of Engg. & Tech.
          </span>
        </div>
      )}
    </div>
  );
};
