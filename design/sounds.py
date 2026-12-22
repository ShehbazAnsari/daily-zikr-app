"""Bead sounds for the Tasbeeh tab, made from scratch (no recordings, no licences).

Each sound is a small struck object: a few resonant tones that die away at
their own speed, plus the tiny noise of the contact. Real beads never land
twice the same way, so every sound has three takes that take turns.
Run: python3 design/sounds.py
"""
import wave
import numpy as np

SR = 44100
OUT = "assets/sounds/"


def hit(n, at, modes, noise, rng, bright=1.0):
    """One contact at `at` ms: modes = [(Hz, decay ms, level)], noise = (level, decay ms)."""
    out = np.zeros(n)
    i = int(at * SR / 1000)
    t = np.arange(n - i) / SR
    for f, d, a in modes:
        f *= 1 + rng.uniform(-0.012, 0.012)
        out[i:] += a * bright * np.sin(2 * np.pi * f * t + rng.uniform(0, 0.6)) * np.exp(-t / (d / 1000))
    lvl, d = noise
    burst = rng.standard_normal(n - i) * np.exp(-t / (d / 1000)) * lvl
    out[i:] += np.diff(burst, prepend=0) * 0.7
    return out


def band(x, lo, hi):
    s = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    s[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(s, len(x))


def misbaha(rng, k):
    # The bead slides down its cord, then clacks on the one before it.
    n = int(0.17 * SR)
    t = np.arange(n) / SR
    land = 38 + 5 * k
    slide = band(rng.standard_normal(n), 1800, 6500)
    slide /= np.abs(slide).max()
    env = np.clip(t / (land / 1000), 0, 1) ** 1.6 * (t < land / 1000)
    tone = 1 + 0.03 * (k - 1)
    clack = [(980 * tone, 7, 0.5), (2450 * tone, 13, 0.9), (4180 * tone, 9, 0.55), (6900 * tone, 5, 0.3)]
    x = slide * env * 0.10
    x += hit(n, land, clack, (0.5, 1.2), rng)
    x += hit(n, land + 21 + 4 * k, clack, (0.25, 1.0), rng, 0.30)
    return x


def wood(rng, k):
    n = int(0.15 * SR)
    tone = 1 + 0.035 * (k - 1)
    return hit(n, 1, [(690 * tone, 24, 1.0), (1510 * tone, 14, 0.55), (2620 * tone, 8, 0.32), (4300 * tone, 4, 0.18)], (0.35, 1.5), rng)


def stone(rng, k):
    n = int(0.26 * SR)
    tone = 1 + 0.025 * (k - 1)
    m = [(2980 * tone, 42, 0.8), (4710 * tone, 32, 0.5), (7350 * tone, 20, 0.28), (1240 * tone, 9, 0.35)]
    return hit(n, 1, m, (0.3, 0.8), rng) + hit(n, 27 + 3 * k, m, (0.1, 0.8), rng, 0.22)


def water(rng, k):
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for at, f0, f1, a in ((0.002, 430, 1050, 1.0), (0.075 + 0.008 * k, 700, 1500, 0.28)):
        u = np.clip(t - at, 0, None)
        f = f0 + (f1 - f0) * (1 - np.exp(-u / 0.030))
        ph = 2 * np.pi * np.cumsum(f * (1 + 0.05 * (k - 1)) * (t >= at)) / SR
        out += a * np.sin(ph) * np.exp(-u / 0.034) * (1 - np.exp(-u / 0.0025)) * (t >= at)
    return out


# Peak levels chosen so all of them sound about as loud as the first two.
LEVEL = {"misbaha": 0.80, "wood": 0.62, "stone": 0.42, "water": 0.46}

if __name__ == "__main__":
    for make in (misbaha, wood, stone, water):
        for k in range(3):
            x = make(np.random.default_rng(33 + k), k)
            fade = int(0.012 * SR)
            x[-fade:] *= np.linspace(1, 0, fade)
            x = x / np.abs(x).max() * LEVEL[make.__name__]
            with wave.open(f"{OUT}{make.__name__}{k + 1}.wav", "wb") as w:
                w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
                w.writeframes((x * 32767).astype("<i2").tobytes())
