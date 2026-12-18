"""
Procedural Copyright-Safe Boardroom Strategy Foley & 92 BPM Noir Score Generator
(scripts/generate_sfx.py)

Synthesizes 11 crisp 44.1 kHz 16-bit WAV foley stems + a full-length 92 BPM dark
psychological chess/cello ambient score into audio/sfx/, plus audio/sfx/sfx_manifest.json
locked to exact Whisper word timestamps.
"""
import json
import os
import wave
import numpy as np

SR = 44100
PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX_DIR = os.path.join(PROJECT_DIR, "audio", "sfx")
CAPTIONS_PATH = os.path.join(PROJECT_DIR, "captions.json")


def save_wav(filename: str, samples: np.ndarray):
    os.makedirs(SFX_DIR, exist_ok=True)
    path = os.path.join(SFX_DIR, filename)
    peak = float(np.max(np.abs(samples))) if len(samples) else 1.0
    if peak > 0.98:
        samples = samples / peak * 0.95
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    return path


def lowpass_moving_avg(x: np.ndarray, win: int) -> np.ndarray:
    if win <= 1:
        return x
    kernel = np.ones(win, dtype=np.float32) / float(win)
    return np.convolve(x, kernel, mode="same")


def gen_chess_place() -> np.ndarray:
    """Weighted wooden Staunton chess piece set down on polished walnut board."""
    dur = 0.36
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(19)
    click = lowpass_moving_avg(rng.standard_normal(n).astype(np.float32), 6) * np.exp(-t * 85)
    wood_body = (
        0.55 * np.sin(2 * np.pi * 185 * t) * np.exp(-t * 24)
        + 0.35 * np.sin(2 * np.pi * 410 * t) * np.exp(-t * 36)
    )
    return (0.45 * click + 0.70 * wood_body) * 0.75


def gen_dossier_close() -> np.ndarray:
    """Soft leather notebook / dossier closing thud."""
    dur = 0.42
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(31)
    air = lowpass_moving_avg(rng.standard_normal(n).astype(np.float32), 24) * np.exp(-t * 28)
    thump = np.sin(2 * np.pi * (95 * np.exp(-t * 6) + 36) * t) * np.exp(-t * 15)
    return (0.35 * air + 0.65 * thump) * 0.68


def gen_shield_drop() -> np.ndarray:
    """Power-down crystalline shimmer as defensive guard drops."""
    dur = 0.78
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f_sweep = 760 * np.exp(-t * 2.1) + 95
    phase = 2 * np.pi * np.cumsum(f_sweep) / SR
    sig = 0.6 * np.sin(phase) * np.exp(-t * 3.8) + 0.3 * np.sin(phase * 1.5) * np.exp(-t * 5.2)
    sig[:120] *= np.linspace(0, 1, 120)
    return sig * 0.66


def gen_arrogance_swell() -> np.ndarray:
    """Dark brassy sub-swell hitting on 'arrogance.' (18.7s)."""
    dur = 1.15
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * np.minimum(1.0, t / 0.45)) * np.exp(-np.maximum(0, t - 0.35) * 3.2)
    sig = (
        0.52 * np.sin(2 * np.pi * 65.41 * t)
        + 0.34 * np.sin(2 * np.pi * 130.81 * t)
        + 0.20 * np.sin(2 * np.pi * 196.00 * t)
    ) * env
    return sig * 0.76


def gen_lock_unclick() -> np.ndarray:
    """Crisp metallic latch click when confidential folder unlocks as guard drops."""
    dur = 0.26
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    c1 = np.sin(2 * np.pi * 1720 * t) * np.exp(-t * 75)
    t2 = np.maximum(0, t - 0.065)
    m2 = (t >= 0.065).astype(np.float32)
    c2 = m2 * np.sin(2 * np.pi * 2380 * t2) * np.exp(-t2 * 85)
    return (0.6 * c1 + 0.7 * c2) * 0.65


def gen_xray_lock() -> np.ndarray:
    """Precision tactical UI insight lock-on chime (Intentions / Insecurities / Weaknesses)."""
    dur = 0.24
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 640 + 360 * np.exp(-t * 40)
    sig = 0.65 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 22) + 0.25 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 32)
    sig[:40] *= np.linspace(0, 1, 40)
    return sig * 0.58


def gen_pen_stroke() -> np.ndarray:
    """Subtle fountain-pen nib glide across paper ('Quietly learning everything')."""
    dur = 0.65
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(77)
    grain = rng.standard_normal(n).astype(np.float32)
    # High-frequency paper friction texture
    hi = grain - lowpass_moving_avg(grain, 6)
    env = np.sin(np.pi * (t / dur)) ** 1.4
    return hi * env * 0.26


