import type { ReactNode } from 'react';
import styles from './StatusMessage.module.css';

interface Props {
  icon: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  tone?: 'neutral' | 'error';
}

/** Shared block for empty, error and not-found states; keeps the page layout intact. */
export function StatusMessage({ icon, title, children, action, tone = 'neutral' }: Props) {
  return (
    <div className={`${styles.box} ${tone === 'error' ? styles.error : ''}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      <h2 className={styles.title}>{title}</h2>
      {children && <p className="muted">{children}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <StatusMessage
      tone="error"
      icon="!"
      title="We couldn't load this"
      action={
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Retry
        </button>
      }
    >
      {message}. Check your connection and try again.
    </StatusMessage>
  );
}
