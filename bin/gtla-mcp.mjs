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

const PACKAGE_VERSION = "1.0.0";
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
      "Returns currently active clean-room Southern California airspace events (moving pursuits, unexplained responder long holds, multi-network news swarms, aerial fire escalations, watch-zone triggers, FAA TFR notices, and fixed-wing tactical orbits/air-tanker drops), enriched with 1-to-5 aerial severity hints, RFC-7946 GeoJSON impact polygons, and 20-second Editor Verification Packets.",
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
          description: "Optional list of commercial event types to include.",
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
            "Optional minimum aerial severity hint level (1 Advisory through 5 Critical Escalation).",
        },
        includeImpactPolygon: {
          type: "boolean",
          default: true,
          description:
            "Include auto-generated RFC-7946 GeoJSON Feature<Polygon> impact footprint.",
        },
        includeVerificationPacket: {
          type: "boolean",
          default: true,
          description:
            "Include 20-second Editor Verification Packet with observed facts, telemetry non-claims, and 3-step checklist.",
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
      "Evaluates active rotorcraft activity, watch-zone hover risk, matched public-domain government dispatch metadata, and local neighborhood dwell baseline around a target Southern California coordinate.",
    inputSchema: {
      type: "object",
      required: ["lat", "lon"],
      properties: {
        lat: {
          type: "number",
          minimum: 32.0,
          maximum: 36.5,
          description: "Target latitude in WGS84 decimal degrees.",
        },
        lon: {
          type: "number",
          minimum: -121.5,
          maximum: -114.0,
          description: "Target longitude in WGS84 decimal degrees.",
        },
        radiusKm: {
          type: "number",
          minimum: 0.5,
          maximum: 150.0,
          default: 5.0,
          description:
            "Evaluation radius in kilometers around the target coordinate.",
        },
        includeBaseline: {
          type: "boolean",
          default: true,
          description:
            "Attach local clean-room neighborhood dwell baseline when sample count is at least 8 visits (null otherwise).",
        },
        includeImpactPolygon: {
          type: "boolean",
          default: true,
          description:
            "Include RFC-7946 GeoJSON impact polygon for matched active events.",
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
      "Returns active moving pursuit tracks across Southern California with clean-room gtla_vector forward-projected stadium corridor GeoJSON polygons, inbound aircraft ETAs, public-domain CHP CAD road-blockage dispatches ahead, and Caltrans CWWP2 overhead signs, emergency closures, and highway cameras ahead (zero Google Routes polylines).",
    inputSchema: {
      type: "object",
      properties: {
        horizonMin: {
          type: "number",
          minimum: 1,
          maximum: 20,
          default: 8,
          description: "Forward geometric projection window in minutes.",
        },
        corridorHalfWidthKm: {
          type: "number",
          minimum: 0.3,
          maximum: 6.0,
          default: 1.5,
          description:
            "Lateral buffer half-width in kilometers for the RFC-7946 pursuit_corridor polygon.",
        },
        includeChpDispatchesAhead: {
          type: "boolean",
          default: true,
          description:
            "Attach official CHP CAD traffic hazards and lane blockages along the projected vector.",
        },
        includeCaltransCorridor: {
          type: "boolean",
          default: true,
          description:
            "Overlay public-domain Caltrans CWWP2 Changeable Message Signs (CMS), unplanned lane closures (LCS), and verified cwwp2.dot.ca.gov highway cameras strictly ahead of each pursuit.",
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
      "Returns historical per-agency helicopter dwell baselines (median, p95, p99, max hold duration, and 10+/20+ minute hold frequencies) across 332 Southern California neighborhoods (central San Diego currently excluded), emitting null when clean visits are below 8.",
    inputSchema: {
      type: "object",
      required: ["areaSlug"],
      properties: {
        areaSlug: {
          type: "string",
          pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
          description:
            "Lowercase hyphenated Southern California neighborhood slug (for example: chinatown, beverly-hills, lincoln-heights, watts).",
        },
        agencyKey: {
          type: "string",
          enum: ["LAPD", "LASD", "CHP", "FIRE", "NEWS"],
          default: "LAPD",
          description:
            "Responding aviation agency key for local dwell statistics.",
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
      "Evaluates Southern California fixed-wing law-enforcement/federal surveillance orbits (CHP GA8 Airvans, LASD King Air/C210) and wildfire tactical Air Attack / heavy air-tanker drops (CAL FIRE OV-10A, S-2T, C-130H, 10 Tanker DC-10 VLAT) while dropping commercial airliners, stripping Watch Duty, and redacting private planes to Private aircraft.",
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
            "Optional mission filter (surveillance_orbit, wildfire_air_attack, heavy_air_tanker).",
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
            "Optional minimum aerial severity hint level (1 Advisory through 5 Critical Escalation).",
        },
        includeImpactPolygon: {
          type: "boolean",
          default: true,
          description:
            "Include RFC-7946 GeoJSON impact polygon (orbit_perimeter or fire_drop_zone).",
        },
        includeVerificationPacket: {
          type: "boolean",
          default: true,
          description:
            "Include 20-second Editor Verification Packet for each detected fixed-wing operation.",
        },
        includeUnmodeledBuildQueue: {
          type: "boolean",
          default: false,
          description:
            "Include verified public-safety and air-tanker fixed-wing tails queued for 3D GLB modeling (excludes private planes and airlines).",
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
    name: "prepare_pilot_request",
    title: "Prepare 30-Day Commercial Pilot Executive Brief",
    readOnlyHint: true,
    description:
      "Generates a deterministic, ready-to-forward plain-English Executive Pilot Brief and pre-filled mailto:signals@gtla.live onboarding link tailored to an organization, operational use case, and target Southern California corridor (100% read-only; makes zero outbound network calls).",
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
            "Optional operational use case (for example: corporate campus security, assignment desk head-start, physical-risk AI agent, or Super Bowl LXI / major-event monitoring).",
        },
        targetCorridor: {
          type: "string",
          description:
            "Optional Southern California neighborhood slug or corridor name (for example: inglewood, burbank, chinatown, studio-city, or I-405 Sepulveda Pass).",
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
          "GTLA Airspace Signals evaluation sandbox. Explore live browser scenarios at https://gtla.live/signals or contact signals@gtla.live for a 30-day commercial pilot token.",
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
