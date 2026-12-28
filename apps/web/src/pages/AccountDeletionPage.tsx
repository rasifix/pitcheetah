import { useSearchParams } from 'react-router-dom';
import { AccountDeletionWorkspace } from '../features/account-deletion';

export function AccountDeletionPage() {
  const [searchParams] = useSearchParams();
  return (
    <AccountDeletionWorkspace
      requestId={searchParams.get('requestId')}
      handoverId={searchParams.get('handoverId')}
    />
  );
}
