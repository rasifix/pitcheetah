import { buildApp } from './app.js';
import { loadConfig } from './config.js';
import { InMemoryDatabase } from './db/memory.js';
import { MongoDatabase } from './db/mongo.js';
import type { ApiDatabase } from './db/types.js';
import { BrevoEmailService, MemoryEmailService } from './services/email.js';
import {
  GcsSnapshotStore,
  LocalFileSnapshotStore,
  MemorySnapshotStore,
  PitcheetahSnapshotPublisher,
} from './services/snapshots.js';
import type { SnapshotStore } from './services/snapshots.js';

async function main() {
  const config = loadConfig();

  const db: ApiDatabase =
    config.DB_DRIVER === 'memory'
      ? new InMemoryDatabase()
      : await MongoDatabase.connect(config.MONGODB_URI, config.MONGODB_DB);

  const emailService = config.BREVO_API_KEY
    ? new BrevoEmailService({
        apiKey: config.BREVO_API_KEY,
        senderEmail: config.BREVO_SENDER_EMAIL,
        senderName: config.BREVO_SENDER_NAME,
      })
    : new MemoryEmailService(true);

  let snapshotStore: SnapshotStore;
  if (config.SNAPSHOT_STORAGE === 'gcs') {
    if (!config.SNAPSHOT_GCS_BUCKET) {
      throw new Error(
        'SNAPSHOT_GCS_BUCKET is required when SNAPSHOT_STORAGE=gcs.',
      );
    }
    snapshotStore = new GcsSnapshotStore(config.SNAPSHOT_GCS_BUCKET);
  } else if (config.SNAPSHOT_STORAGE === 'local') {
    snapshotStore = new LocalFileSnapshotStore(config.SNAPSHOT_LOCAL_DIR);
  } else {
    snapshotStore = new MemorySnapshotStore();
  }

  const snapshots = new PitcheetahSnapshotPublisher(db, snapshotStore);
  await snapshots.publishDirectory();

  const app = await buildApp({
    config,
    db,
    emailService,
    snapshotStore,
    snapshots,
    serveLocalSnapshots: config.SNAPSHOT_STORAGE !== 'gcs',
  });

  const shutdown = async () => {
    await app.close();
    await db.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  await app.listen({ port: config.PORT, host: config.HOST });
}

main().catch((err) => {
  console.error('Failed to start @pitcheetah/api:', err);
  process.exit(1);
});
