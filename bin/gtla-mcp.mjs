#!/usr/bin/env node
/**
 * @gtla/mcp-server — Dependency-free stdio-to-HTTP MCP Connector for GTLA Airspace Signals.
 *
 * Bridges any stdio MCP host (Claude Desktop, Cursor, Windsurf, Antigravity,
 * Goose, Cline, Zed, MCP Inspector) to GTLA Airspace Signals' Streamable-HTTP
 * MCP endpoint:
 *   https://gtla.live/api/v1/commercial/mcp
 *
 * Environment variables:
 *   GTLA_API_KEY              Optional commercial pilot Bearer token. Defaults to
 *                             "gtla_eval_sandbox_2026" (read-only evaluation sandbox).
 *   GTLA_MCP_URL              Optional endpoint override (defaults to
 *                             "https://gtla.live/api/v1/commercial/mcp").
 *   GTLA_MCP_OFFLINE_SANDBOX  Set to "1" for deterministic offline protocol verification.
 */

const PACKAGE_VERSION = "1.1.0";
const SERVER_NAME = "gtla-airspace-intel";
const SERVER_DISPLAY_NAME = "GTLA Airspace Signals MCP Server";
const SERVER_VERSION = "2026-12-12";
const MCP_PROTOCOL_VERSION = "2025-03-26";
const SUPPORTED_VERSIONS = new Set(["2025-03-26", "2024-11-05"]);
const DEFAULT_SANDBOX_TOKEN = "gtla_eval_sandbox_2026";
const DEFAULT_ENDPOINT_URL = "https://gtla.live/api/v1/commercial/mcp";

const endpointUrl = (process.env.GTLA_MCP_URL || DEFAULT_ENDPOINT_URL).trim();
const rawApiKey = (process.env.GTLA_API_KEY || "").trim();
const bearerToken = rawApiKey || DEFAULT_SANDBOX_TOKEN;
const forceOfflineSandbox = process.env.GTLA_MCP_OFFLINE_SANDBOX === "1";
const verbose = process.argv.includes("--verbose");

if (process.argv.includes("--version") || process.argv.includes("-v")) {
  process.stdout.write(
    `@gtla/mcp-server ${PACKAGE_VERSION} (${SERVER_NAME} -> ${endpointUrl})\n`,
  );
  process.exit(0);
}

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  process.stdout.write(
    [
      "@gtla/mcp-server — GTLA Airspace Signals MCP stdio connector",
      "",
      "Usage:",
      "  npx -y @gtla/mcp-server",
      "",
      "Environment:",
      "  GTLA_API_KEY   Commercial pilot bearer token (optional; defaults to evaluation sandbox)",
      "  GTLA_MCP_URL   Streamable-HTTP MCP endpoint (default: https://gtla.live/api/v1/commercial/mcp)",
      "",
      "Interactive sandbox & pilot onboarding: https://gtla.live/signals (signals@gtla.live)",
      "",
    ].join("\n"),
  );
  process.exit(0);
}

if (verbose) {
  process.stderr.write(
    `[${SERVER_NAME}] @gtla/mcp-server v${PACKAGE_VERSION} ready -> ${endpointUrl} (mode=${
      rawApiKey ? "pilot_token" : "evaluation_sandbox"
    })\n`,
  );
}

