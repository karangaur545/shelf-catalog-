import { useState } from 'react';
import styles from './Gallery.module.css';

const MAIN_SIZE = 600;
const THUMB_SIZE = 80;

interface Props {
  images: string[];
  title: string;
}

/**
 * Main image + thumbnails. The main image is the page's main content
 * (largest paint), so it loads eagerly; thumbnails load lazily.
 */
export function Gallery({ images, title }: Props) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className={styles.gallery}>
      <div className={styles.main}>
        <img
          src={current}
          alt={images.length > 1 ? `${title}, image ${active + 1} of ${images.length}` : title}
          width={MAIN_SIZE}
          height={MAIN_SIZE}
          fetchPriority="high"
          className={styles.mainImage}
        />
      </div>

      {images.length > 1 && (
        <ul className={styles.thumbs} aria-label="Product images">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                className={`${styles.thumb} ${i === active ? styles.active : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-pressed={i === active}
              >
                <img src={src} alt="" width={THUMB_SIZE} height={THUMB_SIZE} loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
