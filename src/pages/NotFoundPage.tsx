import { Link } from 'react-router';

import { buttonVariants, StateMessage } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Not found');
  return (
    <StateMessage
      title="This page isn’t on the map"
      description="The link may be broken or the page may have moved."
      action={
        <Link to="/" className={buttonVariants({ size: 'sm' })}>
          Go home
        </Link>
      }
    />
  );
}
