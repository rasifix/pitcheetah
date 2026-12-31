import { useLocation } from 'react-router-dom';
import { readBookmarkToken, VolunteerSignupBoard } from '../features/volunteers';

export function VolunteerSignupPage() {
  const location = useLocation();
  const token = readBookmarkToken(location);
  return <VolunteerSignupBoard key={token ? 'active' : 'missing'} token={token} />;
}
