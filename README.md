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

**Live 58-county California airspace intelligence for AI agents, wildfire insurers, security desks, and drone/eVTOL teams — 11 read-only MCP tools in plain English, before the news calls.**

Raw commercial flight feeds often cost **$33,000+ a year** before your team builds orbit detection, wildfire drop-pattern stopwatches, agency rosters, or neighborhood baselines. Worse, consumer trackers like Flightradar24 and FlightAware hide many police and government aircraft. **GTLA Signals** ([gtla.live/signals](https://gtla.live/signals)) turns live licensed 58-county California air-traffic and official public-record feeds into ready-to-use alerts, latency scorecards, map polygons, and briefings in **60 seconds**.

Try all **11 tools** right now with **zero signup** using the free read-only sandbox key `gtla_eval_sandbox_2026`.

---

## Real-World Examples: What This Tells Your Team

| Who uses it | What happens without GTLA | What GTLA Signals tells you |
| :--- | :--- | :--- |
| **Wildfire Insurers & CAT Modelers** | You wait 30–90 minutes for acreage or press updates while aircraft are already working the ridge. | Live initial-attack latency stopwatches (dispatch to first observed drop-pattern pass), 21-base tanker turnaround clocks, 25-property portfolio exposure scoring, and a California Aerial Drawdown Index paired with CAL FIRE, NIFC WFIGS, NWS Red Flag, and Cal OES feeds. |
| **Electric Utilities & Risk Desks** | Windstorm and canyon line-patrol context sits fragmented across weather and outage tools. | Flags low-altitude utility pole-fault hovers and canyon transmission sweeps alongside Cal OES power outages and Red Flag warnings (observed flight geometry only, never inferring cause or liability). |
| **Corporate Security & GSOCs** | You hear a helicopter over the campus and check social media for rumors. | An alert fires inside your Watch-Zone with the agency (for example LAPD or LASD), how long it has stayed compared to normal for that block, and a map polygon. |
| **Drone Delivery, DFR & eVTOL Teams** | Low-altitude (`< 1,000 ft AGL`) manned rotorcraft conflicts and neighborhood noise complaints stall rollouts. | Live dynamic pop-up hazard polygons (pursuits, swarms, wildfire drops) plus GTLA-exclusive first-party neighborhood acoustic & resident disruption scores (`0–100` Airspace Quietness Score, California Title 21 CNEL weighted). |
| **Fleet Routing & Newsrooms** | Freeway chases shut down lanes ahead before traffic maps catch up, or editors chase routine patrols. | Forward 1-to-20-minute pursuit corridors paired with official CHP road hazards, plus 20-second verification checklists separating observed flight geometry from what is still unknown. |

---

## Why Teams Pick GTLA Signals

- **Live 58-county California commercial telemetry:** Dual 250 nm licensed commercial ADS-B circles covering **Greater Los Angeles, San Diego County, Orange County, Ventura, Inland Empire, Central Valley, SF Bay Area, Silicon Valley, Sacramento, Sierra WUI, and Redding/NorCal**, fused with 58-county CAL FIRE, NIFC WFIGS, FAA Wildfire TFR, NWS Red Flag, and Cal OES outage feeds.
- **Proprietary clean-room wildfire operational ledger:** Continuous automated stopwatch tracking verified dispatch to Air Attack arrival and first observed low-altitude drop-pattern pass, reload turnaround times across **21 California air tanker bases and helibases**, published airframe rated tank classes, and statewide airborne firefighting saturation (live clean-room capture started Dec 23, 2026).
- **GTLA-exclusive first-party airspace quietness & resident disruption telemetry:** Pairs California Title 21 CNEL acoustic exposure modeling and terrain-corrected AGL with real-time `gtla.live` neighborhood attention surges across 419 Southern California neighborhoods (live block-level index started Dec 23, 2026, backed by 332+ historical area baselines).
- **Knows when the sky clears vs. when the street is safe:** Departure updates mark `"Airspace Perimeter Cleared"` separately from ground status (`groundClearanceVerified: false`), so teams never assume a street is open just because the helicopter left.
- **Zero dependencies, verified everywhere:** Pure Node.js `>= 18` using built-in `fetch`. Listed on npm (`@gtla/mcp-server`), the Official MCP Registry (`live.gtla/gtla-airspace-intel`), Glama, Serverdex, M8ven, and mcptry.

---

## Prompts to Try in 60 Seconds

Once connected, ask your AI assistant:
- *"Score wildfire aerial exposure for these 3 canyon properties (Malibu 90265, Altadena 91001, Trabuco Canyon 92679) against the nearest California air tanker bases."*
- *"Check California's live statewide wildfire resource saturation and aerial drawdown index right now."*
- *"What is the initial-attack latency stopwatch and tanker-base turnaround ledger for active or recent California wildfires?"*
- *"What is the 0-to-100 Airspace Quietness Score and late-night helicopter profile for Santa Monica, Burbank, or Sherman Oaks?"*
- *"Are there any active freeway chases, unusual police helicopter holds, or electric-utility powerline hovers in Southern California right now?"*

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

- **Live ArcGIS Online / QGIS Feature Layer:** `https://gtla.live/api/v1/commercial/esri/features?f=geojson`
- **Interactive Map Sample:** [`examples/socal-airspace-threat-intel-sample.geojson`](https://github.com/gtla-live/gtla-mcp-server/blob/main/examples/socal-airspace-threat-intel-sample.geojson)
- **Live Browser Command Console & GeoJSON Exports:** [gtla.live/signals/console](https://gtla.live/signals/console)

---

## Available Read-Only Tools (11)

| Tool | What it does |
| :--- | :--- |
| `get_socal_active_events` | Lists active California airspace alerts (moving pursuits, long police holds, news helicopter swarms, wildfire air drops, Watch-Zone hits, FAA flight restrictions, and fixed-wing orbits) with 1 to 5 severity hints, map-ready GeoJSON zones, and 20-second verification checklists. |
| `check_location_airspace_risk` | Checks one specific spot (by latitude, longitude, and radius) for nearby police, fire, or news aircraft, active Watch-Zone alerts, official public-record matches, and how current activity compares to that neighborhood's normal baseline. |
| `get_active_pursuit_corridors` | Tracks active moving chases and projects where they are headed over the next 1 to 20 minutes as a GeoJSON corridor, paired with nearby aircraft ETAs and official CHP road-hazard dispatches ahead. |
| `get_area_baseline` | Shows normal historical helicopter visit lengths (median, p95, p99, max, and 10+/20+ minute frequencies) by agency (`LAPD`, `LASD`, `CHP`, `FIRE`, `NEWS`) across 332 Greater LA areas. Returns `null` when fewer than 8 clean visits exist. |
| `get_fixed_wing_activity` | Finds law-enforcement surveillance planes and wildfire Air Attack or heavy air-tanker drops while ignoring commercial airliners and masking private planes as `"Private aircraft"`. |
| `get_utility_powerline_patrols` | Tracks low-altitude electric-utility and grid-contractor helicopter hovers and canyon transmission sweeps (SCE, SDG&E, LADWP, PJ Helicopters) paired with Cal OES outage and NWS Red Flag warnings (observed flight geometry only; never asserts ignition cause or liability). |
| `get_wildfire_response_latency` | Returns California wildfire initial-attack latency stopwatches (verified dispatch to Air Attack arrival and first observed drop-pattern pass), tanker-base and field water-dip reload turnarounds across 21 bases, per-county rollups, and statewide airborne firefighting saturation paired with NIFC WFIGS, NWS Red Flag, and Cal OES context (observed flight geometry and published airframe rated tank capacity only; never claims measured gallons dropped). |
| `assess_wildfire_portfolio_exposure` | Scores 1 to 25 California properties against the 21 California air tanker and Firehawk bases (top 3 nearest bases with straight-line cruise transit estimates), nearest county initial-attack latency benchmarks, utility patrol activity, and Red Flag / Cal OES outage status (observed geometry & public records only; not underwriting advice). |
| `get_statewide_fire_resource_saturation` | Returns real-time and peak California airborne firefighting resource counts (water helitankers, retardant air tankers, scoopers, Air Attack command) across all 58 counties (or `socal` / `norcal`), active wildfire incidents, and a deterministic Aerial Drawdown Index (`baseline`, `elevated`, `high`, `strained`). |
| `get_property_airspace_quietness_score` | Scores a Southern California neighborhood or property (`areaSlug` or `lat`+`lon`) on a 0-to-100 Airspace Quietness Score using California Title 21 CNEL acoustic burden modeling, nighttime orbits (`22:00–07:00 PT`), 8-class operator mix (zero private PII), optional 24-hour LA-local profile, and GTLA-exclusive first-party resident disruption telemetry. |
| `prepare_pilot_request` | Creates a ready-to-forward plain-English 30-day pilot summary and pre-filled `mailto:signals@gtla.live` link tailored to your team, use case, and corridor. Makes zero outbound network calls. |

---

## Live Commercial REST API (30-Day Pilot & Paid Tiers)

Replace `GTLA_API_KEY` with a pilot key (`gtla_live_*`) for live endpoints (SoCal Connect `$2,000/mo` flat · Statewide 58-County `$3,500/mo` flat · Enterprise Custom):
- `GET /api/v1/commercial/status` — service health, active 58-county 2-circle telemetry coverage, and tier details
- `GET /api/v1/commercial/events` — active airspace alerts in JSON or GeoJSON
- `GET /api/v1/commercial/fire-latency` — California wildfire initial-attack latency stopwatches, tanker-base reload turnarounds, and statewide airborne firefighting saturation (live capture started Dec 23, 2026; supports `?sandbox=1`)
- `GET /api/v1/commercial/esri/features` — RFC-7946 GeoJSON (`?f=geojson`) or Esri ArcGIS FeatureSet (`?f=json`)
- `GET / POST / DELETE /api/v1/commercial/watch-zones` — custom circle or polygon Watch-Zones per customer
- `GET / POST / DELETE /api/v1/commercial/webhooks` and `POST .../test` — signed HTTPS webhooks for Slack, Teams, or custom receivers (`HMAC-SHA256`)

---

## Privacy, Honesty & Data Licensing

- **Private people stay private:** Individual and personal-trust aircraft always display as `"Private helicopter"` or `"Private aircraft"` with owner fields stripped. Medical air ambulances are excluded from security hover alerts.
- **Facts separated from guesses:** Every response separates observed aircraft tracks from official public-record dispatches (`aircraft`, `on-scene`, `tracking`, `corroborated`). Automated output never claims arrests, injuries, ignition causes, measured water/retardant gallons dropped, FAA Part 36 sound-meter certification, or legal liability, and departure events always carry `groundClearanceVerified: false`.
- **Licensed & public-record sourcing:** Built strictly from commercially licensed ADS-B/MLAT flight telemetry plus authorized U.S. federal records (FAA TFR/NAS, NIFC WFIGS, NOAA GOES-18/VIIRS, NWS, USGS) and California public records (CHP CAD, CAL FIRE, Cal OES, structured LAFD/VCFD/SDFD data). Non-commercial mirrors, broadcast TV streams, scanner transcripts, and social scrapers are excluded.

---

## Try It or Start a 30-Day Pilot

- **Overview & Pricing:** [gtla.live/signals](https://gtla.live/signals)
- **Wildfire & Insurers Briefing (Free 48-Hr ZIP Baseline):** [gtla.live/signals/briefings/wildfire-insurers](https://gtla.live/signals/briefings/wildfire-insurers)
- **Live Command Console:** [gtla.live/signals/console](https://gtla.live/signals/console)
- **API & MCP Reference:** [gtla.live/signals/docs](https://gtla.live/signals/docs)
- **MCP Discovery File:** [gtla.live/.well-known/mcp.json](https://gtla.live/.well-known/mcp.json)
- **Agent Card:** [gtla.live/.well-known/agent.json](https://gtla.live/.well-known/agent.json)
- **Contact:** [signals@gtla.live](mailto:signals@gtla.live) (GTLA Productions, Inc. · GTLA.Live)
