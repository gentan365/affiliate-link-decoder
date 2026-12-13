# affiliate-link-decoder (Lite)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](package.json)

**English** | [简体中文](README_CN.md)

A **zero-dependency** Lite offline JavaScript/Node.js library, CLI, and starter JSON registry (`data/signatures.json`) for identifying **10 common, publicly documented affiliate tracking parameters** (impact.com, CJ Affiliate, Awin, Rakuten, PartnerStack, Partnerize, Refersion, Everflow, TUNE, and Amazon Associates) alongside standard UTM extraction.

Maintained by **[WaytoAff](https://waytoaff.com/en/tools/affiliate-link-checker)** · Companion project to **[awesome-affiliate-marketing](https://github.com/gentan365/awesome-affiliate-marketing)**.

---

## Quick Start (CLI)

Requires Node.js >= 18 (zero `npm install` needed):

```bash
git clone https://github.com/gentan365/affiliate-link-decoder.git
cd affiliate-link-decoder

# Decode a single affiliate URL
node bin/cli.js "https://brand.example.com/product?irclickid=xyz123&utm_source=partner"

# Output structured JSON for scripts & ETL pipelines
node bin/cli.js "https://prf.hn/click/camref:1100lABCD/pubref:review" --json

# Batch decode one URL per line
node bin/cli.js --batch urls.txt --json

# List the 10 baseline public signatures
node bin/cli.js --list-networks
```

### Example Output

```text
Network   : impact.com
Category  : Hybrid Partnership Platform
Host      : brand.example.com
Matched By: query: irclickid
UTM       :
  - utm_source = partner
Full Check: https://waytoaff.com/en/tools/affiliate-link-checker
```

---

## Programmatic API (ESM + TypeScript)

```js
import { decodeAffiliateUrl, decodeBatch, listSupportedNetworks } from "./src/index.js";

const result = decodeAffiliateUrl("https://shop.example.co.uk/item?awc=12345_1700000000_abcdef");

console.log(result.network);   // "Awin"
console.log(result.matchedBy); // "query: awc"
```

---

## Included 10 Public Baseline Parameters

Full starter JSON lives in [`data/signatures.json`](data/signatures.json):

| Network | Public Parameter / Pattern | Reference Profile |
| --- | --- | --- |
| **impact.com** | `irclickid` | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/impact) |
| **CJ Affiliate** | `cjevent` | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/cj) |
| **Awin** | `awc` | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/awin) |
| **Rakuten Advertising** | `ranMID` | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/rakuten) |
| **PartnerStack** | `ps_xid` | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/partnerstack) |
| **Partnerize** | `prf.hn` + `/camref:` | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/partnerize) |
| **Refersion** | `rfsn` | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/refersion) |
| **Everflow** | `_ef_transaction_id` | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/everflow) |
| **TUNE (HasOffers)** | `transaction_id` (+ TUNE context) | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/tune) |
| **Amazon Associates** | `tag` (on `amazon.*`) | [WaytoAff Profile](https://waytoaff.com/affiliate-networks/amazon-associates) |

---

## Open-Source Lite CLI vs. Free WaytoAff Live Link Checker

This Lite package covers standard public query parameters offline. When you need full production diagnostics, use WaytoAff's free online tools:

| Capability | `affiliate-link-decoder` (Lite CLI) | [WaytoAff Live Link Checker](https://waytoaff.com/en/tools/affiliate-link-checker) |
| --- | --- | --- |
| 10 major public parameters & UTM parsing (offline) | Yes | Yes |
| 30+ networks (EU, APAC, Japan/Korea & sub-networks) | — | Yes |
| Amazon Attribution / MAAS off-site platform detection | — | Yes |
| Live multi-hop redirect chain & short-domain tracing | — | Yes |
| Missing Click ID & `gclid` Ad-Hijacking risk checks | — | Yes |
| Brand program lookup, POC Finder & Partner Risk | — | [waytoaff.com/en](https://waytoaff.com/en) |

- **Curated 107-Network Directory**: [gentan365/awesome-affiliate-marketing](https://github.com/gentan365/awesome-affiliate-marketing)

---

## Testing & Contributing

```bash
npm test
```

Contributions for officially documented public tracking parameters are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
