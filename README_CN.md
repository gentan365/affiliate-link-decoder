# affiliate-link-decoder（开源基础版联盟链接解析器 · Lite）

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](package.json)

[English](README.md) | **简体中文**

一个**零第三方依赖**的轻量开源联盟链接离线解析库与命令行工具（Lite 版），内置 **10 个主流联盟平台官方公开的基础追踪参数**（impact.com、CJ Affiliate、Awin、Rakuten、PartnerStack、Partnerize、Refersion、Everflow、TUNE、Amazon Associates）以及标准 UTM 提取能力。

由 **[WaytoAff](https://waytoaff.com/tools/affiliate-link-checker)** 维护 · 配套资源大全 **[awesome-affiliate-marketing](https://github.com/gentan365/awesome-affiliate-marketing)**。

---

## 快速上手（Node.js >= 18，无需安装依赖）

```bash
git clone https://github.com/gentan365/affiliate-link-decoder.git
cd affiliate-link-decoder

# 解析单条链接
node bin/cli.js "https://brand.example.com/product?irclickid=xyz123&utm_source=partner"

# 输出 JSON（便于脚本/飞书/BI 管道接入）
node bin/cli.js "https://prf.hn/click/camref:1100lABCD/pubref:review" --json

# 批量解析文本文件（每行一条 URL）
node bin/cli.js --batch urls.txt --json

# 查看内置的 10 个公开基础参数
node bin/cli.js --list-networks
```

### 代码调用示例

```js
import { decodeAffiliateUrl } from "./src/index.js";

const res = decodeAffiliateUrl("https://shop.example.co.uk/item?awc=12345_1700000000_abcdef");
console.log(res.network);   // "Awin"
console.log(res.matchedBy); // "query: awc"
```

---

## 开源基础版（Lite）vs WaytoAff 免费线上完整版

本开源包只做**纯离线基础公开参数解析**；如果你需要排查复杂短链、小众区域平台或丢单风控，请直接使用 WaytoAff 免费线上工具：

| 能力对比 | 开源 Lite CLI | [WaytoAff 免费线上工具](https://waytoaff.com/tools/affiliate-link-checker) |
| --- | --- | --- |
| 10 个主流公开参数与 UTM 离线提取 | 支持 | 支持 |
| 30+ 联盟平台（含欧洲、日韩、澳新与二级子平台） | — | 支持 |
| 亚马逊站外 Attribution / MAAS 细分平台识别 | — | 支持 |
| 实时多跳短链重定向追踪与跳转域解析 | — | 支持 |
| Click ID 丢失预警与 `gclid` 疑似广告劫持检测 | — | 支持 |
| 竞品联盟反查 / 媒体 POC 查找 / 红人风险避雷 | — | [waytoaff.com](https://waytoaff.com/) |

- **107 家全球联盟平台资源大全**：[gentan365/awesome-affiliate-marketing](https://github.com/gentan365/awesome-affiliate-marketing)

---

## 运行测试与开源协议

```bash
npm test
```

MIT 协议开源，详见 [LICENSE](LICENSE)。欢迎参考 [CONTRIBUTING.md](CONTRIBUTING.md) 提交官方公开文档参数补充。
