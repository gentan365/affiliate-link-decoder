import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SIGNATURES = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "signatures.json"), "utf8"),
);

const UTM_KEYS = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]);
const FULL_DIAGNOSTIC_URL = "https://waytoaff.com/en/tools/affiliate-link-checker";

function normalizeUrl(raw) {
  const value = String(raw ?? "").trim();
  if (!value) throw new Error("Empty URL input");
  if (value.startsWith("?") || (!value.includes("://") && value.includes("="))) {
    return new URL(
      value.startsWith("?")
        ? `https://example.invalid/${value}`
        : `https://example.invalid/?${value}`,
    );
  }
  return new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
}

/**
 * Return the 10 publicly documented baseline network rules included in this Lite edition.
 */
export function listSupportedNetworks() {
  return SIGNATURES.networks.map((item) => ({ ...item }));
}

/**
 * Decode common publicly documented affiliate tracking parameters offline (Lite edition).
 *
 * @param {string} rawUrl - Full URL or query string.
 */
export function decodeAffiliateUrl(rawUrl) {
  let parsed;
  try {
    parsed = normalizeUrl(rawUrl);
  } catch {
    return {
      input: String(rawUrl ?? ""),
      valid: false,
      host: "",
      path: "",
      network: "Unrecognized",
      networkId: null,
      category: "Invalid",
      matchedBy: null,
      utm: {},
      queryParams: {},
      deepDiagnosticsUrl: FULL_DIAGNOSTIC_URL,
      note: "Invalid URL syntax.",
    };
  }

  const lowerParams = new Map();
  const queryParams = {};
  const utm = {};

  for (const [k, v] of parsed.searchParams.entries()) {
    const key = k.trim();
    const lower = key.toLowerCase();
    const value = v.trim();
    lowerParams.set(lower, value);
    queryParams[key] = value;
    if (UTM_KEYS.has(lower)) {
      utm[lower] = value;
    }
  }

  const has = (k) => lowerParams.has(k.toLowerCase());
  const val = (k) => lowerParams.get(k.toLowerCase()) || "";
  const host = parsed.hostname.toLowerCase();
  const decodedPath = (() => {
    try {
      return decodeURIComponent(parsed.pathname);
    } catch {
      return parsed.pathname;
    }
  })();

  let network = "Unknown (Not in 10-network Lite baseline)";
  let networkId = null;
  let category = "Unknown";
  let matchedBy = null;

  const setMatch = (id, name, cat, reason) => {
    networkId = id;
    network = name;
    category = cat;
    matchedBy = reason;
  };

  if (has("irclickid")) {
    setMatch("impact", "impact.com", "Hybrid Partnership Platform", "query: irclickid");
  } else if (has("cjevent")) {
    setMatch("cj", "CJ Affiliate", "Global Affiliate Network", "query: cjevent");
  } else if (has("awc")) {
    setMatch("awin", "Awin", "Global Affiliate Network", "query: awc");
  } else if (has("ranmid")) {
    setMatch("rakuten", "Rakuten Advertising", "Global Affiliate Network", "query: ranMID");
  } else if (has("ps_xid")) {
    setMatch("partnerstack", "PartnerStack", "B2B SaaS Partnership Platform", "query: ps_xid");
  } else if ((host === "prf.hn" || host.endsWith(".prf.hn")) && /\/camref:[^/]+/.test(decodedPath)) {
    setMatch("partnerize", "Partnerize", "Hybrid Partnership Platform", "host + path: prf.hn /camref:");
  } else if (has("rfsn")) {
    setMatch("refersion", "Refersion", "E-Commerce Affiliate Platform", "query: rfsn");
  } else if (has("_ef_transaction_id")) {
    setMatch("everflow", "Everflow", "SaaS Tracking Platform", "query: _ef_transaction_id");
  } else if (
    has("transaction_id") &&
    (host.includes("hasoffers") || host.includes("tune") || (has("aff_id") && has("offer_id")))
  ) {
    setMatch("tune", "TUNE (HasOffers)", "SaaS Tracking Platform", "query: transaction_id + TUNE context");
  } else if (/(^|\.)amazon\./.test(host) && has("tag") && val("tag") !== "maas") {
    setMatch("amazon-associates", "Amazon Associates", "First-Party Marketplace Program", "host + query: amazon.* & tag");
  }

  return {
    input: String(rawUrl),
    valid: true,
    host,
    path: decodedPath,
    network,
    networkId,
    category,
    matchedBy,
    utm,
    queryParams,
    deepDiagnosticsUrl: FULL_DIAGNOSTIC_URL,
    note: networkId
      ? "Matched against the 10-network public Lite baseline. Use WaytoAff Link Checker for live redirect chains, missing click-ID diagnostics, or ad-hijacking checks."
      : "No match in the 10-network public Lite baseline. For 30+ networks (including Amazon Attribution/MAAS, regional EU/APAC networks), live redirect tracing & fraud signals, use WaytoAff Link Checker.",
  };
}

/**
 * Decode an array of URLs in batch.
 */
export function decodeBatch(urls) {
  return urls.map((u) => decodeAffiliateUrl(u));
}
