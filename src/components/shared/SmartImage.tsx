import React, { useEffect, useRef, useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  aspectClassName?: string;
  priority?: boolean;
  isOfficialPhoto?: boolean;
  showProvenanceCaption?: boolean;
  objectPositionClassName?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  aspectClassName = 'aspect-[4/3]',
  priority = false,
  isOfficialPhoto,
  showProvenanceCaption = false,
  objectPositionClassName = 'object-center',
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    // Si l'image est déjà en cache navigateur, éviter un flash masqué
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-[#F4F1EA] ${aspectClassName} ${containerClassName}`}>
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className="lpb-shimmer absolute inset-0"
        />
      )}

      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F4F1EA] px-6 text-center border border-[#D8D0C5]">
          <span className="font-serif text-lg text-[#24211E] tracking-wide">LE PAIN BUL</span>
          <span className="mt-1 text-xs text-[#625A52] max-w-[22ch]">{alt}</span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${objectPositionClassName} transition-[opacity,transform] duration-600 ease-out ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
          } ${className}`}
        />
      )}

      {showProvenanceCaption && isOfficialPhoto === false && !failed && (
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 bg-[#FAF9F6]/88 px-2 py-0.5 text-[11px] tracking-wide text-[#625A52] backdrop-blur-[2px]">
          Visuel d’illustration
        </span>
      )}
    </div>
  );
};
