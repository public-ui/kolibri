# CVE Overview

> For more security information, see [SECURITY.md](./SECURITY.md)

## 1. Production Dependencies

### Summary

| Severity |  v5 |  v4 |  v3 |  v2 |  v1 |
| -------- | --: | --: | --: | --: | --: |
| critical |   0 |   0 |   0 |   0 |   0 |
| high     |   1 |   1 |   0 |   0 |   9 |
| moderate |   9 |   9 |   0 |   0 |   9 |
| low      |   3 |   3 |   0 |   0 |   3 |
| info     |   0 |   0 |   0 |   0 |   0 |
| unknown  |   0 |   0 |   0 |   0 |   0 |

### Vulnerabilities

| Package                         | Severity | CVE                 | Affected Versions | Description                                                                      |
| ------------------------------- | -------- | ------------------- | ----------------- | -------------------------------------------------------------------------------- |
| extract-zip                     | high     | CVE-2026-56876      | v1                | extract-zip unvalidated symlink path traversal                                   |
| extract-zip                     | high     | CVE-2026-19693      | v1                | extract-zip allows arbitrary file writes through symlink archive entries         |
| js-yaml                         | high     | CVE-2026-162278     | v1                | js-yaml: Uncontrolled Resource Consumption                                       |
| js-yaml                         | high     | GHSA-2xrw-5p2q-h55j | v5, v4            | js-yaml: Uncontrolled Resource Consumption                                       |
| lodash.pick                     | high     | CVE-2020-8203       | v1                | Prototype Pollution in lodash                                                    |
| react-router                    | high     | CVE-2026-139998     | v1                | React Router: Polynomial-time ReDoS in matchPath and matchRoutes trailing-slash  |
| ws                              | high     | CVE-2026-162253     | v1                | ws: Memory exhaustion DoS via retained backing buffers                           |
| ws                              | high     | CVE-2026-162252     | v1                | ws: DoS via uncaught TypeError when parsing WebSocket frames                     |
| ws                              | high     | CVE-2026-162250     | v1                | ws: DoS via unaborted decompression after payload limit exceeded                 |
| ws                              | high     | CVE-2026-162251     | v1                | ws: DoS via event loop blocking when parsing WebSocket frames                    |
| @isaacs/nonrecursive-glob-match | moderate | CVE-2026-162208     | v1                | minimatch: DFA cache eviction bypass causes excessive memory retention in minima |
| @isaacs/nonrecursive-glob-match | moderate | GHSA-69rp-mmxg-f33g | v5, v4            | minimatch: DFA cache eviction bypass causes excessive memory retention in minima |
| glob                            | moderate | CVE-2026-162270     | v1                | Glob: includeChildMatches:false ignore pattern built from unescaped directory na |
| glob                            | moderate | GHSA-c2rc-mfgr-7g6v | v5, v4            | Glob: Absolute `ignore` pattern silently bypassed when the `root` path contains  |
| glob                            | moderate | GHSA-hp5p-9wvv-f553 | v5, v4            | Glob: Incomplete fix for CVE-2026-144291 still drops absolute ignore in bundled  |
| glob                            | moderate | GHSA-ph72-6qx5-m2gq | v5, v4            | Glob: includeChildMatches:false ignore pattern built from unescaped directory na |
| i18next                         | moderate | CVE-2026-63402      | v1                | i18next deepExtend recurses into inherited built-ins, allowing corruption of sha |
| minimatch                       | moderate | CVE-2026-162207     | v1                | minimatch: Superlinear Compile-Time CPU DoS in mergeRows via Repeated #mergeKeys |
| minimatch                       | moderate | CVE-2026-162208     | v1                | minimatch: DFA cache eviction bypass causes excessive memory retention in minima |
| minimatch                       | moderate | CVE-2026-162209     | v1                | minimatch cache weight ignores optimizationLevel:2 row expansion, retaining abou |
| minimatch                       | moderate | GHSA-g3hv-75wg-m249 | v5, v4            | minimatch has potential denial of service via globparts amplification            |
| minimatch                       | moderate | GHSA-c859-jr93-m5j4 | v5, v4            | minimatch: minimatch.escape() output matches more or less than the literal input |
| minimatch                       | moderate | GHSA-p9q2-3w37-w9wr | v5, v4            | minimatch: Superlinear Compile-Time CPU DoS in mergeRows via Repeated #mergeKeys |
| minimatch                       | moderate | GHSA-69rp-mmxg-f33g | v5, v4            | minimatch: DFA cache eviction bypass causes excessive memory retention in minima |
| minimatch                       | moderate | GHSA-x3pc-7mcg-p4r2 | v5, v4            | minimatch cache weight ignores optimizationLevel:2 row expansion, retaining abou |
| react-router                    | moderate | CVE-2026-53669      | v1                | React Router: Open redirect via backslash in <Link> and useNavigate (CVE-2025-68 |
| react-router                    | moderate | CVE-2026-53666      | v1                | React Router: Arbitrary Constructor Injection via deserializeErrors() in React R |
| react-router                    | moderate | CVE-2026-139997     | v1                | React Router: Open redirect via tab character in redirect() paths — bypass of th |
| glob                            | low      | CVE-2026-162268     | v1                | Glob: Bypass of childrenIgnored() in GlobWalker.#step() and Processor.processPat |
| glob                            | low      | GHSA-w4g8-mp59-hhc3 | v5, v4            | Glob: Bypass of childrenIgnored() in GlobWalker.#step() and Processor.processPat |
| minimatch                       | low      | CVE-2026-162211     | v1                | minimatch: Cache poisoning via `optionsKey()`: `JSON.stringify` maps `null`, `Na |
| minimatch                       | low      | CVE-2026-162249     | v1                | minimatch: Cache poisoning through `defaults()`: `optionsKey()`'s JSON key omits |
| minimatch                       | low      | GHSA-49wm-jrhm-7jr8 | v5, v4            | minimatch: Cache poisoning via `optionsKey()`: `JSON.stringify` maps `null`, `Na |
| minimatch                       | low      | GHSA-2mvf-44v5-7m6v | v5, v4            | minimatch: Cache poisoning through `defaults()`: `optionsKey()`'s JSON key omits |

## 2. All Dependencies

### Summary

| Severity |  v5 |  v4 |  v3 |  v2 |  v1 |
| -------- | --: | --: | --: | --: | --: |
| critical |   0 |   0 |   4 |   3 |   3 |
| high     |  36 |  36 |  88 |  88 |  62 |
| moderate |  34 |  34 |  51 |  76 |  59 |
| low      |   9 |   9 |   9 |  26 |  10 |
| info     |   0 |   0 |   0 |   0 |   0 |
| unknown  |   0 |   0 |   0 |   0 |   0 |

### Vulnerabilities

| Package                                 | Severity | CVE                 | Affected Versions | Description                                                                      |
| --------------------------------------- | -------- | ------------------- | ----------------- | -------------------------------------------------------------------------------- |
| locutus                                 | critical | CVE-2026-32304      | v3, v1            | Locutus vulnerable to RCE via unsanitized input in create_function()             |
| locutus                                 | critical | GHSA-vh9h-29pq-r5m8 | v2                | Locutus vulnerable to RCE via unsanitized input in create_function()             |
| seroval                                 | critical | CVE-2026-104846     | v3                | Seroval: `fromJSON()` Promise thenable assimilation invokes plugin-produced call |
| tar                                     | critical | CVE-2026-59873      | v3, v1            | node-tar: Decompression/parse DoS via unlimited input                            |
| vite                                    | critical | CVE-2026-140097     | v1                | Vite: Network-exposed development server permits remote code execution           |
| vite                                    | critical | GHSA-p4f5-76q4-ffq7 | v2                | Vite: Network-exposed development server permits remote code execution           |
| websocket-driver                        | critical | GHSA-v36f-rjg3-3v46 | v2                | websocket-driver: Message corruption and denial of service triggered by crafted  |
| websocket-driver                        | critical | CVE-2026-140004     | v3                | websocket-driver: Message corruption and denial of service triggered by crafted  |
| @angular/common                         | high     | CVE-2025-66035      | v1                | Angular is Vulnerable to XSRF Token Leakage via Protocol-Relative URLs in Angula |
| @angular/common                         | high     | CVE-2026-54268      | v3, v1            | @angular/common: Denial of Service (DoS) via OOM in Date Formatting (formatDate) |
| @angular/common                         | high     | CVE-2026-54266      | v3, v1            | @angular/common: Weak 32-Bit Cache Key Hashing in `HttpTransferCache` Leading to |
| @angular/common                         | high     | CVE-2026-50171      | v1                | @angular/common: Denial of Service (DoS) via OOM in Number Formatting (digitsInf |
| @angular/common                         | high     | CVE-2026-50170      | v1                | @angular/common: Information Leak via Default Caching of Credentialed Requests i |
| @angular/common                         | high     | CVE-2026-68945      | v3, v1            | Angular: Cache-Key Ambiguity in HttpTransferCache Leading to Cross-Request Respo |
| @angular/compiler                       | high     | CVE-2026-32635      | v1                | Angular vulnerable to XSS in i18n attribute bindings                             |
| @angular/compiler                       | high     | CVE-2026-22610      | v1                | Angular has XSS Vulnerability via Unsanitized SVG Script Attributes              |
| @angular/compiler                       | high     | CVE-2025-66412      | v1                | Angular Stored XSS Vulnerability via SVG Animation, SVG URL and MathML Attribute |
| @angular/compiler                       | high     | CVE-2026-69151      | v3, v1            | Angular i18n: Cross-Site Scripting (XSS) via event-handler attributes            |
| @angular/core                           | high     | CVE-2026-27970      | v1                | Angular i18n vulnerable to Cross-Site Scripting                                  |
| @angular/core                           | high     | CVE-2026-32635      | v1                | Angular vulnerable to XSS in i18n attribute bindings                             |
| @angular/core                           | high     | CVE-2026-22610      | v1                | Angular has XSS Vulnerability via Unsanitized SVG Script Attributes              |
| @angular/core                           | high     | CVE-2026-54267      | v3, v1            | Angular Client Hydration DOM Clobbering & Response-Cache Poisoning               |
| @angular/core                           | high     | CVE-2026-69151      | v3, v1            | Angular i18n: Cross-Site Scripting (XSS) via event-handler attributes            |
| axios                                   | high     | CVE-2026-101903     | v3                | Axios: ReDoS in fromDataURI data: URL parser freezes the Node event loop (DoS)   |
| axios                                   | high     | CVE-2026-101906     | v3                | Axios: ReDoS (O(N²)) in shouldBypassProxy host normalization, reachable via untr |
| axios                                   | high     | CVE-2026-101909     | v3                | Axios: Prototype Pollution Gadget in axios toFormData Options                    |
| axios                                   | high     | CVE-2026-101898     | v3                | Axios: HTTP/2 adapter bypasses configured DNS lookup and proxy controls          |
| axios                                   | high     | CVE-2026-101901     | v3                | Axios: Denial of Service via Unhandled 'error' Event in HTTP/2 ClientHttp2Sessio |
| axios                                   | high     | CVE-2026-101905     | v3                | Axios: Node HTTP adapter prototype-pollution gadget allows request socket hijack |
| axios                                   | high     | CVE-2026-101907     | v3                | Axios: maxRedirects: 0 is not enforced by the fetch adapter, allowing redirect-b |
| axios                                   | high     | CVE-2026-139876     | v3                | axios: Prototype-polluted unsubscribe causes an uncaught exception in fetch sign |
| basic-ftp                               | high     | GHSA-c475-qrg2-pj4r | v5, v4, v2        | basic-ftp: Quadratic-time CPU denial of service in Client.list() Unix directory- |
| basic-ftp                               | high     | CVE-2026-102990     | v3                | basic-ftp: Quadratic-time CPU denial of service in Client.list() Unix directory- |
| brace-expansion                         | high     | CVE-2026-69152      | v3                | brace-expansion: DoS via unbounded intermediate arrays, bypassing the CVE-2026-1 |
| brace-expansion                         | high     | CVE-2026-102278     | v3                | brace-expansion: DoS via uncontrolled recursion on nested brace groups causing s |
| brace-expansion                         | high     | CVE-2026-102276     | v3                | brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack |
| braces                                  | high     | CVE-2024-4068       | v3, v1            | Uncontrolled resource consumption in braces                                      |
| braces                                  | high     | GHSA-grv7-fg5c-xmjg | v2                | Uncontrolled resource consumption in braces                                      |
| decode-uri-component                    | high     | CVE-2026-118664     | v3, v1            | decode-uri-component vulnerable to denial of service via quadratic replacement o |
| decode-uri-component                    | high     | GHSA-qr28-fpjm-wq7f | v2                | decode-uri-component vulnerable to denial of service via quadratic replacement o |
| domutils                                | high     | CVE-2026-145165     | v3, v1            | domutils: Many nodes from deeply nested or wide documents cause excessive CPU us |
| domutils                                | high     | CVE-2026-145164     | v3, v1            | domutils: Nested feed items multiply media objects in getFeed()                  |
| domutils                                | high     | GHSA-42h4-gpjh-8xhf | v5, v4, v2        | domutils: Many nodes from deeply nested or wide documents cause excessive CPU us |
| domutils                                | high     | GHSA-67qx-9g9r-35qr | v5, v4, v2        | domutils: Nested feed items multiply media objects in getFeed()                  |
| extract-zip                             | high     | CVE-2026-56876      | v3, v1            | extract-zip unvalidated symlink path traversal                                   |
| extract-zip                             | high     | CVE-2026-19693      | v3, v1            | extract-zip allows arbitrary file writes through symlink archive entries         |
| extract-zip                             | high     | GHSA-jmr9-qjv8-65gv | v5, v4, v2        | extract-zip unvalidated symlink path traversal                                   |
| extract-zip                             | high     | GHSA-7pqw-9j4j-h8q3 | v5, v4, v2        | extract-zip allows arbitrary file writes through symlink archive entries         |
| follow-redirects                        | high     | CVE-2026-111756     | v3                | follow-redirects array-form headers bypass cross-origin credential stripping     |
| follow-redirects                        | high     | CVE-2026-111755     | v3                | follow-redirects sensitiveHeaders regex escaping can expose credential headers   |
| follow-redirects                        | high     | CVE-2026-116689     | v3                | follow-redirects: Cross-realm sensitiveHeaders arrays are discarded and custom c |
| http-proxy-middleware                   | high     | GHSA-hvp5-3mrg-q5hg | v2                | http-proxy-middleware: Unauthenticated remote gateway crash via an `Upgrade` req |
| http-proxy-middleware                   | high     | CVE-2026-140102     | v3                | http-proxy-middleware: Unauthenticated remote gateway crash via an `Upgrade` req |
| js-yaml                                 | high     | CVE-2026-162278     | v3, v1            | js-yaml: Uncontrolled Resource Consumption                                       |
| js-yaml                                 | high     | GHSA-52cp-r559-cp3m | v2                | js-yaml: YAML merge-key chains can force quadratic CPU consumption               |
| js-yaml                                 | high     | GHSA-5p4m-2wfm-xmqj | v3, v2            | JS-YAML: Quadratic CPU consumption in !!omap resolution (3.x and 4.x) — CVE-2026 |
| js-yaml                                 | high     | GHSA-2883-xcg3-v3hh | v2                | js-yaml: maxTotalMergeKeys does not limit CPU use for empty merge sources        |
| js-yaml                                 | high     | GHSA-2xrw-5p2q-h55j | v5, v4, v2        | js-yaml: Uncontrolled Resource Consumption                                       |
| js-yaml                                 | high     | CVE-2026-59869      | v3                | js-yaml: YAML merge-key chains can force quadratic CPU consumption               |
| js-yaml                                 | high     | CVE-2026-84375      | v3                | js-yaml: maxTotalMergeKeys does not limit CPU use for empty merge sources        |
| locutus                                 | high     | CVE-2026-29091      | v3, v1            | locutus call_user_func_array vulnerable to Remote Code Execution (RCE) due to Co |
| locutus                                 | high     | GHSA-fp25-p6mj-qqg6 | v2                | locutus call_user_func_array vulnerable to Remote Code Execution (RCE) due to Co |
| lodash.pick                             | high     | CVE-2020-8203       | v1                | Prototype Pollution in lodash                                                    |
| lodash.pick                             | high     | GHSA-p6mc-m468-83gw | v2                | Prototype Pollution in lodash                                                    |
| minimatch                               | high     | GHSA-3ppc-4f35-3m26 | v2                | minimatch has a ReDoS via repeated wildcards with non-matching literal in patter |
| minimatch                               | high     | GHSA-7r86-cg39-jmmj | v2                | minimatch has ReDoS: matchOne() combinatorial backtracking via multiple non-adja |
| minimatch                               | high     | GHSA-23c5-xmqv-rm74 | v2                | minimatch ReDoS: nested *() extglobs generate catastrophically backtracking regu |
| minimatch                               | high     | GHSA-cf2h-pxjq-68xw | v2                | minimatch: Quadratic compile time for long wildcard patterns (regression in 11.0 |
| minimatch                               | high     | CVE-2026-26996      | v3                | minimatch has a ReDoS via repeated wildcards with non-matching literal in patter |
| minimatch                               | high     | CVE-2026-27903      | v3                | minimatch has ReDoS: matchOne() combinatorial backtracking via multiple non-adja |
| minimatch                               | high     | CVE-2026-27904      | v3                | minimatch ReDoS: nested *() extglobs generate catastrophically backtracking regu |
| node-forge                              | high     | GHSA-9qhm-wq3j-j774 | v2                | Forge: Host name check of forge.http ignores the names in subjectAltName         |
| node-forge                              | high     | GHSA-q5xr-2c22-5qfr | v2                | Forge: Certificates can be changed without invalidating their signature through  |
| node-forge                              | high     | GHSA-m29p-c7xq-xwj3 | v2                | Forge: X.509 name constraints of a trust anchor not applied when the chain ends  |
| node-forge                              | high     | GHSA-4f2g-8g52-xpr2 | v2                | Forge: basicConstraints bypass via duplicate extensions in verifyCertificateChai |
| node-forge                              | high     | GHSA-3749-gxg9-4qm7 | v2                | Forge: X.509 name constraints bypass via the deprecated subjectAltName extension |
| node-forge                              | high     | GHSA-g43v-85q5-vxpx | v2                | Forge: Name constraints bypass via a trailing dot in host names in verifyCertif  |
| node-forge                              | high     | GHSA-v534-89xw-5wvm | v2                | Forge: Name constraints bypass via wildcard dNSNames in verifyCertificateChain() |
| node-forge                              | high     | GHSA-hvfg-x766-5wj9 | v2                | Forge: ASN.1 quadratic parsing time via BIT STRING decoding                      |
| node-forge                              | high     | GHSA-6pgf-8pq2-6hv6 | v2                | Forge: Denial of service via unbounded PBE iteration counts in PKCS#12 and encry |
| node-forge                              | high     | GHSA-fmgx-xj44-xhxr | v2                | Forge: RSA public-key operations accept keys of any size                         |
| node-forge                              | high     | GHSA-6jp5-wpxx-g65c | v2                | Forge: Denial of service via many signature checks in certificate chain verifica |
| node-forge                              | high     | GHSA-wh4r-fjr5-fj52 | v2                | Forge: TLS server certificate verification bypass via sessions of other hosts    |
| node-forge                              | high     | GHSA-7v6x-962f-pq9p | v2                | Forge: TLS certificate verification bypass when replies are processed synchronou |
| nx                                      | high     | CVE-2026-71476      | v1                | Nx: Zip-Slip in the self-hosted remote cache                                     |
| nx                                      | high     | GHSA-w2vw-w76x-qr89 | v1                | Nx: OS command injection via git revisions and remote refs                       |
| nx                                      | high     | CVE-2026-104854     | v1                | Nx daemon and plugin worker sockets are accessible to other local users          |
| pacote                                  | high     | CVE-2026-9496       | v3, v1            | pacote is vulnerable to Denial of Service (DoS) via the addGitSha function       |
| parse5                                  | high     | GHSA-wp8c-jm64-5g84 | v5, v4, v2        | parse5: denial of service through incorrect low-surrogate pairing                |
| parse5                                  | high     | CVE-2026-133245     | v3                | parse5: denial of service through incorrect low-surrogate pairing                |
| postcss                                 | high     | GHSA-6g55-p6wh-862q | v5, v4, v2        | PostCSS: Arbitrary file read and information disclosure via attacker-controlled  |
| postcss                                 | high     | GHSA-r28c-9q8g-f849 | v5, v4, v2        | PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) l |
| postcss                                 | high     | CVE-2026-45623      | v3                | PostCSS: Arbitrary file read and information disclosure via attacker-controlled  |
| postcss                                 | high     | CVE-2026-73646      | v3                | PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) l |
| promzard                                | high     | CVE-2026-127109     | v3, v1            | promzard context property names allow JavaScript code injection                  |
| promzard                                | high     | GHSA-fc4x-77cm-c82f | v2                | promzard context property names allow JavaScript code injection                  |
| react-router                            | high     | CVE-2026-139998     | v1                | React Router: Polynomial-time ReDoS in matchPath and matchRoutes trailing-slash  |
| serialize-javascript                    | high     | GHSA-5c6j-r48x-rmvq | v5, v4, v3, v2    | Serialize JavaScript is Vulnerable to RCE via RegExp.flags and Date.prototype.to |
| seroval                                 | high     | CVE-2026-104845     | v3                | Seroval: Memory exhaustion via unchecked TypedArray length in JSON deserializati |
| seroval                                 | high     | CVE-2026-116581     | v3                | Seroval: fromJSON deserializer trusts node-supplied array length and sequence do |
| seroval                                 | high     | CVE-2026-116584     | v3                | Seroval `fromJSON`/`fromCrossJSON` denial of service via unvalidated array node  |
| seroval                                 | high     | CVE-2026-116580     | v3                | Seroval: Deserialization invokes attacker-chosen callables: AsyncIteratorFactory |
| sigstore                                | high     | CVE-2026-48815      | v1                | sigstore's `certificateOIDs` verification constraints are silently dropped and n |
| smol-toml                               | high     | CVE-2026-85730      | v3                | smol-toml: Denial of Service via malformed TOML documents                        |
| tar                                     | high     | CVE-2026-24842      | v1                | node-tar Vulnerable to Arbitrary File Creation/Overwrite via Hardlink Path Trave |
| tar                                     | high     | CVE-2026-23745      | v1                | node-tar is Vulnerable to Arbitrary File Overwrite and Symlink Poisoning via Ins |
| tar                                     | high     | CVE-2026-26960      | v1                | Arbitrary File Read/Write via Hardlink Target Escape Through Symlink Chain in no |
| tar                                     | high     | CVE-2026-29786      | v1                | tar has Hardlink Path Traversal via Drive-Relative Linkpath                      |
| tar                                     | high     | CVE-2026-31802      | v1                | node-tar Symlink Path Traversal via Drive-Relative Linkpath                      |
| tar                                     | high     | CVE-2026-23950      | v1                | Race Condition in node-tar Path Reservations via Unicode Ligature Collisions on  |
| tar                                     | high     | CVE-2026-59874      | v3, v1            | node-tar: Negative tar entry size causes infinite loop in archive replace        |
| tar                                     | high     | CVE-2026-73566      | v3, v1            | node-tar: Uncontrolled recursion in mapHas/filesFilter allows uncatchable stack- |
| tar                                     | high     | CVE-2026-140244     | v3, v1            | node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath |
| tar                                     | high     | CVE-2026-140246     | v3, v1            | node-tar: SymbolicLink extraction escapes the extraction directory on non-Window |
| tar                                     | high     | CVE-2026-140247     | v3, v1            | node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive sym |
| tar                                     | high     | CVE-2026-140234     | v3, v1            | node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes nam |
| tar                                     | high     | CVE-2026-140236     | v3, v1            | node-tar: Archive framing differential from PAX size still being applied to GNU/ |
| tar                                     | high     | CVE-2026-140238     | v3, v1            | node-tar: Newline injection in PAX extended-header records enables entry-attribu |
| tar                                     | high     | CVE-2026-140239     | v3, v1            | node-tar: Global PAX extended header injects attacker-controlled linkpath into t |
| tar                                     | high     | CVE-2026-140240     | v3, v1            | node-tar: A small archive exhausts memory or CPU through path-reservation bookke |
| tar                                     | high     | CVE-2026-140230     | v3, v1            | node-tar PathReservations.getDirs() quadratic memory amplification via unbounded |
| tar                                     | high     | CVE-2026-140231     | v3, v1            | node-tar: Decompression within the ratio limit is buffered in memory without bac |
| tar                                     | high     | CVE-2026-140119     | v3, v1            | node-tar async extract: deep symlink linkpath reaches quadratic getDirs, causing |
| tar                                     | high     | CVE-2026-140118     | v3, v1            | node-tar: Uncapped linkpath drives quadratic getDirs in async path reservation c |
| tar                                     | high     | CVE-2026-140229     | v3, v1            | node-tar: Denial of service via unbounded memory allocation bypassing maxDecompr |
| tar                                     | high     | GHSA-25mm-r35j-6hgm | v5, v4, v2        | node-tar UnpackSync never completes sync-stream extraction after any failing ent |
| tar                                     | high     | GHSA-mhqm-9wj8-w7r4 | v5, v4, v2        | node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath |
| tar                                     | high     | GHSA-jmj2-9c5q-vw73 | v5, v4, v2        | node-tar: Symlink linkpath containment bypass via entry paths ending in '/.'     |
| tar                                     | high     | GHSA-hqgx-p3r3-2cfg | v5, v4, v2        | node-tar: SymbolicLink extraction escapes the extraction directory on non-Window |
| tar                                     | high     | GHSA-gvrf-jx37-rjv5 | v5, v4, v2        | node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive sym |
| tar                                     | high     | GHSA-6wwr-g865-f46r | v5, v4, v2        | node-tar: Nested symlink target can escape node-tar extraction root              |
| tar                                     | high     | GHSA-4pf9-5fpx-xmr6 | v5, v4, v2        | node-tar: Symlink target escapes the extraction directory through an in-archive  |
| tar                                     | high     | GHSA-3wwj-8j6r-q339 | v5, v4, v2        | node-tar: Symlink containment bypass via chained symlinks lets tar.x() create li |
| tar                                     | high     | GHSA-98v3-7xjr-fg83 | v5, v4, v2        | node-tar async extraction deadlocks permanently when an entry's linkpath is a hi |
| tar                                     | high     | GHSA-wpwg-r92p-fjjh | v5, v4, v2        | node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes nam |
| tar                                     | high     | GHSA-rgjp-p5j7-w36x | v5, v4, v2        | node-tar parses PAX extended headers by newline-splitting instead of length-deli |
| tar                                     | high     | GHSA-qv2w-fc3h-pm27 | v5, v4, v2        | node-tar: Archive framing differential from PAX size still being applied to GNU/ |
| tar                                     | high     | GHSA-mpg7-vg3p-wc3m | v5, v4, v2        | node-tar: Newline injection in PAX extended-header records enables entry-attribu |
| tar                                     | high     | GHSA-ffhw-4r4q-5cwv | v5, v4, v2        | node-tar: Global PAX extended header injects attacker-controlled linkpath into t |
| tar                                     | high     | GHSA-7c32-79xj-j3jp | v5, v4, v2        | node-tar: A small archive exhausts memory or CPU through path-reservation bookke |
| tar                                     | high     | GHSA-72fp-85cc-g945 | v5, v4, v2        | node-tar crashes the process with an uncaught exception on a 4-byte zstd magic h |
| tar                                     | high     | GHSA-ph3c-p786-j4rp | v2                | node-tar: Non-finite PAX size (Infinity) bypasses validation, causing extraction |
| tar                                     | high     | GHSA-xm6h-2993-3ch9 | v5, v4, v2        | node-tar PathReservations.getDirs() quadratic memory amplification via unbounded |
| tar                                     | high     | GHSA-9hmx-4f52-v64x | v5, v4, v2        | node-tar: Decompression within the ratio limit is buffered in memory without bac |
| tar                                     | high     | GHSA-5qxq-cgm8-6j7r | v5, v4, v2        | node-tar async extract: deep symlink linkpath reaches quadratic getDirs, causing |
| tar                                     | high     | GHSA-343g-5v7x-x325 | v5, v4, v2        | node-tar: Uncapped linkpath drives quadratic getDirs in async path reservation c |
| tar                                     | high     | GHSA-9239-v992-p74f | v5, v4, v2        | node-tar: Denial of service via unbounded memory allocation bypassing maxDecompr |
| tar                                     | high     | CVE-2026-140252     | v3                | node-tar UnpackSync never completes sync-stream extraction after any failing ent |
| tar                                     | high     | CVE-2026-140245     | v3                | node-tar: Symlink linkpath containment bypass via entry paths ending in '/.'     |
| tar                                     | high     | CVE-2026-140248     | v3                | node-tar: Nested symlink target can escape node-tar extraction root              |
| tar                                     | high     | CVE-2026-140249     | v3                | node-tar: Symlink target escapes the extraction directory through an in-archive  |
| tar                                     | high     | CVE-2026-140250     | v3                | node-tar: Symlink containment bypass via chained symlinks lets tar.x() create li |
| tar                                     | high     | CVE-2026-140251     | v3                | node-tar async extraction deadlocks permanently when an entry's linkpath is a hi |
| tar                                     | high     | CVE-2026-140235     | v3                | node-tar parses PAX extended headers by newline-splitting instead of length-deli |
| tar                                     | high     | CVE-2026-140241     | v3                | node-tar crashes the process with an uncaught exception on a 4-byte zstd magic h |
| tar                                     | high     | CVE-2026-140242     | v3                | node-tar: Non-finite PAX size (Infinity) bypasses validation, causing extraction |
| undici                                  | high     | GHSA-rfgv-xxqx-mfg5 | v2                | undici vulnerable to Denial of Service via unrequested WebSocket subprotocol     |
| undici                                  | high     | GHSA-w293-vg96-wgc3 | v2                | undici vulnerable to TLS certificate validation bypass via dropped connect optio |
| undici                                  | high     | GHSA-xjj6-f33q-929c | v2                | undici vulnerable to Denial of Service via unhandled error on excessive content- |
| undici                                  | high     | GHSA-4w7w-5xrc-9h26 | v2                | undici vulnerable to cache poisoning and cross-user disclosure via cross-origin  |
| undici                                  | high     | GHSA-2m5v-pch6-74hx | v2                | undici vulnerable to TLS certificate validation bypass via dropped tls options i |
| undici                                  | high     | GHSA-qrxm-fqhp-jwvm | v2                | undici vulnerable to Denial of Service via TLS 1.2 certificate-changing renegoti |
| vite                                    | high     | CVE-2026-112942     | v1                | launch-editor: `fs.existsSync()` existence check can be bypassed on Windows      |
| vite                                    | high     | GHSA-587h-7wmj-h5pm | v2                | launch-editor: `fs.existsSync()` existence check can be bypassed on Windows      |
| webpack-dev-middleware                  | high     | GHSA-g84c-rxfj-3j2c | v2                | webpack-dev-middleware vulnerable to Path Traversal via non-slash-terminated pub |
| websocket-driver                        | high     | GHSA-c4gv-fww2-jp3r | v2                | websocket-driver: Denial of service triggered by malformed Sec-WebSocket-Key1 he |
| websocket-driver                        | high     | GHSA-9g4r-f5gq-qjrr | v2                | websocket-driver: Denial of service triggered by client sending a single pong fr |
| websocket-driver                        | high     | GHSA-7487-9gcw-9w8w | v2                | websocket-driver: Memory exhaustion triggered by buffering of zero-length fragme |
| websocket-driver                        | high     | GHSA-v674-7268-hvqh | v2                | websocket-driver: Memory exhaustion triggered by buffering of data received afte |
| websocket-driver                        | high     | GHSA-j7r2-xppq-m353 | v2                | websocket-driver: Memory exhaustion triggered by small fragment frames holding l |
| websocket-driver                        | high     | GHSA-mxfr-rg9v-vp3c | v2                | websocket-driver: Server crash triggered by client sending message data in the s |
| websocket-driver                        | high     | GHSA-pgmr-8h6h-x8vv | v2                | websocket-driver: Memory exhaustion triggered by client continuing to send messa |
| websocket-driver                        | high     | CVE-2026-140003     | v3                | websocket-driver: Denial of service triggered by malformed Sec-WebSocket-Key1 he |
| websocket-driver                        | high     | CVE-2026-140005     | v3                | websocket-driver: Denial of service triggered by client sending a single pong fr |
| websocket-driver                        | high     | CVE-2026-140001     | v3                | websocket-driver: Memory exhaustion triggered by buffering of zero-length fragme |
| websocket-driver                        | high     | CVE-2026-140002     | v3                | websocket-driver: Memory exhaustion triggered by buffering of data received afte |
| websocket-driver                        | high     | CVE-2026-140000     | v3                | websocket-driver: Memory exhaustion triggered by small fragment frames holding l |
| websocket-driver                        | high     | CVE-2026-144303     | v3                | websocket-driver: Server crash triggered by client sending message data in the s |
| websocket-driver                        | high     | CVE-2026-144302     | v3                | websocket-driver: Memory exhaustion triggered by client continuing to send messa |
| ws                                      | high     | CVE-2026-162253     | v3, v1            | ws: Memory exhaustion DoS via retained backing buffers                           |
| ws                                      | high     | CVE-2026-162252     | v3, v1            | ws: DoS via uncaught TypeError when parsing WebSocket frames                     |
| ws                                      | high     | CVE-2026-162250     | v3, v1            | ws: DoS via unaborted decompression after payload limit exceeded                 |
| ws                                      | high     | CVE-2026-162251     | v3, v1            | ws: DoS via event loop blocking when parsing WebSocket frames                    |
| ws                                      | high     | GHSA-rx28-c24h-x234 | v5, v4, v2        | ws: Memory exhaustion DoS via retained backing buffers                           |
| ws                                      | high     | GHSA-w7p6-25gg-jppr | v5, v4, v2        | ws: DoS via uncaught TypeError when parsing WebSocket frames                     |
| ws                                      | high     | GHSA-8862-65x6-997w | v5, v4, v2        | ws: DoS via unaborted decompression after payload limit exceeded                 |
| ws                                      | high     | GHSA-25qv-j4h4-x525 | v5, v4, v2        | ws: DoS via event loop blocking when parsing WebSocket frames                    |
| zod                                     | high     | CVE-2023-54404      | v3, v1            | Zod can exhaust memory while validating oversized constrained collections        |
| @angular/common                         | moderate | CVE-2026-88059      | v3, v1            | Angular: Information Leak via `HttpTransferCache` Bypass When Using `withRequest |
| @angular/common                         | moderate | CVE-2026-111753     | v3, v1            | @angular/common: XSRF Token Leakage via URL Parsing Discrepancy in Angular HTTP  |
| @angular/compiler                       | moderate | CVE-2026-54265      | v3, v1            | @angular/compiler: Two-Way Property Binding Sanitization Bypass (XSS)            |
| @angular/compiler                       | moderate | CVE-2026-50557      | v1                | Angular: Template and Attribute Namespace Sanitization Bypass (XSS)              |
| @angular/compiler                       | moderate | CVE-2026-88057      | v3, v1            | Angular: Sanitization bypass via directive host bindings on concrete host elemen |
| @angular/core                           | moderate | CVE-2026-50557      | v1                | Angular: Template and Attribute Namespace Sanitization Bypass (XSS)              |
| @angular/core                           | moderate | CVE-2026-52725      | v1                | @angular/core: Angular Template and Dynamic Component Namespace Bypass leading t |
| @angular/core                           | moderate | CVE-2026-88057      | v3, v1            | Angular: Sanitization bypass via directive host bindings on concrete host elemen |
| @isaacs/nonrecursive-glob-match         | moderate | CVE-2026-162208     | v1                | minimatch: DFA cache eviction bypass causes excessive memory retention in minima |
| @isaacs/nonrecursive-glob-match         | moderate | GHSA-69rp-mmxg-f33g | v5, v4, v2        | minimatch: DFA cache eviction bypass causes excessive memory retention in minima |
| @opentelemetry/core                     | moderate | CVE-2026-54285      | v1                | OpenTelemetry Core: Unbounded memory allocation in W3C Baggage propagation       |
| @opentelemetry/instrumentation-knex     | moderate | CVE-2026-104872     | v1                | Multiple @opentelemetry/instrumentation-* packages expose database username via  |
| @opentelemetry/instrumentation-mongoose | moderate | CVE-2026-104872     | v1                | Multiple @opentelemetry/instrumentation-* packages expose database username via  |
| @opentelemetry/instrumentation-mysql    | moderate | CVE-2026-104872     | v1                | Multiple @opentelemetry/instrumentation-* packages expose database username via  |
| @opentelemetry/instrumentation-mysql2   | moderate | CVE-2026-104872     | v1                | Multiple @opentelemetry/instrumentation-* packages expose database username via  |
| @opentelemetry/instrumentation-pg       | moderate | CVE-2026-104872     | v1                | Multiple @opentelemetry/instrumentation-* packages expose database username via  |
| @opentelemetry/instrumentation-tedious  | moderate | CVE-2026-104872     | v1                | Multiple @opentelemetry/instrumentation-* packages expose database username via  |
| @sigstore/core                          | moderate | CVE-2026-48758      | v1                | @sigstore/core has DSSE payloadType type-binding failure                         |
| axios                                   | moderate | GHSA-26pv-57r2-4g6r | v5, v4, v2        | Axios: allowAbsoluteUrls bypass can redirect requests from a slash-only baseURL  |
| axios                                   | moderate | CVE-2026-101908     | v3                | Axios: Prototype pollution gadget in fetch adapter can alter outbound requests   |
| axios                                   | moderate | CVE-2026-101902     | v3                | Axios: Prototype-Pollution Gadget in the Default Instance Allows Inherited Objec |
| axios                                   | moderate | CVE-2026-101904     | v3                | Axios: Header Injection via Inherited headers After Minimal Interceptor          |
| axios                                   | moderate | CVE-2026-101900     | v3                | Axios: Fetch Adapter Header Injection via Inherited FormData getHeaders          |
| axios                                   | moderate | CVE-2026-101899     | v3                | Axios: CIDR-form NO_PROXY entries are ignored, causing proxy exclusion bypass fo |
| axios                                   | moderate | CVE-2026-144616     | v3                | Axios: allowAbsoluteUrls bypass can redirect requests from a slash-only baseURL  |
| basic-ftp                               | moderate | GHSA-5pm8-86m8-9m6r | v5, v4, v2        | basic-ftp: Uncaught TypeError in MLSD directory-listing parser via **proto** fac |
| basic-ftp                               | moderate | GHSA-r4jh-29pc-gfqr | v5, v4, v2        | basic-ftp: Uncaught exception crashes the Node.js process when a password (or re |
| basic-ftp                               | moderate | CVE-2026-126345     | v3                | basic-ftp: Uncaught TypeError in MLSD directory-listing parser via **proto** fac |
| basic-ftp                               | moderate | CVE-2026-126346     | v3                | basic-ftp: Uncaught exception crashes the Node.js process when a password (or re |
| brace-expansion                         | moderate | CVE-2026-102277     | v3                | brace-expansion: Quadratic-time expansion of the `{a},b}` rewrite causes CPU den |
| css-what                                | moderate | CVE-2026-141401     | v3, v1            | css-what accepts and re-emits raw CSS structural delimiters in selectors (scope- |
| css-what                                | moderate | CVE-2026-141400     | v3, v1            | css-what: Deeply nested selectors overflow the parser call stack                 |
| css-what                                | moderate | CVE-2026-141399     | v3, v1            | css-what: Serializing deeply nested selector ASTs exhausts the call stack        |
| css-what                                | moderate | GHSA-4x64-245j-54h4 | v5, v4, v2        | css-what accepts and re-emits raw CSS structural delimiters in selectors (scope- |
| css-what                                | moderate | GHSA-2xp8-p559-r942 | v5, v4, v2        | css-what: Deeply nested selectors overflow the parser call stack                 |
| css-what                                | moderate | GHSA-9j36-46c5-8qff | v5, v4, v2        | css-what: Serializing deeply nested selector ASTs exhausts the call stack        |
| decode-uri-component                    | moderate | CVE-2026-45822      | v3, v1            | decode-uri-component: Denial of service via exponential decoding of malformed pe |
| decode-uri-component                    | moderate | GHSA-vcc3-ghjq-m6fr | v2                | decode-uri-component: Denial of service via exponential decoding of malformed pe |
| domutils                                | moderate | CVE-2026-145168     | v3, v1            | domutils: Deeply nested documents make find() and findAll() take quadratic time  |
| domutils                                | moderate | CVE-2026-145167     | v3, v1            | domutils: Deeply nested documents overflow the call stack during text extraction |
| domutils                                | moderate | CVE-2026-145166     | v3, v1            | domutils: Deeply nested documents overflow the call stack in findOne(), existsOn |
| domutils                                | moderate | CVE-2026-145158     | v3, v1            | domutils: Comparing the positions of deeply nested nodes takes quadratic time    |
| domutils                                | moderate | GHSA-qx47-vpjg-465w | v5, v4, v2        | domutils: Deeply nested documents make find() and findAll() take quadratic time  |
| domutils                                | moderate | GHSA-f3vc-4w2g-4762 | v5, v4, v2        | domutils: Deeply nested documents overflow the call stack during text extraction |
| domutils                                | moderate | GHSA-5pwf-qwq7-cwxj | v5, v4, v2        | domutils: Deeply nested documents overflow the call stack in findOne(), existsOn |
| domutils                                | moderate | GHSA-pvqx-4ghw-x6gp | v5, v4, v2        | domutils: Comparing the positions of deeply nested nodes takes quadratic time    |
| ejs                                     | moderate | GHSA-ghr5-ch3p-vcr6 | v2                | ejs lacks certain pollution protection                                           |
| esbuild                                 | moderate | GHSA-67mh-4wv8-2f99 | v2                | esbuild enables any website to send any requests to the development server and r |
| file-type                               | moderate | GHSA-5v7r-6r5c-r473 | v5, v4            | file-type affected by infinite loop in ASF parser on malformed input with zero-s |
| glob                                    | moderate | CVE-2026-118773     | v3, v1            | Glob: AbortSignal cancellation bypass allows post-timeout filesystem traversal   |
| glob                                    | moderate | CVE-2026-137196     | v3, v1            | Glob : `ignore` patterns lack the braceExpandMax limit applied to `pattern`      |
| glob                                    | moderate | CVE-2026-162270     | v3, v1            | Glob: includeChildMatches:false ignore pattern built from unescaped directory na |
| glob                                    | moderate | GHSA-3g3m-2fjr-6pw4 | v5, v4, v2        | Glob: AbortSignal cancellation bypass allows post-timeout filesystem traversal   |
| glob                                    | moderate | GHSA-qxr8-q827-836c | v5, v4, v2        | Glob : `ignore` patterns lack the braceExpandMax limit applied to `pattern`      |
| glob                                    | moderate | GHSA-c2rc-mfgr-7g6v | v5, v4, v2        | Glob: Absolute `ignore` pattern silently bypassed when the `root` path contains  |
| glob                                    | moderate | GHSA-hp5p-9wvv-f553 | v5, v4, v2        | Glob: Incomplete fix for CVE-2026-144291 still drops absolute ignore in bundled  |
| glob                                    | moderate | GHSA-ph72-6qx5-m2gq | v5, v4, v2        | Glob: includeChildMatches:false ignore pattern built from unescaped directory na |
| http-proxy-middleware                   | moderate | GHSA-vp89-2qrg-8fwc | v2                | http-proxy-middleware smuggles a second request when fixRequestBody runs before  |
| http-proxy-middleware                   | moderate | CVE-2026-140103     | v3                | http-proxy-middleware smuggles a second request when fixRequestBody runs before  |
| i18next                                 | moderate | CVE-2026-63402      | v1                | i18next deepExtend recurses into inherited built-ins, allowing corruption of sha |
| js-yaml                                 | moderate | GHSA-mh29-5h37-fv8m | v2                | js-yaml has prototype pollution in merge (<<)                                    |
| js-yaml                                 | moderate | GHSA-h67p-54hq-rp68 | v2                | JS-YAML: Quadratic-complexity DoS in merge key handling via repeated aliases     |
| js-yaml                                 | moderate | CVE-2026-53550      | v3                | JS-YAML: Quadratic-complexity DoS in merge key handling via repeated aliases     |
| locutus                                 | moderate | CVE-2026-33994      | v3, v1            | Locutus Prototype Pollution due to incomplete fix for CVE-2026-25521             |
| locutus                                 | moderate | CVE-2026-33993      | v3, v1            | Locutus has Prototype Pollution via **proto** Key Injection in unserialize()     |
| locutus                                 | moderate | GHSA-vc8f-x9pp-wf5p | v2                | Locutus Prototype Pollution due to incomplete fix for CVE-2026-25521             |
| locutus                                 | moderate | GHSA-4mph-v827-f877 | v2                | Locutus has Prototype Pollution via **proto** Key Injection in unserialize()     |
| micromatch                              | moderate | CVE-2024-4067       | v3, v1            | Regular Expression Denial of Service (ReDoS) in micromatch                       |
| micromatch                              | moderate | GHSA-952p-6rrq-rcjv | v2                | Regular Expression Denial of Service (ReDoS) in micromatch                       |
| minimatch                               | moderate | CVE-2026-118764     | v3, v1            | minimatch has potential denial of service via globparts amplification            |
| minimatch                               | moderate | CVE-2026-140006     | v3, v1            | minimatch: minimatch.escape() output matches more or less than the literal input |
| minimatch                               | moderate | CVE-2026-162207     | v1                | minimatch: Superlinear Compile-Time CPU DoS in mergeRows via Repeated #mergeKeys |
| minimatch                               | moderate | CVE-2026-162208     | v1                | minimatch: DFA cache eviction bypass causes excessive memory retention in minima |
| minimatch                               | moderate | CVE-2026-162209     | v1                | minimatch cache weight ignores optimizationLevel:2 row expansion, retaining abou |
| minimatch                               | moderate | GHSA-g3hv-75wg-m249 | v5, v4, v2        | minimatch has potential denial of service via globparts amplification            |
| minimatch                               | moderate | GHSA-c859-jr93-m5j4 | v5, v4, v2        | minimatch: minimatch.escape() output matches more or less than the literal input |
| minimatch                               | moderate | GHSA-p9q2-3w37-w9wr | v5, v4, v2        | minimatch: Superlinear Compile-Time CPU DoS in mergeRows via Repeated #mergeKeys |
| minimatch                               | moderate | GHSA-69rp-mmxg-f33g | v5, v4, v2        | minimatch: DFA cache eviction bypass causes excessive memory retention in minima |
| minimatch                               | moderate | GHSA-x3pc-7mcg-p4r2 | v5, v4, v2        | minimatch cache weight ignores optimizationLevel:2 row expansion, retaining abou |
| node-forge                              | moderate | GHSA-v27q-xm59-5w47 | v2                | Forge: Certificates can be issued for a different name if a name has characters  |
| node-forge                              | moderate | GHSA-j9p8-jr9h-jf4f | v2                | Forge: Restrictions of an issuer in the CA store are not enforced by verifyCerti |
| node-forge                              | moderate | GHSA-c2f4-jhh5-6jxf | v2                | Forge: Prototype pollution in forge.form.serialize() via form field names        |
| node-forge                              | moderate | GHSA-7748-3pxh-4r6r | v2                | Forge: TLS crash on resuming a session whose handshake did not complete          |
| node-forge                              | moderate | GHSA-mvv2-m5qf-cfcc | v2                | Forge: TLS client crash on a TLS 1.1 record shorter than the explicit IV         |
| node-forge                              | moderate | GHSA-x728-49rf-gm68 | v2                | Forge: AES-GCM accepts an empty IV and reads unsupported IV types as empty       |
| node-forge                              | moderate | GHSA-fx9c-v7fv-x2gr | v2                | Forge: X.509 name constraints bypass via directoryName string types              |
| node-forge                              | moderate | GHSA-gf9w-p28v-g2cc | v2                | Forge: PKCS#12 and X.509 authentication bypass via ASN.1 BMPString values accept |
| node-forge                              | moderate | GHSA-w9q8-q27m-pgqx | v2                | Forge: TLS client certificate requirement bypass via session resumption          |
| npm-check-updates                       | moderate | CVE-2026-73035      | v3, v1            | npm-check-updates terminal escape sequence injection via unsanitized package and |
| nx                                      | moderate | CVE-2026-54753      | v1                | `nx graph` dev server permissive CORS policy                                     |
| nx                                      | moderate | CVE-2026-104853     | v1                | Nx: Path traversal in nx migrate package-migrations extraction                   |
| postcss                                 | moderate | GHSA-qx2v-qp2m-jg93 | v5, v4, v2        | PostCSS has XSS via Unescaped </style> in its CSS Stringify Output               |
| postcss                                 | moderate | GHSA-fxqj-rqcc-2cmp | v5, v4, v2        | PostCSS: incomplete fix of GHSA-6g55-p6wh-862q — attacker-controlled sourceMappi |
| postcss                                 | moderate | CVE-2026-41305      | v3                | PostCSS has XSS via Unescaped </style> in its CSS Stringify Output               |
| postcss                                 | moderate | CVE-2026-69153      | v3                | PostCSS: incomplete fix of GHSA-6g55-p6wh-862q — attacker-controlled sourceMappi |
| react-router                            | moderate | CVE-2026-53669      | v1                | React Router: Open redirect via backslash in <Link> and useNavigate (CVE-2025-68 |
| react-router                            | moderate | CVE-2026-53666      | v1                | React Router: Arbitrary Constructor Injection via deserializeErrors() in React R |
| react-router                            | moderate | CVE-2026-139997     | v1                | React Router: Open redirect via tab character in redirect() paths — bypass of th |
| serialize-javascript                    | moderate | GHSA-qj8w-gfj5-8c6v | v5, v4, v2        | Serialize JavaScript has CPU Exhaustion Denial of Service via crafted array-like |
| serialize-javascript                    | moderate | GHSA-76p7-773f-r4q5 | v2                | Cross-site Scripting (XSS) in serialize-javascript                               |
| serialize-javascript                    | moderate | CVE-2026-34043      | v3                | Serialize JavaScript has CPU Exhaustion Denial of Service via crafted array-like |
| seroval                                 | moderate | CVE-2026-116582     | v3                | Seroval: Script injection through RegExp sources in serialized output            |
| smol-toml                               | moderate | GHSA-r4xh-jqrq-34v2 | v3                | smol-toml: Quadratic-time parse() from parseKey rescanning to end of document on |
| tar                                     | moderate | CVE-2026-53655      | v3, v1            | node-tar applies PAX size override to intermediary GNU long-name/long-link heade |
| tar                                     | moderate | CVE-2026-59871      | v3, v1            | node-tar: Process crash via PAX numeric path type confusion                      |
| tar                                     | moderate | CVE-2026-59875      | v3, v1            | node-tar: Uncaught Exception DoS via NUL byte in PAX path/linkpath records       |
| tar                                     | moderate | CVE-2026-162101     | v3, v1            | node-tar: Oversized PAX header is silently ignored, causing a parser differentia |
| tar                                     | moderate | CVE-2026-162102     | v3, v1            | node-tar: After a header the parser refuses, its body is read as headers and its |
| tar                                     | moderate | CVE-2026-162097     | v3, v1            | node-tar ignores the ustar path prefix when the version field isn't '00', unlike |
| tar                                     | moderate | CVE-2026-162099     | v3, v1            | node-tar prefers a PAX path over a preceding GNU long name, unlike Python tarfil |
| tar                                     | moderate | CVE-2026-162100     | v3, v1            | node-tar: Trailing-slash regular-file header coerced to Directory discards nativ |
| tar                                     | moderate | CVE-2026-161993     | v3, v1            | node-tar: Archive paths of repeated `c:` roots cost quadratic CPU on extraction  |
| tar                                     | moderate | GHSA-p96f-8xj2-g85p | v5, v4, v2        | node-tar: ReadEntry pending PAX size reapplication permits metadata-body file sm |
| tar                                     | moderate | GHSA-5vw7-xqq4-x9hg | v5, v4, v2        | node-tar: Quadratic splitPrefix() on header re-encode (delete / create @archive) |
| tar                                     | moderate | GHSA-5mp5-f8vr-fwgg | v5, v4, v2        | node-tar: Oversized PAX header is silently ignored, causing a parser differentia |
| tar                                     | moderate | GHSA-qm2x-gh7j-rqqf | v5, v4, v2        | node-tar: After a header the parser refuses, its body is read as headers and its |
| tar                                     | moderate | GHSA-8282-h5g3-523j | v5, v4, v2        | node-tar ignores the ustar path prefix when the version field isn't '00', unlike |
| tar                                     | moderate | GHSA-844h-fxvq-x544 | v5, v4, v2        | node-tar prefers a PAX path over a preceding GNU long name, unlike Python tarfil |
| tar                                     | moderate | GHSA-p4w4-63wp-74wq | v5, v4, v2        | node-tar: Trailing-slash regular-file header coerced to Directory discards nativ |
| tar                                     | moderate | GHSA-fv35-hr65-fh5c | v5, v4, v2        | node-tar: Archive paths of repeated `c:` roots cost quadratic CPU on extraction  |
| tar                                     | moderate | CVE-2026-140237     | v3                | node-tar: ReadEntry pending PAX size reapplication permits metadata-body file sm |
| tar                                     | moderate | CVE-2026-162093     | v3                | node-tar: Quadratic splitPrefix() on header re-encode (delete / create @archive) |
| terser                                  | moderate | CVE-2026-140012     | v3, v1            | Terser: Input sourcemap sourcesContent leaks, revealing input source code        |
| terser                                  | moderate | GHSA-6jpm-p5cq-9q44 | v2                | Terser: Input sourcemap sourcesContent leaks, revealing input source code        |
| ua-parser-js                            | moderate | GHSA-xmcr-vgrj-vxj8 | v5, v4, v2        | UAParser.js: Polynomial ReDoS (Regular-Expression Denial-of-Service) in Naver an |
| undici                                  | moderate | GHSA-3wwx-pv8p-q78v | v2                | undici vulnerable to Denial of Service via unhandled error in WebSocket permessa |
| undici                                  | moderate | GHSA-pmjh-fq2x-6v4x | v2                | undici vulnerable to Denial of Service via orphaned RetryHandler response body   |
| undici                                  | moderate | GHSA-3xpg-4rpp-hhhm | v2                | undici vulnerable to Denial of Service via unbounded decompression of compressed |
| undici                                  | moderate | GHSA-2jfj-6hjv-fm6j | v2                | undici vulnerable to cross-user cookie disclosure via Set-Cookie caching in shar |
| undici                                  | moderate | GHSA-rx4f-c7p8-82vq | v2                | undici vulnerable to Denial of Service via WebSocketStream unclean close         |
| undici                                  | moderate | GHSA-4qv8-2p9j-2685 | v2                | undici vulnerable to Denial of Service via unbounded memory in the EventSource p |
| undici                                  | moderate | GHSA-f72v-6w45-q472 | v2                | undici vulnerable to Subresource Integrity bypass via non-lowercase algorithm to |
| undici                                  | moderate | GHSA-9fm3-97px-rjf6 | v2                | undici WebSocket client vulnerable to Denial of Service via unbounded automatic  |
| undici                                  | moderate | GHSA-55wc-3pg8-jfw6 | v2                | undici vulnerable to Denial of Service via unhandled exception in the decompress |
| uuid                                    | moderate | GHSA-w5hq-g745-h8pq | v2                | uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided               |
| uuid                                    | moderate | CVE-2026-41907      | v3                | uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided               |
| vite                                    | moderate | CVE-2026-39365      | v1                | Vite Vulnerable to Path Traversal in Optimized Deps `.map` Handling              |
| vite                                    | moderate | CVE-2026-53632      | v1                | launch-editor: NTLMv2 hash disclosure via UNC path handling on Windows           |
| vite                                    | moderate | CVE-2026-112943     | v1                | launch-editor: escapeCmdArgs() omits % escaping on Windows                       |
| vite                                    | moderate | CVE-2026-112944     | v1                | launch-editor: Editor CLI flag misinterpretation causing arbitrary command execu |
| vite                                    | moderate | CVE-2026-112946     | v1                | Vite: Files outside `server.fs.allow` could be served when project paths match s |
| vite                                    | moderate | CVE-2026-53571      | v1                | vite: `server.fs.deny` bypass on Windows alternate paths                         |
| vite                                    | moderate | GHSA-4w7w-66w2-5vf9 | v2                | Vite Vulnerable to Path Traversal in Optimized Deps `.map` Handling              |
| vite                                    | moderate | GHSA-v6wh-96g9-6wx3 | v2                | launch-editor: NTLMv2 hash disclosure via UNC path handling on Windows           |
| vite                                    | moderate | GHSA-698v-4r3x-3vcv | v2                | launch-editor: escapeCmdArgs() omits % escaping on Windows                       |
| vite                                    | moderate | GHSA-r825-w8mm-5pxw | v2                | launch-editor: Editor CLI flag misinterpretation causing arbitrary command execu |
| vite                                    | moderate | GHSA-rq7h-c2jc-7f22 | v2                | Vite: Files outside `server.fs.allow` could be served when project paths match s |
| vite                                    | moderate | GHSA-fx2h-pf6j-xcff | v2                | vite: `server.fs.deny` bypass on Windows alternate paths                         |
| webpack                                 | moderate | GHSA-4vvj-4cpr-p986 | v2                | Webpack's AutoPublicPathRuntimeModule has a DOM Clobbering Gadget that leads to  |
| webpack-dev-server                      | moderate | GHSA-9jgg-88mc-972h | v2                | webpack-dev-server users' source code may be stolen when they access a malicious |
| webpack-dev-server                      | moderate | GHSA-4v9v-hfq4-rm2v | v2                | webpack-dev-server users' source code may be stolen when they access a malicious |
| webpack-dev-server                      | moderate | GHSA-79cf-xcqc-c78w | v2                | webpack-dev-server vulnerable to cross-origin source code exposure on non-HTTPS  |
| webpack-dev-server                      | moderate | GHSA-mx8g-39q3-5c79 | v2                | webpack-dev-server vulnerable to HMR WebSocket interception via permissive user  |
| webpack-dev-server                      | moderate | GHSA-f5vj-f2hx-8m93 | v2                | webpack-dev-server vulnerable to cross-site request forgery via internal develop |
| webpack-dev-server                      | moderate | GHSA-m28w-2pqf-7qgj | v2                | webpack-dev-server vulnerable to denial of service via a malformed Host or Origi |
| @babel/core                             | low      | CVE-2026-49356      | v3, v1            | @babel/core: Arbitrary File Read via sourceMappingURL Comment                    |
| @babel/core                             | low      | GHSA-4x5r-pxfx-6jf8 | v2                | @babel/core: Arbitrary File Read via sourceMappingURL Comment                    |
| @tootallnate/once                       | low      | CVE-2026-3449       | v3, v1            | @tootallnate/once vulnerable to Incorrect Control Flow Scoping                   |
| @tootallnate/once                       | low      | GHSA-vpq2-c234-7xj6 | v2                | @tootallnate/once vulnerable to Incorrect Control Flow Scoping                   |
| diff                                    | low      | GHSA-73rr-hh4g-fpgx | v5, v4, v2        | jsdiff has a Denial of Service vulnerability in parsePatch and applyPatch        |
| diff                                    | low      | CVE-2026-24001      | v3                | jsdiff has a Denial of Service vulnerability in parsePatch and applyPatch        |
| glob                                    | low      | CVE-2026-162268     | v3, v1            | Glob: Bypass of childrenIgnored() in GlobWalker.#step() and Processor.processPat |
| glob                                    | low      | GHSA-w4g8-mp59-hhc3 | v5, v4, v2        | Glob: Bypass of childrenIgnored() in GlobWalker.#step() and Processor.processPat |
| hono                                    | low      | GHSA-fchq-xxfc-3c5m | v2                | Hono: AWS Lambda adapters put the `Host` header into the request URL without a c |
| minimatch                               | low      | CVE-2026-162211     | v1                | minimatch: Cache poisoning via `optionsKey()`: `JSON.stringify` maps `null`, `Na |
| minimatch                               | low      | CVE-2026-162249     | v1                | minimatch: Cache poisoning through `defaults()`: `optionsKey()`'s JSON key omits |
| minimatch                               | low      | GHSA-49wm-jrhm-7jr8 | v5, v4, v2        | minimatch: Cache poisoning via `optionsKey()`: `JSON.stringify` maps `null`, `Na |
| minimatch                               | low      | GHSA-2mvf-44v5-7m6v | v5, v4, v2        | minimatch: Cache poisoning through `defaults()`: `optionsKey()`'s JSON key omits |
| node-forge                              | low      | GHSA-4f24-j528-49r3 | v2                | Forge: Certificates can be changed without invalidating their signature through  |
| node-forge                              | low      | GHSA-8vcw-c7rf-mfwq | v2                | Forge: X.509 name constraints are not applied to SmtpUTF8Mailbox names           |
| node-forge                              | low      | GHSA-cr65-7wx4-q5vw | v2                | Forge: X.509 name constraints bypass via multi-valued RDNs in directory names    |
| node-forge                              | low      | GHSA-ch2x-r546-f75q | v2                | Forge: Denial of service in RSA key generation with an even public exponent or a |
| node-forge                              | low      | GHSA-c8g7-6j84-27x3 | v2                | Forge: ASN.1 OID arcs not validated as decimal numbers in asn1.oidToDer          |
| node-forge                              | low      | GHSA-2j99-9xr9-8qvj | v2                | Forge: Incomplete PKCS#7 padding validation in RC2 decryption                    |
| node-forge                              | low      | GHSA-2c5r-wgj8-9fr5 | v2                | Forge: pem.decode() reads a different PEM message than other parsers             |
| serialize-javascript                    | low      | GHSA-m5mm-p8h7-m29v | v5, v4, v2        | Serialize JavaScript: Cross-site scripting (XSS) via unescaped </script at the e |
| serialize-javascript                    | low      | CVE-2026-115897     | v3                | Serialize JavaScript: Cross-site scripting (XSS) via unescaped </script at the e |
| tar                                     | low      | CVE-2026-162095     | v3, v1            | node-tar does not consume GNU oldgnu sparse (typeflag 'S') continuation blocks,  |
| tar                                     | low      | CVE-2026-162094     | v3, v1            | node-tar: PAX record key with leading whitespace is honored by GNU tar but ignor |
| tar                                     | low      | CVE-2026-162021     | v3, v1            | node-tar: A header with a checksum of 8 digits fails, so the parser reads the bo |
| tar                                     | low      | CVE-2026-161970     | v3, v1            | node-tar: Windows Drive Root Bypasses preservePaths False in PackBase.#finish()  |
| tar                                     | low      | GHSA-hjrx-998g-jwmr | v5, v4, v2        | node-tar does not consume GNU oldgnu sparse (typeflag 'S') continuation blocks,  |
| tar                                     | low      | GHSA-9pfw-68pj-348w | v5, v4, v2        | node-tar: PAX record key with leading whitespace is honored by GNU tar but ignor |
| tar                                     | low      | GHSA-2h56-6pjq-xv8m | v5, v4, v2        | node-tar: A header with a checksum of 8 digits fails, so the parser reads the bo |
| tar                                     | low      | GHSA-q375-c72j-q2hj | v5, v4, v2        | node-tar: Windows Drive Root Bypasses preservePaths False in PackBase.#finish()  |
| undici                                  | low      | GHSA-r53p-7pc4-xj5r | v2                | undici vulnerable to downstream response splitting via retry interceptor         |
| undici                                  | low      | GHSA-2gqq-gqf2-x968 | v2                | undici vulnerable to response truncation via oversized chunked responses in the  |
| undici                                  | low      | GHSA-8436-99hf-9mmv | v2                | undici vulnerable to caching and replay of unsafe HTTP method responses          |
| vite                                    | low      | CVE-2026-112945     | v1                | Vite: Cross origin script execution through Vite custom middleware               |
| vite                                    | low      | GHSA-9jrq-w75r-8gcw | v2                | Vite: Cross origin script execution through Vite custom middleware               |
| webpack                                 | low      | GHSA-8fgc-7cc6-rx7x | v2                | webpack buildHttp: allowedUris allow-list bypass via URL userinfo (@) leading to |
| webpack                                 | low      | GHSA-38r7-794h-5758 | v2                | webpack buildHttp HttpUriPlugin allowedUris bypass via HTTP redirects → SSRF + c |
