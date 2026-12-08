import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { simpleMeta } from '../lib/meta';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';

export function NotFoundPage() {
  const meta = simpleMeta('Page not found');
  useDocumentMeta(meta.title, meta.description);

  return (
    <StatusMessage
      icon="404"
      title="Page not found"
      action={
        <Link to="/" className="btn btn-primary">
          Go to catalog
        </Link>
      }
    >
      The page you are looking for doesn't exist.
    </StatusMessage>
  );
}
