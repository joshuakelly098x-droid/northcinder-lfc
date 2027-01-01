import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  normalizeAndRankLfcListings,
  type RawLfcListing,
} from "./adapters/liverpoolfc.js";

const server = new Server(
  { name: "northcinder-lfc", version: "0.1.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "verify_lfc_listings",
      description:
        "Read-only verifier that pins listings to store.liverpoolfc.com and estimates LFC member pricing. Never purchases.",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name !== "verify_lfc_listings") {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  const fixturePath = resolve(process.cwd(), "fixtures/lfc-sample.json");
  const raw = await readFile(fixturePath, "utf8");
  const listings = JSON.parse(raw) as RawLfcListing[];
  const ranked = normalizeAndRankLfcListings(listings);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            mode: "read-only-manual-checkout",
            verified: ranked,
          },
          null,
          2
        ),
      },
    ],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
