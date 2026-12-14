interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  brandName?: string;
  brandSub?: string;
  logoType?: 'text' | 'image';
  logoImageUrl?: string;
  accentColor?: string;
  className?: string;
}

export function BrandLogo({
  size = 'md',
  brandName = 'Al-Asnallah Islam',
  brandSub = '',
  logoType = 'text',
  logoImageUrl = '',
  accentColor = '#E5A91A',
  className = '',
}: BrandLogoProps) {
  if (logoType === 'image' && logoImageUrl) {
    const heightClass = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';
    return (
      <img
        src={logoImageUrl}
        alt={brandName}
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto max-w-[200px] object-contain select-none ${className}`}
      />
    );
  }

  const sizes = {
    sm: { main: 'text-xs sm:text-sm tracking-[0.04em]', sub: 'text-[7px] tracking-[0.3em]' },
    md: { main: 'text-sm sm:text-base lg:text-[17px] tracking-[0.04em]', sub: 'text-[8px] tracking-[0.32em]' },
    lg: { main: 'text-base sm:text-lg tracking-[0.04em]', sub: 'text-[9px] tracking-[0.34em]' },
  };

  const displayTitle = brandName.trim() || 'Al-Asnallah Islam';

  return (
    <div className={`inline-flex flex-col items-start leading-tight select-none ${className}`}>
      <div
        className={`font-brand font-bold text-white whitespace-nowrap ${sizes[size].main}`}
      >
        <span style={{ color: accentColor }}>{displayTitle.split(' ')[0]}</span>{' '}
        <span>{displayTitle.split(' ').slice(1).join(' ')}</span>
      </div>
      {brandSub.trim() !== '' && (
        <span className={`font-sans uppercase text-neutral-300 mt-0.5 font-medium ${sizes[size].sub}`}>
          {brandSub}
        </span>
      )}
    </div>
  );
}
