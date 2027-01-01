# `@pitcheetah/mcp` — Public Read-Only MCP Server

Standalone Model Context Protocol (MCP) server exposing Pitcheetah's public tournament directory, live schedules, standings, *Turnierreglement*, Swiss club lookup, and SFV birth-year eligibility helpers.

- **Zero authentication required**
- **Zero database or private API access** — reads exclusively from the public static JSON snapshots (`directory.json`, `events/{id}.json`, `tournaments/{id}.json`) and `@pitcheetah/shared`
- **Child privacy preserved** — snapshots never contain player rosters, birthdates, or unpublished drafts

See [specs/mcp.md](../../specs/mcp.md) for the full specification.

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `8081` (`8080` in Docker) | HTTP listen port |
| `HOST` | `127.0.0.1` (`0.0.0.0` in Docker) | HTTP bind host |
| `SNAPSHOT_BASE_URL` | `http://127.0.0.1:3000/snapshots` *(required in prod)* | Public snapshots base URL (GCS bucket prefix or local dev API `/snapshots`) |
| `API_BASE_URL` | `http://127.0.0.1:3000` (`PUBLIC_WEB_BASE_URL` in prod) | Pitcheetah REST API base URL for `/account/mcp` OAuth 2.1 Bearer requests |
| `PUBLIC_WEB_BASE_URL` | `https://pitcheetah.ch` | Base URL for canonical web links & OAuth 2.1 Authorization Server issuer |
| `MCP_PUBLIC_BASE_URL` | `https://mcp.pitcheetah.ch` | Canonical MCP base URL advertised in RFC 9728 Protected Resource Metadata |
| `SNAPSHOT_CACHE_TTL_MS` | `5000` | In-memory TTL cache duration matching GCS `max-age=5` |
| `SNAPSHOT_FETCH_TIMEOUT_MS` | `5000` | Upstream snapshot fetch timeout in milliseconds |
| `TRUST_PROXY_HOPS` | `0` (`1` on Cloud Run) | Number of trusted reverse-proxy hops for client IP extraction |
| `RATE_LIMIT_MAX` | `60` | Maximum requests per IP per minute on `/mcp` (`/health` is exempt) |

## Running Locally

### Streamable HTTP (`POST /mcp`, `GET /health`)
```bash
npm run dev:mcp
```

### Local `stdio` Transport (Claude Desktop / Cursor / CLI)
```bash
npm run build:shared && npm run build:mcp
SNAPSHOT_BASE_URL=https://storage.googleapis.com/<bucket>/snapshots npm run start:stdio -w @pitcheetah/mcp
```
