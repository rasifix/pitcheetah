import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { McpToolDeps } from './tools/common.js';
import { registerDirectoryTools } from './tools/directory.js';
import { registerSfvReferenceTools } from './tools/sfv.js';
import { registerTournamentTools } from './tools/tournament.js';

export const MCP_SERVER_INFO = {
  name: 'pitcheetah-public-mcp',
  version: '0.2.0',
} as const;

export function createPitcheetahMcpServer(deps: McpToolDeps): McpServer {
  const server = new McpServer(MCP_SERVER_INFO, {
    capabilities: {
      tools: {},
    },
  });

  registerDirectoryTools(server, deps);
  registerTournamentTools(server, deps);
  registerSfvReferenceTools(server, deps);

  return server;
}
