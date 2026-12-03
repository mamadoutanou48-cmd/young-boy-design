import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface DishPhotoProps {
  src: string;
  alt: string;
  categoryLabel?: string;
  unavailable?: boolean;
  className?: string;
}

export function DishPhoto({
  src,
  alt,
  categoryLabel = 'Cuisine sénégalaise',
  unavailable = false,
  className = '',
}: DishPhotoProps) {
  const [hasError, setHasError] = useState(false);
  const showFallback = !src || hasError;

  return (
    <div
      className={`relative overflow-hidden bg-[#EFE7D8] ${className}`}
    >
      {!showFallback ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover transition-transform duration-300 ${
            unavailable ? 'grayscale opacity-65' : ''
          }`}
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F2E9D8] via-[#E9DEC8] to-[#DFD0B4] px-6 text-center ${
            unavailable ? 'opacity-65 grayscale' : ''
          }`}
          aria-label={alt}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/40 bg-[#FFFCF6]/80 text-[#7A6234]">
            <Utensils className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <span className="text-xs font-medium tracking-wide text-[#6E6353]">
            {categoryLabel}
          </span>
          <span className="mt-1 line-clamp-2 font-serif text-base font-medium text-[#17140F]">
            {alt}
          </span>
        </div>
      )}

      {unavailable && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#17140F]/45 backdrop-blur-[1px]">
          <span className="rounded-lg bg-[#FFFCF6] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#17140F]">
            Épuisé aujourd’hui
          </span>
        </div>
      )}
    </div>
  );
}
