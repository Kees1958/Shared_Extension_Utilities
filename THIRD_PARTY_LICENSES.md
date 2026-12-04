# Third-party data — Shared_Extension_Utilities

The lists in `lists/` are built from these sources. Every extension that copies a list ships this attribution in its
own `THIRD_PARTY_LICENSES.md`.

| Source | Lists built from it | Licence |
|---|---|---|
| **HaGeZi DNS blocklists**: "The World's Most Abused TLDs" | `lists/data/spam-tlds.js` (`tools/build-spam-tlds.mjs`) | GPLv3 — https://github.com/hagezi/dns-blocklists |
| **HaGeZi DNS blocklists**: "DynDNS" + "Badware Hoster" | `lists/util/HostList.default.js` (`tools/rebuild-host-list.mjs`), and the suspicious-domains block list `lists/data/scam-host-list.js` (`tools/build-scam-host-list.mjs`, same raw sources) | GPLv3 — https://github.com/hagezi/dns-blocklists |
| **Kees1958 "Suspicious websites"** (`W3C_annual_most_used_survey_blocklist`) | merged into `lists/util/HostList.default.js` (tag `Kees-Suspicious`) and into `scam-host-list.js` | https://github.com/Kees1958/W3C_annual_most_used_survey_blocklist (same author) |
| **Public Suffix List** (Mozilla Foundation and contributors) | `lists/util/PublicSuffixList.default.js` + `PlatformSuffixes.default.js` (`tools/update-psl.mjs`, `tools/update-domain-age-lists.mjs`, one snapshot) | MPL 2.0 — https://publicsuffix.org/ — https://mozilla.org/MPL/2.0/ |
| **IANA RDAP bootstrap** | `lists/util/RdapCctlds.default.js` (`tools/update-domain-age-lists.mjs`) | IANA public registry data — https://data.iana.org/rdap/dns.json |
| **Chrome UX Report (CrUX)** top origins by Google | `lists/util/TopSitesFilter.default.js`, a Bloom filter (`tools/update-top-sites.mjs`) | CC BY 4.0 — "CrUX datasets by Google are licensed under a Creative Commons Attribution 4.0 International License" — https://developer.chrome.com/docs/crux/methodology |
| **GeoNames** country information (`countryInfo.txt`: land neighbours) | `lists/data/country-geo.js` (`tools/build-country-geo.mjs`): `COUNTRY_NEIGHBOURS` | CC BY 4.0 — data by GeoNames, https://www.geonames.org (https://creativecommons.org/licenses/by/4.0/) |
| **IANA tz database** (`zone.tab`, link aliases) | `lists/data/country-geo.js`: `TIMEZONE_COUNTRY` | Public domain — https://www.iana.org/time-zones |

All other lists (`sources/curated/`, the hand-maintained `lists/data/` modules, the brand tables in
`tools/gen-brands-data.mjs`) are made by this project.
