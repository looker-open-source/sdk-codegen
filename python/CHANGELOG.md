# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [26.24.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.24.0...looker_sdk-v26.24.1) (2026-12-09)


### Bug Fixes

* isolate paging observers, fix settings precedence, and encode sudo IDs ([#1817](https://github.com/looker-open-source/sdk-codegen/issues/1817)) ([1d02040](https://github.com/looker-open-source/sdk-codegen/commit/1d0204086ddc565fa8931e240135db2252eed3dd))
* prevent expired sudo token reuse and failed sudo admin fallback across SDKs ([#1806](https://github.com/looker-open-source/sdk-codegen/issues/1806)) ([00cb3f3](https://github.com/looker-open-source/sdk-codegen/commit/00cb3f3c2cedcf3d9c2719d67f45ae9f1bb2a23e)), closes [#1805](https://github.com/looker-open-source/sdk-codegen/issues/1805)
* **python:** pre-cache Union[str, bytes] in APIMethods._return ([#1804](https://github.com/looker-open-source/sdk-codegen/issues/1804)) ([c0f4e06](https://github.com/looker-open-source/sdk-codegen/commit/c0f4e066b899a89bab14dd9b1ef8fc32446f8695))
* strip trailing slashes from base_url across SDKs ([#1803](https://github.com/looker-open-source/sdk-codegen/issues/1803)) ([21b6ed1](https://github.com/looker-open-source/sdk-codegen/commit/21b6ed17dc0e18f090ddd965a857c3a133bfbfda))
* use UTC for token expiration and re-authenticate on 401 across SDKs ([#1787](https://github.com/looker-open-source/sdk-codegen/issues/1787)) ([bd5fc9c](https://github.com/looker-open-source/sdk-codegen/commit/bd5fc9c47b42bc190271f63375e05d32bb921e0f))

## [26.24.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.22.0...looker_sdk-v26.24.0) (2026-11-09)


### Features

* generate SDKs for Looker 26.24 ([#1782](https://github.com/looker-open-source/sdk-codegen/issues/1782)) ([4adbcc2](https://github.com/looker-open-source/sdk-codegen/commit/4adbcc24b74b87b7aed567b257c6abac3e866e2e))

## [26.22.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.20.0...looker_sdk-v26.22.0) (2026-10-26)


### Features

* generate SDKs for Looker 26.22 ([#1765](https://github.com/looker-open-source/sdk-codegen/issues/1765)) ([ad0a156](https://github.com/looker-open-source/sdk-codegen/commit/ad0a156742c6ddeca18729f3c2b63ec95f8bac9c))


### Bug Fixes

* ensure partially encoded path parameters are fully URL-encoded ([#1762](https://github.com/looker-open-source/sdk-codegen/issues/1762)) ([c17e0cc](https://github.com/looker-open-source/sdk-codegen/commit/c17e0cc4a7b0e92b349ead280efabb9d5a7e4581))

## [26.20.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.18.0...looker_sdk-v26.20.0) (2026-10-13)


### Features

* generate SDKs for Looker 26.20 ([#1747](https://github.com/looker-open-source/sdk-codegen/issues/1747)) ([9112808](https://github.com/looker-open-source/sdk-codegen/commit/91128089a074cc92ac75edebccdbf6e32e8f756f))

## [26.18.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.12.0...looker_sdk-v26.18.0) (2026-10-06)


### Features

* generate SDKs for Looker 26.18 ([#1743](https://github.com/looker-open-source/sdk-codegen/issues/1743)) ([0647c97](https://github.com/looker-open-source/sdk-codegen/commit/0647c974496773adddde017052814414c9aeb300))

## [26.12.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.10.0...looker_sdk-v26.12.0) (2026-07-13)


### Features

* generate SDKs for Looker 26.12 ([#1734](https://github.com/looker-open-source/sdk-codegen/issues/1734)) ([854bb4f](https://github.com/looker-open-source/sdk-codegen/commit/854bb4f16096758cae4a1616f96f46ec2fbb4140))
* python conversational analytics timestamp ([#1733](https://github.com/looker-open-source/sdk-codegen/issues/1733)) ([ad54373](https://github.com/looker-open-source/sdk-codegen/commit/ad5437350cf2dc00ccaa350e01468f2abaead349))
* **python:** add conversational analytics chat support and fix datetime parsing ([ac92db1](https://github.com/looker-open-source/sdk-codegen/commit/ac92db16f64dee8080002b30713e6bd2c4ed83a6))

## [26.10.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.8.0...looker_sdk-v26.10.0) (2026-06-08)


### Features

* generate SDKs for Looker 26.10 ([#1721](https://github.com/looker-open-source/sdk-codegen/issues/1721)) ([e3a2e80](https://github.com/looker-open-source/sdk-codegen/commit/e3a2e80698a144e1986ffbb8d8db421cdee61a38))


### Bug Fixes

* fixes for python 3.14 ([#1715](https://github.com/looker-open-source/sdk-codegen/issues/1715)) ([01e249b](https://github.com/looker-open-source/sdk-codegen/commit/01e249bdb493aa663b915ddedd9ca0aa219efc43))

## [26.8.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.6.1...looker_sdk-v26.8.0) (2026-05-11)


### Features

* generate SDKs for Looker 26.8 ([#1710](https://github.com/looker-open-source/sdk-codegen/issues/1710)) ([c39c529](https://github.com/looker-open-source/sdk-codegen/commit/c39c5296cc50aabd01141b5208697a77a960ac1b))

## [26.6.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.6.0...looker_sdk-v26.6.1) (2026-03-25)


### Features

* generate SDKs for Looker 26.6.1 ([#1676](https://github.com/looker-open-source/sdk-codegen/issues/1676)) ([b48b953](https://github.com/looker-open-source/sdk-codegen/commit/b48b953d920463596bb0839cd88fc000c1a4cff3))


### Bug Fixes

* **codegen:** implement type-driven form encoding across SDKs ([#1674](https://github.com/looker-open-source/sdk-codegen/issues/1674)) ([58aaf86](https://github.com/looker-open-source/sdk-codegen/commit/58aaf8603be2a10cdd641c84d8d46ff98ce6d269)), closes [#1673](https://github.com/looker-open-source/sdk-codegen/issues/1673)

## [26.6.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.4.0...looker_sdk-v26.6.0) (2026-03-20)


### Features

* generate SDKs for Looker 26_6 ([#1667](https://github.com/looker-open-source/sdk-codegen/issues/1667)) ([5f9b84e](https://github.com/looker-open-source/sdk-codegen/commit/5f9b84e70f5b7d5d45c41ae13a861d083317d3a0))

## [26.4.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.2.0...looker_sdk-v26.4.0) (2026-03-11)


### Features

* generate SDKs for Looker 26.4 ([#1657](https://github.com/looker-open-source/sdk-codegen/issues/1657)) ([d3b516c](https://github.com/looker-open-source/sdk-codegen/commit/d3b516cf02848141a31f3b51b263349f9d5d42ab))

## [26.2.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v26.0.0...looker_sdk-v26.2.0) (2026-02-13)


### Features

* generate SDKs for Looker 26.2 ([#1637](https://github.com/looker-open-source/sdk-codegen/issues/1637)) ([e038925](https://github.com/looker-open-source/sdk-codegen/commit/e0389253b934998833bed8ade5f988312ef2d77b))


### Bug Fixes

* **PythonDeleteMethod:** Did not passthrough query_params ([#1635](https://github.com/looker-open-source/sdk-codegen/issues/1635)) ([6f39a54](https://github.com/looker-open-source/sdk-codegen/commit/6f39a540dbc5493e509881155e5b8f3cf8b60bd1))

## [26.0.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.20.0...looker_sdk-v26.0.0) (2026-02-02)


### Features

* generate SDKs for Looker 26.0 ([#1631](https://github.com/looker-open-source/sdk-codegen/issues/1631)) ([3b36a3c](https://github.com/looker-open-source/sdk-codegen/commit/3b36a3c7f6eb488b72993891b4ed05a99194f61e))

## [25.20.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.18.0...looker_sdk-v25.20.0) (2025-11-05)


### Features

* generate SDKs for Looker 25.20 ([#1612](https://github.com/looker-open-source/sdk-codegen/issues/1612)) ([89c707d](https://github.com/looker-open-source/sdk-codegen/commit/89c707da1c5aeac8df305f5460618f31f524f722))

## [25.18.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.16.0...looker_sdk-v25.18.0) (2025-10-28)


### Features

* generate SDKs for Looker 25.18 ([#1609](https://github.com/looker-open-source/sdk-codegen/issues/1609)) ([f3ce99d](https://github.com/looker-open-source/sdk-codegen/commit/f3ce99d77a0ab47f25d614f9422197b80d04b803))

## [25.16.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.10.0...looker_sdk-v25.16.0) (2025-09-17)


### Features

* generate SDKs for Looker 25.14 ([#1600](https://github.com/looker-open-source/sdk-codegen/issues/1600)) ([feff16e](https://github.com/looker-open-source/sdk-codegen/commit/feff16eca79224737f991fc903790473f163c28c))
* generate SDKs for Looker 25.16 ([#1605](https://github.com/looker-open-source/sdk-codegen/issues/1605)) ([5792b41](https://github.com/looker-open-source/sdk-codegen/commit/5792b41311b75e1841561e53e13362f8f473bf3c))

## [25.10.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.8.0...looker_sdk-v25.10.0) (2025-06-20)


### Features

* generate SDKs for Looker 25.10 ([#1592](https://github.com/looker-open-source/sdk-codegen/issues/1592)) ([9beffa3](https://github.com/looker-open-source/sdk-codegen/commit/9beffa3e9e4639777ce0d4b43909405efae9d467))

## [25.8.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.6.0...looker_sdk-v25.8.0) (2025-05-19)


### Features

* generate SDKs for Looker 25.8 ([#1584](https://github.com/looker-open-source/sdk-codegen/issues/1584)) ([1283c4c](https://github.com/looker-open-source/sdk-codegen/commit/1283c4cfb90b5e294b10b801356a246d8b1d2364))

## [25.6.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.4.0...looker_sdk-v25.6.0) (2025-05-05)


### Features

* generate SDKs for Looker 25.6 ([#1574](https://github.com/looker-open-source/sdk-codegen/issues/1574)) ([417db6a](https://github.com/looker-open-source/sdk-codegen/commit/417db6a32efbf61c1fe17a50ed48448229eea2bf))

## [25.4.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.2.0...looker_sdk-v25.4.0) (2025-03-11)


### Features

* generate SDKs for Looker 25.4 ([#1570](https://github.com/looker-open-source/sdk-codegen/issues/1570)) ([27a4192](https://github.com/looker-open-source/sdk-codegen/commit/27a4192f05db3126684d21477bb72367cfd9c792))


### Bug Fixes

* Object of type MergeQuerySourceQuery is not JSON serializable ([#1538](https://github.com/looker-open-source/sdk-codegen/issues/1538)) ([100e3c9](https://github.com/looker-open-source/sdk-codegen/commit/100e3c9fca5f70cbe728e11513a13c89fe6550a6))

## [25.2.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.0.1...looker_sdk-v25.2.0) (2025-02-07)


### Features

* generate SDKs for Looker 25.2 ([#1561](https://github.com/looker-open-source/sdk-codegen/issues/1561)) ([8c4ccfa](https://github.com/looker-open-source/sdk-codegen/commit/8c4ccfaf43bacffcfb2b50ddb2f932c48182ff6f))

## [25.0.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v25.0.0...looker_sdk-v25.0.1) (2025-02-06)


### Miscellaneous Chores

* **looker_sdk:** Synchronize undefined versions

## [25.0.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.20.0...looker_sdk-v25.0.0) (2025-01-13)


### Features

* generate SDKs for Looker 25.0 ([#1558](https://github.com/looker-open-source/sdk-codegen/issues/1558)) ([56502e5](https://github.com/looker-open-source/sdk-codegen/commit/56502e5535155c3e8007781b15a46b5927f2a825))

## [24.20.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.18.1...looker_sdk-v24.20.0) (2024-11-07)


### Features

* generate SDKs for Looker 24_20 ([#1537](https://github.com/looker-open-source/sdk-codegen/issues/1537)) ([7544a37](https://github.com/looker-open-source/sdk-codegen/commit/7544a37694d3b64d49116bf69d5e5c5c8dd5db19))

## [24.18.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.18.0...looker_sdk-v24.18.1) (2024-10-21)


### Bug Fixes

* Fix bad python package exclude ([#1521](https://github.com/looker-open-source/sdk-codegen/issues/1521)) ([5afd34b](https://github.com/looker-open-source/sdk-codegen/commit/5afd34b8708404ef919a35275370a98ec4797cfd))

## [24.18.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.16.2...looker_sdk-v24.18.0) (2024-10-11)


### Features

* generate SDKs for Looker 24.18 ([#1515](https://github.com/looker-open-source/sdk-codegen/issues/1515)) ([745a3a0](https://github.com/looker-open-source/sdk-codegen/commit/745a3a038869a93dc508fca2224440b3026b81ce))

## [24.16.2](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.16.1...looker_sdk-v24.16.2) (2024-09-16)


### Miscellaneous Chores

* **looker_sdk:** Synchronize undefined versions

## [24.16.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.16.0...looker_sdk-v24.16.1) (2024-09-14)


### Bug Fixes

* fix release 24.16.2 ([#1505](https://github.com/looker-open-source/sdk-codegen/issues/1505)) ([1cd1806](https://github.com/looker-open-source/sdk-codegen/commit/1cd180615901d2daf1fb112b41f2a72d2caacf61))

## [24.16.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.14.0...looker_sdk-v24.16.0) (2024-09-11)


### Features

* generate SDKs for Looker 24.16 ([#1499](https://github.com/looker-open-source/sdk-codegen/issues/1499)) ([109839d](https://github.com/looker-open-source/sdk-codegen/commit/109839d2d4fae10e7aeab088378bba5e2b368019))

## [24.14.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.12.1...looker_sdk-v24.14.0) (2024-08-12)


### Features

* generate SDKs for Looker 24.14 ([#1490](https://github.com/looker-open-source/sdk-codegen/issues/1490)) ([1d72127](https://github.com/looker-open-source/sdk-codegen/commit/1d72127cebab0d1d9f03acc8281e3b14a16e8437))

## [24.12.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.12.0...looker_sdk-v24.12.1) (2024-07-29)


### Bug Fixes

* **python SDKError:** Fixed SDKError __str__ ([#1480](https://github.com/looker-open-source/sdk-codegen/issues/1480)) ([#1486](https://github.com/looker-open-source/sdk-codegen/issues/1486)) ([d8907fe](https://github.com/looker-open-source/sdk-codegen/commit/d8907fed8316bd89c055a4cb8fdef4a5770381dd))

## [24.12.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.10.0...looker_sdk-v24.12.0) (2024-07-15)


### Features

* generate SDKs for Looker 24.12 ([#1483](https://github.com/looker-open-source/sdk-codegen/issues/1483)) ([fba2a3a](https://github.com/looker-open-source/sdk-codegen/commit/fba2a3a7cee7863a3765c6bb40d8a897063ef225))

## [24.10.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.8.0...looker_sdk-v24.10.0) (2024-06-12)


### Features

* generate SDKs for Looker 24.10 ([#1472](https://github.com/looker-open-source/sdk-codegen/issues/1472)) ([5f8b10d](https://github.com/looker-open-source/sdk-codegen/commit/5f8b10dd43d8e688644e7d28a7318c06ccee1877))


### Bug Fixes

* **deps:** limit cattrs to versions &lt;23.2 ([#1469](https://github.com/looker-open-source/sdk-codegen/issues/1469)) ([b01b08d](https://github.com/looker-open-source/sdk-codegen/commit/b01b08d96c35cf44beadf677b6d4a2ecf1d52c19)), closes [#1468](https://github.com/looker-open-source/sdk-codegen/issues/1468)

## [24.8.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.4.0...looker_sdk-v24.8.0) (2024-05-07)


### Features

* generate SDKs for Looker 24.8 ([#1462](https://github.com/looker-open-source/sdk-codegen/issues/1462)) ([79228ad](https://github.com/looker-open-source/sdk-codegen/commit/79228adaff67bde216383801711c8cd7a2464edf))


### Bug Fixes

* backslash in regex causing warnings - switch to raw string ([#1461](https://github.com/looker-open-source/sdk-codegen/issues/1461)) ([6781219](https://github.com/looker-open-source/sdk-codegen/commit/6781219fe87a9dd3c39ac107cdb099261d97ec93))

## [24.4.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.2.1...looker_sdk-v24.4.0) (2024-04-05)


### Features

* generate SDKs for Looker 24.4 ([#1450](https://github.com/looker-open-source/sdk-codegen/issues/1450)) ([2dd742c](https://github.com/looker-open-source/sdk-codegen/commit/2dd742c5e9523f0d46e0cc6fbba137edb1a9e1ab))

## [24.2.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.2.0...looker_sdk-v24.2.1) (2024-03-12)


### Features

* error-doc handling in python SDK ([#1440](https://github.com/looker-open-source/sdk-codegen/issues/1440)) ([21daada](https://github.com/looker-open-source/sdk-codegen/commit/21daada7f6c1ab52c861bd2e2a01a560cd0294f7))

## [24.2.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v24.0.0...looker_sdk-v24.2.0) (2024-02-21)


### Features

* generate SDKs for Looker 24.2 ([#1432](https://github.com/looker-open-source/sdk-codegen/issues/1432)) ([0ef33b2](https://github.com/looker-open-source/sdk-codegen/commit/0ef33b29903df5a3e83872951619e20495ef4ab8))

## [24.0.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.20.1...looker_sdk-v24.0.0) (2024-02-03)


### Features

* generate SDKs for Looker 24.0 ([#1426](https://github.com/looker-open-source/sdk-codegen/issues/1426)) ([8c42be7](https://github.com/looker-open-source/sdk-codegen/commit/8c42be7cede8594626f2f453ca937801a609efe4))

## [23.20.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.20.0...looker_sdk-v23.20.1) (2023-12-19)

### Miscellaneous Chores

- **looker_sdk:** Synchronize undefined versions

## [23.20.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.18.0...looker_sdk-v23.20.0) (2023-11-30)

### Features

- generate SDKs for Looker 23.20 ([#1402](https://github.com/looker-open-source/sdk-codegen/issues/1402)) ([dabb34a](https://github.com/looker-open-source/sdk-codegen/commit/dabb34a793a136cd2fbb4b8cb0a63b4efa89614f))

## [23.18.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.16.0...looker_sdk-v23.18.0) (2023-11-22)

### Features

- generate SDKs for Looker 23.18 ([3f13822](https://github.com/looker-open-source/sdk-codegen/commit/3f13822daa3a5b9c179d23f0c1c8a6433f0a0655))

## [23.16.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.14.1...looker_sdk-v23.16.0) (2023-09-21)

### Features

- generate SDKs for Looker 23.16 ([#1365](https://github.com/looker-open-source/sdk-codegen/issues/1365)) ([9d6937a](https://github.com/looker-open-source/sdk-codegen/commit/9d6937a042d1649b41bc1851d579b5aa5360ad44))

## [23.14.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.12.0...looker_sdk-v23.14.1) (2023-08-15)

### Features

- generate SDKs for Looker 23.14 ([#1347](https://github.com/looker-open-source/sdk-codegen/issues/1347)) ([90f3f5f](https://github.com/looker-open-source/sdk-codegen/commit/90f3f5f3104c1a76cd1cce10e06e0b995e53c40f))

## [23.12.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.10.0...looker_sdk-v23.12.0) (2023-07-17)

### Features

- generate SDKs for Looker 23.12 ([#1335](https://github.com/looker-open-source/sdk-codegen/issues/1335)) ([fba4161](https://github.com/looker-open-source/sdk-codegen/commit/fba4161497fe4688508e2e3a7ba476fc2d4ea11d))

## [23.10.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.8.1...looker_sdk-v23.10.0) (2023-06-15)

### Features

- generate SDKs for Looker 23.10 ([#1326](https://github.com/looker-open-source/sdk-codegen/issues/1326)) ([121b90e](https://github.com/looker-open-source/sdk-codegen/commit/121b90e9258a49de51e2332f6f2b639b96956c36))

## [23.8.1](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.8.0...looker_sdk-v23.8.1) (2023-05-11)

### Miscellaneous Chores

- **looker_sdk:** Synchronize undefined versions

## [23.8.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.6.0...looker_sdk-v23.8.0) (2023-05-11)

### Features

- generate SDKs for Looker 23.8 ([#1311](https://github.com/looker-open-source/sdk-codegen/issues/1311)) ([e0b6597](https://github.com/looker-open-source/sdk-codegen/commit/e0b65973c3827b1c701fe8941d0f010ad7603354))

## [23.6.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.4.0...looker_sdk-v23.6.0) (2023-04-11)

### Features

- generate SDKs for Looker 23.6 ([#1293](https://github.com/looker-open-source/sdk-codegen/issues/1293)) ([dab9e0a](https://github.com/looker-open-source/sdk-codegen/commit/dab9e0a745ca7c099db13e258a0eea8c6b7b6e24))

## [23.4.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.2.0...looker_sdk-v23.4.0) (2023-03-31)

### Features

- generate SDKs for Looker 23.4 ([#1290](https://github.com/looker-open-source/sdk-codegen/issues/1290)) ([d7cd650](https://github.com/looker-open-source/sdk-codegen/commit/d7cd65054369a5eb93235a2d9b85b0f553bd1306))

## [23.2.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v23.0.0...looker_sdk-v23.2.0) (2023-03-01)

### Features

- generate SDKs for Looker 23.2 ([#1257](https://github.com/looker-open-source/sdk-codegen/issues/1257)) ([75346bc](https://github.com/looker-open-source/sdk-codegen/commit/75346bc0cc03224661a2986a44f5d670f872def4))

## [23.0.0](https://github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.20.0...looker_sdk-v23.0.0) (2023-02-22)

### Features

- generate SDKs for Looker 23.0 ([#1237](https://github.com/looker-open-source/sdk-codegen/issues/1237)) ([2ade858](https://github.com/looker-open-source/sdk-codegen/commit/2ade85815c43383169263659f5dddd783c062c09))

## [22.20.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.18.0...looker_sdk-v22.20.0) (2022-11-10)

### Features

- generate SDKs for Looker 22.20 ([#1203](https://www.github.com/looker-open-source/sdk-codegen/issues/1203)) ([ba4595e](https://www.github.com/looker-open-source/sdk-codegen/commit/ba4595ee47895ec11ed1e1a74d87748285210d64))

## [22.18.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.16.0...looker_sdk-v22.18.0) (2022-10-17)

### Features

- generate SDKs for Looker 22.18 ([#1191](https://www.github.com/looker-open-source/sdk-codegen/issues/1191)) ([6d487be](https://www.github.com/looker-open-source/sdk-codegen/commit/6d487be80e89bda6feea446130ad2c318eb61d43))

## [22.16.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.14.0...looker_sdk-v22.16.0) (2022-09-21)

### Features

- generate SDKs for Looker 22.16 ([#1181](https://www.github.com/looker-open-source/sdk-codegen/issues/1181)) ([cf8ecdf](https://www.github.com/looker-open-source/sdk-codegen/commit/cf8ecdf53761193b575590aec21963ccc388b15a))

## [22.14.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.12.1...looker_sdk-v22.14.0) (2022-09-21)

### Features

- generate SDKs for Looker 22.14 round 2 ([#1178](https://www.github.com/looker-open-source/sdk-codegen/issues/1178)) ([944bd10](https://www.github.com/looker-open-source/sdk-codegen/commit/944bd10a4f11046e374ab7d87b1a2e2f4b344398))

### [22.12.1](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.10.0...looker_sdk-v22.12.1) (2022-09-21)

### Features

- generate SDKs for Looker 22.12 ([#1175](https://www.github.com/looker-open-source/sdk-codegen/issues/1175)) ([6f427a7](https://www.github.com/looker-open-source/sdk-codegen/commit/6f427a71dd30669afc901a47418decd59b977a7a))
- generate SDKs for Looker 22.14 ([#1176](https://www.github.com/looker-open-source/sdk-codegen/issues/1176)) ([328d3e5](https://www.github.com/looker-open-source/sdk-codegen/commit/328d3e5710fc80caf5691b8d3ea3d8b8db358ad6))
- regenerate Looker 22.12 SDKs ([#1177](https://www.github.com/looker-open-source/sdk-codegen/issues/1177)) ([b3a9b7b](https://www.github.com/looker-open-source/sdk-codegen/commit/b3a9b7bfff6366abce4802b819d19d00ee00cd60))

### Bug Fixes

- add error detail handling for Python SDK ([#1170](https://www.github.com/looker-open-source/sdk-codegen/issues/1170)) ([0db7157](https://www.github.com/looker-open-source/sdk-codegen/commit/0db715768deedbf3290cd29c5aa788d9546e64f0))

## [22.10.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.8.0...looker_sdk-v22.10.0) (2022-07-14)

### Features

- generate SDKs for Looker 22.10 ([#1115](https://www.github.com/looker-open-source/sdk-codegen/issues/1115)) ([2156fff](https://www.github.com/looker-open-source/sdk-codegen/commit/2156ffff2e041fceb38554bbf5a743ec6e3a2c97))

## [22.8.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.6.0...looker_sdk-v22.8.0) (2022-07-13)

### Features

- generate 22.8 SDKs ([#1114](https://www.github.com/looker-open-source/sdk-codegen/issues/1114)) ([c771395](https://www.github.com/looker-open-source/sdk-codegen/commit/c771395e37940df581d10fb95b62382e20b1600c))

### Bug Fixes

- handle python crashed test ([#1111](https://www.github.com/looker-open-source/sdk-codegen/issues/1111)) ([08248c0](https://www.github.com/looker-open-source/sdk-codegen/commit/08248c07802030af10a59af3090c763a19ff9b4b))

## [22.6.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.4.0...looker_sdk-v22.6.0) (2022-07-07)

### Features

- generate SDK 22.6 ([#1102](https://www.github.com/looker-open-source/sdk-codegen/issues/1102)) ([2162860](https://www.github.com/looker-open-source/sdk-codegen/commit/2162860f0bf292bce0a79f8115f7c9fc5628057f))

### Documentation

- Fixed link to issues ([#1079](https://www.github.com/looker-open-source/sdk-codegen/issues/1079)) ([7f22f7b](https://www.github.com/looker-open-source/sdk-codegen/commit/7f22f7b1958ac6df9a09a5bfc4a0356237be069f)), closes [#1077](https://www.github.com/looker-open-source/sdk-codegen/issues/1077)

## [22.4.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.2.1...looker_sdk-v22.4.0) (2022-03-24)

### Features

- Looker 22.4 API updates ([#1024](https://www.github.com/looker-open-source/sdk-codegen/issues/1024)) ([19bdd61](https://www.github.com/looker-open-source/sdk-codegen/commit/19bdd612366a44bb74d793544df0f9d4babfb099))

### [22.2.1](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.2.0...looker_sdk-v22.2.1) (2022-03-04)

### Features

- generate code deprecation tags ([#1006](https://www.github.com/looker-open-source/sdk-codegen/issues/1006)) ([afd4b66](https://www.github.com/looker-open-source/sdk-codegen/commit/afd4b66ffbd11cdacd19fe1353c9e5bf381fe932))
- python rtl optional config ApiSettings init parameter ([#996](https://www.github.com/looker-open-source/sdk-codegen/issues/996)) ([3ae42cd](https://www.github.com/looker-open-source/sdk-codegen/commit/3ae42cd97f974322b77d58941ac72b88be3f8b97))

### Bug Fixes

- remove python version upper bound ([#1015](https://www.github.com/looker-open-source/sdk-codegen/issues/1015)) ([b1650a1](https://www.github.com/looker-open-source/sdk-codegen/commit/b1650a1a8a56c52a7a06ca5c9cef02300af7289e))

## [22.2.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v22.0.0...looker_sdk-v22.2.0) (2022-02-18)

### Features

- SDK for Looker 22_2 ([#966](https://www.github.com/looker-open-source/sdk-codegen/issues/966)) ([3ba5420](https://www.github.com/looker-open-source/sdk-codegen/commit/3ba5420c75d602692c1c8aa806648e2c2dd73cac))

## [22.0.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.20.0...looker_sdk-v22.0.0) (2022-02-14)

### Features

- SDK build for 22.0. ([#959](https://www.github.com/looker-open-source/sdk-codegen/issues/959)) ([de651b3](https://www.github.com/looker-open-source/sdk-codegen/commit/de651b373978fd3689429c0cbdb364a2820fe211))

## [21.20.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.20.0...looker_sdk-v21.20.0) (2022-01-27)

### Bug Fixes

- restrict python version and update cattrs version restriction ([#949](https://www.github.com/looker-open-source/sdk-codegen/issues/949)) ([ba28ac6](https://www.github.com/looker-open-source/sdk-codegen/commit/ba28ac6a288b140b906ab8f164aa65b1389027a3))

## [21.20.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.18.0...looker_sdk-v21.20.0) (2021-11-10)

### Features

- Looker 21.20 bindings ([#899](https://www.github.com/looker-open-source/sdk-codegen/issues/899)) ([304d0d0](https://www.github.com/looker-open-source/sdk-codegen/commit/304d0d0688349efad0499d37609605e14df7e97d))

## [21.18.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.16.0...looker_sdk-v21.18.0) (2021-10-24)

### Features

- Looker 21.18 bindings ([#865](https://www.github.com/looker-open-source/sdk-codegen/issues/865)) ([fa98888](https://www.github.com/looker-open-source/sdk-codegen/commit/fa988886c2d88290044d2818de7f549ca28b49bc))

## [21.16.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.14.0...looker_sdk-v21.16.0) (2021-10-19)

### Features

- 21.16 release ([#859](https://www.github.com/looker-open-source/sdk-codegen/issues/859)) ([0b4385c](https://www.github.com/looker-open-source/sdk-codegen/commit/0b4385c83c5225acf0a9b0c76f9e890600a449af))

## [21.14.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.12.2...looker_sdk-v21.14.0) (2021-09-01)

### Features

- Looker 21.14 release ([#807](https://www.github.com/looker-open-source/sdk-codegen/issues/807)) ([99db26d](https://www.github.com/looker-open-source/sdk-codegen/commit/99db26dcd812135d775e61e495c98a66057c6f54))

### [21.12.2](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.12.1...looker_sdk-v21.12.2) (2021-08-11)

### Bug Fixes

- relax python dict key access ([#791](https://www.github.com/looker-open-source/sdk-codegen/issues/791)) ([d923c2f](https://www.github.com/looker-open-source/sdk-codegen/commit/d923c2faf3bde822307fa3d4f3367f270f47b49e)), closes [#778](https://www.github.com/looker-open-source/sdk-codegen/issues/778)

### [21.12.1](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.12.0...looker_sdk-v21.12.1) (2021-08-09)

### Bug Fixes

- remove python setup.py author_email ([#787](https://www.github.com/looker-open-source/sdk-codegen/issues/787)) ([7939a73](https://www.github.com/looker-open-source/sdk-codegen/commit/7939a7397c44864e1f48cea7a408ce1bfdef9782))

## [21.12.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.10.1...looker_sdk-v21.12.0) (2021-08-06)

### Features

- Looker 21.12 bindings ([#782](https://www.github.com/looker-open-source/sdk-codegen/issues/782)) ([a00b908](https://www.github.com/looker-open-source/sdk-codegen/commit/a00b908e6fee79250c4c1ffb1b1e8915d58dd633))

### Bug Fixes

- documentation refs and notes for Typescript SDK and more ([#783](https://www.github.com/looker-open-source/sdk-codegen/issues/783)) ([b2487ea](https://www.github.com/looker-open-source/sdk-codegen/commit/b2487ea4a113ce17a080ccab9b4c4139813e8810))

### [21.10.1](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.10.0...looker_sdk-v21.10.1) (2021-07-30)

### Bug Fixes

- improved writeable type support ([#766](https://www.github.com/looker-open-source/sdk-codegen/issues/766)) ([be91bd8](https://www.github.com/looker-open-source/sdk-codegen/commit/be91bd8e772f9a64c47486b317f1ac1f6ef14327))

## [21.10.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.8.1...looker_sdk-v21.10.0) (2021-07-08)

### Features

- Looker 21.10 bindings ([#737](https://www.github.com/looker-open-source/sdk-codegen/issues/737)) ([6b3895d](https://www.github.com/looker-open-source/sdk-codegen/commit/6b3895d35e138df9ff84286b7658434292617aa8))

### [21.8.1](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.8.0...looker_sdk-v21.8.1) (2021-07-02)

### Bug Fixes

- python datetime [de]serialization bug ([#734](https://www.github.com/looker-open-source/sdk-codegen/issues/734)) ([c821f2b](https://www.github.com/looker-open-source/sdk-codegen/commit/c821f2b77b99edfa2dd53aa0af82ab48081c3220))
- python remove runtime asserts ([#703](https://www.github.com/looker-open-source/sdk-codegen/issues/703)) ([9b963c3](https://www.github.com/looker-open-source/sdk-codegen/commit/9b963c3367905f907e7867df1446f56e18284c3b)), closes [#695](https://www.github.com/looker-open-source/sdk-codegen/issues/695)

## [21.8.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.6.1...looker_sdk-v21.8.0) (2021-06-17)

### Features

- Looker 21.8 bindings ([#705](https://www.github.com/looker-open-source/sdk-codegen/issues/705)) ([032d0f8](https://www.github.com/looker-open-source/sdk-codegen/commit/032d0f80e30356aaa9f3b3f987b315203f896a61))

### [21.6.1](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.6.0...looker_sdk-v21.6.1) (2021-06-16)

### Documentation

- Typescript and Python README updates for GA ([#674](https://www.github.com/looker-open-source/sdk-codegen/issues/674)) ([c0c7ce7](https://www.github.com/looker-open-source/sdk-codegen/commit/c0c7ce721c000564e85d239d7c9059f2f54876f9))

## [21.6.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.4.1...looker_sdk-v21.6.0) (2021-05-05)

### Features

- update SDKs to Looker 21.6 ([#666](https://www.github.com/looker-open-source/sdk-codegen/issues/666)) ([b2b6b79](https://www.github.com/looker-open-source/sdk-codegen/commit/b2b6b793e38d05d0fcb6236505fb581778d12094))

### [21.4.1](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.4.0...looker_sdk-v21.4.1) (2021-04-15)

### Bug Fixes

- add warning about python sdk login_user breaking change in 21.4.0 ([#579](https://www.github.com/looker-open-source/sdk-codegen/issues/579)) ([c74d447](https://www.github.com/looker-open-source/sdk-codegen/commit/c74d447e53d81c84d2182960f00ad2d3191b9cef))

### Documentation

- Missing quote in Python SDK Readme ([#560](https://www.github.com/looker-open-source/sdk-codegen/issues/560)) ([3429f85](https://www.github.com/looker-open-source/sdk-codegen/commit/3429f858fcb2db437b00c00bb7a3fc13f58c9178))

## [21.4.0](https://www.github.com/looker-open-source/sdk-codegen/compare/looker_sdk-v21.0.0...looker_sdk-v21.4.0) (2021-04-02)

### ⚠ BREAKING CHANGES

- sdk.login, sdk.logout, and sdk.login_user will now behave exactly as the Looker API spec describes. The previous behavior can still be accessed via sdk.auth.login, sdk.auth.logout, and sdk.auth.login_user

### Features

- Looker 21.4 bindings ([#529](https://www.github.com/looker-open-source/sdk-codegen/issues/529)) ([4ecaec9](https://www.github.com/looker-open-source/sdk-codegen/commit/4ecaec93d991b9d82fd3a9ce584ee6ae8810341f))

### Bug Fixes

- auth_session uses transport_options ([#550](https://www.github.com/looker-open-source/sdk-codegen/issues/550)) ([94d6047](https://www.github.com/looker-open-source/sdk-codegen/commit/94d6047a0d52912ac082eb91616c1e7c379ab262))
- python sdk login, login_user, logout methods ([#545](https://www.github.com/looker-open-source/sdk-codegen/issues/545)) ([e55086c](https://www.github.com/looker-open-source/sdk-codegen/commit/e55086c81401092e8dbd93e273ba101e2e3efe95))

## [21.0.0]

### Added

- Looker 21.0 bindings

## [7.20.0]

### Added

- Looker 7.20 bindings - note that this package version will now follow Looker major/minor versioning.

### Fixed

- Pinning cattrs 1.1.2 for pyton >= 3.7 as 1.2.0 [has an unstructure bug](https://github.com/Tinche/cattrs/issues/119)

## [0.1.3b21]

### Fixed

- [Pass headers per sdk call](https://github.com/looker-open-source/sdk-codegen/issues/387)

## [0.1.3b20]

### Added

- Python 3.9 support

### Fixed

- cattrs and attrs version [pinning per python version](https://github.com/looker-open-source/sdk-codegen/pull/374)

## [0.1.3b19]

### Added

- [Looker 7.18 bindings](https://github.com/looker-open-source/sdk-codegen/pull/350)

## [0.1.3b18]

### Added

- [Looker 7.16 bindings](https://github.com/looker-open-source/sdk-codegen/pull/348)

## [0.1.3b17]

### Fixed

- Properties that should have been typed `Sequence[SomeEnum]` were incorrectly typed `SomeEnum` [Bug report](https://github.com/looker-open-source/sdk-codegen/issues/334) and [fix](https://github.com/looker-open-source/sdk-codegen/pull/335)

## [0.1.3b16]

### Added

- [Dictionary input/ouput support](https://github.com/looker-open-source/sdk-codegen/commit/ada7ec0f9aa122eebe391f79507b9bbe118e3882)
- [Looker 7.14 bindings](https://github.com/looker-open-source/sdk-codegen/commit/62cc1b1ceba95fe28541343bb27cd2e019ae4e35)

### Changed

- Enum generated for parameter, property, or type with an `x-looker-values` or `enum` value list declaration [#241](https://github.com/looker-open-source/sdk-codegen/pull/241), [#242](https://github.com/looker-open-source/sdk-codegen/pull/242) and [#282](https://github.com/looker-open-source/sdk-codegen/pull/282)

### Fixed

- [Use base64 encoding for OAuth session PKCE](https://github.com/looker-open-source/sdk-codegen/commit/637a0d66a352d86c236c6dea2fdd65d10fe90dd0)
