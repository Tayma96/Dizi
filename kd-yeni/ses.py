#!/usr/bin/env python3
# Kırmızı Düğme · yeni film sesi: müzik ve efektlerin çoğu burada sentezlenir (ücretsiz, bize ait).
import numpy as np,subprocess,sys,os,json
from scipy.signal import fftconvolve,butter,sosfilt
K=os.path.dirname(os.path.abspath(__file__))
ZM=json.loads(subprocess.run(['node','-e',"import('./bolum.mjs').then(m=>console.log(JSON.stringify(m.ZAMAN)))"],cwd=K,capture_output=True,text=True,check=True).stdout) # süreler tek yerden: bolum.mjs
SR=48000;D=ZM['D'];N=int(D*SR);rg=np.random.default_rng(7);P=K+'/../dizi-studio/public/'
def yukle(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',P+f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout;return np.frombuffer(r,np.float32).astype(float)
def bp(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x)
    return x
T=lambda d:np.arange(int(d*SR))/SR
gur=lambda d:rg.standard_normal(int(d*SR))
def zar(x,a=.002,r=.02):
    n=len(x);i=min(n,int(a*SR));j=min(n,int(r*SR));x=x.copy();x[:i]*=np.linspace(0,1,i);x[n-j:]*=np.linspace(1,0,j);return x
class Iz:
    def __init__(s):s.b=np.zeros((N+SR*6,2))
    def ekle(s,t,x,g=1,pan=0):
        i=int(t*SR)
        if i<0:x=x[-i:];i=0
        n=min(len(x),len(s.b)-i)
        if n<=0:return
        l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414
        if x.ndim==1:s.b[i:i+n,0]+=x[:n]*g*l;s.b[i:i+n,1]+=x[:n]*g*r
        else:s.b[i:i+n]+=x[:n]*g
def ir(d,hi=5200,lo=180,on=.012):
    t=T(d);o=np.stack([bp(gur(d),lo,hi)*np.exp(-t*6.9/d) for _ in(0,1)],1);o[:int(on*SR)]*=.1;return o/np.sqrt((o**2).sum(0))
IRb,IRk=ir(3.4),ir(.7,7000)
def yanki(b,R,g):return b+g*np.stack([fftconvolve(b[:,k],R[:,k])[:len(b)] for k in(0,1)],1)
mu,fx,vo,am=Iz(),Iz(),Iz(),Iz()
hz=lambda m:440*2**((m-69)/12)
# ── çalgılar
def kutu(m,d=2.2,v=1):
    t=T(d);f=hz(m);x=sum(a*np.sin(6.283*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,2.2),(2.0,.25,3.5),(2.76,.32,6),(5.4,.16,11),(8.9,.06,20)));return zar(x*v*.3+bp(gur(d),3000)*np.exp(-t*220)*.06*v)
def pizz(m,d=.7,v=1,s=.5):
    f=hz(m);n=int(SR/f);b=bp(gur(n/SR+.01),None,2600)[:n];b-=b.mean();L=int(d*SR);o=np.zeros(L);p=0.
    # Karplus-Strong (blok blok)
    buf=b.copy();i=0
    while i<L:
        k=min(n,L-i);o[i:i+k]=buf[:k];buf=.996*(s*buf+(1-s)*np.roll(buf,1));i+=n
    return zar(bp(o,60)*np.exp(-T(d)[:L]*3.4)/ (np.abs(o).max()+1e-9)*v)
def yayli(ms,d,v=1,a=.6,r=.8,hi=1500,tr=0):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for dt in(-.09,.0,.07):
            f=hz(m+dt)*(1+.0025*np.sin(6.28*5.1*t+m));ph=np.cumsum(f)/SR;x+=2*(ph%1)-1
    x=bp(x,120,hi)/len(ms)/2.4
    if tr:x*=.55+.45*np.abs(np.sin(np.pi*tr*t))
    return zar(x*v,a,r)
