import json
def C(emo,id="ege",x=540,y=1010,s=1.25,**k): return dict(id=id,x=x,y=y,s=s,emo=emo,**k)
pill=lambda b,c="#ffd400",**k:dict(type="pill",b=b,c=c,**k)
info=lambda label,text,c="#ff3b4e",**k:{**dict(type="info",x=540,y=860,w=400,h=130,label=label,text=text,c=c,size=96),**k}
txt=lambda text,y,c="#fff",size=90,**k:{**dict(type="text",x=540,y=y,size=size,c=c,text=text,t0=.1),**k}
WD=dict(bg="workspace",tod="day",fg="desk",screenGlow="#ffffff")
WN=dict(bg="workspace",tod="night",fg="desk",screenGlow="#8fb8ff")
OF=dict(bg="interview",fg="officedesk")
DN=dict(bg="dining",fg="diningtable")
NG=dict(glow="#8fb8ff",eyebags=True)
cl=lambda a,b,y0=-180,y1=-185:{"z0":a,"z1":b,"y0":y0,"y1":y1}   # yakın plan kamera
push=lambda a=1,b=1.1:{"z0":a,"z1":b}
HDR=lambda n:{"badge":f"BÖLÜM {n}","title":"Bir Gencin İş Arama Mücadelesi","w":270}
laptop=lambda content,**k:{**dict(type="laptop",x=540,y=880,s=1.35,t0=.1,content=content),**k}
def two(l,r): return [C(l,x=270,y=1040,s=.9),C(r,id="isveren",x=810,y=1040,s=.9)]
def three(a,b,c): return [C(a,id="baba",x=175,y=1070,s=.68),C(b,x=540,y=1070,s=.68),C(c,id="anne",x=905,y=1070,s=.68)]
D={}
# ---------------- BÖLÜM 4 ----------------
D["b4"]=dict(sentences=["Günlerden bir gün beklediği telefon sonunda geldi.","Bir şirket, Ege'yi iş görüşmesine davet etmişti.","Heyecanlandı.","Güzelce hazırlandı ve erkenden yola çıktı.","İçeri girdiğinde kendisini tanıttı.","Eğitiminden, yaptığı tasarımlardan ve kullanabildiği programlardan bahsetti.","Her şey güzel gidiyor gibiydi.","Derken beklediği soru geldi.","Daha önce nerelerde çalışmıştı?","Ege dürüstçe cevap verdi.","Henüz profesyonel bir iş deneyimi olmadığını söyledi.","İşveren kısa bir değerlendirmeden sonra kararını açıkladı.","Şirket, daha deneyimli bir adayla ilerlemek istiyordu.","Ege yine aynı cümleyi duymuştu.","Tecrübe eksikliği..."],
 emphasis={"telefon":"#ffd400","heyecanlandı":"#ffd400","soru":"#ff3b4e","nerelerde":"#ffd400","deneyimi":"#ff3b4e","deneyimli":"#ff3b4e","cümleyi":"#ff3b4e","tecrübe":"#ff3b4e","eksikliği":"#ff3b4e"},
 scenes=[
 {"from":0,"bg":"stage","cam":push(1,1.06),"chars":[],"props":[dict(type="phone",x=540,y=900,s=1.6,t0=.1,ring=True),pill("GELEN ARAMA","#2fb457",t0=.3)]},
 {"from":1,"bg":"dark2","cam":push(1,1.04),"chars":[],"props":[dict(type="chat",x=540,y=900,s=1.0,t0=.1,time="11:05",title="Görüşme Daveti",sub="E-posta",icon="✉",msgs=[{"f":"in","t":"Merhaba Ege, portfolyonu inceledik. Seni görüşmeye bekliyoruz.","who":"İNSAN KAYNAKLARI","wc":"#3bceac","time":"11:05"}])]},
 {"from":2,**WD,"cam":cl(1.45,1.55),"chars":[C("surprised")],"props":[dict(type="sparkle",n=12,front=True)]},
 {"from":3,"bg":"street","tod":"day","cam":push(1,1.1),"chars":[C("hope",s=1.7,y=900,look=6)],"props":[pill("GÖRÜŞME GÜNÜ","#3a5bd9",t0=.2)]},
 {"from":4,**OF,"cam":push(1,1.08),"chars":two("hope","neutral")},
 {"from":5,**OF,"cam":cl(1.45,1.55),"chars":[C("hope",look=-4)]},
 {"from":5,"word":"tasarımlardan","bg":"stage","cam":push(1,1.04),"chars":[],"props":[laptop("portfolio"),pill("TASARIMLARI","#2f9e8f",t0=.3)]},
 {"from":5,"word":"programlardan","bg":"interview","fg":"officedesk","cam":cl(1.45,1.55),"chars":[C("hope",look=4)],"props":[pill("PROGRAMLAR","#3a5bd9",t0=.1)]},
 {"from":6,**OF,"cam":push(1.06,1),"chars":two("happy","happy")},
 {"from":7,**OF,"mood":["#10182a",.35],"cam":cl(1.4,1.62),"chars":[C("stern",id="isveren")],"props":[pill("BEKLENEN SORU","#ff3b4e",t0=.2)]},
 {"from":8,**OF,"mood":["#10182a",.35],"cam":cl(1.62,1.7),"chars":[C("neutral",id="isveren")],"props":[pill("NERELERDE ÇALIŞTINIZ?","#ffd400",w=470,t0=.1)]},
 {"from":9,**OF,"cam":cl(1.45,1.52),"chars":[C("neutral",look=-5)]},
 {"from":10,"bg":"dark","cam":push(1,1.05),"chars":[],"props":[info("PROFESYONEL DENEYİM","0 YIL",t0=.15,size=110)]},
 {"from":11,**OF,"mood":["#10182a",.3],"cam":push(1,1.08),"chars":two("tired","stern")},
 {"from":12,"bg":"stage","cam":push(1,1.04),"chars":[],"props":[dict(type="doc",x=540,y=900,s=1.2,h=300,title="GÖRÜŞME NOTU",t0=.1,r=-3,lines=[{"k":"ADAY","t":"Ege"},{"k":"EĞİTİM","t":"Uygun"},{"k":"DENEYİM","t":"Yetersiz","hl":True,"at":.5}]),dict(type="stamp",x=700,y=1230,c="#e5484d",text="OLUMSUZ",t0=1.2,s=.8,front=True)]},
 {"from":13,**OF,"mood":["#000",.35],"cam":cl(1.4,1.55),"chars":[C("sad",eyebags=True)]},
 {"from":14,"bg":"dark","chars":[],"props":[txt("TECRÜBE",820,"#ff3b4e",150),txt("EKSİKLİĞİ",980,"#ff3b4e",130,t0=.5)]},
 ])
