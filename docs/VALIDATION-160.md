# Command Centre 10 validation

The synthetic browser suite checks mobile through wall layouts at 320, 390, 768, 1366 and 2560 px, access restrictions, connectivity loss, live tiles during history, peak status and simultaneous outages. Existing fullscreen checks include 740 × 360 landscape. The Core test uses an isolated configuration entry and a fictional binary alarm. No physical alarm, gas, smoke source or real phone is used.

## Performance

Run `python -m tools.performance path/to/v1.5.0-preview.html` on Windows with Edge and a preview built from tag v1.5.0. The test blocks external map requests. It uses 500 cases and 250,000 fictional observations, alternating version order across three fresh contexts each. Each trial takes nine synchronous steps and refreshes, then runs six fullscreen cycles. A separate measurement waits for two animation frames after rendering. This is a browser paint estimate, not a screen measurement.

| Median of three development trials | v1.5.0 | v1.6.0 development |
|---|---:|---:|
| Cold to visible cards, ms | 1441.6 | 981.6 |
| Replay step, ms | 180.1 | 194.7 |
| Refresh, ms | 1113.6 | 404.2 |
| Refresh plus two frames, ms | 1445.0 | 532.9 |
| Collected heap before / after, MiB | 36.24 / 37.78 | 36.40 / 38.05 |

The median synchronous refresh was 63.7% faster than v1.5.0. The replay step was 8.1% slower. This run was concurrent with other tests. The subsequent shared late-receipt cache and redraw changes are excluded. Machine load, browser and database sizes affect these results. No guaranteed speedup on a phone is implied.

## Endurance and release gates

Run `python tools/month.py --sixty` for 1,680 simulated ticks with 20 locations, 59 restarts, 120 interrupted provider ticks and detector transitions on an in-memory store. This uses accelerated time. It cannot establish physical detector response, real-time stability, message receipt or emergency readiness. GitHub Actions runs lint and formatting, the Python and browser suites, packaging, Home Assistant Core setup, HACS and hassfest on each push.
