import { useEmailLinkToken } from '../features/auth';
import { SurveyResponseFlow } from '../features/survey';

export function SurveyPage() {
  const token = useEmailLinkToken();
  return <SurveyResponseFlow token={token} />;
}