def sub(f0,f1,d,v=1,q=3):
    t=T(d);f=f1+(f0-f1)*np.exp(-t*18);return zar(np.sin(6.283*np.cumsum(f)/SR)*np.exp(-t*q)*v)
# ── efektler
def klank(v=1): # büyük mekanik basış
    d=1.1;t=T(d);x=sub(150,46,d,1.1,5)+bp(gur(d),900,5000)*np.exp(-t*60)*.6
    for f,q,a in((212,9,.3),(347,12,.24),(611,16,.18),(1240,26,.12)):x+=a*np.sin(6.283*f*t)*np.exp(-t*q)
    y=np.zeros(len(t));k=int(.055*SR);y[k:]=x[:-k]*.35;return np.tanh((x+y)*1.3)*v
def flap(v=1,f=1):
    d=.05;t=T(d);return (bp(gur(d),1300*f,7000)*np.exp(-t*150)+.5*np.sin(6.283*420*f*t)*np.exp(-t*120))*v
def cevir(iz,t0,n,g=.5):
    # tabela: harf başına ~55 ms çevrim, soldan sağa durur
    for i in range(n):
        s=.18+i*.045
        for k in range(int(s/.055)):iz.ekle(t0+k*.055+rg.random()*.02,flap(.32+.2*rg.random(),.85+rg.random()*.4),g,(i/n-.5)*.7)
        iz.ekle(t0+s,flap(1,.62),g*1.5,(i/n-.5)*.7)
def tis(d,v=1,lo=1800,hi=9000):
    t=T(d);return zar(bp(gur(d),lo,hi)*np.exp(-t*3/d)*v,.02,.1)
def surgu(d,v=1):
    t=T(d);return zar(bp(gur(d),160,900)*(.6+.4*np.sin(6.28*31*t))*v+bp(gur(d),2500,6000)*.12*v,.05,.06)
def cin(f=2093,d=1.6,v=1):
    t=T(d);return sum(a*np.sin(6.283*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,4),(2.4,.5,7),(4.1,.3,12)))*v*.4
def whoosh(d,v=1,f0=300,f1=2600):
    t=T(d);u=t/d;x=gur(d);o=np.zeros(len(t));B=1024
    for i in range(0,len(t),B):
        f=f0+(f1-f0)*np.sin(np.pi*u[i])**2;seg=x[max(0,i-B):i+B];o[i:i+B]=bp(seg,f*.6,f*1.6,1)[-len(o[i:i+B]):] if len(seg)>B else 0
    return o*np.sin(np.pi*u)**1.5*v
def yukselis(d,v=1):
    t=T(d);u=t/d;f=90*2**(u*2.6);return zar((np.sin(6.283*np.cumsum(f)/SR)*.3+bp(gur(d),700,6000)*.35*u)*u**2.2*v,.05,.004)
def kalp(v=1):
    x=np.zeros(int(.5*SR));a=sub(95,48,.22,1,14);x[:len(a)]+=a;k=int(.19*SR);x[k:k+len(a)]+=a*.65;return x*v
def patlak(v=1): # ışık şalteri
    d=1.4;t=T(d);return (sub(120,38,d,1.2,4)+bp(gur(d),200,3200)*np.exp(-t*34)*.9+np.sin(6.283*98*t)*np.exp(-t*7)*.2)*v
def hopp(t0,d,v=1): # höpürdetme
    t=T(d);am2=.5+.5*np.sign(np.sin(6.28*np.cumsum(26+14*np.sin(t*9))/SR));return zar(bp(gur(d),700,3400)*(.35+.65*bp(am2,None,90))*np.sin(np.pi*t/d)**.6*v,.03,.05)
def aah(d,f=128,v=1,h=700):
    t=T(d);p=f*(1.12-.26*t/d);ph=np.cumsum(p)/SR;x=2*(ph%1)-1+gur(d)*.18;return zar((bp(x,h*.8,h*1.2,2)+.7*bp(x,1050,1400,2)+.25*bp(x,None,300))*v,.08,.3)
