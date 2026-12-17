import React from 'react';

interface InnovistaLogoProps {
  className?: string;
  size?: 'navbar' | 'footer' | 'sidebar-collapsed';
}

export const InnovistaLogo: React.FC<InnovistaLogoProps> = ({
  className = '',
  size = 'navbar',
}) => {
  const imgSizing =
    size === 'footer'
      ? 'h-10 sm:h-11 w-auto'
      : size === 'sidebar-collapsed'
        ? 'h-5 w-auto'
        : 'h-8 sm:h-9 lg:h-10 w-auto';

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/images/innovista-logo.svg"
        alt="Innovista Automation"
        width={462}
        height={180}
        className={`${imgSizing} block object-contain`}
        decoding="async"
      />
    </div>
  );
};
