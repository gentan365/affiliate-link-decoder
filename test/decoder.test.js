import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  decodeAffiliateUrl,
  decodeBatch,
  listSupportedNetworks,
} from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.join(__dirname, "..", "bin", "cli.js");
const SIG_PATH = path.join(__dirname, "..", "data", "signatures.json");

test("signatures.json has exactly the 10 public baseline networks", () => {
  const raw = JSON.parse(fs.readFileSync(SIG_PATH, "utf8"));
  assert.equal(raw.edition, "lite");
  assert.equal(raw.networks.length, 10);
  const ids = new Set();
  for (const net of raw.networks) {
    assert.ok(net.id && net.name && net.category);
    assert.ok(!ids.has(net.id), `Duplicate id: ${net.id}`);
    ids.add(net.id);
    assert.ok(net.waytoaff_profile.startsWith("https://waytoaff.com/"));
  }
  assert.equal(listSupportedNetworks().length, 10);
});

const BASELINE_SAMPLES = [
  ["impact", "https://store.example.com/product?irclickid=abc123XYZ&utm_source=partner"],
  ["cj", "https://brand.example.com/?cjevent=1234abcd5678ef"],
  ["awin", "https://shop.example.co.uk/item?awc=12345_1700000000_abcdef"],
  ["rakuten", "https://brand.example.com/?ranMID=43210&ranSiteID=abc123"],
  ["partnerstack", "https://saas.example.com/?ps_xid=click_999"],
  ["partnerize", "https://prf.hn/click/camref:1100lABCD/pubref:review-page"],
  ["refersion", "https://dtc.example.com/?rfsn=7654321.a1b2c3"],
  ["everflow", "https://offer.example.com/?_ef_transaction_id=ef9988776655"],
  ["tune", "https://brand.example.com/?transaction_id=1029384756&aff_id=42&offer_id=99"],
  ["amazon-associates", "https://www.amazon.com/dp/B0EXAMPLE1?tag=myblog-20"],
];

for (const [expectedId, sampleUrl] of BASELINE_SAMPLES) {
  test(`decodes public baseline network: ${expectedId}`, () => {
    const res = decodeAffiliateUrl(sampleUrl);
    assert.equal(res.valid, true);
    assert.equal(res.networkId, expectedId);
    assert.ok(res.matchedBy);
    assert.equal(res.deepDiagnosticsUrl, "https://waytoaff.com/en/tools/affiliate-link-checker");
  });
}

test("returns unknown with pointer to WaytoAff web diagnostics for non-baseline URLs", () => {
  const res = decodeAffiliateUrl("https://brand.example.com/?utm_source=newsletter&utm_medium=email");
  assert.equal(res.valid, true);
  assert.equal(res.networkId, null);
  assert.equal(res.utm.utm_source, "newsletter");
  assert.equal(res.utm.utm_medium, "email");
  assert.match(res.note, /WaytoAff Link Checker/);
});

test("handles batch decoding and invalid inputs safely", () => {
  const results = decodeBatch(["", "https://example.com/?awc=1_2_3"]);
  assert.equal(results.length, 2);
  assert.equal(results[0].valid, false);
  assert.equal(results[1].valid, true);
  assert.equal(results[1].networkId, "awin");
});

test("CLI outputs valid JSON for single URL and --list-networks", () => {
  const singleOut = execFileSync(
    process.execPath,
    [CLI_PATH, "https://brand.example.com/?cjevent=abc123&utm_medium=affiliate", "--json"],
    { encoding: "utf8" },
  );
  const parsed = JSON.parse(singleOut);
  assert.equal(parsed.networkId, "cj");
  assert.equal(parsed.utm.utm_medium, "affiliate");

  const listOut = execFileSync(
    process.execPath,
    [CLI_PATH, "--list-networks", "--json"],
    { encoding: "utf8" },
  );
  const listParsed = JSON.parse(listOut);
  assert.equal(listParsed.length, 10);
});