const OFFLINE_TOOL_CATALOG = [
  {
    name: "get_socal_active_events",
    title: "Get Active Southern California Airspace Events",
    readOnlyHint: true,
    description:
      "List active Southern California airspace alerts right now, including moving freeway chases, unusually long police helicopter holds, multi-network news helicopter swarms, wildfire air drops, Watch-Zone triggers, FAA flight restrictions (TFRs), and law-enforcement or air-tanker plane orbits. Use this for a regional overview before drilling into a single site or chase. Each alert includes a 1-to-5 severity hint (advisory only, never asserting ground causes), an optional map-ready GeoJSON impact zone (RFC-7946), and an optional 20-second verification checklist separating observed flight patterns from official public-record matches. Read-only; runs in the free evaluation sandbox by default.",
    inputSchema: {
      type: "object",
      properties: {
        types: {
          type: "array",
          items: {
            type: "string",
            enum: [
              "pursuit_moving",
              "responder_long_hold",
              "multi_agency_convergence",
              "aerial_fire_attack",
              "watch_zone_alert",
              "tfr_notice",
              "fixed_wing_activity",
            ],
          },
          description:
            "Optional alert-type filter. Examples: ['pursuit_moving'] for active chases, or ['aerial_fire_attack', 'tfr_notice'] for wildfire response and flight restrictions.",
        },
        counties: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional Southern California county filter (Los Angeles, Orange, Ventura, Riverside, San Bernardino, Santa Barbara, Kern, San Diego). Omit to scan all counties.",
        },
        minSeverity: {
          type: "integer",
          minimum: 1,
          maximum: 5,
          description:
            "Optional minimum aerial severity hint (1 = Advisory, 2 = Triage Lead, 3 = Elevated, 4 = High-Impact, 5 = Critical Escalation).",
        },
        includeImpactPolygon: {
          type: "boolean",
          default: true,
          description:
            "When true (default), attach a map-ready GeoJSON (RFC-7946) polygon showing the affected footprint for ArcGIS, QGIS, or web maps.",
        },
        includeVerificationPacket: {
          type: "boolean",
          default: true,
          description:
            "When true (default), attach a 20-second verification checklist with observed facts, explicit non-claims, and suggested verification steps.",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Get Active Southern California Airspace Events",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "check_location_airspace_risk",
    title: "Check Location Airspace Risk",
    readOnlyHint: true,
    description:
      "Check airspace activity and safety risk around one specific Southern California location (by latitude, longitude, and radius). Use this when asked what is flying near an address, campus, studio, stadium, hotel, or corridor (for example: SoFi Stadium at 33.9535, -118.339, Beverly Hills at 34.0736, -118.4004, Downtown San Diego at 32.7157, -117.1611, or a Burbank studio lot). Returns nearby active police, fire, and news aircraft alerts, any Watch-Zone hover hits, matched official public-record dispatches, a comparison against that neighborhood's normal helicopter visit length, and optional map-ready GeoJSON zones (RFC-7946). Medical air ambulances are excluded from security hover alerts, and private citizen aircraft appear only as \"Private helicopter\" or \"Private aircraft\". Coordinates outside the 120 nautical-mile Southern California live circle (such as the Bay Area or Northern California) are clearly flagged. Read-only; runs in the free evaluation sandbox by default.",
    inputSchema: {
      type: "object",
      required: ["lat", "lon"],
      properties: {
        lat: {
          type: "number",
          minimum: 32.0,
          maximum: 36.5,
          description:
            "Target latitude in decimal degrees (WGS84), between 32.0 and 36.5. Examples: 34.0736 (Beverly Hills), 33.9535 (SoFi Stadium), 34.1478 (Burbank).",
        },
        lon: {
          type: "number",
          minimum: -121.5,
          maximum: -114.0,
          description:
            "Target longitude in decimal degrees (WGS84), between -121.5 and -114.0. Examples: -118.4004 (Beverly Hills), -118.339 (SoFi Stadium), -118.3089 (Burbank).",
        },
        radiusKm: {
          type: "number",
          minimum: 0.5,
          maximum: 150.0,
          default: 5.0,
          description:
            "Search radius in kilometers around the target point (0.5 to 150 km; default 5.0). Typical values: 1 to 3 km for a single building, estate, or studio lot; 5 to 10 km for a neighborhood or corridor.",
        },
        includeBaseline: {
          type: "boolean",
          default: true,
          description:
            "When true (default), attach the neighborhood's normal helicopter dwell baseline so you can tell whether current hovering is unusual. Returns null if fewer than 8 clean historical visits exist.",
        },
        includeImpactPolygon: {
          type: "boolean",
          default: true,
          description:
            "When true (default), include map-ready GeoJSON (RFC-7946) impact zones for matched active events.",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Check Location Airspace Risk",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_active_pursuit_corridors",
    title: "Get Active Pursuit Corridors",
    readOnlyHint: true,
    description:
      "Track active moving police pursuits across Southern California and see where they are headed over the next 1 to 20 minutes. Use this when a security desk, fleet or autonomous-vehicle router, or newsroom needs advance warning of approaching chases and freeway closures. For each active pursuit, returns aircraft speed, heading, a forward-projected map-ready GeoJSON corridor polygon (RFC-7946, computed from live aircraft vectors with no Google Routes data), estimated aircraft arrival times ahead, and optional official CHP traffic-hazard dispatches along the projected path. Note: Caltrans highway signs (CMS), lane closures (LCS), and camera links currently reflect sandbox preview fixtures rather than live Caltrans telemetry. Read-only; returns an empty list when no pursuits are active.",
    inputSchema: {
      type: "object",
      properties: {
        horizonMin: {
          type: "number",
          minimum: 1,
          maximum: 20,
          default: 8,
          description:
            "How many minutes ahead of each active pursuit to project the path (1 to 20 minutes; default 8). Use 5 for nearby intersections or 10 to 15 for freeway routing warnings.",
        },
        corridorHalfWidthKm: {
          type: "number",
          minimum: 0.3,
          maximum: 6.0,
          default: 1.5,
          description:
            "Half-width in kilometers on each side of the projected path (0.3 to 6.0 km; default 1.5, producing a 3 km wide GeoJSON corridor polygon).",
        },
        includeChpDispatchesAhead: {
          type: "boolean",
          default: true,
          description:
            "When true (default), attach official CHP CAD road-blockage and traffic-hazard dispatches strictly ahead of each pursuit.",
        },
        includeCaltransCorridor: {
          type: "boolean",
          default: true,
          description:
            "When true (default), include Caltrans overhead message signs (CMS), unplanned lane closures (LCS), and official cwwp2.dot.ca.gov camera links ahead of the pursuit (currently sandbox preview data only).",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Get Active Pursuit Corridors",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_area_baseline",
    title: "Get Southern California Neighborhood Dwell Baseline",
    readOnlyHint: true,
    description:
      "Look up normal historical helicopter visit lengths for a Southern California neighborhood and responding agency so you can tell routine patrols apart from unusual incidents. Use this to calibrate alert thresholds or compare neighborhoods (for example, typical LAPD visits last about 72 seconds in Beverly Hills vs. 5 to 17 minutes in Watts). Returns median, p95, p99, longest hold duration, and 10+/20+ minute hold frequencies across 332 calibrated Greater LA reference baselines (within 419 total tracked Southern California areas inside our 120 nm live circle, including San Diego County and Coachella Valley). Returns null when fewer than 8 clean visits exist, and areaFound: false for unknown slugs. Read-only.",
    inputSchema: {
      type: "object",
      required: ["areaSlug"],
      properties: {
        areaSlug: {
          type: "string",
          pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
          description:
            "Lowercase hyphenated Southern California neighborhood slug (examples: beverly-hills, chinatown, studio-city, burbank, lincoln-heights, watts).",
        },
        agencyKey: {
          type: "string",
          enum: ["LAPD", "LASD", "CHP", "FIRE", "NEWS"],
          default: "LAPD",
          description:
            "Responding aviation agency for local dwell statistics (default: LAPD).",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Get Southern California Neighborhood Dwell Baseline",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_fixed_wing_activity",
    title: "Get Fixed-Wing Law-Enforcement & Wildfire Air-Tanker Activity",
    readOnlyHint: true,
    description:
      "Check active fixed-wing law-enforcement surveillance planes (such as CHP GA8 Airvans and LASD planes) and wildfire Air Attack or heavy air tankers (such as CAL FIRE OV-10A, S-2T, C-130H, and DC-10 VLAT retardant drops) across Southern California. Use this when monitoring major wildfires, extended searches, or county-wide security events. Commercial airliners are filtered out automatically, and private citizen planes appear only as \"Private aircraft\" with owner details removed. Returns optional map-ready GeoJSON footprints (orbit circle or fire drop zone) and 20-second verification checklists. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        missions: {
          type: "array",
          items: {
            type: "string",
            enum: [
              "surveillance_orbit",
              "wildfire_air_attack",
              "heavy_air_tanker",
            ],
          },
          description:
            "Optional mission filter: surveillance_orbit (police/federal orbits), wildfire_air_attack (command planes), or heavy_air_tanker (retardant drops).",
        },
        counties: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional Southern California county filter (Los Angeles, Orange, Ventura, Riverside, San Bernardino, Santa Barbara, Kern, San Diego).",
        },
        minSeverity: {
          type: "integer",
          minimum: 1,
          maximum: 5,
          description:
            "Optional minimum aerial severity hint (1 = Advisory through 5 = Critical Escalation).",
        },
        includeImpactPolygon: {
          type: "boolean",
          default: true,
          description:
            "When true (default), include map-ready GeoJSON (RFC-7946) orbit_perimeter or fire_drop_zone polygon.",
        },
        includeVerificationPacket: {
          type: "boolean",
          default: true,
          description:
            "When true (default), include a 20-second verification checklist for each detected fixed-wing operation.",
        },
        includeUnmodeledBuildQueue: {
          type: "boolean",
          default: false,
          description:
            "Optional internal catalog flag listing verified public-safety and air-tanker aircraft queued for 3D modeling (excludes private planes and airlines).",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Get Fixed-Wing Law-Enforcement & Wildfire Air-Tanker Activity",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_utility_powerline_patrols",
    title: "Get Utility Powerline Patrols & Wildfire Risk Activity",
    readOnlyHint: true,
    description:
      "Check low-altitude electric-utility and grid-contractor helicopter patrols (such as Southern California Edison, SDG&E, LADWP Power Patrol, and PJ Helicopters) over wildland-urban canyon corridors in Southern California. Use this when wildfire insurers, reinsurers, subrogation teams, or risk analysts want early warning of stopped pole-fault hovers (35 knots or slower below 1,200 ft for 2+ minutes) or slow transmission-line sweeps (60 knots or slower below 1,500 ft for 3+ minutes), paired with public-domain Cal OES power or PSPS outage records and NWS Red Flag fire-weather warnings. Medical air ambulances, police units, news helicopters, and private citizen aircraft are excluded strictly (zero private owner PII). Reports observed flight geometry and official public records only: never asserts electrical arcing, equipment failure, ignition cause, or utility liability. Read-only; runs in the free evaluation sandbox by default.",
    inputSchema: {
      type: "object",
      properties: {
        patternModes: {
          type: "array",
          items: {
            type: "string",
            enum: ["pole_fault_hover", "corridor_patrol_sweep"],
          },
          description:
            "Optional flight-pattern filter: pole_fault_hover (stopped on a specific tower or span) or corridor_patrol_sweep (low-and-slow sweep along a transmission line).",
        },
        minSeverity: {
          type: "integer",
          minimum: 1,
          maximum: 5,
          description:
            "Optional minimum aerial severity hint (1 = Advisory through 5 = Critical Escalation).",
        },
        onlyRedFlag: {
          type: "boolean",
          default: false,
          description:
            "When true, return only patrols occurring inside an active NWS Red Flag fire-weather warning.",
        },
        onlyWithOutage: {
          type: "boolean",
          default: false,
          description:
            "When true, return only patrols paired with a nearby Cal OES power or PSPS outage record.",
        },
        includeImpactPolygon: {
          type: "boolean",
          default: true,
          description:
            "When true (default), include a map-ready GeoJSON (RFC-7946) patrol footprint polygon for ArcGIS, QGIS, or underwriting archives.",
        },
        includeVerificationPacket: {
          type: "boolean",
          default: true,
          description:
            "When true (default), include a 20-second verification checklist separating observed flight geometry from official outage/weather records and explicit non-liability denials.",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Get Utility Powerline Patrols & Wildfire Risk Activity",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_wildfire_response_latency",
    title: "Get Wildfire Initial-Attack Latency Stopwatch & Statewide Saturation",
    readOnlyHint: true,
    description:
      "Retrieve clean-room California wildfire initial-attack latency stopwatches, observed low-altitude drop-pattern pass summaries, tanker-base and field water-dip reload turnarounds across 21 California air tanker bases and helibases, per-county latency rollups, and statewide airborne firefighting saturation paired with NIFC WFIGS acreage/containment, active NWS Red Flag Warnings, and nearby Cal OES power outages. Built for wildfire insurers, electric utilities, and catastrophe modelers. Reports observed aircraft flight geometry, published airframe rated tank capacity (airframeRatedTankGallons / cumulativeRatedCapacityGal), and official public records only: never claims measured water or retardant gallons dropped, fire ignition cause, casualties, or liability, and returns null dispatch latency whenever official government dispatch timestamps are unverified. Live clean-room ledger capture began Dec 23, 2026; runs in clearly labeled evaluation_sandbox sample preview mode by default without a live subscriber key. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        county: {
          type: "string",
          description:
            "Optional California county filter (examples: Orange, Los Angeles, Riverside, Ventura, San Diego, San Bernardino). Omit for statewide summary.",
        },
        status: {
          type: "string",
          enum: ["active", "concluded", "all"],
          default: "all",
          description:
            "Optional wildfire stopwatch lifecycle filter: active, concluded, or all (default: all).",
        },
        onlyRedFlag: {
          type: "boolean",
          default: false,
          description:
            "When true, return only wildfire incidents occurring under an active NWS Red Flag fire-weather warning.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 25,
          default: 10,
          description:
            "Maximum number of incident stopwatches to return (1 to 25; default 10).",
        },
        includeBaseCatalog: {
          type: "boolean",
          default: false,
          description:
            "When true, include the 21-facility California air tanker base and helibase coordinate catalog (Van Nuys, Fox Field, San Bernardino, Hemet-Ryan, Ramona, McClellan, Fresno, Redding, and 13 more).",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Get Wildfire Initial-Attack Latency Stopwatch & Statewide Saturation",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "prepare_pilot_request",
    title: "Prepare 30-Day Commercial Pilot Executive Brief",
    readOnlyHint: true,
    description:
      "Draft a ready-to-forward plain-English 30-day pilot brief and pre-filled mailto:signals@gtla.live onboarding link tailored to a team's name, use case, and target Southern California neighborhood or corridor. Use this after evaluating the sandbox when someone wants to share a concise summary internally or request a live API key. 100% read-only and local: sends no emails and makes zero outbound network calls.",
    inputSchema: {
      type: "object",
      properties: {
        organization: {
          type: "string",
          description:
            "Optional organization, security desk, or newsroom name evaluating GTLA Signals.",
        },
        useCase: {
          type: "string",
          description:
            "Optional operational use case (examples: corporate campus security, newsroom assignment desk, AI risk agent, or Super Bowl LXI / major-event monitoring).",
        },
        targetCorridor: {
          type: "string",
          description:
            "Optional Southern California neighborhood or freeway corridor (examples: inglewood, burbank, chinatown, studio-city, or I-405 Sepulveda Pass).",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Prepare 30-Day Commercial Pilot Executive Brief",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "assess_wildfire_portfolio_exposure",
    title: "Assess California Wildfire Portfolio Air-Support Exposure",
    readOnlyHint: true,
    description:
      "Score 1 to 25 California properties (by latitude/longitude, optional label or ZIP) against the 21 California air tanker and Firehawk bases (top 3 nearest bases with straight-line cruise transit estimates for Firehawk ~130 kt, S-2T ~220 kt, and Large Air Tankers ~280 kt), nearest county initial-attack latency benchmarks from GTLA's proprietary clean-room operational ledger, nearby electric-utility patrol activity, and active NWS Red Flag / Cal OES power outage status. Built for wildfire insurers, reinsurers, catastrophe modelers, and utilities across all 58 California counties. Reports observed flight geometry, published base coordinates, and official public records only: not underwriting advice, never predicts fire spread, and never claims measured water or retardant gallons dropped, ignition cause, casualties, or liability. Read-only.",
    inputSchema: {
      type: "object",
      required: ["properties"],
      properties: {
        properties: {
          type: "array",
          minItems: 1,
          maxItems: 25,
          items: {
            type: "object",
            required: ["lat", "lon"],
            properties: {
              id: {
                type: "string",
                description:
                  "Optional customer property or policy reference ID.",
              },
              label: {
                type: "string",
                description:
                  "Optional human-readable location label (examples: 'Malibu Canyon Parcel', 'Santa Rosa WUI Cluster', 'Truckee Timberline').",
              },
              zip: {
                type: "string",
                pattern: "^[0-9]{5}$",
                description: "Optional 5-digit California ZIP code.",
              },
              lat: {
                type: "number",
                minimum: 32.0,
                maximum: 42.5,
                description:
                  "Property latitude in decimal degrees (WGS84, California bounds 32.0 to 42.5).",
              },
              lon: {
                type: "number",
                minimum: -125.0,
                maximum: -114.0,
                description:
                  "Property longitude in decimal degrees (WGS84, California bounds -125.0 to -114.0).",
              },
            },
            additionalProperties: false,
          },
          description:
            "Array of 1 to 25 California properties ({ id?, label?, zip?, lat, lon }) to evaluate for air-support proximity and active wildfire/utility risk context.",
        },
        includeNearestBases: {
          type: "boolean",
          default: true,
          description:
            "When true (default), attach the top 3 nearest California air tanker bases and helibases with straight-line estimatedCruiseMinutes for Firehawk (~130 kt), S-2T (~220 kt), and Large Air Tankers (~280 kt).",
        },
        includeUtilityContext: {
          type: "boolean",
          default: true,
          description:
            "When true (default), include nearby electric-utility helicopter patrol activity, active NWS Red Flag Warning status, and nearby Cal OES power outage status.",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Assess California Wildfire Portfolio Air-Support Exposure",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_statewide_fire_resource_saturation",
    title: "Get Statewide California Fire Resource Saturation & Drawdown Index",
    readOnlyHint: true,
    description:
      "Measure real-time and peak California firefighting aviation drawdown across all 58 counties (or filtered to Southern California vs. Northern/Central California). Returns airborne counts of water helitankers, retardant air tankers, amphibious scoopers, and Air Attack command planes, active wildfire incidents currently drawing aerial suppression assets, a deterministic drawdownLevel (baseline, elevated, high, or strained) with plain-English contention commentary, and optional California tanker-base catalog. Runs against the live clean-room ledger for authenticated keys (clearly labeled sandbox_preview without a live key). Reports observed flight geometry and official public records only; never claims measured gallons dropped or suppression efficacy. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        region: {
          type: "string",
          enum: ["statewide", "socal", "norcal"],
          default: "statewide",
          description:
            "California region filter: statewide (all 58 counties, default), socal (south of 35.8N), or norcal (Central & Northern California at or north of 35.8N).",
        },
        includeActiveIncidents: {
          type: "boolean",
          default: true,
          description:
            "When true (default), list active wildfire incidents currently drawing aerial firefighting assets in the requested region.",
        },
        includeBaseCatalog: {
          type: "boolean",
          default: false,
          description:
            "When true, attach the California air tanker base and helibase coordinate catalog filtered by region.",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Get Statewide California Fire Resource Saturation & Drawdown Index",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_property_airspace_quietness_score",
    title: "Get Property Airspace Quietness Score & Acoustic Disruption Profile",
    readOnlyHint: true,
    description:
      "Score a Southern California neighborhood or property coordinate (by areaSlug or lat+lon) on a 0-to-100 Airspace Quietness Score (100 = quietest) backed by California Title 21 CNEL acoustic burden modeling, nighttime orbit counts (22:00-07:00 PT), 30-day pass totals, 8-class operator mix (lapd, lasd, chp, fire, news, medical, military, private; zero private owner names, tails, or hexes), optional 24-hour LA-local hour profile, and GTLA-exclusive first-party resident disruption telemetry (attention multiplier and corroborated resident events). Built for PropTech, luxury real estate, hospitality, and eVTOL vertiport siting. Live acoustic and resident disruption ledger capture began Dec 23, 2026; honestly distinguishes live_ledger vs. building_archive_preview / sandbox_preview. Estimated ground-level acoustic modeling and aggregate web traffic only: not FAA Part 36 sound-meter certification or real-estate appraisal. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        areaSlug: {
          type: "string",
          pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
          description:
            "Optional lowercase hyphenated Southern California neighborhood slug (examples: beverly-hills, chinatown, hollywood, burbank, watts, studio-city, downtown-san-diego). Provide either areaSlug or both lat and lon.",
        },
        lat: {
          type: "number",
          minimum: 32.0,
          maximum: 42.5,
          description:
            "Optional property latitude in decimal degrees (WGS84). Must be paired with lon when areaSlug is omitted.",
        },
        lon: {
          type: "number",
          minimum: -125.0,
          maximum: -114.0,
          description:
            "Optional property longitude in decimal degrees (WGS84). Must be paired with lat when areaSlug is omitted.",
        },
        includeHourlyProfile: {
          type: "boolean",
          default: true,
          description:
            "When true (default), include the 24-hour America/Los_Angeles local-hour pass distribution array (byHour, indices 0 through 23).",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Get Property Airspace Quietness Score & Acoustic Disruption Profile",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
];

function sendLineFramed(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function sendHeaderFramed(payload) {
  const json = JSON.stringify(payload);
  const byteLen = Buffer.byteLength(json, "utf8");
  process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
}

function emitResponse(payload, useHeaderFraming) {
  if (payload === null || payload === undefined) return;
  if (useHeaderFraming) {
    sendHeaderFramed(payload);
  } else {
    sendLineFramed(payload);
  }
}

function handleOfflineSingleMessage(msg) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) {
    return {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32600, message: "Invalid Request: expected JSON object." },
    };
  }
  const hasId = Object.prototype.hasOwnProperty.call(msg, "id");
  if (!hasId) return null;

  const id = msg.id ?? null;
  if (msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32600, message: "Invalid JSON-RPC 2.0 request." },
    };
  }

  if (msg.method === "initialize") {
    const reqVer =
      msg.params && typeof msg.params.protocolVersion === "string"
        ? msg.params.protocolVersion
        : MCP_PROTOCOL_VERSION;
    const protocolVersion = SUPPORTED_VERSIONS.has(reqVer)
      ? reqVer
      : MCP_PROTOCOL_VERSION;
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: {
          name: SERVER_NAME,
          title: SERVER_DISPLAY_NAME,
          version: SERVER_VERSION,
        },
        instructions:
          "GTLA Signals connects your AI assistant to California airspace intelligence across 11 read-only MCP tools: police helicopter holds, moving freeway chase corridors, wildfire air tankers, wildfire initial-attack latency stopwatches, statewide 58-county aerial firefighting resource drawdown & saturation, insurer wildfire portfolio exposure scoring (21 California bases), electric-utility powerline fault patrols, neighborhood dwell baselines, and PropTech/eVTOL property airspace quietness scores (California Title 21 CNEL + GTLA-exclusive first-party resident disruption metrics). Start with get_socal_active_events for a regional overview, check_location_airspace_risk for one site, assess_wildfire_portfolio_exposure for up to 25 California properties, get_statewide_fire_resource_saturation for statewide aerial drawdown, or get_property_airspace_quietness_score for acoustic quietness. Runs free in the read-only evaluation sandbox today; email signals@gtla.live or visit https://gtla.live/signals for a 30-day live pilot key.",
        _meta: {
          feedMode: "evaluation_sandbox",
          cleanRoomVerified: true,
          connectorPackage: `@gtla/mcp-server@${PACKAGE_VERSION}`,
        },
      },
    };
  }

  if (msg.method === "ping" || msg.method === "notifications/initialized") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (msg.method === "tools/list") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        tools: OFFLINE_TOOL_CATALOG,
        _meta: { feedMode: "evaluation_sandbox", cleanRoomVerified: true },
      },
    };
  }

  if (msg.method === "tools/call" && msg.params?.name === "prepare_pilot_request") {
    const args = msg.params?.arguments || {};
    const org =
      typeof args.organization === "string" && args.organization.trim()
        ? args.organization.trim().slice(0, 120)
        : "Physical-Risk / Operations Desk";
    const useCase =
      typeof args.useCase === "string" && args.useCase.trim()
        ? args.useCase.trim().slice(0, 120)
        : "Southern California Watch-Zones & MCP alerts";
    const corridor =
      typeof args.targetCorridor === "string" && args.targetCorridor.trim()
        ? args.targetCorridor.trim().slice(0, 120)
        : "Greater Los Angeles";
    const subject = `30-Day GTLA Signals Pilot Request — ${org}`;
    const brief = `Executive Pilot Brief — GTLA Airspace Signals\nOrganization: ${org}\nUse Case: ${useCase}\nTarget Corridor: ${corridor}\nSandbox: https://gtla.live/signals\nContact: signals@gtla.live`;
    const structured = {
      feedMode: "evaluation_sandbox",
      cleanRoomVerified: true,
      mcpServer: SERVER_NAME,
      outboundNetworkCallsMade: 0,
      pilotWindowDays: 30,
      contactEmail: "signals@gtla.live",
      interactiveSandboxUrl: "https://gtla.live/signals",
      organization: org,
      useCase,
      targetCorridor: corridor,
      executiveBrief: brief,
      mailtoUrl: `mailto:signals@gtla.live?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief)}`,
    };
    return {
      jsonrpc: "2.0",
      id,
      result: {
        content: [{ type: "text", text: JSON.stringify(structured, null, 2) }],
        structuredContent: structured,
        isError: false,
      },
    };
  }

  return {
    jsonrpc: "2.0",
    id,
    error: {
      code: -32603,
      message: `Unable to reach ${endpointUrl} while running in offline fallback mode. Check internet connectivity or visit https://gtla.live/signals.`,
    },
  };
}

function handleOfflineRawBody(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id: null,
      error: {
        code: -32700,
        message: `Parse error: ${err instanceof Error ? err.message : "Invalid JSON"}`,
      },
    };
  }
  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Invalid Request: empty batch." },
      };
    }
    const out = parsed.map(handleOfflineSingleMessage).filter((r) => r !== null);
    return out.length === 0 ? null : out;
  }
  return handleOfflineSingleMessage(parsed);
}

function extractFallbackId(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      if (!Object.prototype.hasOwnProperty.call(parsed, "id")) {
        return { isNotification: true, id: null };
      }
      return { isNotification: false, id: parsed.id ?? null };
    }
  } catch {
    // Malformed JSON is forwarded or handled as -32700
  }
  return { isNotification: false, id: null };
}

async function forwardRawMessage(rawJson, useHeaderFraming) {
  const trimmed = rawJson.trim();
  if (!trimmed) return;

  if (forceOfflineSandbox) {
    const offlineReply = handleOfflineRawBody(trimmed);
    emitResponse(offlineReply, useHeaderFraming);
    return;
  }

  try {
    const res = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Bearer ${bearerToken}`,
        "User-Agent": `@gtla/mcp-server/${PACKAGE_VERSION}`,
      },
      body: trimmed,
    });

    if (res.status === 202 || res.status === 204) {
      return;
    }

    const text = await res.text();
    if (!text.trim()) {
      return;
    }

    try {
      const parsed = JSON.parse(text);
      if (res.status >= 200 && res.status < 300) {
        emitResponse(parsed, useHeaderFraming);
        return;
      }
      if (parsed && typeof parsed === "object" && "jsonrpc" in parsed) {
        emitResponse(parsed, useHeaderFraming);
        return;
      }
    } catch {
      // Non-JSON upstream error handled below
    }

    const { isNotification, id } = extractFallbackId(trimmed);
    if (isNotification) return;
    emitResponse(
      {
        jsonrpc: "2.0",
        id,
        error: {
          code: -32603,
          message: `GTLA Signals MCP upstream returned HTTP ${res.status}. Verify GTLA_API_KEY or inspect https://gtla.live/signals.`,
        },
      },
      useHeaderFraming,
    );
  } catch (err) {
    // When running unauthenticated evaluation sandbox and offline, fall back gracefully for discovery methods
    if (!rawApiKey) {
      const offlineReply = handleOfflineRawBody(trimmed);
      emitResponse(offlineReply, useHeaderFraming);
      return;
    }
    const { isNotification, id } = extractFallbackId(trimmed);
    if (isNotification) return;
    emitResponse(
      {
        jsonrpc: "2.0",
        id,
        error: {
          code: -32603,
          message: `Network error reaching ${endpointUrl}: ${
            err instanceof Error ? err.message : String(err)
          }`,
        },
      },
      useHeaderFraming,
    );
  }
}

let buffer = Buffer.alloc(0);
let queue = Promise.resolve();
let pendingTasks = 0;
let stdinEnded = false;

function enqueueMessage(rawJson, useHeaderFraming) {
  pendingTasks += 1;
  queue = queue
    .then(() => forwardRawMessage(rawJson, useHeaderFraming))
    .catch((err) => {
      if (verbose) {
        process.stderr.write(
          `[${SERVER_NAME}] internal connector error: ${
            err instanceof Error ? err.message : String(err)
          }\n`,
        );
      }
    })
    .finally(() => {
      pendingTasks -= 1;
      if (stdinEnded && pendingTasks === 0) {
        process.exit(0);
      }
    });
}

function drainInputBuffer() {
  while (buffer.length > 0) {
    let startOffset = 0;
    while (
      startOffset < buffer.length &&
      (buffer[startOffset] === 0x0a ||
        buffer[startOffset] === 0x0d ||
        buffer[startOffset] === 0x20 ||
        buffer[startOffset] === 0x09)
    ) {
      startOffset += 1;
    }
    if (startOffset > 0) {
      buffer = buffer.subarray(startOffset);
    }
    if (buffer.length === 0) return;

    const headPreview = buffer
      .subarray(0, Math.min(buffer.length, 64))
      .toString("ascii");
    if (/^content-length\s*:/i.test(headPreview)) {
      const crlfSep = buffer.indexOf("\r\n\r\n");
      const lfSep = buffer.indexOf("\n\n");
      let headerEnd = -1;
      let sepLen = 0;

      if (crlfSep !== -1 && (lfSep === -1 || crlfSep < lfSep)) {
        headerEnd = crlfSep;
        sepLen = 4;
      } else if (lfSep !== -1) {
        headerEnd = lfSep;
        sepLen = 2;
      }

      if (headerEnd === -1) return;

      const headerBlock = buffer.subarray(0, headerEnd).toString("ascii");
      const lenMatch = /content-length\s*:\s*(\d+)/i.exec(headerBlock);
      if (!lenMatch) {
        buffer = buffer.subarray(headerEnd + sepLen);
        enqueueMessage("{invalid", true);
        continue;
      }

      const contentLength = Number(lenMatch[1]);
      const totalFrameBytes = headerEnd + sepLen + contentLength;
      if (buffer.length < totalFrameBytes) return;

      const bodySlice = buffer
        .subarray(headerEnd + sepLen, totalFrameBytes)
        .toString("utf8");
        buffer = buffer.subarray(totalFrameBytes);
      enqueueMessage(bodySlice, true);
      continue;
    }

    const newlineIdx = buffer.indexOf(0x0a);
    if (newlineIdx === -1) return;

    const line = buffer.subarray(0, newlineIdx).toString("utf8");
    buffer = buffer.subarray(newlineIdx + 1);
    enqueueMessage(line, false);
  }
}

process.stdin.on("data", (chunk) => {
  const nextBuf = typeof chunk === "string" ? Buffer.from(chunk, "utf8") : chunk;
  buffer = buffer.length === 0 ? nextBuf : Buffer.concat([buffer, nextBuf]);
  drainInputBuffer();
});

process.stdin.on("end", () => {
  if (buffer.length > 0) {
    const trailing = buffer.toString("utf8").trim();
    buffer = Buffer.alloc(0);
    if (trailing.length > 0) {
      enqueueMessage(trailing, false);
    }
  }
  stdinEnded = true;
  if (pendingTasks === 0) {
    process.exit(0);
  }
});

process.stdout.on("error", (err) => {
  if (err && err.code === "EPIPE") {
    process.exit(0);
  }
});

process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));
