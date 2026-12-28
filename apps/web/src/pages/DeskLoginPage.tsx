import { Navigate } from 'react-router-dom';
import { useDeskEvent } from '../api/queries';
import { DeskLoginForm } from '../features/auth';

export function DeskLoginPage() {
  const { data: activeEvent, isLoading } = useDeskEvent();

  if (!isLoading && activeEvent) {
    return <Navigate to="/desk" replace />;
  }

  return <DeskLoginForm />;
}
