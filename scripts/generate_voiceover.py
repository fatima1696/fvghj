"""
Synthesize an authoritative, heavy, deep cinematic baritone voiceover
for 'hide-smart-vector' into audio/voiceover.mp3.

Uses a weighted deep-baritone blend of Kokoro v1.0 voices (am_onyx + am_fenrir + bm_george)
with deliberate strategic pacing, sub-chest resonance mastering, and broadcast compression.
"""
import os
import subprocess
import wave
import numpy as np
from kokoro_onnx import Kokoro

PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(PROJECT_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

MODEL_PATH = r"C:\Users\user\.faceless-shorts\kokoro\kokoro-v1.0.onnx"
VOICES_PATH = r"C:\Users\user\.faceless-shorts\kokoro\voices-v1.0.bin"

# Exact user script segmented into poised, authoritative phrases:
SCRIPT_SEGMENTS = [
    ("One of the smartest moves in psychology is knowing when to hide how smart you are.", 0.52, 0.90),
    ("Because people don't protect themselves around someone they think is below them.", 0.54, 0.89),
    ("When you look less informed, less capable, like you don't even know what's going on, you wake up something dangerous in them:", 0.38, 0.91),
    ("arrogance.", 0.56, 0.85),
    ("And arrogance makes people underestimate you.", 0.50, 0.89),
    ("They get more confident.", 0.36, 0.89),
    ("Their guard drops.", 0.38, 0.88),
    ("And they start showing you things they'd normally hide.", 0.50, 0.90),
    ("Their real intentions.", 0.34, 0.88),
    ("Their insecurities.", 0.34, 0.88),
    ("The weaknesses they're trying to cover.", 0.56, 0.89),
    ("While they're busy believing they're in control, you're just watching.", 0.42, 0.90),
    ("Quietly learning everything.", 0.58, 0.86),
    ("That's the power of being underestimated.", 0.52, 0.88),
    ("You let them think they have the power, while you understand how they think, what they want, and what they're hiding.", 0.58, 0.90),
    ("Because sometimes, the smartest person in the room isn't the one proving how much they know.", 0.52, 0.89),
    ("It's the one who knows exactly how much to show.", 0.46, 0.86),
]


def trim_silence(samples: np.ndarray, sr: int, thresh: float = 0.004) -> np.ndarray:
    abs_s = np.abs(samples)
    idx = np.where(abs_s > thresh)[0]
    if len(idx) == 0:
        return samples
    pad_head = int(0.03 * sr)
    pad_tail = int(0.07 * sr)
    start = max(0, idx[0] - pad_head)
    end = min(len(samples), idx[-1] + pad_tail)
    out = samples[start:end].copy()
    fade = min(int(0.015 * sr), len(out) // 4)
    if fade > 1:
        out[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        out[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return out


def main():
    kokoro = Kokoro(MODEL_PATH, VOICES_PATH)

    v_onyx = kokoro.get_voice_style("am_onyx")
    v_fenrir = kokoro.get_voice_style("am_fenrir")
    v_george = kokoro.get_voice_style("bm_george")
    heavy_authority_voice = (0.52 * v_onyx + 0.30 * v_fenrir + 0.18 * v_george).astype(np.float32)

    chunks = []
    sr = 24000
    chunks.append(np.zeros(int(0.14 * sr), dtype=np.float32))

    for text, pause_sec, speed in SCRIPT_SEGMENTS:
        samples, sr = kokoro.create(text, voice=heavy_authority_voice, speed=speed, lang="en-us")
        trimmed = trim_silence(samples.astype(np.float32), sr)
        chunks.append(trimmed)
        chunks.append(np.zeros(int(pause_sec * sr), dtype=np.float32))

    full_audio = np.concatenate(chunks)
    peak = np.max(np.abs(full_audio))
    if peak > 0:
        full_audio = full_audio / peak * 0.90

    raw_wav = os.path.join(AUDIO_DIR, "raw_vo.wav")
    pcm16 = np.clip(full_audio * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(raw_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())

    out_mp3 = os.path.join(AUDIO_DIR, "voiceover.mp3")

    pitch_factor = 0.925  # ~ -1.35 semitones heavy cinematic baritone gravitas
    tempo_comp = 1.0 / pitch_factor
    af_chain = (
        f"asetrate={int(sr * pitch_factor)},"
        f"aresample=44100,"
        f"atempo={tempo_comp:.5f},"
        "highpass=f=55,"
        "equalizer=f=105:t=q:w=1.1:g=3.8,"
        "equalizer=f=185:t=q:w=1.3:g=1.8,"
        "equalizer=f=420:t=q:w=1.5:g=-1.8,"
        "equalizer=f=3100:t=q:w=1.2:g=2.0,"
        "acompressor=threshold=-19dB:ratio=3.2:attack=12:release=140:makeup=3.2dB,"
        "alimiter=limit=0.93"
    )

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            raw_wav,
            "-af",
            af_chain,
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            out_mp3,
        ],
        check=True,
    )

    if os.path.exists(raw_wav):
        os.remove(raw_wav)

    probe = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            out_mp3,
        ],
        text=True,
    ).strip()
    print(f"[voiceover] Saved authoritative heavy voiceover -> {out_mp3} (duration: {float(probe):.4f}s)")


if __name__ == "__main__":
    main()
