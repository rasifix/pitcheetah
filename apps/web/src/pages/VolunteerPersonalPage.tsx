import { useLocation } from 'react-router-dom';
import { readBookmarkToken, VolunteerPersonalView } from '../features/volunteers';

export function VolunteerPersonalPage() {
  const location = useLocation();
  const token = readBookmarkToken(location);
  return <VolunteerPersonalView key={token ? 'token' : 'account'} token={token} />;
}
