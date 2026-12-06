# hizala.py — Whisper yokken kaba kelime saatleri: kelimeleri, sesin KONUŞULAN kısmına karakter ağırlığıyla yayar
# (noktalama = duraklama payı), sessizlikleri geri koyar. Kesin eşleşme için tools/kelime_saat.py kullanın.
import subprocess, re, sys, json, numpy as np
audio, script, out_words, out_env = sys.argv[1:5]
raw = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',audio,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout, dtype=np.float32)
sr = 16000; dur = len(raw)/sr
n = int(dur*30); rms = np.array([np.sqrt(np.mean(raw[int(i*sr/30):int((i+1)*sr/30)]**2)+1e-12) for i in range(n)])
db = 20*np.log10(rms); env = np.clip((db-(-46))/(-14-(-46)),0,1)
json.dump([round(float(x),3) for x in env], open(out_env,'w'))
speech = db > -40; segs=[]; i=0
while i<n:
    if speech[i]:
        j=i
        while j<n and (speech[j] or speech[j:j+8].any()): j+=1
        segs.append([i/30,j/30]); i=j
    else: i+=1
segs=[s for s in segs if s[1]-s[0]>.15]
total=sum(b-a for a,b in segs)
words=re.findall(r"\S+", open(script,encoding='utf-8').read())
wt=[]
for w in words:
    base=len(re.sub(r'[^\wçğıöşüÇĞİÖŞÜâîû]','',w))+1.5
    pause=6 if re.search(r'[.?!…]$',w) else 3 if re.search(r'[,:;]$',w) else 0
    wt.append((base,pause))
W=sum(b+p for b,p in wt); pos=0; res=[]
def at(u):
    for a,b in segs:
        if u<=b-a: return a+u
        u-=b-a
    return segs[-1][1]
for w,(b,p) in zip(words,wt):
    s=pos/W*total; e=(pos+b)/W*total; res.append({'word':w,'start':round(at(s),3),'end':round(at(e),3)}); pos+=b+p
json.dump({'words':res,'duration':dur}, open(out_words,'w'), ensure_ascii=False)
print('dur',round(dur,2),'segments',len(segs),'speech',round(total,1),'words',len(words),'last',res[-1])