# ═ zaman çizelgesi (bölüm.mjs ile birebir)
S=dict(ZM['S']);S['BAS']=S['BASLIK']
def Z(c,u): # çekim içi an (esnetilmiş) → film zamanı
    W=ZM['esnet'].get({'BAS':'BASLIK'}.get(c,c));return S[c]+(float(np.interp(u,[a for a,_ in W],[b for _,b in W])) if W else u)
E=lambda f:yukle('ses/efekt/'+f+'.mp3')
el=lambda f,g:(lambda x:zar(x/(np.abs(x).max()+1e-9)*g,.005,.05))(yukle('../../kd-yeni/ses/'+f+'.mp3'))
# oda tonu
rt=bp(gur(D),40,240)*.022+bp(gur(D),2000,5000)*.0016;rt[int((S['SON']-.07)*SR):]=0;am.ekle(0,rt)
# A1
fx.ekle(0,flap(1,.6),.5);cevir(fx,0,4,.32)
for i in range(4):fx.ekle(.3+i*.56,kalp(.5+.14*i))
fx.ekle(1.2,yukselis(1.35,.5));fx.ekle(Z('A1',2.12),klank(1.25))
# A2
A2=S['A2'];fx.ekle(A2,klank(.7));fx.ekle(A2+.3,tis(.6,.35));fx.ekle(A2+.36,surgu(.6,.8),1,-.4);fx.ekle(A2+.8,surgu(.55,.5),1,-.4);fx.ekle(A2+1.3,cin(1976,1.8,.4),1,-.4)
# A3
fx.ekle(Z('A3',1.42),el('fx_hop',.6));fx.ekle(Z('A3',1.5),whoosh(1.7,.3,1800,260))
for i in range(26):fx.ekle(Z('A3',1.55)+i*.06,kutu(96-i*.9,.35,.10),.5,rg.random()-.5)
# A4-A6
g=E('b5_irkilme');fx.ekle(Z('A4',.45),g,.55,.3)
fx.ekle(Z('A5',1.36),klank(.55));fx.ekle(Z('A5',1.36),sub(60,30,1.4,.9,2.4))
def pano(t,v,a,b=.72):
    cevir(fx,t,len(v),.42)
    if a:fx.ekle(t+b,sub(110,42,.9,.75,5));cevir(fx,t+b,len(a),.5)
pano(S['A6'],'CAY','RENK')
cevir(fx,S['BAS'],7,.5);fx.ekle(Z('BAS',1.32),klank(.8))
# B
fx.ekle(Z('B2',2.36),whoosh(.45,.6));fx.ekle(Z('B3',.13),klank(1.35));y=E('b13p3_yumruk');fx.ekle(Z('B3',.11),y,.7)
cevir(fx,S['B4'],7,.42);fx.ekle(Z('B4',.2),tis(.5,.3));fx.ekle(Z('B4',.62),cin(1568,1.2,.3))
fx.ekle(Z('B5',.38),whoosh(.42,.2,500,2400)) # derin nefes
fx.ekle(Z('B5',2.55),flap(1,.5),.5);t=T(1.5);fx.ekle(Z('B5',.95),zar(np.sin(6.283*6200*t)*.012+np.sin(6.283*50*t)*.02,.2,.4)) # sessizlik: yalnız kulak çınlaması
fx.ekle(Z('B5',3.4),sub(70,28,1.8,1.2,2));
fx.ekle(Z('B6',.0),sub(110,42,.9,.75,5));cevir(fx,Z('B6',.05),6,.5)
fx.ekle(Z('B7',.2),g,.35,.5);fx.ekle(Z('B7',.6),el('fx_puskur',.8),1,-.2);fx.ekle(Z('B7',.64),tis(.4,.5,900,7000),1,-.2);fx.ekle(Z('B7',.64),bp(gur(.12),200,1400)*np.exp(-T(.12)*30)*.9,1,-.2)
for i in range(16):fx.ekle(Z('B7',.95)+rg.random()*.7,cin(900+rg.random()*900,.08,.10),1,rg.random())
# C: telefon titreşimi + zil (zilin ezgisi filmin teması)
TEMA=[69,74,77,76,74,69,70,74,79,77,76,73]
def zil(t0,n,g):
    for k in range(n):
        d=.62;t=T(d);v=zar((np.sign(np.sin(6.283*150*t))*.25+np.sin(6.283*75*t)*.5)*.5,.01,.03);fx.ekle(t0+k,bp(v,90,900),g*.5)
        for j in range(6):fx.ekle(t0+k+j*.105,bp(kutu(TEMA[(j+k*3)%12]+12,.4,.8),500,6500),g*.6)
