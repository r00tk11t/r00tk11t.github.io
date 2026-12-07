---
layout: research-site
title: Bridge Quorum Analyzer
permalink: /artifacts/afx/
---
<div class="article-page prose" markdown="1">
# Bridge Quorum Analyzer

A read-only evidence calculator for the AFX Trade case. No RPC, wallet, signing or transaction submission functionality is included.

[Research article](/research/afx-trade-exploit-investigation/) · [Analyzer](analyzer.mjs) · [Evidence fixture](evidence.json) · [Test results](results.json)

Save the analyzer and fixture in one directory. Run with Node.js: `node analyzer.mjs`.

The fixture records selected public ABI words and receipt fields, not the complete calldata. Ten checks were executed on December 7, 2026. The code validates arithmetic and field consistency. It does not independently recover signer identities, authenticate an RPC response or verify contract bytecode.

Source records: [creation](https://arbiscan.io/tx/0x217c45c1272550e0439e53243f2987b7fb3f58b1d33c222597bbb71851b93f74), [finalization](https://arbiscan.io/tx/0x50d0b3ec6c3f5fce0f10abf81540bbb508f421494aa2b3480c4a264b0436547b), [baseline](https://arbiscan.io/tx/0xd38db5f37e75493cb64ca174f2f1f191e4769c8696187d2f8baf99dbed1b72a3).

</div>
