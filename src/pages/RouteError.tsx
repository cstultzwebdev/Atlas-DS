import { isRouteErrorResponse, useRouteError } from 'react-router';

import { Button, StateMessage } from '@/components/ui';

/** Catches render errors and failed lazy-route chunk loads (e.g. after a deploy). */
export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error';

  return (
    <div className="mx-auto max-w-xl p-10">
      <StateMessage
        tone="danger"
        title="Something went wrong"
        description={message}
        action={<Button onClick={() => window.location.reload()}>Reload</Button>}
      />
    </div>
  );
}
