# Performance-Gate für KoliBri — Design

Stand 02.01.2027 · Skizze auf `perf/phase2` · Skript: `scripts/perf-gate.mjs` (lokal smoke-getestet) · Workflow-Skizze: `.github/workflows/perf-gate.yml`

## Architektur

Das Gate misst **relativ, nie absolut**: der PR-Head und der Basis-Head (`release/5`) laufen im selben Runner, interleaved/rotierend, derselbe gemischt-Block (6 Typen × 150 Elemente) auf derselben Mess-Seite. Das Size-Gate (#11625) bleibt unberührt — byte-basiert und deterministisch.

## Unschärfen-Handling (die drei Mechanismen + eine Regel)

1. **Relativ-Vergleich**: Maschinen-Streuung des Runners kürzt sich im selben-Lauf-Vergleich heraus (Praxis: selbe-Lauf-Deltas stabil, Cross-Lauf-Vergleiche unbrauchbar).
2. **Kontrolldoppel als Umgebungssensor**: die Basis läuft doppelt (eigener Preview-Server). Abweichung der beiden Basis-Mediane > ±5 % → Urteil `inconclusive` (Exit 2), **kein fail** — max. 2 Versuche, danach PR-Kommentar „nicht bewertbar, lokal messen".
3. **Median + Streuspanne**: ≥ 6 gewertete Blöcke nach Warmup; ein Verstoß zählt nur, wenn der Kandidaten-Median **außerhalb der Basis-Streuspanne** liegt. Rauschen im Band wird nie zum Fehlalarm (im Smoke-Test: +3,3 % Median, aber im Band → PASS).
4. **Kalibrierung**: Start-Schwelle +3 % Regression / −2 % Improvement, bewusst als **Report-Kommentar** (nicht required). Nach 2–3 Wochen Trenddaten die reale Runner-Streuung aus den `perf-gate-result.json`-Artefakten ziehen und die Schwelle setzen; dann required schalten.

## Betrieb

- **Start**: label-gated (`perf-gate`-Label am PR) oder `workflow_dispatch` — kein automatischer Lauf auf jedem PR (Laufzeit ~15–25 min: zwei Builds + Messlauf).
- **Ergebnis**: **ein laufender PR-Kommentar je PR** (Marker `<!-- perf-gate -->`): jeder Lauf **editiert** den bestehenden Kommentar statt neu zu posten — Ampel, Tabelle und eine Lauf-Historie (letzte 5 Läufe, ältere fallen raus). Plus `perf-gate-result.json` als Artefakt/Step-Summary.
- **CI-Kompaktmodus**: 10 Runden/2 Warmup, nur gemischt-Szenario — die Protokoll-Regeln (Kontrolldoppel, Median, Rotation) bleiben unverändert.

## Runner-Optionen

| Option                          | Bewertung                                                                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| GitHub-hosted (ubuntu-latest)   | Start-Option: gratis; Unschärfen über die vier Mechanismen gehandhabt. Retries sind der Preis.                                                   |
| Self-hosted Pi/VM               | Stabiler, aber bei public Repos Sicherheitsrisiko: fork-PRs führen Code auf dem Runner aus — nur mit Container-Isolation oder ohne fork-Zutritt. |
| Gemietete VM + Container-Runner | Stabil + isoliert, Ops-Kosten. Phase-2-Option, falls hosted-Retries zu häufig werden.                                                            |

## Offene Punkte

1. **Mess-Seite für CI** (`build-perf-page.mjs`): das Gate-Skript erwartet ein Verzeichnis mit `kolibri-perf.html` (window.kolibriReady, `#stage`, gebaute Dist-Assets). Der lokale Smoke-Test nutzte die Prüfstand-Slots des fink-Repos als Vorlage — der CI-Bau dieser Seite ist als TODO im Workflow markiert (Vorlage: fink-Prüfstand, ~50 Zeilen).
2. **`dist`-Bau auf CI**: `stencil build --prod` je Head (~2–4 min × 2) — pnpm-Cache einsetzen.
3. **Kalibrierung**: die ±5 %-Kontroll- und ±3-%-Gate-Schwellen nach der Trendphase prüfen; bei häufigen inconclusive-Läufen (>10 %) Runner-Option diskutieren.
