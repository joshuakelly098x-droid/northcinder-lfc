export interface RawLfcListing {
  title: string;
  url: string;
  priceGbp: number;
  inStock: boolean;
}

export interface VerifiedLfcListing extends RawLfcListing {
  officialDomain: boolean;
  estimatedMemberPriceGbp: number;
}

const OFFICIAL_HOST = "store.liverpoolfc.com";
const MEMBER_DISCOUNT_RATE = 0.1;

export function isOfficialLfcUrl(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === OFFICIAL_HOST ||
        parsed.hostname.endsWith(`.${OFFICIAL_HOST}`))
    );
  } catch {
    return false;
  }
}

export function normalizeAndRankLfcListings(
  listings: RawLfcListing[]
): VerifiedLfcListing[] {
  return listings
    .filter((item) => isOfficialLfcUrl(item.url))
    .map((item) => ({
      ...item,
      officialDomain: true,
      estimatedMemberPriceGbp: Number(
        (item.priceGbp * (1 - MEMBER_DISCOUNT_RATE)).toFixed(2)
      ),
    }))
    .sort((a, b) => {
      if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
      return a.estimatedMemberPriceGbp - b.estimatedMemberPriceGbp;
    });
}
