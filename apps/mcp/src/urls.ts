export interface PitcheetahUrlBuilder {
  eventUrl(eventId: string): string;
  regulationsUrl(eventId: string): string;
  registerUrl(eventId: string): string;
  tournamentUrl(tournamentId: string): string;
  tvUrl(tournamentId: string): string;
}

export function createUrlBuilder(publicWebBaseUrl: string): PitcheetahUrlBuilder {
  const base = publicWebBaseUrl.replace(/\/+$/, '');
  return {
    eventUrl: (eventId: string) =>
      `${base}/events/${encodeURIComponent(eventId)}`,
    regulationsUrl: (eventId: string) =>
      `${base}/events/${encodeURIComponent(eventId)}/regulations`,
    registerUrl: (eventId: string) =>
      `${base}/events/${encodeURIComponent(eventId)}/register`,
    tournamentUrl: (tournamentId: string) =>
      `${base}/tournaments/${encodeURIComponent(tournamentId)}`,
    tvUrl: (tournamentId: string) =>
      `${base}/tournaments/${encodeURIComponent(tournamentId)}/tv`,
  };
}
