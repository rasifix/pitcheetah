import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAccountTools } from './tools/account.js';
import type { McpToolDeps } from './tools/common.js';
import { registerDirectoryTools } from './tools/directory.js';
import { registerPlannerTools } from './tools/planner.js';
import { registerSfvReferenceTools } from './tools/sfv.js';
import { registerTournamentTools } from './tools/tournament.js';

export const MCP_SERVER_INFO = {
  name: 'pitcheetah-mcp',
  version: '0.3.0',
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
  registerPlannerTools(server);
  if (deps.account) {
    registerAccountTools(server, deps);
  }

  return server;
}
