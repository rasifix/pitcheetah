import { loadConfig } from '../config.js';
import { MongoDatabase } from '../db/mongo.js';
import { generateId } from '../lib/security.js';

async function main() {
  const email = process.env.BOOTSTRAP_PLATFORM_ADMIN_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error('BOOTSTRAP_PLATFORM_ADMIN_EMAIL is required.');
  const config = loadConfig();
  if (config.DB_DRIVER !== 'mongo') throw new Error('Bootstrap requires DB_DRIVER=mongo.');
  const db = await MongoDatabase.connect(config.MONGODB_URI, config.MONGODB_DB);
  try {
    const existingAdmins = await db.users.findPlatformAdmins();
    if (existingAdmins.length > 0) throw new Error('A Platform Admin already exists; refusing first-admin bootstrap.');
    const target = await db.users.findByEmail(email);
    if (!target) throw new Error(`No account exists for ${email}. Create and verify the account before bootstrap.`);
    if (!target.emailVerified) throw new Error('The target account email must be verified before bootstrap.');
    const updated = await db.users.assignPlatformAdmin(target._id);
    if (!updated) throw new Error('Could not appoint the initial Platform Admin.');
    await db.platformAdminAudit.insert({
      _id: generateId('pada'), actorType: 'BOOTSTRAP_JOB', action: 'FIRST_PLATFORM_ADMIN_BOOTSTRAPPED',
      targetUserId: updated._id, createdAt: new Date().toISOString(),
    });
    console.info('Bootstrapped initial Platform Admin.');
  } finally {
    await db.close();
  }
}

main().catch((error: unknown) => {
  console.error('Platform Admin bootstrap failed:', error instanceof Error ? error.name : 'Unknown error');
  process.exitCode = 1;
});
