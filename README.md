<p align="left">
  <a href="https://gtla.live/signals">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/gtla-signals-wordmark-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/gtla-signals-wordmark-light.svg" />
      <img alt="GTLA Signals" src="./assets/gtla-signals-wordmark-light.svg" width="242" height="40" />
    </picture>
  </a>
</p>

# `@gtla/mcp-server` — GTLA Signals MCP Connector

[![mcptry](https://mcptry.com/badge/live.gtla/gtla-airspace-intel)](https://mcptry.com/servers/live.gtla/gtla-airspace-intel) [![gtla-live/gtla-mcp-server MCP server](https://glama.ai/mcp/servers/gtla-live/gtla-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/gtla-live/gtla-mcp-server) [![npm](https://img.shields.io/npm/v/@gtla/mcp-server)](https://www.npmjs.com/package/@gtla/mcp-server) [![npm downloads](https://img.shields.io/npm/dm/@gtla/mcp-server)](https://www.npmjs.com/package/@gtla/mcp-server)

**Stop staring at raw ADS-B dots—and skip six months of building it in-house.**

Raw commercial flight data feeds typically run **$33,000+/year** before your team writes a single line of orbit detection, multi-agency roster curation, or neighborhood baseline math—and consumer trackers like Flightradar24 and FlightAware filter out FAA LADD/PIA police and government aircraft. **GTLA Signals** ([`gtla.live/signals`](https://gtla.live/signals)) plugs finished, clean-room Southern California airspace threat intelligence into your AI agents, GSOC, or routing pipeline in **60 seconds** via this zero-dependency `stdio`-to-HTTP MCP (`2025-03-26`) connector, native Streamable HTTP, REST, and HMAC-SHA256 webhooks.

### Why Teams Choose GTLA Signals
- **Multi-agency Southern California coverage (not just LAPD):** Tracks public-safety rotorcraft and fixed-wing aircraft across **LAPD, LASD Aero Bureau, CHP Air Operations, encrypted Orange County (OCSD, Anaheim, Huntington Beach), Burbank-Glendale, Pasadena, Long Beach, Riverside & San Bernardino Sheriff, Ventura County Sheriff, CAL FIRE, and OCFA** inside GTLA's 80 nm Greater LA telemetry circle—paired with **58-county California wildfire incident feeds** *(San Diego County and statewide two-circle expansion available on our multi-metro tier)*.
- **Neighborhood-calibrated anomaly detection:** In our audit of 289 LA neighborhood rollups (`1,871` LAPD visits), roughly **70%** of sustained 10+ minute holds had zero public dispatch row. Normal dwell time varies wildly block by block (e.g., **Beverly Hills 72 s** median vs. **Watts 5.0–17.1 min**)—so routine patrols stay silent while real incidents fire immediately.
- **Explicit `Airspace Perimeter Cleared` (`groundClearanceVerified: false`):** Departure events report airborne orbit clearance separately from ground status so automated fleets and GSOCs never mistake a departing helicopter for an open street while patrol cars or tape remain on scene.
- **Super Bowl LXI (Feb 2027) & LA28 Watch-Zone Packs:** Pre-built temporary event perimeters, TFR awareness, and 24/7 push webhooks alongside standing campus, estate, and corridor Watch-Zones.
- **Verified on the Official MCP Registry & zero dependencies:** Pure Node.js `>= 18` ESM using built-in `fetch`, with an instant clean-room evaluation sandbox (`gtla_eval_sandbox_2026`) and live licensed commercial ADS-B/MLAT telemetry ready for 30-day pilot cutover.

---

## Try Asking Your AI Agent (60-Second Sandbox)

Once connected, try prompts like:
- *"Are there any active freeway pursuits or abnormal helicopter holds near Burbank or Sherman Oaks right now?"*
- *"Check the airspace risk and normal helicopter dwell baseline at `34.0736, -118.4004` (Beverly Hills)."*
- *"Are any fixed-wing wildfire air tankers or law-enforcement surveillance planes currently orbiting Southern California?"*

---

## Quickstart (Claude Desktop / Cursor / Windsurf / Antigravity / Cline / Goose)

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

## GIS & Esri ArcGIS / QGIS RFC-7946 GeoJSON Feed

- **Interactive Map Preview:** [`examples/socal-airspace-threat-intel-sample.geojson`](https://github.com/gtla-live/gtla-mcp-server/blob/main/examples/socal-airspace-threat-intel-sample.geojson)
- **Direct Esri ArcGIS Online / QGIS Layer URL (`Add Layer from Web -> GeoJSON`):** `https://raw.githubusercontent.com/gtla-live/gtla-mcp-server/main/examples/socal-airspace-threat-intel-sample.geojson`
- **Live Browser Command Console & `.geojson` Exporter:** [`https://gtla.live/signals/console`](https://gtla.live/signals/console)

---

## Available Read-Only MCP Tools (6)

| Tool | Purpose |
| :--- | :--- |
| `get_socal_active_events` | Active Southern California airspace events (moving pursuits, sustained law-enforcement holds, news helicopter convergence, wildfire drops, Watch-Zone triggers, FAA TFRs, fixed-wing orbits) with 1–5 severity hints, RFC-7946 GeoJSON polygons, and 20-second verification packets. |
| `check_location_airspace_risk` | Evaluates active helicopter/fixed-wing risk, Watch-Zone hover activity, public-domain dispatch matches, and local neighborhood dwell baseline around any Southern California `(lat, lon)` coordinate. |
| `get_active_pursuit_corridors` | Projects moving airborne pursuit tracks forward into clean-room spherical `gtla_vector` GeoJSON polygons with CHP CAD hazards ahead (zero Google Routes redistribution; Caltrans CWWP2 highway signs/cameras run in deterministic sandbox fixtures only). |
| `get_area_baseline` | Returns historical per-agency helicopter dwell baselines (`LAPD`, `LASD`, `CHP`, `FIRE`, `NEWS`) across 332 Southern California neighborhoods (central San Diego currently excluded from live 80 nm circle; live commercial rollups require `>= 8` clean visits). |
| `get_fixed_wing_activity` | Tracks law-enforcement fixed-wing surveillance orbits and CAL FIRE / VLAT heavy air-tanker drops while dropping commercial airliners and scrubbing private planes to `Private aircraft`. |
| `prepare_pilot_request` | Generates a ready-to-forward plain-English **Executive Pilot Brief** tailored to your organization, use case, and target corridor (`0` outbound network calls). |

---

## Commercial REST Endpoints (Multi-Tenant Live Tier)

Set `GTLA_API_KEY` (`gtla_live_*`) from a 30-day pilot or annual subscription to unlock live endpoints:

- `GET /api/v1/commercial/status` — service health, `80 nm` coverage metadata, and authenticated tier capabilities
- `GET /api/v1/commercial/events` — clean-room detected commercial events (`evaluation_sandbox` or live commercial feed)
- `POST / GET / DELETE /api/v1/commercial/watch-zones` — per-API-key circle/polygon Watch-Zone geofence CRUD
- `POST / GET / DELETE /api/v1/commercial/webhooks` & `POST .../test` — SSRF-hardened signed HTTPS HMAC-SHA256 webhook registration and synthetic delivery test

---

## Privacy, Epistemology & Clean-Room Guarantees

- **Private citizens stay private:** Individual and personal-trust FAA registrations scrub unconditionally to `"Private helicopter"` or `"Private aircraft"` (`redacted: true`, null owner fields, non-reversible `redacted_*` hex IDs). Medical air ambulances are excluded from security hover alerts.
- **Observed geometry vs. verified ground facts:** Automated outputs separate observed aircraft flight patterns from official public-domain government dispatches (`evidenceTier`: `aircraft`, `on-scene`, `tracking`, `corroborated`), never claim unverified ground causes or casualties, and tag departure events with `groundClearanceVerified: false`.
- **Clean-room commercial licensing:** Powered strictly by commercially licensed ADS-B/MLAT telemetry and authorized U.S. federal (`17 U.S.C. § 105`: FAA TFR/NAS, NIFC WFIGS, NOAA GOES-18/VIIRS, NWS, USGS) plus California state/local public records (CHP CAD, CAL FIRE, structured LAFD/VCFD facts). Watch Duty, OpenSky, scanner audio transcripts, broadcast TV streams, Google Routes polylines, and social scrapers are hard-excluded.

## Interactive Sandbox & 30-Day Clean-Room Pilot

- **Overview & 3-field pilot request form:** [`https://gtla.live/signals#request-pilot`](https://gtla.live/signals#request-pilot)
- **Live Command Console:** [`https://gtla.live/signals/console`](https://gtla.live/signals/console)
- **MCP descriptor:** [`https://gtla.live/.well-known/mcp.json`](https://gtla.live/.well-known/mcp.json)
- **A2A Agent Card:** [`https://gtla.live/.well-known/agent.json`](https://gtla.live/.well-known/agent.json)
- **Commercial inquiries:** [`signals@gtla.live`](mailto:signals@gtla.live) (GTLA Productions, Inc. · GTLA.Live)
