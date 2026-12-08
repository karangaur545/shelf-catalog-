import { lazy, Suspense } from 'react';
import type { ReviewVM } from '../../types/viewModels';
import { useInView } from '../../hooks/useInView';
import styles from './Reviews.module.css';

// Separate chunk: downloaded only when the section comes near the viewport.
const Reviews = lazy(() => import('./Reviews'));

export function LazyReviews({ reviews }: { reviews: ReviewVM[] }) {
  // Start loading 200px before the section is visible.
  const [ref, inView] = useInView<HTMLElement>({ rootMargin: '200px', once: true });

  return (
    <section ref={ref} className={styles.section} aria-labelledby="reviews-heading">
      <h2 id="reviews-heading">Reviews</h2>
      {inView ? (
        <Suspense fallback={<ReviewsSkeleton />}>
          <Reviews reviews={reviews} />
        </Suspense>
      ) : (
        <ReviewsSkeleton />
      )}
    </section>
  );
}

function ReviewsSkeleton() {
  return (
    <div className={styles.list} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className={styles.item}>
          <div className="skeleton" style={{ height: 20, width: 200 }} />
          <div className="skeleton" style={{ height: 20, width: '70%' }} />
        </div>
      ))}
    </div>
  );
}