zil(S['C1'],1,.75);zil(S['C1']+1,1,.6);zil(S['C2']+.6,2,.3);zil(S['C3']+.05,1,.95);zil(S['C3']+1.05,1,.5)
for i in range(7):fx.ekle(Z('C2',.2)+i*.62,kalp(.35+.05*i))
fx.ekle(Z('C3',.75),yukselis(.87,.4));fx.ekle(Z('C3',1.62),klank(1))
cevir(fx,S['C4'],5,.42)
fx.ekle(Z('C5',.05),cin(1318,.5,.25));fx.ekle(Z('C5',.18),cin(1760,.6,.25))
fx.ekle(Z('C5',1.8),whoosh(.35,.3));
for i in range(3):fx.ekle(Z('C5',3.76)+i*.17,zar(np.sin(6.283*480*T(.13)),.005,.01)*.13)
fx.ekle(S['C6'],sub(110,34,1.6,1,3));cevir(fx,Z('C6',.05),3,.55)
# boya dökülmesi
for i in range(70):u=i/70;fx.ekle(Z('C7',.4)+u*1.55+rg.random()*.04,kutu(92-u*26+rg.integers(-4,5),.3,.12),.55,rg.random()*1.2-.6)
fx.ekle(Z('C7',.35),whoosh(1.7,.35,3000,400));fx.ekle(Z('C7',.4),el('fx_boya',.7)[:int(2.1*SR)],.8)
# silgi: 15 gidiş-geliş, ekrandaki hızla
for k in range(15):
    d=1.25/15;t=T(d);x=bp(gur(d),900+500*(k%2),5200)*np.sin(np.pi*t/d)**.7;fx.ekle(Z('C7',2.75)+k*d,x,.55,.35 if k%2 else -.35)
fx.ekle(Z('C7',2.7),el('fx_silgi',.6)[:int(1.35*SR)],.7)
for t0,v in((3.31,1),(3.55,.45),(3.72,.2)):fx.ekle(S['C7']+t0,(bp(gur(.16),500,5200)*np.exp(-T(.16)*46)+.5*sub(190,120,.16,1,20))*v,.95,.2)
# D: örgü şişleri; tek ses
for i in range(7):fx.ekle(Z('D1',.15)+i*.349,(np.sin(6.283*(2350 if i%2 else 2050)*T(.07))*np.exp(-T(.07)*85)+bp(gur(.07),2500)*np.exp(-T(.07)*160)*.3),.24,.45)
fx.ekle(Z('D2',.45),whoosh(.3,.25));fx.ekle(Z('D2',.72),cin(1200,.12,.3))
for a in(1.15,1.62,2.22):fx.ekle(S['D3']+a,zar(np.sin(6.283*880*T(.12))+.4*np.sin(6.283*1760*T(.12)),.004,.03)*.16)
fx.ekle(Z('D3',.3),yukselis(2.3,.8))
for i,a in enumerate((0,.32,.62)):fx.ekle(S['D4']+a,patlak(.95+.2*i),1,(-.5,.5,0)[i])
q=S['D4']+.95
fx.ekle(q-.02,klank(.4));cevir(fx,q+.35,4,.5);cevir(fx,q+.6,5,.55)
for i in range(6):fx.ekle(q+.2+i*.604,kalp(.75+.09*i))
t=T(3.25);fx.ekle(q,zar(np.sin(6.283*36.7*t)*.22+bp(gur(3.25),50,170)*.14,.4,.01));fx.ekle(q+1.6,yukselis(1.62,.7))
fx.ekle(q+3.22,klank(1.5))
# ═ MÜZİK: oyuncak vals (re minör)
def vals(t0,ol,bpm=138,mel=1,bas_=1,tr=0,g=1,cal=kutu):
    v=60/bpm;AK=[(50,(62,65,69)),(50,(62,65,69)),(43,(62,67,70)),(45,(61,64,67)),(50,(62,65,69)),(46,(62,65,70)),(43,(58,62,67)),(45,(61,64,67))]
    M=[[69,74,77],[76,74,69],[70,74,79],[77,76,73],[81,77,74],[82,81,77],[79,77,76],[73,None,69]]
    for o in range(ol):
        b,a=AK[o%8];tt=t0+o*3*v
        if bas_:
            mu.ekle(tt,pizz(b-12+tr,.9,.95),g*.62)
            for k in(1,2):
                for m in a:mu.ekle(tt+k*v+rg.random()*.008,pizz(m+tr,.3,.34),g*.5,(m-65)*.06)
        if mel:
            for k,m in enumerate(M[o%8]):
                if m:mu.ekle(tt+k*v+rg.random()*.01,cal(m+tr+(0 if mel==1 else 12),1.6,.8),g*.5,.15)
