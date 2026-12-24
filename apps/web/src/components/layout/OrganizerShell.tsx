import type { ReactNode } from 'react';
import { AppHeader } from './AppHeader';
import { EmailVerificationBanner } from './EmailVerificationBanner';

export function OrganizerShell({ children }: { children: ReactNode }) {
  return (
    <div>
      <AppHeader />
      <EmailVerificationBanner />
      <main>{children}</main>
    </div>
  );
}
