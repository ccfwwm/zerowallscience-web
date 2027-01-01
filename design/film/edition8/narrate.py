"""Edit the new Mandarin performance for the 120 second film. Inputs are private."""

import subprocess
import wave
from functools import lru_cache
from pathlib import Path

import numpy as np

root = Path("artifacts/voice11")
out = root / "delivery"
out.mkdir(parents=True, exist_ok=True)
rate = 48000


@lru_cache(None)
def take(key):
    path = root / "private" / f"part{key}.wav"
    return np.frombuffer(
        subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                str(path),
                "-ac",
                "1",
                "-ar",
                str(rate),
                "-f",
                "f32le",
                "-",
            ]
        ),
        dtype="<f4",
    )


def filter_audio(x, fx):
    command = [
        "ffmpeg",
        "-v",
        "error",
        "-f",
        "f32le",
        "-ar",
        str(rate),
        "-ac",
        "1",
        "-i",
        "-",
        "-af",
        fx,
        "-f",
        "f32le",
        "-",
    ]
    return np.frombuffer(
        subprocess.check_output(command, input=x.astype("<f4").tobytes()), dtype="<f4"
    ).copy()


def clip(key, a, b, edge=0.008):
    x = take(key)[round(a * rate) : round(b * rate)].copy()
    ramp = np.sin(np.linspace(0, np.pi / 2, round(rate * edge))) ** 2
    x[: len(ramp)] *= ramp
    x[-len(ramp) :] *= ramp[::-1]
    return x


def script():
    # The brand is followed by a visual question and a brief musical pickup.
    yield clip("0b", 4.818, 5.97)
    yield clip(0, 5.91, 8.42)
    yield clip("0b", 8.66, 12.75)
    yield clip("0b", 12.96, 17.06)
    yield clip("0b", 17.29, 19.73)
    yield clip("1b", 1.107, 4.2)
    yield clip("1b", 4.42, 8.57)
    yield clip("1b", 8.8, 12.96)
    yield clip("1b", 13.18, 17.26)
    yield clip("1b", 17.46, 21.72)
    # Join the corrected phrase at the unvoiced onset of 条件.
    yield np.r_[clip("2b", 0.05, 1.147, 0.003), clip("2d", 1.103, 4.22, 0.003)]
    yield clip("2d", 4.39, 8.53)
    yield clip("2d", 8.72, 12.98)
    yield clip("2d", 13.2, 17.28)
    yield clip("2d", 17.47, 21.56)
    yield clip("3b", 0.06, 4.08)
    yield clip("3b", 4.21, 8.17)
    yield clip("3b", 8.33, 12.36)
    yield clip(3, 12.5, 16.56)
    yield clip(3, 16.68, 19.91)
    yield clip(4, 0.05, 4.19)
    yield clip(4, 4.41, 8.51)
    yield clip("4b", 8.78, 12.98)
    yield clip(4, 13.07, 17.33)
    yield clip(4, 17.47, 21.5)
    yield clip("5b", 0.055, 4.29)
    yield clip("5b", 4.53, 8.89)
    yield clip("5b", 9.06, 13.42)
    yield clip("5b", 13.55, 17.12)


def trim_pauses(x, index):
    step = rate // 100
    frames = x[: len(x) // step * step].reshape(-1, step)
    voiced = np.where(np.mean(frames * frames, axis=1) > 10 ** (-49 / 10))[0]
    x = x[: min(len(x), (voiced[-1] + 10) * step)]
    # Keep breaths. Shorten unnaturally long stops within a single sentence.
    for k in np.where(np.diff(voiced) > 24)[0][::-1]:
        a = (voiced[k] + 10) * step
        b = (voiced[k + 1] - 10) * step
        if index == 28:
            continue
        n = round(0.012 * rate)
        x = np.r_[
            x[: a - n],
            x[a - n : a] * np.linspace(1, 0, n) + x[b : b + n] * np.linspace(0, 1, n),
            x[b + n :],
        ]
    return x[max(0, (voiced[0] - 6) * step) :]


def master():
    result = np.zeros(rate * 120)
    for i, x in enumerate(script()):
        x = trim_pauses(x, i)
        limit = 4.33 if i == 28 else 3.76
        speed = max(
            len(x) / rate / limit,
            {0: 0.89, 1: 0.96, 4: 0.952, 5: 0.974, 19: 0.968, 28: 0.963}.get(i, 1),
        )
        if abs(speed - 1) > 0.005:
            x = filter_audio(x, f"atempo={speed:.5f}")
        assert len(x) < (limit + 0.08) * rate
        frame = rate // 25
        rms = np.mean(x[: len(x) // frame * frame].reshape(-1, frame) ** 2, axis=1)
        gain = 10 ** (-18 / 20) / np.sqrt(np.mean(rms[rms > 0.007 * rms.max()]))
        x = x * gain
        start = 4 * i + {0: 0.29, 1: 0.26, 4: 0.46, 5: 0.13, 28: 0.31}.get(
            i, min(0.34, max(0.09, (4 - len(x) / rate) * 0.48))
        )
        ramp = np.linspace(0, 1, 360)
        x[:360] *= ramp
        x[-360:] *= ramp[::-1]
        offset = round(start * rate)
        result[offset : offset + len(x)] = x
        print(i, round(start, 2), round(len(x) / rate, 2), round(speed, 3))
    result = filter_audio(
        result,
        "highpass=f=65,equalizer=f=195:t=q:w=1.0:g=1.4,equalizer=f=3200:t=q:w=1.2:g=-0.9,acompressor=threshold=0.122:ratio=2.0:attack=8:release=100:makeup=1.37,volume=3.7dB,alimiter=limit=0.81:level=false:attack=4:release=75",
    )
    with wave.open(str(out / "ZeroWall-Science-Mandarin.wav"), "wb") as stream:
        stream.setparams((1, 2, rate, len(result), "NONE", "not compressed"))
        stream.writeframes(np.rint(np.clip(result, -1, 1) * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    master()
