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


def heart(rng, k):
    # Lub-dub. A phone cannot play a real heart's deep notes, so its body is a little higher and warm.
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    tone = 1 + 0.03 * (k - 1)
    out = np.zeros(n)
    for at, f0, f1, d, a in ((0.002, 350, 214, 0.055, 1.0), (0.150 + 0.004 * k, 420, 262, 0.040, 0.62)):
        u = np.clip(t - at, 0, None)
        f = (f1 + (f0 - f1) * np.exp(-u / 0.022)) * tone
        ph = 2 * np.pi * np.cumsum(f * (t >= at)) / SR
        env = np.exp(-u / d) * (1 - np.exp(-u / 0.004)) * (t >= at)
        out += a * env * (np.sin(ph) + 0.50 * np.sin(2 * ph + 0.4) + 0.20 * np.sin(3 * ph + 0.9) + 0.09 * np.sin(5 * ph))
        thud = band(rng.standard_normal(n), 160, 900)
        out += a * 0.16 * thud / np.abs(thud).max() * np.exp(-u / 0.014) * (t >= at)
    return out


def crystal(rng, k):
    # One clear glass bead touching another: a short shine with a soft tail, and a fainter second touch.
    n = int(0.55 * SR)
    tone = (1.0, 1.045, 0.965)[k]
    m = [(1710 * tone, 150, 0.62), (2795 * tone, 120, 0.50), (4120 * tone, 78, 0.30), (5930 * tone, 46, 0.16), (8210 * tone, 24, 0.08)]
    x = hit(n, 1, m, (0.10, 0.6), rng) + hit(n, 62 + 6 * k, [(f * 1.004, d * 0.7, a) for f, d, a in m], (0.03, 0.6), rng, 0.16)
    t = np.arange(n) / SR
    x *= 1 - np.exp(-t / 0.0012)  # no hard edge
    for ms, g in ((31, 0.16), (53, 0.10), (83, 0.06)):  # a small room
        d = int(ms * SR / 1000)
        x[d:] += g * x[:-d]
    return x


# Peak levels chosen so all of them sound about as loud as the first two.
LEVEL = {"misbaha": 0.80, "wood": 0.62, "stone": 0.42, "water": 0.46, "heart": 0.88, "crystal": 0.40}

if __name__ == "__main__":
    for make in (misbaha, wood, stone, water, heart, crystal):
        for k in range(3):
            x = make(np.random.default_rng(33 + k), k)
            fade = int(0.012 * SR)
            x[-fade:] *= np.linspace(1, 0, fade)
            x = x / np.abs(x).max() * LEVEL[make.__name__]
            with wave.open(f"{OUT}{make.__name__}{k + 1}.wav", "wb") as w:
                w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
                w.writeframes((x * 32767).astype("<i2").tobytes())