# ---------------- BÖLÜM 5 ----------------
D["b5"]=dict(sentences=["Eve döndüğünde yorgundu.","Günlerdir devam eden iş arama süreci onu hem zihinsel hem de duygusal olarak yıpratmıştı.","Akşam yemeğinde ailesinden biri ona sordu.","İşlerden bir haber var mıydı?","Ege her zamanki cevabını verdi.","Henüz yoktu.","Ama aramaya devam ediyordu.","Oysa içinde anlatamadığı birçok şey vardı.","Gelecek kaygısı, maddi sıkıntılar, kendi parasını kazanma isteği ve ailesine yük olmama düşüncesi...","Bir yandan iş arıyor, diğer yandan hayatın masraflarıyla mücadele ediyordu.","Mezuniyetle birlikte her şeyin kolaylaşacağını düşünmüştü.","Ama gerçek hayat, hiç de hayal ettiği gibi başlamamıştı."],
 emphasis={"yorgundu":"#ffd400","yıpratmıştı":"#ff3b4e","henüz":"#ffd400","yoktu":"#ffd400","anlatamadığı":"#ffd400","kaygısı":"#ff3b4e","sıkıntılar":"#ff3b4e","yük":"#ff3b4e","masraflarıyla":"#ff3b4e","kolaylaşacağını":"#ffd400","başlamamıştı":"#ff3b4e"},
 scenes=[
 {"from":0,"bg":"street","tod":"dusk","cam":push(1,1.08),"chars":[C("tired",s=1.7,y=900,eyebags=True)]},
 {"from":1,"bg":"dark2","cam":cl(1.35,1.5,-150,-160),"chars":[C("tired",**NG)],"props":[pill("İŞ ARAMA SÜRECİ","#a259ff",t0=.2)]},
 {"from":2,**DN,"cam":push(1,1.08),"chars":three("neutral","tired","hope")},
 {"from":3,**DN,"cam":cl(1.4,1.5),"chars":[C("thinking",id="anne")]},
 {"from":4,**DN,"cam":cl(1.4,1.5),"chars":[C("tired",eyebags=True)]},
 {"from":5,**DN,"cam":cl(1.5,1.58),"chars":[C("sad",eyebags=True)]},
 {"from":6,**DN,"cam":cl(1.5,1.55),"chars":[C("determined")]},
 {"from":7,**WN,"mood":["#000",.25],"cam":cl(1.45,1.58),"chars":[C("thinking",look=-6,**NG)]},
 {"from":8,"bg":"dark","chars":[],"props":[info("İÇİNDEKİ YÜK","GELECEK KAYGISI",size=64,w=440,aw=[8,"gelecek"],uw=[8,"maddi"]),info("İÇİNDEKİ YÜK","MADDİ SIKINTI","#ff9f43",size=64,w=440,aw=[8,"maddi"],uw=[8,"kendi"]),info("İÇİNDEKİ YÜK","KENDİ PARASI","#ffd400",size=64,w=440,aw=[8,"kendi"],uw=[8,"ailesine"]),info("İÇİNDEKİ YÜK","AİLEYE YÜK OLMAMAK","#a259ff",size=52,w=440,aw=[8,"ailesine"])]},
 {"from":9,**WN,"typing":True,"cam":push(1,1.1),"chars":[C("tired",y=1010,s=1.25,**NG)]},
 {"from":9,"word":"masraflarıyla","bg":"stage","cam":push(1,1.05),"chars":[],"props":[dict(type="doc",x=540,y=900,s=1.2,h=300,title="MASRAFLAR",t0=.1,r=-3,lines=[{"k":"HER AY","t":"Faturalar"},{"k":"HER GÜN","t":"Ulaşım","hl":True,"at":.4},{"k":"HER GÜN","t":"Yemek","hl":True,"at":.8}])]},
 {"from":10,"bg":"stage","mood":["#caa66a",.2],"cam":push(1.05,1),"chars":[C("happy",s=1.7,y=860,cap=True)],"props":[dict(type="confetti",t0=.1,front=True)]},
 {"from":11,**WN,"mood":["#000",.35],"cam":cl(1.3,1.6,-130,-180),"chars":[C("sad",**NG)]},
 ])
