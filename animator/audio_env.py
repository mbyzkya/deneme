#!/usr/bin/env python3
"""Ses dosyasından ağız zarfı (fps başına 0..1) ve konuşma segmentleri çıkarır."""
import subprocess, sys, json, numpy as np

def load(path, sr=16000):
    raw = subprocess.run(["ffmpeg","-v","error","-i",path,"-ac","1","-ar",str(sr),"-f","f32le","-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32), sr

def envelope(path, fps=30):
    x, sr = load(path)
    hop = sr // fps
    n = len(x) // hop
    rms = np.sqrt((x[:n*hop].reshape(n, hop) ** 2).mean(axis=1))
    peak = np.percentile(rms, 95) or 1.0
    v = np.clip(rms / peak, 0, 1)
    v = np.where(v < 0.08, 0, v)               # sessizlik eşiği
    v = np.convolve(v, [.25, .5, .25], "same")  # yumuşat
    return v, len(x) / sr

def voiced_segments(v, fps=30, min_gap=0.22):
    on = v > 0.06
    segs, s = [], None
    for i, o in enumerate(on):
        if o and s is None: s = i
        if not o and s is not None:
            segs.append([s / fps, i / fps]); s = None
    if s is not None: segs.append([s / fps, len(v) / fps])
    merged = []
    for a, b in segs:
        if merged and a - merged[-1][1] < min_gap: merged[-1][1] = b
        else: merged.append([a, b])
    return merged

if __name__ == "__main__":
    v, dur = envelope(sys.argv[1])
    print(json.dumps({"duration": dur, "segments": voiced_segments(v)}))
