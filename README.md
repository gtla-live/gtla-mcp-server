# `@gtla/mcp-server` — GTLA Airspace Signals MCP Connector

[![mcptry](https://mcptry.com/badge/live.gtla/gtla-airspace-intel)](https://mcptry.com/servers/live.gtla/gtla-airspace-intel) [![npm](https://img.shields.io/npm/v/@gtla/mcp-server)](https://www.npmjs.com/package/@gtla/mcp-server)

Dependency-free `stdio`-to-HTTP Model Context Protocol (`2025-03-26`) connector for **GTLA Airspace Signals** ([`https://gtla.live/signals`](https://gtla.live/signals)), provided by **GTLA Productions, Inc.** (`GTLA.Live`).

Connect Claude Desktop, Cursor, Windsurf, Antigravity, Goose, Cline, or any MCP-compatible AI agent to Southern California public-safety rotorcraft inside GTLA's 80 nm Greater LA telemetry circle (plus 58-county California wildfire text feeds; central San Diego is outside live telemetry), moving freeway pursuit vectors, Type-1 wildfire helitanker & fixed-wing air-tanker escalations, multi-tenant REST Watch-Zones & webhooks, and dwell baselines across 332 Southern California areas.

- **Zero dependencies:** Pure Node.js `>= 18` ESM using built-in `fetch`.
- **Distribution:** The npm quickstart below requires the public `@gtla/mcp-server` package to be available. Alternatively, connect directly via Streamable HTTP (`POST https://gtla.live/api/v1/commercial/mcp`).
- **Instant evaluation sandbox:** Works out of the box with zero signup in deterministic clean-room `evaluation_sandbox` mode (`gtla_eval_sandbox_2026`).
- **Live commercial pilot cutover:** Set `GTLA_API_KEY` (`gtla_live_*`) to unlock `/api/v1/commercial/events`, `/watch-zones`, `/webhooks`, and live MCP events once commercial ADS-B feeds are enabled (`signals@gtla.live`).
- **GIS & Esri ArcGIS / QGIS RFC-7946 GeoJSON Feed:**
  - Interactive Map Preview: [`examples/socal-airspace-threat-intel-sample.geojson`](https://github.com/gtla-live/gtla-mcp-server/blob/main/examples/socal-airspace-threat-intel-sample.geojson)
  - Direct Esri ArcGIS Online / QGIS Layer URL (`Add Layer from Web -> GeoJSON`): `https://raw.githubusercontent.com/gtla-live/gtla-mcp-server/main/examples/socal-airspace-threat-intel-sample.geojson`
  - Live Browser Command Console & Unlimited `.geojson` Exporter: [`https://gtla.live/signals/console`](https://gtla.live/signals/console)

---

## Quickstart (Claude Desktop / Cursor / Windsurf / Antigravity)

### Option A — `stdio` via `npx` (works in every MCP client)

```json
{
  "mcpServers": {
    "gtla-airspace-intel": {
      "command": "npx",
      "args": ["-y", "@gtla/mcp-server"],
      "env": {
        "GTLA_API_KEY": "gtla_eval_sandbox_2026"
      }
    }
  }
}
```

### Option B — Native Streamable HTTP (no local binary required)

```json
{
  "mcpServers": {
    "gtla-airspace-intel": {
      "transport": "streamable-http",
      "url": "https://gtla.live/api/v1/commercial/mcp",
      "headers": {
        "Authorization": "Bearer gtla_eval_sandbox_2026"
      }
    }
  }
}
```

---

## Available Read-Only MCP Tools (6)

| Tool | Purpose |
| :--- | :--- |
| `get_socal_active_events` | Active Southern California airspace events (moving pursuits, long police holds, news helicopter convergence, wildfire drops, Watch-Zone triggers, FAA TFRs, fixed-wing orbits) with 1–5 severity hints, RFC-7946 GeoJSON polygons, and 20-second verification packets. |
| `check_location_airspace_risk` | Evaluates active helicopter/fixed-wing risk, Watch-Zone hover activity, public-domain dispatch matches, and local neighborhood dwell baseline around any Southern California `(lat, lon)` coordinate. |
| `get_active_pursuit_corridors` | Projects moving airborne pursuit tracks forward into spherical `gtla_vector` GeoJSON polygons with CHP CAD hazards (Caltrans CWWP2 highway signs/cameras run in deterministic sandbox fixtures only). |
| `get_area_baseline` | Returns historical per-agency helicopter dwell baselines (`LAPD`, `LASD`, `CHP`, `FIRE`, `NEWS`) across 332 Southern California neighborhoods (central San Diego currently excluded; live commercial rollups require `>= 8` clean visits). |
| `get_fixed_wing_activity` | Tracks law-enforcement fixed-wing surveillance orbits and CAL FIRE / VLAT heavy air-tanker drops while dropping commercial airliners and scrubbing private planes to `Private aircraft`. |
| `prepare_pilot_request` | Generates a ready-to-forward plain-English **Executive Pilot Brief** and pre-filled `mailto:signals@gtla.live` link tailored to your organization, use case, and target corridor (`0` outbound network calls). |

---

## Commercial REST Endpoints (Multi-Tenant Live Tier)

- `GET /api/v1/commercial/status` — service health, `80 nm` coverage metadata, and authenticated tier capabilities
- `GET /api/v1/commercial/events` — clean-room detected commercial events (`evaluation_sandbox` or live commercial feed when active)
- `POST / GET / DELETE /api/v1/commercial/watch-zones` — per-API-key circle/polygon Watch-Zone geofence CRUD
- `POST / GET / DELETE /api/v1/commercial/webhooks` & `POST .../test` — SSRF-hardened signed HTTPS HMAC-SHA256 webhook registration and synthetic delivery test

---

## Privacy, Epistemology & Clean-Room Guarantees

- **Private citizens stay private:** Individual and personal-trust FAA registrations scrub unconditionally to `"Private helicopter"` or `"Private aircraft"` (`redacted: true`, null owner fields, non-reversible `redacted_*` hex IDs). Medical air ambulances are excluded from security hover alerts.
- **Observed geometry vs. verified ground facts:** Automated outputs separate observed aircraft flight patterns from official public-domain government dispatches (`evidenceTier`: `aircraft`, `on-scene`, `tracking`, `corroborated`) and never claim unverified ground causes or casualties.
- **Clean-room commercial licensing:** Built strictly from commercially licensed ADS-B/MLAT telemetry (when live) and authorized U.S. federal (`17 U.S.C. § 105`: FAA TFR/NAS, NIFC WFIGS, NOAA GOES-18/VIIRS, NWS, USGS) plus California state/local public records (CHP CAD, CAL FIRE, LAFD/VCFD/San Diego Fire-Rescue CAD; Caltrans CWWP2 & Cal OES remain sandbox-only in this release). Watch Duty, OpenSky, broadcast TV streams, Google Routes polylines, and social scrapers are hard-excluded.

## Interactive Sandbox & 30-Day Pilot Provisioning

- Interactive browser simulator & enterprise capabilities: [`https://gtla.live/signals`](https://gtla.live/signals)
- MCP descriptor: [`https://gtla.live/.well-known/mcp.json`](https://gtla.live/.well-known/mcp.json)
- A2A Agent Card: [`https://gtla.live/.well-known/agent.json`](https://gtla.live/.well-known/agent.json)
- Commercial pilot onboarding: [`signals@gtla.live`](mailto:signals@gtla.live) (GTLA Productions, Inc. · GTLA.Live)
