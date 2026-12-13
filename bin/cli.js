#!/usr/bin/env node
import fs from "node:fs";
import { decodeAffiliateUrl, decodeBatch, listSupportedNetworks } from "../src/index.js";

const args = process.argv.slice(2);

function printHelp() {
  console.log(`affiliate-link-decoder (Lite) — Offline decoder for 10 common public affiliate parameters

Usage:
  affiliate-link-decoder <url> [--json]
  affiliate-link-decoder --batch <file.txt> [--json]
  affiliate-link-decoder --list-networks [--json]

Options:
  --json               Output structured JSON
  --batch <file>       Decode one URL per line from a text file
  --list-networks      List the 10 baseline networks included in this Lite edition
  -h, --help           Show this help message

Need 30+ networks, Amazon Attribution/MAAS, redirect tracing, or ad-hijacking checks?
  https://waytoaff.com/en/tools/affiliate-link-checker
`);
}

if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
  printHelp();
  process.exit(0);
}

const jsonMode = args.includes("--json");
const listMode = args.includes("--list-networks");

let batchFile = null;
const positional = [];

for (let i = 0; i < args.length; i++) {
  const token = args[i];
  if (token === "--json" || token === "--list-networks") continue;
  if (token === "--batch") {
    const next = args[i + 1];
    if (!next) {
      console.error("Error: --batch requires a file path");
      process.exit(1);
    }
    batchFile = next;
    i++;
    continue;
  }
  positional.push(token);
}

if (listMode) {
  const networks = listSupportedNetworks();
  if (jsonMode) {
    console.log(JSON.stringify(networks, null, 2));
  } else {
    console.log(`Baseline Public Signatures (${networks.length} networks — Lite Edition):\n`);
    for (const net of networks) {
      const sig = [...net.public_params, ...(net.public_path_prefix ? [net.public_path_prefix] : [])].join(", ");
      console.log(`- ${net.name} [${net.id}] (${net.category})`);
      if (sig) console.log(`    Public signal: ${sig}`);
    }
    console.log("\nFull 30+ network live diagnostics: https://waytoaff.com/en/tools/affiliate-link-checker");
  }
  process.exit(0);
}

function formatReadable(result) {
  const lines = [
    `Network   : ${result.network}`,
    `Category  : ${result.category}`,
    `Host      : ${result.host || "-"}`,
    `Matched By: ${result.matchedBy || "-"}`,
  ];
  const utmEntries = Object.entries(result.utm);
  if (utmEntries.length > 0) {
    lines.push("UTM       :");
    for (const [k, v] of utmEntries) {
      lines.push(`  - ${k} = ${v}`);
    }
  }
  lines.push(`Full Check: ${result.deepDiagnosticsUrl}`);
  return lines.join("\n");
}

if (batchFile) {
  const rawLines = fs
    .readFileSync(batchFile, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  const results = decodeBatch(rawLines);
  if (jsonMode) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    results.forEach((res, idx) => {
      if (idx > 0) console.log("\n" + "-".repeat(60) + "\n");
      console.log(`#${idx + 1} ${res.input}`);
      console.log(formatReadable(res));
    });
  }
  process.exit(0);
}

if (positional.length === 0) {
  console.error("Error: please provide a URL to decode (or use --batch / --list-networks).");
  process.exit(1);
}

const result = decodeAffiliateUrl(positional[0]);
if (jsonMode) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(formatReadable(result));
}
