import { useEffect, useState } from 'react';

export function useRegistrationWindowClock(
  registrationOpensAt?: string,
  registrationClosesAt?: string,
): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const nextBoundary = [registrationOpensAt, registrationClosesAt]
      .map((value) => (value ? Date.parse(value) : Number.NaN))
      .filter((value) => Number.isFinite(value) && value > now)
      .sort((a, b) => a - b)[0];
    if (nextBoundary === undefined) return;

    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.min(2_147_000_000, Math.max(0, nextBoundary - Date.now() + 10)),
    );
    return () => window.clearTimeout(timer);
  }, [now, registrationClosesAt, registrationOpensAt]);

  return now;
}
