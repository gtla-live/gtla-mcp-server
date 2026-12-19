FROM node:22-alpine

WORKDIR /app

COPY package.json LICENSE README.md server.json glama.json ./
COPY bin ./bin

ENV NODE_ENV=production \
    GTLA_API_KEY=gtla_eval_sandbox_2026 \
    GTLA_MCP_URL=https://gtla.live/api/v1/commercial/mcp

USER node

CMD ["node", "bin/gtla-mcp.mjs"]
