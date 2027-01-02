import { loadConfig } from './config.js';
import { buildHttpServer } from './server.js';

async function main() {
  const config = loadConfig();
  const app = await buildHttpServer({ config });

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'Shutting down Pitcheetah MCP server');
    await app.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  await app.listen({ port: config.port, host: config.host });
}

main().catch((err) => {
  console.error(
    'Failed to start Pitcheetah MCP server:',
    err instanceof Error ? err.name : 'Unknown error',
  );
  process.exit(1);
});
