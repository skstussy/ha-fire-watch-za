"""Synthesize the original Fire Watch ZA call in two encodings. No playback."""

from math import pi, sin
from pathlib import Path
from struct import pack

RATE = 48000
FILES = ("FireWatchZA.wav", "FireWatchZA-Android.wav")


def waveform():
    """Rising two-note call, short pause, falling answer. Three repeats."""
    block = [0.0] * int(2.25 * RATE)
    for start, length, base, glide in [
        (0.05, 0.24, 690, 64),
        (0.35, 0.31, 920, 72),
        (0.84, 0.24, 690, 64),
        (1.14, 0.31, 920, 72),
        (1.57, 0.45, 1100, -300),
    ]:
        for i in range(round(length * RATE)):
            t = i / RATE
            phase = 2 * pi * (base * t + glide * t * t / (2 * length))
            envelope = sin(pi / 2 * min(1, t / 0.012, (length - t) / 0.036)) ** 2
            carrier = (
                0.61 * sin(phase)
                + 0.18 * sin(2 * phase)
                + 0.09 * sin(3 * phase)
                + 0.06 * sin(phase * 1.5)
            )
            block[round(start * RATE) + i] = carrier * envelope * (0.91 + 0.09 * sin(2 * pi * 6 * t))
    return block * 3


def chunk(kind, raw):
    return kind + pack("<I", len(raw)) + raw


def encode(samples, ios):
    width = 4 if ios else 2
    fmt = pack("<HHIIHH", 3 if ios else 1, 1, RATE, RATE * width, width, width * 8)
    body = b"WAVE" + chunk(b"fmt ", fmt + (b"\0\0" if ios else b""))
    if ios:
        body += chunk(b"fact", pack("<I", len(samples)))
    values = samples if ios else [round(x * 32767) for x in samples]
    body += chunk(b"data", pack(f"<{len(samples)}{'f' if ios else 'h'}", *values))
    return chunk(b"RIFF", body)


if __name__ == "__main__":
    base = Path(__file__).resolve().parents[1] / "custom_components" / "ha_fire_watch_za" / "www"
    signal = waveform()
    for i, name in enumerate(FILES):
        (base / name).write_bytes(encode(signal, i == 0))
