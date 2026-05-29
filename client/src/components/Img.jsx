import { useState, useEffect } from 'react';

/**
 * Image container. Tries to load `src`; if the file is missing (or no src),
 * it shows a clean placeholder box labelled with `alt` so you know which
 * image belongs where. Drop a real file at the referenced path and it
 * appears automatically — no code changes needed.
 */
export default function Img({ src, alt = '', className = '' }) {
  const [broken, setBroken] = useState(!src);

  useEffect(() => { setBroken(!src); }, [src]);

  if (broken) {
    return (
      <div className={`img-ph ${className}`} role="img" aria-label={alt}>
        <span>{alt || 'Изображение'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setBroken(true)}
    />
  );
}
