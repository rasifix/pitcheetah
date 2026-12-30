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
import { ensureTournamentSchedule } from './services/scheduleGeneration.js';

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
    : new MemoryEmailService(config.NODE_ENV === 'development' && config.DEV_LOG_EMAILS === 'true');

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
  const publishedEvents = await db.events.listPublished();
  await Promise.all(
    publishedEvents.map(async (event) => {
      const tournaments = await db.tournaments.listByEventId(event._id);
      for (const tournament of tournaments) {
        if (tournament.matches.length === 0) {
          await ensureTournamentSchedule(db, event, tournament);
          console.info(
            `Generated placeholder schedule for published tournament ${tournament._id}`,
          );
        }
      }
      await snapshots.publishEvent(event._id);
    }),
  );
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

main().catch((err: unknown) => {
  // Validation and connection errors may include credentials or full URLs.
  console.error('Failed to start @pitcheetah/api', err instanceof Error ? err.name : 'Unknown error');
  process.exit(1);
});