# ---------------- BÖLÜM 6 ----------------
D["b6"]=dict(sentences=["O gece uzun süre düşündü.","Acaba yeterince iyi değil miydi?","Eksikleri mi vardı?","Yoksa sadece doğru fırsat henüz karşısına çıkmamış mıydı?","Bir süre sonra bilgisayarını yeniden açtı.","Ama bu kez iş ilanlarına bakmadı.","Kendi tasarımlarını yapmaya başladı.","Yeni bir logo hazırladı.","Bir afiş tasarladı.","Farklı projeler üzerinde çalıştı.","Eksik olduğu konuları araştırdı, yeni şeyler öğrendi ve portfolyosunu geliştirdi.","Çünkü artık bir şeyi anlamıştı.","Birilerinin ona fırsat vermesini beklerken kendisi de gelişmeye devam etmeliydi.","Henüz başaramamış olmak, başarısız olduğu anlamına gelmiyordu.","Ve o, henüz pes etmeye hazır değildi."],
 emphasis={"düşündü":"#ffd400","yeterince":"#ffd400","eksikleri":"#ffd400","fırsat":"#ffd400","bakmadı":"#ff3b4e","logo":"#ffd400","afiş":"#ffd400","araştırdı":"#3bceac","öğrendi":"#ffd400","geliştirdi":"#ff9f43","anlamıştı":"#ffd400","gelişmeye":"#3bceac","başarısız":"#ff3b4e","pes":"#ffd400","değildi":"#ffd400"},
 scenes=[
 {"from":0,**WN,"cam":push(1,1.08),"chars":[C("thinking",**NG)]},
 {"from":1,**WN,"cam":cl(1.45,1.55),"chars":[C("thinking",look=-6,**NG)],"props":[pill("YETERİNCE İYİ Mİ?","#a259ff",w=400,t0=.1)]},
 {"from":2,**WN,"cam":cl(1.55,1.62),"chars":[C("tired",**NG)],"props":[pill("EKSİKLERİ Mİ VAR?","#ff9f43",w=400,t0=.1)]},
 {"from":3,"bg":"street","tod":"dusk","cam":push(1.05,1.15),"chars":[C("hope",s=1.8,y=900,lookY=-7)],"props":[dict(type="sparkle",n=16,front=True)]},
 {"from":4,**WN,"typing":True,"cam":push(1,1.08),"chars":[C("neutral",glow="#8fb8ff")]},
 {"from":5,"bg":"stage","cam":push(1,1.04),"chars":[],"props":[laptop("jobs"),pill("BU KEZ İLANLAR DEĞİL","#ff3b4e",w=420,t0=.3)]},
 {"from":6,**WN,"typing":True,"cam":push(1,1.1),"chars":[C("determined",glow="#8fb8ff")]},
 {"from":7,"bg":"stage","cam":push(1,1.04),"chars":[],"props":[laptop("logo"),pill("YENİ LOGO","#ffd400",t0=.3)]},
 {"from":8,"bg":"stage","cam":push(1.03,1),"chars":[],"props":[laptop("poster"),pill("AFİŞ","#2f9e8f",t0=.3)]},
 {"from":9,"bg":"stage","cam":push(1,1.04),"chars":[],"props":[laptop("portfolio"),pill("FARKLI PROJELER","#3a5bd9",t0=.3)]},
 {"from":10,**WN,"typing":True,"cam":push(1,1.1),"chars":[C("hope",glow="#8fb8ff")],"props":[pill("ARAŞTIRDI","#3bceac",aw=[10,"araştırdı"],uw=[10,"öğrendi"]),pill("ÖĞRENDİ","#ffd400",aw=[10,"öğrendi"],uw=[10,"portfolyosunu"]),pill("PORTFOLYOYU GELİŞTİRDİ","#ff9f43",w=420,aw=[10,"portfolyosunu"])]},
 {"from":11,**WN,"cam":cl(1.45,1.55),"chars":[C("hope",glow="#8fb8ff")],"props":[dict(type="sparkle",n=14,front=True)]},
 {"from":12,**WN,"cam":cl(1.5,1.4),"chars":[C("hope",glow="#8fb8ff")]},
 {"from":12,"word":"kendisi","bg":"dark","chars":[],"props":[info("KENDİSİ DE","GELİŞMEYE DEVAM","#3bceac",size=64,w=440,t0=.1),dict(type="sparkle",n=12,front=True)]},
 {"from":13,"bg":"dark","chars":[],"props":[txt("HENÜZ",640,"#fff",90),txt("BAŞARAMAMAK",750,"#fff",100,t0=.3),dict(type="text",x=540,y=930,size=90,c="#ff3b4e",text="BAŞARISIZLIK",aw=[13,"başarısız"]),dict(type="text",x=540,y=1040,size=100,c="#ff3b4e",text="DEĞİL",aw=[13,"anlamına"])]},
 {"from":14,**WN,"cam":cl(1.5,1.65,-170,-185),"chars":[C("determined",glow="#8fb8ff")],"props":[dict(type="sparkle",n=16,c="#ffd400",front=True)]},
 ])
