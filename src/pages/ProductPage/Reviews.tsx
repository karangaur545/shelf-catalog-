import type { ReviewVM } from '../../types/viewModels';
import { formatDate } from '../../lib/format';
import { Rating } from '../../components/Rating/Rating';
import styles from './Reviews.module.css';

export default function Reviews({ reviews }: { reviews: ReviewVM[] }) {
  if (reviews.length === 0) {
    return <p className="muted">No reviews yet.</p>;
  }

  return (
    <ul className={styles.list}>
      {reviews.map((r) => (
        <li key={r.id} className={styles.item}>
          <div className={styles.head}>
            <span className={styles.author}>{r.author}</span>
            <Rating value={r.rating} variant="stars" />
            <time dateTime={r.date} className="small muted">
              {formatDate(r.date)}
            </time>
          </div>
          <p>{r.comment}</p>
        </li>
      ))}
    </ul>
  );
}
