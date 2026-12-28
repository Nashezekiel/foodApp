import { useEffect, useState } from "react";
import {
  getCategoryEmoji,
  getCategoryIllustration,
} from "../lib/bakeryCatalog";

interface ProductImageProps {
  src: string;
  alt: string;
  category: string;
  className?: string;
}

export default function ProductImage({
  src,
  alt,
  category,
  className = "",
}: ProductImageProps) {
  const [sourceFailed, setSourceFailed] = useState(false);
  const [illustrationFailed, setIllustrationFailed] = useState(false);
  const illustration = getCategoryIllustration(category);

  useEffect(() => {
    setSourceFailed(false);
    setIllustrationFailed(false);
  }, [src, category]);

  if (!src || sourceFailed) {
    if (!illustrationFailed) {
      return (
        <img
          src={illustration}
          alt={alt}
          className={className}
          loading="lazy"
          decoding="async"
          onError={() => setIllustrationFailed(true)}
        />
      );
    }

    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#F1E4D2] to-[#E9D3B8] text-5xl ${className}`}
        role="img"
        aria-label={alt}
      >
        {getCategoryEmoji(category)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setSourceFailed(true)}
    />
  );
}
