#!/usr/bin/env python3
"""Generate the original demo audio used by Soundwave.

The tracks are simple, deterministic ambient sketches built from sine waves
and envelopes. They are released with this repository under the GNU GPL v3.0 or later.
Requires numpy and ffmpeg (ffmpeg is only used to compress the WAV to MP3).
"""
from __future__ import annotations

import math
import subprocess
import wave
from pathlib import Path

import numpy as np

RATE = 22050
DURATION = 36.0
OUT = Path(__file__).resolve().parent.parent / "assets" / "audio"
OUT.mkdir(parents=True, exist_ok=True)


def note(freq: float, t: np.ndarray, amp: float, harmonics=(1.0, 0.35, 0.16)) -> np.ndarray:
    signal = np.zeros_like(t)
    for index, weight in enumerate(harmonics, start=1):
        signal += weight * np.sin(2 * math.pi * freq * index * t)
    return amp * signal / sum(harmonics)


def chord(freqs, t, amp=0.12, harmonics=(1.0, 0.3)):
    return sum(note(freq, t, amp, harmonics) for freq in freqs)


def bell(freq: float, t: np.ndarray, start: float, amp: float = 0.08) -> np.ndarray:
    local = t - start
    env = np.where(local >= 0, np.exp(-local * 3.2) * np.minimum(local * 30, 1), 0)
    return amp * env * np.sin(2 * math.pi * freq * np.maximum(local, 0))


def fade(signal: np.ndarray, seconds: float = 1.8) -> np.ndarray:
    n = int(RATE * seconds)
    envelope = np.ones_like(signal)
    envelope[:n] = np.linspace(0, 1, n) ** 1.5
    envelope[-n:] = np.linspace(1, 0, n) ** 1.5
    return signal * envelope


def write_track(name: str, signal: np.ndarray) -> None:
    signal = signal / max(1e-9, np.max(np.abs(signal))) * 0.82
    pcm = (signal * 32767).astype(np.int16)
    wav_path = OUT / f"{name}.wav"
    mp3_path = OUT / f"{name}.mp3"
    with wave.open(str(wav_path), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(RATE)
        handle.writeframes(pcm.tobytes())
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-i", str(wav_path),
            "-codec:a", "libmp3lame", "-b:a", "128k", "-ar", str(RATE), str(mp3_path),
        ],
        check=True,
    )
    wav_path.unlink()
    print(f"wrote {mp3_path} ({mp3_path.stat().st_size / 1024:.0f} KB)")


def glass_harbor(t: np.ndarray) -> np.ndarray:
    # A minor 9 -> F major 7 -> C major 9 -> G 6
    progression = [
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 329.63],
        [130.81, 196.00, 246.94, 293.66],
        [196.00, 246.94, 293.66, 392.00],
    ]
    signal = np.zeros_like(t)
    for i, freqs in enumerate(progression):
        start = i * 9
        local = t - start
        mask = (local >= 0) & (local < 9.4)
        env = np.where(mask, np.minimum(local * 2.2, 1) * np.exp(-np.maximum(local - 7.2, 0) * 1.4), 0)
        signal += chord(freqs, t, 0.14, (1.0, 0.4, 0.18)) * env
        signal += note(freqs[0] / 2, t, 0.11, (1.0, 0.2)) * env
    for i, start in enumerate(np.arange(1.5, 34, 2.25)):
        freq = progression[i % 4][i % 4] * 2
        signal += bell(freq, t, float(start), 0.05)
    return fade(signal)


def night_transit(t: np.ndarray) -> np.ndarray:
    progression = [
        [110.00, 164.81, 220.00, 261.63],
        [98.00, 146.83, 196.00, 246.94],
        [87.31, 130.81, 174.61, 220.00],
        [110.00, 164.81, 220.00, 329.63],
    ]
    signal = np.zeros_like(t)
    for i, freqs in enumerate(progression):
        start = i * 9
        local = t - start
        mask = (local >= 0) & (local < 9.4)
        env = np.where(mask, np.minimum(local * 1.8, 1) * np.exp(-np.maximum(local - 7.5, 0) * 1.2), 0)
        signal += chord(freqs, t, 0.12, (1.0, 0.45, 0.2)) * env
        signal += note(freqs[0] / 2, t, 0.14, (1.0, 0.25)) * env
    pulse = (np.sin(2 * math.pi * 1.5 * t) > 0.85).astype(float)
    signal += pulse * 0.018 * np.sin(2 * math.pi * 55 * t)
    for i, start in enumerate(np.arange(0.8, 35, 1.5)):
        freq = progression[i % 4][2] * 2
        signal += bell(freq, t, float(start), 0.035)
    return fade(signal)


def paper_sun(t: np.ndarray) -> np.ndarray:
    progression = [
        [146.83, 220.00, 293.66, 369.99],
        [130.81, 196.00, 261.63, 329.63],
        [110.00, 164.81, 220.00, 293.66],
        [123.47, 185.00, 246.94, 329.63],
    ]
    signal = np.zeros_like(t)
    for i, freqs in enumerate(progression):
        start = i * 9
        local = t - start
        mask = (local >= 0) & (local < 9.6)
        env = np.where(mask, np.minimum(local * 1.5, 1) * np.exp(-np.maximum(local - 7.0, 0) * 1.1), 0)
        signal += chord(freqs, t, 0.13, (1.0, 0.32, 0.14)) * env
        signal += note(freqs[0] / 2, t, 0.09) * env
    for i, start in enumerate(np.arange(2.0, 34, 3.0)):
        freq = progression[(i + 1) % 4][1] * 2
        signal += bell(freq, t, float(start), 0.045)
    return fade(signal)


def main() -> int:
    t = np.arange(int(RATE * DURATION), dtype=np.float64) / RATE
    write_track("glass-harbor", glass_harbor(t))
    write_track("night-transit", night_transit(t))
    write_track("paper-sun", paper_sun(t))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
