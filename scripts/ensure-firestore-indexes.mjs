import { execFileSync } from 'node:child_process';

const projectId = process.env.GCP_PROJECT_ID ?? 'pitcheetah';
const databaseId = 'pitcheetah';
const indexes = [
  { collection: 'users', fields: [['email', 1]], unique: true },
  { collection: 'users', fields: [['resetTokenHash', 1]], density: 'sparse-any' },
  { collection: 'users', fields: [['createdAt', -1], ['_id', 1]] },
  { collection: 'users', fields: [['platformAdmin', 1], ['name', 1]] },
  { collection: 'rate_limits', fields: [['expiresAt', 1]] },
  { collection: 'email_verifications', fields: [['tokenHash', 1]], unique: true },
  { collection: 'email_verifications', fields: [['purpose', 1], ['targetId', 1]] },
  { collection: 'organizer_invitations', fields: [['tokenHash', 1]], unique: true },
  { collection: 'organizer_invitations', fields: [['eventId', 1], ['status', 1], ['createdAt', -1]] },
  { collection: 'organizer_invitations', fields: [['eventId', 1], ['email', 1], ['status', 1]] },
  { collection: 'pilot_invitations', fields: [['tokenHash', 1]], unique: true },
  { collection: 'pilot_invitations', fields: [['email', 1], ['status', 1]] },
  { collection: 'pilot_invitations', fields: [['createdAt', -1], ['_id', 1]] },
  { collection: 'pilot_invitations', fields: [['status', 1], ['createdAt', -1], ['_id', 1]] },
  { collection: 'platform_admin_audit', fields: [['createdAt', -1]] },
  { collection: 'platform_admin_audit', fields: [['actorUserId', 1], ['createdAt', -1]] },
  { collection: 'account_deletion_requests', fields: [['userId', 1]], unique: true },
  { collection: 'events', fields: [['published', 1], ['startDate', 1]] },
  { collection: 'events', fields: [['organizerUserIds', 1]], multikey: true },
  { collection: 'events', fields: [['organizerUserIds', 1], ['startDate', 1]], multikey: true },
  { collection: 'events', fields: [['sharedDesk.eventCode', 1]], unique: true },
  { collection: 'tournaments', fields: [['eventId', 1], ['date', 1], ['startTime', 1]] },
  { collection: 'registrations', fields: [['tournamentId', 1], ['status', 1]] },
  { collection: 'registrations', fields: [['tournamentId', 1], ['createdAt', 1]] },
  { collection: 'registrations', fields: [['eventId', 1], ['createdAt', 1]] },
  { collection: 'registrations', fields: [['submitterUserId', 1], ['createdAt', -1]] },
  { collection: 'registrations', fields: [['trainerEmail', 1], ['trainerEmailVerified', 1], ['createdAt', -1]] },
  { collection: 'activity_logs', fields: [['eventId', 1], ['createdAt', -1]] },
  { collection: 'survey_invitations', fields: [['tokenHash', 1]], unique: true },
  { collection: 'survey_invitations', fields: [['eventId', 1], ['submitted', 1]] },
  { collection: 'survey_responses', fields: [['eventId', 1]] },
  { collection: 'event_shift_configs', fields: [['shiftSignupTokenHash', 1]], unique: true },
  { collection: 'shift_tasks', fields: [['eventId', 1], ['sortOrder', 1]] },
  { collection: 'shifts', fields: [['eventId', 1], ['date', 1], ['startTime', 1]] },
  { collection: 'shifts', fields: [['taskId', 1], ['date', 1], ['startTime', 1]] },
  { collection: 'shift_assignments', fields: [['eventId', 1], ['status', 1]] },
  { collection: 'shift_assignments', fields: [['shiftId', 1], ['status', 1]] },
  { collection: 'shift_assignments', fields: [['volunteerEmail', 1], ['status', 1]] },
  { collection: 'shift_assignments', fields: [['verificationTokenHash', 1]], density: 'sparse-any' },
  { collection: 'volunteer_access_tokens', fields: [['tokenHash', 1]], unique: true },
  { collection: 'volunteer_access_tokens', fields: [['eventId', 1], ['email', 1]], unique: true },
  { collection: 'oauth_authorization_codes', fields: [['codeHash', 1]], unique: true },
  { collection: 'oauth_authorization_codes', fields: [['expiresAt', 1]] },
  { collection: 'oauth_grants', fields: [['userId', 1], ['revokedAt', 1]] },
  { collection: 'oauth_grants', fields: [['refreshTokenHash', 1]], unique: true },
  { collection: 'oauth_grants', fields: [['previousRefreshTokenHashes', 1]], multikey: true },
];

function gcloud(args) {
  return execFileSync('gcloud', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

function listIndexes() {
  return JSON.parse(gcloud([
    'firestore', 'indexes', 'composite', 'list',
    `--project=${projectId}`,
    `--database=${databaseId}`,
    '--format=json',
  ]));
}

function sameDefinition(actual, expected) {
  const collectionGroup = actual.collectionGroup ??
    actual.name?.match(/\/collectionGroups\/([^/]+)\/indexes\//)?.[1];
  return collectionGroup === expected.collection &&
    actual.apiScope === 'MONGODB_COMPATIBLE_API' &&
    actual.queryScope === 'COLLECTION_GROUP' &&
    actual.density === (expected.density ?? 'dense').toUpperCase().replaceAll('-', '_') &&
    Boolean(actual.unique) === Boolean(expected.unique) &&
    (!expected.multikey || Boolean(actual.multikey)) &&
    actual.fields.length === expected.fields.length &&
    actual.fields.every((field, index) =>
      field.fieldPath === expected.fields[index][0] &&
      field.order === (expected.fields[index][1] === -1 ? 'DESCENDING' : 'ASCENDING'));
}

let existing = listIndexes();
for (const index of indexes) {
  if (existing.some((candidate) => sameDefinition(candidate, index))) continue;

  const args = [
    'firestore', 'indexes', 'composite', 'create',
    `--project=${projectId}`,
    `--database=${databaseId}`,
    `--collection-group=${index.collection}`,
    '--api-scope=mongodb-compatible-api',
    '--query-scope=collection-group',
    `--density=${index.density ?? 'dense'}`,
    ...index.fields.map(([fieldPath, direction]) =>
      `--field-config=field-path=${fieldPath},order=${direction === -1 ? 'descending' : 'ascending'}`),
    ...(index.unique ? ['--unique'] : []),
    ...(index.multikey ? ['--multikey'] : []),
    '--async',
    '--quiet',
  ];
  console.log(`Starting Firestore index: ${index.collection} (${index.fields.map(([field]) => field).join(', ')})`);
  try {
    gcloud(args);
  } catch (error) {
    existing = listIndexes();
    if (!existing.some((candidate) => sameDefinition(candidate, index))) throw error;
  }
}

const deadline = Date.now() + 45 * 60 * 1000;
while (true) {
  existing = listIndexes();
  const missing = indexes.filter((expected) =>
    !existing.some((actual) => sameDefinition(actual, expected) && actual.state === 'READY'));
  if (missing.length === 0) {
    console.log(`All ${indexes.length} required Firestore indexes are ready.`);
    break;
  }
  if (Date.now() >= deadline) {
    throw new Error(`Timed out waiting for ${missing.length} Firestore indexes: ${missing.map((index) => `${index.collection}(${index.fields.map(([field]) => field).join(',')})`).join('; ')}`);
  }
  console.log(`${missing.length} Firestore index(es) are still building; checking again in 20 seconds.`);
  await new Promise((resolve) => setTimeout(resolve, 20_000));
}
