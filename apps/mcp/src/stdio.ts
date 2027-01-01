import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { loadConfig } from './config.js';
import { createPitcheetahMcpServer } from './mcpServer.js';
import { HttpSnapshotClient } from './snapshots.js';
import { createUrlBuilder } from './urls.js';

async function main() {
  const config = loadConfig();
  const snapshots = new HttpSnapshotClient({
    baseUrl: config.snapshotBaseUrl,
    cacheTtlMs: config.snapshotCacheTtlMs,
    fetchTimeoutMs: config.snapshotFetchTimeoutMs,
  });
  const urls = createUrlBuilder(config.publicWebBaseUrl);
  const server = createPitcheetahMcpServer({ snapshots, urls });
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

main().catch((err) => {
  console.error('Failed to start Pitcheetah MCP stdio server:', err);
  process.exit(1);
});
