import json
d=json.load(open("sections/b23.def.json",encoding="utf-8"))
def C(emo,y=1010,s=1.25,**k): return [dict(id="ege",x=540,y=y,s=s,emo=emo,**k)]
pill=lambda b,c="#ffd400",**k:dict(type="pill",b=b,c=c,**k)
info=lambda label,text,c="#ff3b4e",**k:{**dict(type="info",x=540,y=860,w=400,h=130,label=label,text=text,c=c,size=96),**k}
WD=dict(bg="workspace",tod="day",fg="desk",screenGlow="#ffffff")
WN=dict(bg="workspace",tod="night",fg="desk",screenGlow="#8fb8ff")
NG=dict(glow="#8fb8ff",eyebags=True)
d["header"]={"badge":"BÖLÜM 2","title":"Bir Gencin İş Arama Mücadelesi","w":270}
d["parts"]=[{"name":"b2","badge":"BÖLÜM 2","from":0},{"name":"b3","badge":"BÖLÜM 3","from":15}]
d["emphasis"]={"deneyim":"#ff3b4e","tecrübesi":"#ff3b4e","tecrübe":"#ff3b4e","şaşkındı":"#ffd400","engel":"#ff3b4e","pes":"#ffd400","etmedi":"#ffd400",
 "sessizliğini":"#ff3b4e","otomatik":"#ffd400","fark":"#ff3b4e","edilmemekten":"#ff3b4e","reddedilmekten":"#ffd400","deneyimi":"#ff3b4e","nerede":"#ffd400"}
