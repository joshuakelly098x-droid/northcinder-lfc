import { readFile } from "node:fs/promises";
import {
  normalizeAndRankLfcListings,
  type RawLfcListing,
} from "./adapters/liverpoolfc.js";

async function main() {
  const fixturePath = new URL("../fixtures/lfc-sample.json", import.meta.url);
  const raw = await readFile(fixturePath, "utf8");
  const listings = JSON.parse(raw) as RawLfcListing[];
  const ranked = normalizeAndRankLfcListings(listings);

  console.log(
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        mode: "read-only-manual-checkout",
        verifiedCount: ranked.length,
        rejectedCount: listings.length - ranked.length,
        listings: ranked,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
