"""Assemble the 120 s Mandarin read from the archived synthetic narration and earlier project audio."""

import subprocess
import wave
from pathlib import Path

import numpy as np

root = Path("artifacts/voice9")
delivery = root / "delivery"
delivery.mkdir(exist_ok=True, parents=True)
rate = 48000


def ff(*args, data=None):
    return subprocess.check_output(
        ["ffmpeg", "-v", "error", "-nostdin", "-y", *map(str, args)], input=data
    )


takes = {}


def cut(k, a, b, gain=0, pitch=1):
    if k not in takes:
        path = {20: "artifacts/workbench5/voice.wav", 21: "artifacts/narration/voice.wav"}.get(
            k, root / f"private/part{k}.wav"
        )
        takes[k] = np.frombuffer(
            ff("-i", path, "-ar", rate, "-ac", 1, "-f", "f32le", "-"), dtype="<f4"
        )
    x = takes[k][round(a * rate) : round(b * rate)].copy()
    edge = min(len(x) // 6, round(0.007 * rate))
    ramp = np.sin(np.linspace(0, np.pi * 0.5, edge)) ** 2
    x[:edge] *= ramp
    x[-edge:] *= ramp[::-1]
    if pitch != 1:
        x = np.interp(np.arange(0, len(x) - 1, pitch), np.arange(len(x)), x)
    return x * 10 ** (gain / 20)


def quiet(t):
    return np.zeros(round(t * rate))


def chain(*args):
    return np.concatenate([quiet(x) if isinstance(x, (float, int)) else x for x in args])


def filters(x, effects):
    return np.frombuffer(
        ff(
            "-f",
            "f32le",
            "-ar",
            rate,
            "-ac",
            1,
            "-i",
            "pipe:0",
            "-af",
            effects,
            "-f",
            "f32le",
            "-",
            data=x.astype("<f4").tobytes(),
        ),
        dtype="<f4",
    )


def save(path, signal):
    with wave.open(str(path), "wb") as w:
        w.setparams((1, 2, rate, len(signal), "NONE", "not compressed"))
        w.writeframes(np.rint(np.clip(signal, -1, 1) * 32767).astype("<i2").tobytes())


# Keep the original readings of the percentages. Pickup edits are at word and clause boundaries.
def variance_syllable(final):
    x = cut(4, 3.935, 4.157, -10 if not final else -11, 0.87 if final else 0.931)
    if final:
        x = filters(np.r_[x, quiet(0.035)], "atempo=0.80").copy()
    size = round((0.162 if final else 0.08) * rate)
    x[-size:] *= np.cos(np.linspace(0, np.pi / 2, size)) ** 2
    return x


def lines():
    c = cut
    yield c(6, 0.075, 4.23)
    yield c(6, 4.49, 9.03)
    yield c(6, 9.39, 13.54)
    yield c(6, 13.77, 18.15)
    yield c(6, 18.46, 22.45)
    yield c(7, 0.055, 4.23)
    yield c(7, 4.59, 8.84)
    yield c(7, 9.35, 13.49)
    yield c(7, 13.9, 18.11)
    yield c(7, 18.42, 22.83)
    yield chain(c(8, 0.06, 2.73), 0.11, c(2, 2.95, 3.703), c(8, 3.691, 4.61))
    yield c(8, 4.98, 9.06)
    yield c(8, 9.42, 14.06)
    yield c(8, 14.42, 18.59)
    yield c(8, 18.93, 23.07)
    yield chain(
        c(3, 0.044, 1.316, -1, 0.953),
        0.15,
        c(3, 1.466, 2.5, 0, 0.97),
        0.064,
        c(11, 10.256, 10.588, 3, 0.958),
        c(8, 17.405, 17.56, 4, 0.969),
        0.1,
    )
    yield chain(c(20, 18.07, 20.31), 0.088, c(20, 20.592, 22.598))
    yield c(21, 25.024, 29.398)
    yield chain(c(3, 16.377, 19.168), variance_syllable(True), 0.12)
    yield chain(
        c(8, 0.073, 0.444, 0, 1.02),
        0.008,
        c(3, 22.152, 22.5, -5, 0.92),
        c(3, 22.5, 23.394, 0, 0.975),
        variance_syllable(False),
        c(3, 23.663, 24.249, 9, 1.02),
        0.09,
    )
    yield c(4, 0.071, 4.68)
    yield c(4, 5.022, 9.36)
    yield c(10, 0.066, 4.255)
    yield chain(c(10, 4.5, 5.649), 0.04, c(3, 2.150, 2.503, -4, 0.967), c(10, 6.148, 9.129))
    yield chain(c(10, 9.392, 13.256), c(10, 6.686, 7.061, -4, 0.93), 0.12)
    yield c(11, 0.075, 4.451)
    yield c(11, 4.765, 9.14)
    yield c(11, 9.403, 13.867)
    yield c(11, 14.073, 18.115)


def master():
    speech = quiet(120)
    for i, x in enumerate(lines()):
        # Slightly trim inter-clause stops before stretching the active voice.
        pitch = (
            [0.979] * 5
            + [0.99] * 5
            + [1.019] * 5
            + [1.0, 1.032, 0.928, 1.0, 1.0]
            + [0.995] * 2
            + [1.025] * 3
            + [1.0] * 4
        )[i]
        window = 3.795 if i != 28 else 4.32
        speed = max(len(x) / rate / window, {15: 0.952, 18: 0.967, 19: 0.939}.get(i, 1.01))
        x = filters(
            x,
            f"asetrate={round(rate * pitch)},aresample={rate},atempo={speed / pitch},highpass=f=68",
        )
        assert len(x) < rate * (3.89 if i != 28 else 4.64)
        # Balance the presence of the pickup lines with the rest of the read.
        tone = {
            15: (1.7, 2.6),
            16: (4.7, 4.8),
            17: (-2.9, -3.2),
            18: (0.6, -1.3),
            19: (2.1, 3.7),
            25: (4.0, 4.0),
            26: (2.4, 2.1),
            27: (2.9, 1.9),
            28: (2.0, 2.5),
        }
        if i in tone:
            mid, high = tone[i]
            x = filters(x, f"equalizer=f=1470:t=q:w=0.75:g={mid},treble=g={high}:f=3700")
        frames = x[: len(x) // 1920 * 1920].astype(float).reshape(-1, 1920)
        levels = np.sqrt((frames**2).mean(1))
        rms = np.sqrt(np.mean(levels[levels > 0.09 * np.max(levels)] ** 2))
        scaled = x * (10 ** (-18.6 / 20)) / rms
        shift = min(0.39, max(0.09, (4 - len(x) / rate) * 0.33))
        start = round((4 * i + shift) * rate)
        speech[start : start + len(x)] = scaled
        print(i, round(start / rate, 3), round(len(x) / rate, 3), round(speed, 3))
    smooth = filters(
        speech,
        "acompressor=threshold=0.122:ratio=2.3:attack=8:release=95:makeup=1.34,alimiter=limit=0.84:level=false:attack=4:release=75",
    )
    save(
        delivery / "ZeroWall-Science-Mandarin.wav",
        filters(smooth, "volume=4.8dB,alimiter=limit=0.83:level=false:attack=4:release=60"),
    )


if __name__ == "__main__":
    master()