# ---------------- BÖLÜM 7 ----------------
D["b7"]=dict(sentences=["Yeni bir sabah...","Ege yine bilgisayarının başındaydı.","Telefonuna bir bildirim geldi.","Bir şirket, portfolyosunu beğenmiş ve kendisiyle görüşmek istiyordu.","Yüzünde küçük bir tebessüm oluştu.","Belki bu görüşme de istediği gibi geçmeyecekti.","Belki önünde hâlâ aşması gereken birçok engel vardı.","Ama artık biliyordu.","Bir insanın değeri, aldığı ret cevaplarıyla ölçülmez.","Çünkü her büyük başarı, bir zamanlar küçük bir umutla başlamıştır.","Bu, Ege'nin hikâyesiydi.","Ama aslında binlerce gencin hikâyesiydi.","Her genç, bir fırsatı hak eder."],
 emphasis={"sabah":"#ffd400","bildirim":"#ffd400","beğenmiş":"#3bceac","tebessüm":"#ffd400","engel":"#ff3b4e","biliyordu":"#ffd400","değeri":"#ffd400","ölçülmez":"#ffd400","umutla":"#ffd400","binlerce":"#ffd400","fırsatı":"#ffd400","hak":"#ffd400","eder":"#ffd400"},
 scenes=[
 {"from":0,**WD,"cam":push(1,1.08),"chars":[C("neutral",y=1010,s=1.25,look=6)],"props":[pill("YENİ BİR SABAH","#ffd400",t0=.2)]},
 {"from":1,**WD,"typing":True,"cam":push(1.04,1.12),"chars":[C("hope")]},
 {"from":2,"bg":"stage","cam":push(1,1.05),"chars":[],"props":[dict(type="phone",x=540,y=900,s=1.7,t0=.1,msg=["Yeni E-posta","Görüşme Daveti"]),pill("YENİ BİLDİRİM","#3a5bd9",t0=.3)]},
 {"from":3,"bg":"dark2","cam":push(1,1.04),"chars":[],"props":[dict(type="chat",x=540,y=900,s=1.0,t0=.1,time="09:41",title="Yeni Şirket",sub="E-posta",icon="✉",msgs=[{"f":"in","t":"Portfolyonu çok beğendik.","who":"İNSAN KAYNAKLARI","wc":"#3bceac","aw":[3,"portfolyosunu"],"time":"09:41"},{"f":"in","t":"Seninle görüşmek istiyoruz.","who":"İNSAN KAYNAKLARI","wc":"#3bceac","aw":[3,"kendisiyle"],"time":"09:41"}])]},
 {"from":4,**WD,"cam":cl(1.45,1.55),"chars":[C("happy")],"props":[dict(type="sparkle",n=16,front=True)]},
 {"from":5,**WD,"cam":cl(1.5,1.45),"chars":[C("thinking",look=-6)]},
 {"from":6,"bg":"dark","cam":push(1,1.05),"chars":[],"props":[dict(type="doors",t0=.1)]},
 {"from":7,**WD,"cam":cl(1.45,1.62),"chars":[C("determined")]},
 {"from":8,"bg":"dark","chars":[],"props":[txt("İNSANIN DEĞERİ",760,"#ffd400",96),txt("RET CEVAPLARIYLA",920,"#fff",84,aw=[8,"aldığı"]),dict(type="text",x=540,y=1040,size=100,c="#ff3b4e",text="ÖLÇÜLMEZ",aw=[8,"ölçülmez"])]},
 {"from":9,"bg":"street","tod":"dusk","cam":push(1.05,1.14),"chars":[C("hope",s=1.8,y=900,lookY=-6)],"props":[dict(type="sparkle",n=18,front=True)]},
 {"from":10,**WD,"typing":True,"cam":push(1,1.1),"chars":[C("happy")]},
 {"from":11,"bg":"stage","cam":push(1,1.06),"chars":[C("hope",x=190,y=1040,s=.7),C("happy",id="zeynep",x=540,y=1040,s=.7),C("determined",id="can",x=890,y=1040,s=.7)],"props":[dict(type="sparkle",n=18,front=True)]},
 {"from":12,"bg":"dark","noCap":True,"noHeader":True,"chars":[],"props":[dict(type="endcard",t0=.2,lines=[{"t":"Her genç,"},{"t":"bir fırsatı hak eder.","c":"#ffd400"}])]},
 ])
for k,v in D.items():
    n=int(k[1:]);d={"audio":f"audio/{k}.mp3","header":HDR(n),**v}
    json.dump(d,open(f"sections/{k}.def.json","w"),ensure_ascii=False,indent=1)
