// Executed once by mongosh on a new local Compose volume.
if (process.env.MONGO_APP_PASSWORD === process.env.MONGO_INITDB_ROOT_PASSWORD) {
  throw new Error('Use distinct local admin and application credentials.');
}
db.getSiblingDB('pitcheetah').createUser({
  user: 'pitcheetah',
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: 'readWrite', db: 'pitcheetah' }],
});
