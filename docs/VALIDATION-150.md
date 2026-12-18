# Command Centre 9 validation

The reproducible workload in `python -m tools.performance path/to/v1.4.0-preview.html` compares the standalone preview from tag v1.4.0 (3fb09ea) and the new dashboard in one headless Edge process. Build each offline preview with `python -m tools.demo`. All inputs are fictional. The test blocks external map requests. It alternates order across three fresh contexts per version at 1280 × 920. Each trial creates 500 case records and 250,000 historical rows. Replay and refresh timings are medians of nine synchronous calls per trial, excluding network and asynchronous paint. Heap is sampled after forced collection before and after six fullscreen cycles, including the timed calls. Cold measures navigation to visible situation cards with a fresh context.

## Development run

Each group shows three measurements. Run order, CPU contention, browser caches and timer resolution can affect results. The 60-day workload was running concurrently.

| Metric | v1.4.0 | Command Centre 9 |
|---|---|---|
| Cold ms | 3994.7 / 677 / 731.3 | 629.3 / 680.8 / 736.7 |
| Replay ms | 107.2 / 93.6 / 122.1 | 106.4 / 110.6 / 120.1 |
| Refresh ms | 794.7 / 771.1 / 920.2 | 735.8 / 746.1 / 798.8 |
| JS heap before MiB | 36.16 / 36.16 / 36.16 | 36.24 / 36.24 / 36.24 |
| JS heap after MiB | 37.63 / 37.65 / 37.63 | 37.77 / 37.76 / 37.76 |

Median refresh time fell about 6%. Median replay took about 3% longer. The 20% improvement target remains open. These short runs cannot establish long-term memory stability. The fictional dashboard payload measured 240,555 vs 240,679 uncompressed UTF-8 bytes and 32,926 vs 32,973 gzip bytes with compact JSON. These are transfer size estimates. Actual HA WebSocket and network overhead depend on the installation.

## Additional gates

- Run `python -m tools.month --sixty` for 20 simultaneous properties with hourly samples, shorter outage tests and 59 simulated restarts. This uses an in-memory store and synthetic time.
- `tests/test_command9.py` covers routing, clock boundaries, revisions, PM2.5 validity, observation delays, evidence and storage. `tests/test_patch141.py` retains the reliability cases. The Core job also exercises archive preview on the actual Home Assistant storage helper.
- Chromium, Firefox and WebKit run dashboard scenarios including 320 to 2560 pixel widths, silent drill isolation, large text, keyboard focus, evidence playback and reduced motion. No physical phone delivery is exercised.
- Verify published versions separately on Home with phone alerts disabled. Keep installation details out of the public repository.