jobdoc=lambda lines,**k:{**dict(type="doc",x=540,y=900,s=1.2,h=300,title="GRAFİK TASARIMCI",lines=lines,t0=.1,r=-3),**k}
S=[
{"from":0,**WD,"typing":True,"cam":{"z0":1,"z1":1.1},"chars":C("hope",look=6),"props":[pill("İŞ İLANLARI","#3a5bd9",t0=.2)]},
{"from":1,"bg":"stage","cam":{"z0":1,"z1":1.05},"chars":[],"props":[jobdoc([{"k":"POZİSYON","t":"Grafik Tasarımcı"},{"k":"ARANAN","t":"Üniversite mezunu"},{"k":"ARANAN","t":"Adobe programları"},{"k":"ARANAN","t":"Yaratıcı düşünce"}])]},
{"from":2,"bg":"dark","cam":{"z0":1,"z1":1.05},"chars":[],"props":[info("ARANAN ŞART","EN AZ 2 YIL",t0=.15)]},
{"from":3,**WD,"cam":{"z0":1.1,"z1":1.2,"y0":-60,"y1":-80},"chars":C("thinking",look=6)},
{"from":4,"bg":"dark","cam":{"z0":1,"z1":1.05},"chars":[],"props":[info("ARANAN ŞART","EN AZ 3 YIL",t0=.15)]},
{"from":5,"bg":"stage","cam":{"z0":1,"z1":1.04},"chars":[],"props":[jobdoc([{"k":"ARANAN","t":"İleri düzey program bilgisi","hl":True,"at":.3},{"k":"ARANAN","t":"Ekip çalışması"},{"k":"ARANAN","t":"Portfolyo"}],t0=.1)]},
{"from":5,"word":"profesyonel","bg":"stage","cam":{"z0":1.04,"z1":1.08},"chars":[],"props":[jobdoc([{"k":"ARANAN","t":"İleri düzey program bilgisi","hl":True,"at":-5},{"k":"ARANAN","t":"Profesyonel iş deneyimi","hl":True,"at":.2},{"k":"ARANAN","t":"Portfolyo"}],t0=-5)]},
{"from":6,**WD,"cam":{"z0":1.5,"z1":1.6,"y0":-170,"y1":-175},"chars":C("surprised")},
{"from":7,**WD,"cam":{"z0":1.4,"z1":1.3,"y0":-150,"y1":-130},"chars":C("sad",eyebags=True)},
{"from":8,**WD,"cam":{"z0":1.35,"z1":1.45,"y0":-150,"y1":-155},"chars":C("determined")},
{"from":9,**WD,"typing":True,"cam":{"z0":1,"z1":1.1},"chars":C("hope"),"props":[
  pill("ÇALIŞMAK","#3bceac",aw=[9,"çalışmak"],uw=[9,"üretmek"]),pill("ÜRETMEK","#ffd400",aw=[9,"üretmek"],uw=[9,"ve"]),pill("TECRÜBE KAZANMAK","#ff9f43",aw=[9,"tecrübe"])]},
{"from":10,"bg":"dark","cam":{"z0":1,"z1":1.05},"chars":[],"props":[{"type":"doors","t0":.1}]},
{"from":11,"bg":"dark","chars":[],"props":[{"type":"text","x":540,"y":900,"size":170,"c":"#ff3b4e","text":"TECRÜBE","t0":.05}]},
{"from":12,**WN,"cam":{"z0":1.45,"z1":1.55,"y0":-180,"y1":-185},"chars":C("thinking",look=-6,**NG)},
{"from":12,"word":"tecrübeyi","bg":"dark","chars":[],"props":[{"type":"text","x":540,"y":820,"size":130,"c":"#ffd400","text":"TECRÜBE","t0":.05},{"type":"text","x":540,"y":980,"size":130,"c":"#ffd400","text":"NEREDEN?","t0":.35},{"type":"sparkle","n":10,"c":"#ff3b4e","front":True}]},
{"from":13,"bg":"dark","chars":[],"props":[info("İŞE GİRMEK İÇİN","TECRÜBE",t0=.1)]},
{"from":14,"bg":"dark","chars":[],"props":[info("İŞE GİRMEK İÇİN","TECRÜBE",t0=-5,y=620),info("TECRÜBE İÇİN","İŞ","#ffd400",t0=.2,y=1060)]},
{"from":15,**WD,"cam":{"z0":1.05,"z1":1.18,"y0":-60,"y1":-90},"chars":C("determined"),"props":[{"type":"sparkle","n":12,"front":True}]},
{"from":16,"bg":"stage","cam":{"z0":1,"z1":1.05},"chars":[],"props":[dict(type="doc",x=540,y=900,s=1.2,h=300,title="ÖZGEÇMİŞ · EGE",t0=.1,r=-3,lines=[{"k":"EĞİTİM","t":"Üniversite · Mezun"},{"k":"BECERİLER","t":"Logo · Afiş · Arayüz"},{"k":"PROGRAMLAR","t":"Photoshop · Illustrator"}])]},
{"from":17,"bg":"stage","cam":{"z0":1,"z1":1.04},"chars":[],"props":[{"type":"laptop","x":540,"y":880,"s":1.35,"t0":.1,"content":"portfolio"},pill("PORTFOLYO","#2f9e8f",t0=.3)]},
{"from":18,**WN,"typing":True,"cam":{"z0":1,"z1":1.1},"chars":C("hope",glow="#8fb8ff"),"props":[pill("HER GÜN YENİ İLANLAR","#3a5bd9",t0=.2)]},
{"from":19,"bg":"dark2","cam":{"z0":1,"z1":1.04},"chars":[],"props":[dict(type="chat",x=540,y=900,s=1.0,t0=.1,time="14:32",title="Gönderilenler",sub="E-posta",icon="✉",msgs=[
  {"f":"out","t":"Reklam ajansı\nBAŞVURU GÖNDERİLDİ","b":True,"aw":[19,"reklam"],"time":"14:32"},
  {"f":"out","t":"Tasarım ofisi\nBAŞVURU GÖNDERİLDİ","b":True,"aw":[19,"tasarım"],"time":"14:33"},
  {"f":"out","t":"Şirket\nBAŞVURU GÖNDERİLDİ","b":True,"aw":[19,"şirketlere"],"time":"14:35"}])]},
{"from":20,"bg":"dark","chars":[],"props":[info("BAŞVURU","1","#ffd400",size=170,aw=[20,"bir"],uw=[20,"beş"],t0=0),info("BAŞVURU","5","#ff9f43",size=170,aw=[20,"beş"],uw=[20,"on"],t0=0),info("BAŞVURU","10","#ff3b4e",size=170,aw=[20,"on"],t0=0)]},
{"from":21,**WN,"cam":{"z0":1.4,"z1":1.5,"y0":-170,"y1":-175},"chars":C("tired",look=6,lookY=6,**NG),"props":[{"type":"phone","x":850,"y":1290,"s":.7,"r":10,"t0":.2,"front":True}]},
{"from":22,"bg":"street","tod":"dusk","cam":{"z0":1.05,"z1":1.15},"chars":C("hope",y=900,s=1.8,lookY=-6),"props":[{"type":"sparkle","n":14,"front":True}]},
{"from":22,"word":"yarın","bg":"workspace","tod":"day","fg":"desk","screenGlow":"#ffffff","cam":{"z0":1.4,"z1":1.5,"y0":-160,"y1":-165},"chars":C("hope",look=-8)},
{"from":23,"bg":"stage","cam":{"z0":1,"z1":1.05},"chars":[],"props":[{"type":"phone","x":540,"y":900,"s":1.7,"t0":.1},pill("0 YENİ MESAJ","#ff3b4e",t0=.4)]},
{"from":24,**WN,"cam":{"z0":1.4,"z1":1.5,"y0":-165,"y1":-170},"chars":C("sad",**NG)},
{"from":24,"word":"bazıları","bg":"dark2","cam":{"z0":1,"z1":1.04},"chars":[],"props":[dict(type="chat",x=540,y=900,s=1.0,t0=.1,time="09:12",title="Gelen kutusu",sub="E-posta",icon="✉",msgs=[
  {"f":"in","t":"Başvurunuz alınmıştır.\n(Otomatik mesaj)","who":"OTOMATİK YANIT","wc":"#ffd400","aw":[24,"otomatik"],"time":"09:12"}])]},
{"from":25,**WN,"cam":{"z0":1.2,"z1":1.5,"y0":-90,"y1":-175},"chars":C("sad",**NG)},
]
d["scenes"]=S
json.dump(d,open("sections/b23.def.json","w"),ensure_ascii=False,indent=1)
