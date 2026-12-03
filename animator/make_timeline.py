#!/usr/bin/env python3
"""python3 make_timeline.py sections/bX.def.json -> sections/bX.json
def: {audio, sentences:[...], scenes:[{from,to,...sahne alanları}], dialog:[...] }"""
import json, sys, re, itertools
from audio_env import envelope, voiced_segments
FPS = 30
d = json.load(open(sys.argv[1], encoding="utf-8"))
v, dur = envelope(d["audio"], FPS)
segs = voiced_segments(v, FPS)
S = d["sentences"]
V = sum(b - a for a, b in segs)
chars = [len(re.sub(r"\W", "", s)) for s in S]
tot = sum(chars)

def vt2real(x, start=False):  # sesli süre -> gerçek zaman
    for a, b in segs:
        if (x < b - a) if start else (x <= b - a): return a + x
        x -= b - a
    return segs[-1][1]
def real2vt(t):
    acc = 0
    for a, b in segs:
        if t >= b: acc += b - a
        elif t > a: return acc + t - a
        else: return acc
    return acc
ends_c = [segs[-1][1] if i == len(S) - 1 else b for i, (a, b) in enumerate(segs)]
# cümle sonlarını duraklamalara oturt (DP)
cum = list(itertools.accumulate(chars))
exp = [vt2real(V * c / tot) for c in cum]
n, m = len(S), len(segs)
INF = 1e9
vend = [real2vt(e) for e in ends_c]          # segment sonlarının sesli-süre karşılığı
expd = [V * c / tot for c in chars]          # beklenen cümle süreleri
dp = [[INF] * m for _ in range(n)]; bk = [[-1] * m for _ in range(n)]
for j in range(m): dp[0][j] = abs(vend[j] - expd[0])
for i in range(1, n):
    for j in range(i, m):
        for k in range(i - 1, j):
            c = dp[i - 1][k] + abs((vend[j] - vend[k]) - expd[i])
            if c < dp[i][j]: dp[i][j] = c; bk[i][j] = k
j = m - 1; idx = [0] * n
for i in range(n - 1, -1, -1): idx[i] = j; j = bk[i][j]
send = [ends_c[j] for j in idx]; send[-1] = segs[-1][1]
# her cümle başlangıcı = bir önceki bitişten sonraki ilk sesli an
sstart = [segs[0][0]]
for i in range(1, n):
    nxt = [a for a, b in segs if a >= send[i - 1] - 0.01]
    sstart.append(nxt[0] if nxt else send[i - 1])
# kelime zamanları: cümle içinde sesli süreye göre orantılı
caps, allw = [], []
SW = {}
EMPH = {k.lower(): v for k, v in d.get('emphasis', {}).items()}
def norm(w): return re.sub(r'[^\wçğıöşüÇĞİÖŞÜ]', '', w).lower()
for i, s in enumerate(S):
    words = s.split()
    a, b = real2vt(sstart[i]), real2vt(send[i])
    wl = [max(1, len(re.sub(r"\W", "", w))) for w in words]; tw = sum(wl)
    acc = 0; ws = []
    for w, l in zip(words, wl):
        ws.append({"t": w, "s": vt2real(a + (b - a) * acc / tw, True), "e": vt2real(a + (b - a) * (acc + l) / tw)}); acc += l
    SW[i] = ws
    # 3 kelimelik parçalar, noktalama sonunda kır
    chunk = []
    for w in ws:
        chunk.append(w)
        if len(chunk) >= 3 or re.search(r"[.,:!?…]$", w["t"]):
            caps.append(chunk); chunk = []
    if chunk: caps.append(chunk)
captions = []
for k, c in enumerate(caps):
    st = c[0]["s"]; en = caps[k + 1][0]["s"] if k + 1 < len(caps) and caps[k + 1][0]["s"] - c[-1]["e"] < .6 else c[-1]["e"] + .25
    captions.append({"start": st, "end": en, "w": [dict(w, hl=EMPH.get(norm(w["t"]), False)) for w in c]})
# sahneler
scenes = []
for k, sc in enumerate(d["scenes"]):
    if k == 0: st = 0
    elif "word" in sc:
        ww = next(w for w in SW[sc["from"]] if norm(w["t"]).startswith(sc["word"].lower()))
        st = ww["s"] - .04
    else: st = (send[sc["from"] - 1] + sstart[sc["from"]]) / 2
    scenes.append(dict(sc, start=st))
for k, sc in enumerate(scenes):
    sc["end"] = scenes[k + 1]["start"] if k + 1 < len(scenes) else dur + .3
    sc.pop("from"); sc.pop("to", None); sc.pop("word", None)
def wstart(si, pre):
    return next(w for w in SW[si] if norm(w["t"]).startswith(pre.lower()))["s"]
for sc in scenes:
    for p in sc.get("props", []):
        if "aw" in p: p["t0"] = round(wstart(*p.pop("aw")) - sc["start"] - .03, 3)
        if "uw" in p: p["t1"] = round(wstart(*p.pop("uw")) - sc["start"] - .03, 3)
        for m in p.get("msgs", []):
            if "aw" in m: m["at"] = round(wstart(*m.pop("aw")) - sc["start"] - (p.get("t0", 0)) - .5 - .03, 3)
tl = {"fps": FPS, "duration": dur + .3, "hlMode": "emph", "header": d.get("header"), "scenes": scenes, "captions": captions, "env": ({d["narrator"]: [{"start": 0, "v": [round(float(x), 3) for x in v]}]} if d.get("narrator") else {}),
      "audio": [{"file": d["audio"], "start": 0, "vol": 1}]}
json.dump(tl, open(sys.argv[1].replace(".def", ""), "w"), ensure_ascii=False)
if d.get("parts"):
    import copy
    parts = d["parts"]
    for pi, pt in enumerate(parts):
        T0 = 0 if pt["from"] == 0 else (send[pt["from"] - 1] + sstart[pt["from"]]) / 2
        T1 = tl["duration"] if pi + 1 == len(parts) else (send[parts[pi + 1]["from"] - 1] + sstart[parts[pi + 1]["from"]]) / 2
        sub = copy.deepcopy(tl); sub["duration"] = T1 - T0
        sub["scenes"] = [dict(sc, start=max(sc["start"], T0) - T0, end=min(sc["end"], T1) - T0) for sc in tl["scenes"] if sc["end"] > T0 + .01 and sc["start"] < T1 - .01]
        sub["captions"] = [dict(c, start=c["start"] - T0, end=c["end"] - T0, w=[dict(w, s=w["s"] - T0, e=w["e"] - T0) for w in c["w"]]) for c in tl["captions"] if c["start"] >= T0 - .01 and c["start"] < T1]
        sub["audio"] = [{"file": d["audio"], "start": 0, "ss": round(T0, 3), "vol": 1}]
        sub["header"] = dict(d["header"], badge=pt["badge"])
        json.dump(sub, open(f"sections/{pt['name']}.json", "w"), ensure_ascii=False)
        print(pt["name"], round(T0, 2), "->", round(T1, 2), round(T1 - T0, 1), "sn")
for i, s in enumerate(S): print(f"S{i+1} {sstart[i]:5.2f}-{send[i]:5.2f}  {s[:50]}")
for k, sc in enumerate(scenes): print("scene", k, round(sc["start"], 2), round(sc["end"], 2), sc["bg"])