def gen_whoosh_noir() -> np.ndarray:
    """Filtered dark velvet camera truck / whip transition."""
    dur = 0.58
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(53)
    noise = lowpass_moving_avg(rng.standard_normal(n).astype(np.float32), 38)
    env = np.sin(np.pi * (t / dur)) ** 2.0
    sub = 0.34 * np.sin(2 * np.pi * (62 + 68 * (t / dur)) * t) * env
    return (noise * env * 1.85 + sub) * 0.66


def gen_king_reveal() -> np.ndarray:
    """Deep sovereign C-minor -> G-major fifth resonance when the Golden King shadow towers."""
    dur = 1.65
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freqs = [130.81, 196.00, 261.63, 392.00, 587.33]
    sig = np.zeros_like(t)
    for i, f in enumerate(freqs):
        d = i * 0.045
        mt = np.maximum(0, t - d)
        mask = (t >= d).astype(np.float32)
        sig += mask * (0.30 / (1 + i * 0.2)) * np.sin(2 * np.pi * f * mt) * np.exp(-mt * 1.9)
    sig[:300] *= np.linspace(0, 1, 300)
    return sig * 0.72


def gen_ambient_noir_score(duration_sec: float) -> np.ndarray:
    """
    92 BPM (beat = 0.652s) prestige psychological strategy score:
    - Deep C-minor / Ab-maj7 / G7sus4 noir cello & sub-pulse throughout the setup
    - Poised C-minor9 / Picardy golden glow resolution on the closing mastery thesis (53.7s..end)
    """
    n = int(SR * (duration_sec + 0.5))
    t = np.linspace(0, duration_sec + 0.5, n, endpoint=False)

    # Subtle 92 BPM (1.5333 Hz) muted pizzicato/sub clock pulse
    beat_freq = 92.0 / 60.0
    pulse_gate = (0.5 + 0.5 * np.sin(2 * np.pi * beat_freq * t - np.pi / 2)) ** 6
    pulse_mask = np.clip((t - 3.0) / 2.5, 0, 1) * np.clip((54.0 - t) / 1.8, 0, 1)
    tactical_pulse = pulse_mask * pulse_gate * np.sin(2 * np.pi * 65.41 * t) * 0.22

    # Main C-minor9 dark velvet cello bed: C2 (65.41), G2 (98.00), Eb3 (155.56), D4 (293.66)
    lfo = 0.86 + 0.14 * np.sin(2 * np.pi * 0.14 * t)
    part1_mask = np.clip((55.2 - t) / 2.2, 0, 1)
    bed1 = (
        0.44 * np.sin(2 * np.pi * 65.41 * t)
        + 0.32 * np.sin(2 * np.pi * 98.00 * t)
        + 0.20 * np.sin(2 * np.pi * 155.56 * t + 0.35 * np.sin(2 * np.pi * 0.1 * t))
        + 0.11 * np.sin(2 * np.pi * 293.66 * t)
    ) * part1_mask * lfo

    # Closing Mastery Resolution (53.6s..end): Warm C-maj9 / G6 golden clarity (C2 65.41, G2 98.00, E3 164.81, B3 246.94, D4 293.66)
    part2_mask = np.clip((t - 53.6) / 2.4, 0, 1)
    bed2 = (
        0.44 * np.sin(2 * np.pi * 65.41 * t)
        + 0.32 * np.sin(2 * np.pi * 98.00 * t)
        + 0.22 * np.sin(2 * np.pi * 164.81 * t)
        + 0.13 * np.sin(2 * np.pi * 246.94 * t)
        + 0.10 * np.sin(2 * np.pi * 293.66 * t)
    ) * part2_mask * lfo

    out = (bed1 + bed2 + tactical_pulse).astype(np.float32)
    fi = min(int(0.8 * SR), n // 4)
    fo = min(int(1.4 * SR), n // 4)
    out[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    out[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    return out[: int(SR * duration_sec)] * 0.72


def main():
    with open(CAPTIONS_PATH, "r", encoding="utf-8") as f:
        cap = json.load(f)

    # Also apply homophone guard directly to captions.json if present
    changed = False
    words = cap.get("words", [])
    for idx in range(len(words) - 1):
        nxt = words[idx + 1]["word"].lower().strip(".,?!:;")
        if words[idx]["word"].lower() in ("they're", "there") and nxt in ("real", "insecurities", "guard"):
            words[idx]["word"] = "Their"
            changed = True
    if changed:
        for p in cap.get("phrases", []):
            pws = p.get("words", [])
            for j, pw in enumerate(pws):
                if pw["word"].lower() in ("they're", "there"):
                    if j + 1 < len(pws) and pws[j + 1]["word"].lower().strip(".,?!:;") in ("real", "insecurities"):
                        pw["word"] = "Their"
                    elif round(pw["start"], 2) in (30.58, 32.80):
                        pw["word"] = "Their"
            p["text"] = " ".join(x["word"] for x in pws)
        with open(CAPTIONS_PATH, "w", encoding="utf-8") as f:
            json.dump(cap, f, indent=2, ensure_ascii=False)

    duration = float(cap["duration"])

    save_wav("chess_place.wav", gen_chess_place())
    save_wav("dossier_close.wav", gen_dossier_close())
    save_wav("shield_drop.wav", gen_shield_drop())
    save_wav("arrogance_swell.wav", gen_arrogance_swell())
    save_wav("lock_unclick.wav", gen_lock_unclick())
    save_wav("xray_lock.wav", gen_xray_lock())
    save_wav("pen_stroke.wav", gen_pen_stroke())
    save_wav("whoosh_noir.wav", gen_whoosh_noir())
    save_wav("king_reveal.wav", gen_king_reveal())
    save_wav("ambient_pad.wav", gen_ambient_noir_score(duration))

    cues = [
        {"time": 3.25, "file": "dossier_close.wav", "gainDb": -14.5, "note": "Julian closes dossier to hide how smart he is"},
        {"time": 4.25, "file": "chess_place.wav", "gainDb": -13.5, "note": "Places humble wooden Pawn forward while tucking Golden King"},
        {"time": 5.70, "file": "whoosh_noir.wav", "gainDb": -16.0, "note": "Cut to Shot 2 elevated hierarchy"},
        {"time": 8.95, "file": "shield_drop.wav", "gainDb": -14.5, "note": "'someone they think is below them' Victor's defensive shield drops"},
        {"time": 10.90, "file": "whoosh_noir.wav", "gainDb": -16.5, "note": "Cut to Shot 3A Julian's unassuming act"},
        {"time": 15.85, "file": "whoosh_noir.wav", "gainDb": -15.5, "note": "Whip-truck right to Victor"},
        {"time": 18.65, "file": "arrogance_swell.wav", "gainDb": -13.5, "note": "'arrogance.' crimson-gold ego crown ignites"},
        {"time": 21.25, "file": "xray_lock.wav", "gainDb": -16.0, "note": "'underestimate you' LOW THREAT tag"},
        {"time": 25.35, "file": "lock_unclick.wav", "gainDb": -14.0, "note": "'Their guard drops' confidential folder unlocks open"},
        {"time": 26.85, "file": "whoosh_noir.wav", "gainDb": -16.0, "note": "Cut to Shot 5 forensic X-ray scan"},
        {"time": 30.85, "file": "xray_lock.wav", "gainDb": -14.5, "note": "'Their real intentions' X-ray node 1"},
        {"time": 32.90, "file": "xray_lock.wav", "gainDb": -14.5, "note": "'Their insecurities' X-ray node 2"},
        {"time": 34.65, "file": "xray_lock.wav", "gainDb": -14.5, "note": "'The weaknesses they're trying to cover' X-ray node 3"},
        {"time": 39.95, "file": "whoosh_noir.wav", "gainDb": -15.5, "note": "Truck left to Julian quietly watching"},
        {"time": 41.75, "file": "pen_stroke.wav", "gainDb": -13.5, "note": "'Quietly learning everything' fountain pen maps blueprint"},
        {"time": 44.30, "file": "king_reveal.wav", "gainDb": -14.0, "note": "'power of being underestimated' towering Golden King shadow"},
        {"time": 49.60, "file": "xray_lock.wav", "gainDb": -16.0, "note": "'how they think' stream 1"},
        {"time": 51.05, "file": "xray_lock.wav", "gainDb": -16.0, "note": "'what they want' stream 2"},
        {"time": 52.10, "file": "xray_lock.wav", "gainDb": -16.0, "note": "'what they're hiding' stream 3"},
        {"time": 53.55, "file": "whoosh_noir.wav", "gainDb": -16.5, "note": "Wide boardroom contrast Shot 8"},
        {"time": 59.45, "file": "king_reveal.wav", "gainDb": -15.0, "note": "'knows exactly how much to show' Golden King in lapel"},
        {"time": 61.85, "file": "chess_place.wav", "gainDb": -14.0, "note": "Final thesis lock on 'show.'"},
    ]

    manifest_path = os.path.join(SFX_DIR, "sfx_manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(
            {
                "ambientPad": {"file": "ambient_pad.wav", "gainDb": -25.5},
                "voiceoverGainDb": 0.0,
                "cues": cues,
            },
            f,
            indent=2,
        )

    print(f"[sfx] Generated 10 WAV stems + {len(cues)} word-locked foley cues -> {SFX_DIR}")


if __name__ == "__main__":
    main()
