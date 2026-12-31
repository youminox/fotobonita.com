import { AMAZON_TAG_ES, AMAZON_TAG_US } from "./site";
import type { AmazonRegion } from "./amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 6500;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonRegion;
  partnerTag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: AmazonRegion;
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariation[];
}

interface CacheEntry<T> {
  at: number;
  data: T;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResponse>>();
const inflightBundle = new Map<string, Promise<AmazonBundleResponse>>();

const itemCache = new Map<string, CacheEntry<AmazonLiveItem>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonVariation[] }>
>();

function isFresh<T>(entry: CacheEntry<T> | undefined): entry is CacheEntry<T> {
  return Boolean(entry && Date.now() - entry.at < CACHE_TTL_MS);
}

function emptyBundle(country: AmazonRegion, partnerTag: string, reason?: string): AmazonBundleResponse {
  return {
    ok: false,
    live: false,
    country,
    partner_tag: partnerTag,
    reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

export function normalizeAsin(raw?: string | null): string | null {
  if (!raw) return null;
  const clean = raw.trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : null;
}

export async function fetchAmazonBundle(
  request: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country: AmazonRegion = request.country === "US" ? "US" : "ES";
  const partnerTag =
    request.partnerTag || (country === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US);

  // Solo consultamos Creators API en vivo para ES; en US mantenemos fallback sin precios inventados
  if (country !== "ES") {
    return emptyBundle(country, partnerTag, "us_fallback_only");
  }

  const asins = Array.from(
    new Set(
      (request.asins || [])
        .map((a) => normalizeAsin(a))
        .filter((a): a is string => Boolean(a))
    )
  ).slice(0, 10);

  const searchQueries = Array.from(
    new Set(
      (request.searchQueries || [])
        .map((q) => q.trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const variationAsin = normalizeAsin(request.variationAsin) || "";

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return emptyBundle(country, partnerTag, "empty_request");
  }

  // Revisa caché granular primero para evitar llamadas duplicadas entre bloques (ej. inline + showcase)
  const cachedItems: Record<string, AmazonLiveItem> = {};
  const missingAsins: string[] = [];
  for (const a of asins) {
    const entry = itemCache.get(`${country}:${partnerTag}:${a}`);
    if (isFresh(entry)) {
      cachedItems[a] = entry.data;
    } else {
      missingAsins.push(a);
    }
  }

  const cachedSearches: Record<string, AmazonLiveItem[]> = {};
  const missingQueries: string[] = [];
  for (const q of searchQueries) {
    const entry = searchCache.get(`${country}:${partnerTag}:${q.toLowerCase()}`);
    if (isFresh(entry)) {
      cachedSearches[q] = entry.data;
    } else {
      missingQueries.push(q);
    }
  }

  let cachedVariations: { dimensions: string[]; variations: AmazonVariation[] } | null = null;
  let missingVariationAsin = "";
  if (variationAsin) {
    const entry = variationCache.get(`${country}:${partnerTag}:${variationAsin}`);
    if (isFresh(entry)) {
      cachedVariations = entry.data;
    } else {
      missingVariationAsin = variationAsin;
    }
  }

  if (
    missingAsins.length === 0 &&
    missingQueries.length === 0 &&
    !missingVariationAsin
  ) {
    const hasLive =
      Object.keys(cachedItems).length > 0 ||
      Object.values(cachedSearches).some((arr) => arr.length > 0) ||
      Boolean(cachedVariations && cachedVariations.variations.length > 0);
    return {
      ok: true,
      live: hasLive,
      country,
      partner_tag: partnerTag,
      items: cachedItems,
      searches: cachedSearches,
      dimensions: cachedVariations?.dimensions || [],
      variations: cachedVariations?.variations || [],
    };
  }

  const cacheKey = JSON.stringify({
    c: country,
    t: partnerTag,
    a: [...missingAsins].sort(),
    q: [...missingQueries].sort(),
    v: missingVariationAsin,
  });

  const cachedBundle = bundleCache.get(cacheKey);
  if (isFresh(cachedBundle)) {
    return mergeResponses(cachedBundle.data, cachedItems, cachedSearches, cachedVariations);
  }

  let promise = inflightBundle.get(cacheKey);
  if (!promise) {
    promise = executeBundleFetch({
      country,
      partnerTag,
      asins: missingAsins,
      searchQueries: missingQueries,
      variationAsin: missingVariationAsin,
    })
      .then((res) => {
        const now = Date.now();
        bundleCache.set(cacheKey, { at: now, data: res });
        if (res.ok) {
          for (const [asin, item] of Object.entries(res.items || {})) {
            itemCache.set(`${country}:${partnerTag}:${asin}`, { at: now, data: item });
          }
          for (const q of missingQueries) {
            const list = res.searches?.[q] || [];
            searchCache.set(`${country}:${partnerTag}:${q.toLowerCase()}`, {
              at: now,
              data: list,
            });
            for (const item of list) {
              if (item.asin) {
                itemCache.set(`${country}:${partnerTag}:${item.asin}`, {
                  at: now,
                  data: item,
                });
              }
            }
          }
          if (missingVariationAsin) {
            variationCache.set(`${country}:${partnerTag}:${missingVariationAsin}`, {
              at: now,
              data: {
                dimensions: res.dimensions || [],
                variations: res.variations || [],
              },
            });
          }
        }
        return res;
      })
      .finally(() => {
        inflightBundle.delete(cacheKey);
      });

    inflightBundle.set(cacheKey, promise);
  }

  const freshRes = await promise;
  return mergeResponses(freshRes, cachedItems, cachedSearches, cachedVariations);
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonRegion = "ES"
): Promise<{ dimensions: string[]; variations: AmazonVariation[] }> {
  const clean = normalizeAsin(asin);
  if (!clean || country !== "ES") {
    return { dimensions: [], variations: [] };
  }
  const res = await fetchAmazonBundle({
    variationAsin: clean,
    country,
    partnerTag: AMAZON_TAG_ES,
  });
  return {
    dimensions: res.dimensions || [],
    variations: res.variations || [],
  };
}

function mergeResponses(
  remote: AmazonBundleResponse,
  cachedItems: Record<string, AmazonLiveItem>,
  cachedSearches: Record<string, AmazonLiveItem[]>,
  cachedVariations: { dimensions: string[]; variations: AmazonVariation[] } | null
): AmazonBundleResponse {
  const items = { ...cachedItems, ...(remote.items || {}) };
  const searches = { ...cachedSearches, ...(remote.searches || {}) };
  const dimensions =
    remote.dimensions && remote.dimensions.length > 0
      ? remote.dimensions
      : cachedVariations?.dimensions || [];
  const variations =
    remote.variations && remote.variations.length > 0
      ? remote.variations
      : cachedVariations?.variations || [];

  const live =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((arr) => arr.length > 0) ||
    variations.length > 0;

  return {
    ok: remote.ok || live,
    live,
    country: remote.country,
    partner_tag: remote.partner_tag,
    reason: live ? undefined : remote.reason,
    items,
    searches,
    dimensions,
    variations,
  };
}

async function executeBundleFetch(params: {
  country: AmazonRegion;
  partnerTag: string;
  asins: string[];
  searchQueries: string[];
  variationAsin: string;
}): Promise<AmazonBundleResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        action: "bundle",
        country: params.country,
        partner_tag: params.partnerTag,
        asins: params.asins,
        search_queries: params.searchQueries,
        variation_asin: params.variationAsin || undefined,
      }),
    });

    if (!res.ok) {
      return emptyBundle(params.country, params.partnerTag, `http_${res.status}`);
    }

    const data = (await res.json().catch(() => null)) as Partial<AmazonBundleResponse> | null;
    if (!data || data.ok === false) {
      return emptyBundle(params.country, params.partnerTag, data?.reason || "invalid_response");
    }

    return {
      ok: true,
      live: Boolean(data.live),
      country: params.country,
      partner_tag: data.partner_tag || params.partnerTag,
      reason: data.reason,
      items: data.items || {},
      searches: data.searches || {},
      dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
      variations: Array.isArray(data.variations) ? data.variations : [],
    };
  } catch (err) {
    const reason =
      err instanceof Error && err.name === "AbortError" ? "timeout" : "network_error";
    return emptyBundle(params.country, params.partnerTag, reason);
  } finally {
    clearTimeout(timer);
  }
}
