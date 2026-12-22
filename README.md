<p align="left">
  <a href="https://gtla.live/signals">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/gtla-signals-wordmark-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/gtla-signals-wordmark-light.svg" />
      <img alt="GTLA Signals" src="./assets/gtla-signals-wordmark-light.svg" width="242" height="40" />
    </picture>
  </a>
</p>

# GTLA Signals MCP Server (`@gtla/mcp-server`)

[![mcptry](https://mcptry.com/badge/live.gtla/gtla-airspace-intel)](https://mcptry.com/servers/live.gtla/gtla-airspace-intel) [![M8ven Score](https://m8ven.ai/badge/mcp/gtla-live-gtla-mcp-server-ydx2pj?v=25c5bd6d61fb0c386cd9ed7cd5f87e95)](https://m8ven.ai/mcp/gtla-live-gtla-mcp-server-ydx2pj?s=readme) [![GTLA Airspace Signals — listed on Serverdex](https://serverdex.io/brand/badge.svg)](https://serverdex.io/server/live-gtla-gtla-airspace-intel?utm_source=badge) [![gtla-live/gtla-mcp-server MCP server](https://glama.ai/mcp/servers/gtla-live/gtla-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/gtla-live/gtla-mcp-server) [![npm](https://img.shields.io/npm/v/@gtla/mcp-server)](https://www.npmjs.com/package/@gtla/mcp-server) [![npm downloads](https://img.shields.io/npm/dm/@gtla/mcp-server)](https://www.npmjs.com/package/@gtla/mcp-server)

**Know when police helicopters circle, freeway chases approach, or wildfire tankers launch over Southern California, in plain English, before the news calls.**

Raw commercial flight feeds often cost **$33,000+ a year** before your team builds orbit detection, agency rosters, or neighborhood baselines. Worse, consumer trackers like Flightradar24 and FlightAware hide many police and government aircraft. **GTLA Signals** ([gtla.live/signals](https://gtla.live/signals)) turns live licensed Southern California air-traffic and public-record feeds into ready-to-use alerts, map shapes, and briefings for AI agents, security desks (GSOCs), newsrooms, and routing systems in **60 seconds**.

Try it right now with **zero signup** using the free read-only sandbox key `gtla_eval_sandbox_2026`.

---

## Real-World Examples: What This Tells Your Team

| Who uses it | What happens without GTLA | What GTLA Signals tells you |
| :--- | :--- | :--- |
| **Corporate Security & GSOCs** | You hear a helicopter over the campus and check X or Citizen for rumors. | An alert fires inside your Watch-Zone with the agency (for example LAPD or LASD), how long it has stayed compared to normal for that block, and a map polygon. |
| **Fleet & Autonomous Routing** | A freeway chase shuts down lanes ahead before traffic maps catch up. | A forward chase corridor projects where the pursuit is headed over the next 1 to 20 minutes, paired with official CHP road-hazard dispatches ahead. |
| **Wildfire & Utility Risk Teams** | You wait for press updates while aircraft are already making drops. | Alerts catch heavy wildfire helicopters, Air Attack command planes, and large air tankers entering drop patterns, paired with 58-county CAL FIRE, NIFC, and FAA flight-restriction feeds. |
| **Newsrooms & Risk Desks** | Assignment editors scramble to verify whether noise is a routine patrol or a real story. | Routine patrols stay quiet. Real holds arrive with a 20-second verification checklist separating what aircraft actually did from what is still unknown. |
| **AI Assistants & Agents** | Agents have no live local awareness of Greater Los Angeles skies. | Ask in plain English about Burbank, Beverly Hills, SoFi Stadium, or the I-405 and get structured JSON plus map-ready GeoJSON. |

---

## Why Teams Pick GTLA Signals

- **Broad multi-agency coverage (not just LAPD):** Tracks public-safety helicopters and planes across **LAPD, LASD Aero Bureau, CHP Air Operations, Orange County agencies (OCSD, Anaheim, Huntington Beach), Burbank-Glendale, Pasadena, Long Beach, Riverside and San Bernardino Sheriff, Ventura County Sheriff, CAL FIRE, and OCFA** inside Greater LA's 80 nautical-mile live coverage circle, plus **58-county California wildfire incident feeds**. *(San Diego County live aircraft telemetry is available on the multi-metro tier; consumer neighborhood pages on `gtla.live` cover 419 total areas across 8 counties.)*
- **Calibrated to every neighborhood:** Normal helicopter time varies wildly block by block. For example, a typical LAPD visit lasts **72 seconds in Beverly Hills** versus **5 to 17 minutes in Watts**. In our audit of 289 LA neighborhood rollups (`1,871` LAPD visits), roughly **70%** of sustained 10+ minute holds had no matching public dispatch entry. Scoring against 332 Greater LA area baselines keeps routine patrols silent and flags unusual holds fast.
- **Knows when the sky clears vs. when the street is safe:** Departure updates mark `"Airspace Perimeter Cleared"` separately from ground status (`groundClearanceVerified: false`), so teams never assume a street is open just because the helicopter left.
- **Event & Watch-Zone ready:** Includes pre-built monitoring packs for major venues and events such as **Super Bowl LXI (Feb 2027)** and **LA28**, alongside custom campus, studio, estate, and corridor Watch-Zones.
- **Zero dependencies, verified everywhere:** Pure Node.js `>= 18` using built-in `fetch`. Listed on npm (`@gtla/mcp-server`), the Official MCP Registry (`live.gtla/gtla-airspace-intel`), Glama, and mcptry.

---

## Prompts to Try in 60 Seconds

Once connected, ask your AI assistant:
- *"Are there any active freeway chases or unusual police helicopter holds near Burbank or Sherman Oaks right now?"*
- *"Check the airspace risk within 3 km of SoFi Stadium (`33.9535, -118.339`) and compare it to normal helicopter activity."*
- *"Which freeway lanes are ahead of any active Southern California pursuits over the next 10 minutes?"*
- *"Are any wildfire air tankers or law-enforcement surveillance planes circling Southern California right now?"*
- *"Draft a 30-day pilot brief for our Westside campus security desk watching Studio City and the I-405 corridor."*

---

## Quickstart (Claude Desktop, Cursor, Windsurf, Antigravity, Cline, Goose)

### Option A: Local `npx` (`stdio`, works in every MCP client)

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

### Option B: Direct Remote URL (Streamable HTTP, no local install)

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

*(Need no token at all for a quick read-only test? Unauthenticated requests to `/api/v1/commercial/mcp` also run in the free evaluation sandbox, up to 60 requests per minute per IP.)*

---

## Map-Ready GeoJSON for Esri ArcGIS & QGIS

- **Interactive Map Sample:** [`examples/socal-airspace-threat-intel-sample.geojson`](https://github.com/gtla-live/gtla-mcp-server/blob/main/examples/socal-airspace-threat-intel-sample.geojson)
- **Add Layer from Web URL (ArcGIS Online / QGIS):** `https://raw.githubusercontent.com/gtla-live/gtla-mcp-server/main/examples/socal-airspace-threat-intel-sample.geojson`
- **Live Browser Command Console & GeoJSON Exports:** [gtla.live/signals/console](https://gtla.live/signals/console)

---

## Available Read-Only Tools (7)

| Tool | What it does |
| :--- | :--- |
| `get_socal_active_events` | Lists active Southern California airspace alerts (moving pursuits, long police holds, news helicopter swarms, wildfire air drops, Watch-Zone hits, FAA flight restrictions, and fixed-wing orbits) with 1 to 5 severity hints, map-ready GeoJSON zones, and 20-second verification checklists. |
| `check_location_airspace_risk` | Checks one specific spot (by latitude, longitude, and radius) for nearby police, fire, or news aircraft, active Watch-Zone alerts, official public-record matches, and how current activity compares to that neighborhood's normal baseline. |
| `get_active_pursuit_corridors` | Tracks active moving chases and projects where they are headed over the next 1 to 20 minutes as a GeoJSON corridor, paired with nearby aircraft ETAs and official CHP road-hazard dispatches ahead. *(Caltrans overhead sign/camera overlays currently run in sandbox preview mode.)* |
| `get_area_baseline` | Shows normal historical helicopter visit lengths (median, p95, p99, max, and 10+/20+ minute frequencies) by agency (`LAPD`, `LASD`, `CHP`, `FIRE`, `NEWS`) across 332 Greater LA areas. Returns `null` when fewer than 8 clean visits exist. |
| `get_fixed_wing_activity` | Finds law-enforcement surveillance planes and wildfire Air Attack or heavy air-tanker drops across Southern California while ignoring commercial airliners and masking private planes as `"Private aircraft"`. |
| `get_utility_powerline_patrols` | Tracks low-altitude electric-utility and grid-contractor helicopter hovers and canyon transmission sweeps (SCE, SDG&E, LADWP, PJ Helicopters) paired with Cal OES outage and NWS Red Flag fire-weather warnings for wildfire insurers and subrogation desks (never asserts ignition cause or liability). |
| `prepare_pilot_request` | Creates a ready-to-forward plain-English 30-day pilot summary and pre-filled `mailto:signals@gtla.live` link tailored to your team, use case, and corridor. Makes zero outbound network calls. |

---

## Live Commercial REST API (30-Day Pilot & Paid Tiers)

Replace `GTLA_API_KEY` with a pilot key (`gtla_live_*`) for live endpoints:
- `GET /api/v1/commercial/status` — service health, 80 nm coverage ring, and tier details
- `GET /api/v1/commercial/events` — active airspace alerts in JSON or GeoJSON
- `GET / POST / DELETE /api/v1/commercial/watch-zones` — custom circle or polygon Watch-Zones per customer
- `GET / POST / DELETE /api/v1/commercial/webhooks` and `POST .../test` — signed HTTPS webhooks for Slack, Teams, or custom receivers (`HMAC-SHA256`)

---

## Privacy, Honesty & Data Licensing

- **Private people stay private:** Individual and personal-trust aircraft always display as `"Private helicopter"` or `"Private aircraft"` with owner fields stripped. Medical air ambulances are excluded from security hover alerts.
- **Facts separated from guesses:** Every response separates observed aircraft tracks from official public-record dispatches (`aircraft`, `on-scene`, `tracking`, `corroborated`). Automated output never claims arrests, injuries, ignition causes, or operational intent, and departure events always carry `groundClearanceVerified: false`.
- **Licensed & public-record sourcing:** Built strictly from commercially licensed ADS-B/MLAT flight telemetry plus authorized U.S. federal records (FAA TFR/NAS, NIFC WFIGS, NOAA GOES-18/VIIRS, NWS, USGS) and California public records (CHP CAD, CAL FIRE, structured LAFD/VCFD data). Non-commercial mirrors, broadcast TV streams, Google Routes polylines, scanner transcripts, and social scrapers are excluded.

---

## Try It or Start a 30-Day Pilot

- **Overview & Pilot Form:** [gtla.live/signals#request-pilot](https://gtla.live/signals#request-pilot)
- **Live Command Console:** [gtla.live/signals/console](https://gtla.live/signals/console)
- **API & MCP Reference:** [gtla.live/signals/docs](https://gtla.live/signals/docs)
- **MCP Discovery File:** [gtla.live/.well-known/mcp.json](https://gtla.live/.well-known/mcp.json)
- **Agent Card:** [gtla.live/.well-known/agent.json](https://gtla.live/.well-known/agent.json)
- **Contact:** [signals@gtla.live](mailto:signals@gtla.live) (GTLA Productions, Inc. · GTLA.Live)