vals(S['A2']+.05,6);  # A2-A3: neşeli, renk çekilirken bant yavaşlar (aşağıda)
mu.ekle(S['A4'],yayli((62,63,69),3.3,.35,.5,.3,1900,9))
for m in(38,50,57,62):mu.ekle(S['BAS'],yayli((m,),1.35,.55,.01,.25,2200))
for k,m in enumerate((74,77,81,86)):mu.ekle(S['BAS']+k*.14,kutu(m,1.6,.8),.7)
vals(S['B1'],3,132,1,1,0,.62);vals(S['B1']+3*3*60/132,2,146,2,1,0,.8)
mu.ekle(Z('B2',1.2),yayli((50,57,62,65),1.65,.5,.8,.02,2600,12))
mu.ekle(S['B4'],pizz(50,.9),.6);mu.ekle(Z('B4',.45),pizz(57,.9),.5)
mu.ekle(S['B5'],yayli((57,61,64,69),.93,.4,.3,.01,2600,14)) # nefes → kesilir: sessizlik
mu.ekle(Z('B5',3.4),yayli((38,39,50,56,57),1.7,.75,.01,.7,1700,11))
for i,m in enumerate((62,61,58,57,50)):mu.ekle(Z('B7',.95)+i*.13,pizz(m,.6,.9),.6)
# C: duygu
for i,(a,d) in enumerate((((50,57,62,65),2.2),((46,58,62,65),2.3),((41,57,60,65),2.2))):mu.ekle(Z('C1',.2)+i*2.1,yayli(a,d+.5,.42,.9,.9,1100))
mu.ekle(Z('C5',.2),yayli((46,53,58,62,65),2.7,.45,.6,.6,1300));mu.ekle(Z('C5',1.75),yayli((45,52,57,58,64),2.6,.45,.6,.05,1300,7))
for t0,m in((0,69),(.42,74),(.84,77),(1.3,76),(1.75,74),(2.2,69),(2.75,70),(3.3,74),(3.95,79)):mu.ekle(S['C7']+t0,kutu(m,2.6,.95),.75*(1-t0*.08),-.1)
mu.ekle(S['C7'],yayli((38,45,53),3.9,.4,.8,1.2,700))
vals(S['D3'],2,120,2,0,-2,.8);mu.ekle(S['D3'],yayli((36,43,48,51),2.6,.6,1.6,.01,1100,6))
m=mu.b
def bant(m,t0,t1,son=.42): # bant yavaşlaması: hız 1 → son, sonra sus
    i,j=int(t0*SR),int(t1*SR);u=np.linspace(0,1,j-i);h=1-(1-son)*u**1.4;p=i+np.cumsum(h);x=np.stack([np.interp(p,np.arange(len(m)),m[:,k]) for k in(0,1)],1)*(1-u**5)[:,None];m[i:j]=x
A3=S['A3'];bant(m,A3+1.45,A3+3.4);m[int((A3+3.4)*SR):int(S['A4']*SR)]*=0
def kes(m,t0,t1,f=.012):
    i,j,k=int(t0*SR),int(t1*SR),int(f*SR);e=np.ones(len(m));e[i:j]=0;e[i-k:i]=np.linspace(1,0,k);m*=e[:,None]
kes(m,S['B2T'],S['B2C']);kes(m,Z('B3',.11),S['B4']);kes(m,Z('B5',.95),Z('B5',3.39));kes(m,S['D1']-.02,S['D3']);kes(m,S['D4'],D+5)
kes(m,Z('C5',3.3)-.1,S['C6']) # "kızım yok ki": yalnız oda
for i,n in enumerate((74,77,76,73)):Iz.ekle(mu,S['B2T']+.25+i*.62,kutu(n,2,.7),.42,-.3) # teyzeye tek müzik kutusu
m=mu.b;mus=yanki(m,IRb,.34)
kes(mus,Z('B5',1.1),Z('B5',3.39),.15);kes(mus,Z('D1',.6),S['D3'],.6);kes(mus,Z('D4',.02),D+5)
# ═ SESLER
uz=Iz()
for id_,a,b,c,at,kim,yazi,o in ZM['replik']:
    x=yukle('../../kd-yeni/ses/'+id_+'.mp3')[int(a*SR):int(b*SR)];x=zar(bp(x,85),.008,.06);e=np.sqrt(fftconvolve(x*x,np.ones(2400)/2400)[:len(x)].clip(0));akt=np.percentile(e,88)+1e-9
    x=np.tanh(x/akt*.34)*o['g'] # konuşma seviyesi eşitlenir, tepe yumuşar
    if o.get('tel'):x=np.tanh(bp(x,380,3300,3)*2.0)*.62
    if o.get('bogk'):x=bp(x,None,650,3)*1.7
    t0=S[c]+at;pan=o.get('pan',0)
    if o.get('uzak'):uz.ekle(t0,x,.45,pan);x=x*.95
    if o.get('eko'):
        for d,g in((.31,.26),(.62,.15),(.95,.08)):vo.ekle(t0+d,bp(x,250,2400),g,.6 if d<.5 else -.6)
    vo.ekle(t0,x,1,pan)
v=yanki(vo.b,IRk,.10);v=yanki(v,IRb,.045);v+=yanki(uz.b,IRb,.5)-uz.b
env=np.abs(v).max(1);w=int(.12*SR);env=fftconvolve(env,np.ones(w)/w)[:len(env)];duck=1/(1+7*np.clip(env,0,.4))
f=yanki(fx.b,IRb,.16);kes(f,D-.5,D+5,.6)
mix=(mus*.62*duck[:,None]+f*.62*(duck[:,None]**.5)+v*.95+am.b)[:N]
for n,x in(('muzik',mus),('efekt',f),('ses',v)):print(n,round(20*np.log10(np.sqrt((x[:N]**2).mean())+1e-9),1),'dB rms')
mix=np.tanh(mix*.9)*.9
out=sys.argv[1];raw=out+'.raw.wav'
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-',raw],stdin=subprocess.PIPE);p.communicate(mix.astype(np.float32).tobytes())
import json,re
r=subprocess.run(['ffmpeg','-hide_banner','-i',raw,'-af','loudnorm=I=-14:TP=-1.2:LRA=14:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):])
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',f"loudnorm=I=-14:TP=-1.2:LRA=14:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar','48000',out]);os.remove(raw);print(j['input_i'],'→ -14')
