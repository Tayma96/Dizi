#!/usr/bin/env python3
# B21 S1–S2 sesi: python3 b21/ses21.py cikti.wav  (sentez + dizinin kendi efektleri; replikler ElevenLabs v4)
import sys,os,re,json,subprocess
K=os.path.dirname(os.path.abspath(__file__));KD=K+'/..'
ZM=json.loads(subprocess.run(['node','-e',"import('./b21/bolum21.mjs').then(m=>console.log(JSON.stringify(m.ZAMAN)))"],cwd=KD,capture_output=True,text=True,check=True).stdout)
RP=json.load(open(K+'/replik.json'));ust=open(KD+'/ses.py').read();ust=ust[:ust.index('# ═ zaman çizelgesi')];ust=re.sub(r'^ZM=.*$','',ust,flags=re.M).replace('K=os.path.dirname(os.path.abspath(__file__))',f'K={KD!r}');exec(ust)
S=ZM;E=lambda f,g=.6,kes_=None:(lambda x:zar(x/(np.abs(x).max()+1e-9)*g,.004,.06))((lambda x:x if kes_ is None else x[:int(kes_*SR)])(yukle('ses/efekt/'+f+'.mp3')))
Z=lambda c,u:S[c]+u
# oda: havalandırma + çok kısık floresan; karanlıktan sonra floresan yok
rt=bp(gur(D),40,220)*.024+bp(gur(D),1800,4500)*.0014;am.ekle(0,rt)
t=T(S['A5']+2.9);am.ekle(0,zar((np.sin(6.283*100*t)*.006+np.sign(np.sin(6.283*100*t))*.0016+bp(gur(len(t)/SR),5200,7200)[:len(t)]*.002),1.5,.02))
tk=lambda v:(bp(gur(.03),2200,6500)*np.exp(-T(.03)*260)+.4*np.sin(6.283*1900*T(.03))*np.exp(-T(.03)*200))*v
for i in range(int(D)):
    if not(S['AD']-1.4<i<S['AD']+2.2) and not(Z('B4',1.7)<i<Z('B4',2.7)):am.ekle(i+.5,tk(.05 if i%2 else .038),1,.6)
def gicir(d,v=1,f0=210,f1=330,s=3): # menteşe: yapış-kay
    r=np.random.default_rng(s);t=T(d);hiz=38+26*np.sin(t*3.1+s)+18*np.sin(t*7.3);ph=np.cumsum(np.clip(hiz,9,90))/SR;f=f0+(f1-f0)*t/d+22*np.sin(t*9);im=np.zeros(len(t));im[np.nonzero(np.diff(np.floor(ph)))[0]]=1;h=T(.05);o=np.zeros(len(t))
    for k,a in((1,1),(2.31,.6),(4.1,.35),(6.7,.2)):
        g=np.sin(6.283*(f0+f1)/2*k*h)*np.exp(-h*90);o+=a*fftconvolve(im*(1+.3*r.standard_normal(len(im))),g)[:len(t)]
    return zar(bp(o,150,5200)*.34*v,.08,.15)
# ── A1
mu.ekle(0,yayli((26,33,38),6.2,.5,1.5,1.4,420));mu.ekle(.6,yayli((74,75),7.5,.10,3,2,2600,0))
fx.ekle(.72,gicir(1.0,.22,520,640,5),1,-.3);fx.ekle(1.72,E('b13_depo_kol',.5,.8),1,-.3);fx.ekle(1.74,klank(.28))
fx.ekle(2.0,gicir(1.5,.75),1,-.2);fx.ekle(S['A3']-.2,gicir(2.0,.5,190,250,9),1,.2)
# ── A2–A4
for a in(.05,1.3,2.6,3.9,5.2):fx.ekle(Z('A2',a),kalp(.18))
fx.ekle(Z('A2',.15),E('b12p3s_kumas',.22,1.2));mu.ekle(S['A3'],yayli((38,44,50),2.6,.42,.7,.5,700,0))
fx.ekle(Z('A4',2.5),E('b10p2_floresan_tik',.2) if os.path.exists(P+'ses/efekt/b10p2_floresan_tik.mp3') else E('b13_floresan_tik',.35,.8),1,.4)
fx.ekle(Z('A4',4.0),E('b12p3s_kavra',.35,.5));fx.ekle(Z('A4',4.1),pizz(38,1.2,.9),.5)
# ── A5 ışıklar
for i,a in enumerate((.95,1.5,2.0,2.45,2.95)):
    v=(.32,.45,.6,.8,1.15)[i];x=patlak(v);fx.ekle(Z('A5',a),bp(x,None,(900,1500,2600,5000,9000)[i]),1,(.1,-.1,.1,-.1,0)[i]);mu.ekle(Z('A5',a),sub(70-i*4,34,1.2,.5+.12*i,3))
    if i<4:fx.ekle(Z('A5',a+.24),E('b10p2_agir_adim',.16+.1*i,.7),1,.1)
mu.ekle(S['A5'],yayli((50,51,56,57),3.0,.34,1.6,.01,1500,9));fx.ekle(Z('A5',1.9),yukselis(1.05,.5))
for i in range(4):fx.ekle(Z('A5',3.2)+i*.5,kalp(.3+.05*i))
# ── başlık
mu.ekle(S['AD'],sub(82,30,2.6,1.3,1.6));fx.ekle(S['AD'],klank(1.1));fx.ekle(S['AD'],E('b13_neon',.3,1.8))
TM=[(0,74),(.25,77),(.5,81),(.86,80),(1.12,77),(1.4,73)]
for a,m in TM:mu.ekle(Z('AD',a),kutu(m,2,.85),.75,-.1)
# ── B1 parmaklar
for i in range(4):
    q=Z('B1',.35+i*.42+.2);fx.ekle(q,(bp(gur(.09),900,6000)*np.exp(-T(.09)*90)+np.sin(6.283*(340+40*i)*T(.09))*np.exp(-T(.09)*70)*.8)*.62,1,.25);fx.ekle(q-.12,E(f'b10p2_eklem_cit_{1+i%3}',.3,.5),1,.25)
fx.ekle(Z('B1',1.95),gicir(1.0,.7,140,190,12),1,.2);mu.ekle(S['B1'],yayli((31,32,38),3.6,.5,.8,.4,520))
# ── B2 giriş
for i,a in enumerate((.35,1.1,1.75,2.2)):fx.ekle(Z('B2',a),E('b10p2_agir_adim',.42+.08*i,.8),1,-.1)
for i,a in enumerate((.1,.7,1.3,1.9,2.5,2.75)):fx.ekle(Z('B2',a),E(f'b10p2_eklem_cit_{1+i%3}',.4,.6),1,rg.random()-.5)
fx.ekle(Z('B2',.2),E('b12p3s_yaratik_nefes',.4,2.6));mu.ekle(S['B2'],yayli((38,39,45,46),3.1,.44,1.4,.01,1200,7))
fx.ekle(Z('B2',3.05),E('b16_bonk_fayans',.95));fx.ekle(Z('B2',3.05),sub(150,62,.5,.9,9));fx.ekle(Z('B2',3.2),E('b10p2_toz',.3,1.2));fx.ekle(Z('B2',3.76),E('b10p2_boyun_cit',.9))
# ── B3–B4
mu.ekle(S['B3'],yayli((26,38,44,45),4.9,.62,1.2,.01,1500,6));fx.ekle(Z('B3',.3),E('b10p2_gerilme',.45,2.4));fx.ekle(Z('B3',2.0),gicir(.9,.35,300,380,21),1,.2)
fx.ekle(Z('B4',.3),E('b10p2_agiz_yarik',.75,1.7));fx.ekle(Z('B4',.35),yukselis(1.55,.95));fx.ekle(Z('B4',2.32),bp(gur(.05),600,3000)*np.exp(-T(.05)*90)*.5)
for i,m in enumerate((57,62)):mu.ekle(Z('B4',3.75)+i*.17,pizz(m,.8,.9),.55)
# ── B5–B8: muzip pizzicato, kısık
fx.ekle(Z('B5',.25),E('b10e_poset',.5,1.6),1,.3)
v=60/104
def dans(t0,n,g=.42):
    B=[50,57,53,57,46,53,45,52]
    for i in range(n):
        mu.ekle(t0+i*v,pizz(B[i%8],.55,.9),g)
        for m in((62,65),(61,64))[(i//4)%2]:mu.ekle(t0+(i+.5)*v,pizz(m,.28,.34),g*.8,.2)
dans(Z('B5',2.3),12)
fx.ekle(Z('B7',.05),E('b12p3s_surt',.2,.5));fx.ekle(Z('B7',.42),(bp(gur(.1),200,1800)*np.exp(-T(.1)*50)+sub(210,150,.1,.6,20))*.45,1,.3)
fx.ekle(Z('B8',.5),E('b12p3s_kumas',.4,.8))
# ── B9–B10
fx.ekle(Z('B9',.1),E('b10p2_eklem_cit_2',.55,.6));fx.ekle(Z('B9',.2),whoosh(.35,.35))
mu.ekle(Z('B9',.0),pizz(38,1.3,1),.7)
for g0,i in((0,0),(.5,1),(.95,2)):
    for k in range(5):fx.ekle(Z('B10',g0+.05+k*.125),(np.sin(6.283*(1750+260*i)*T(.06))*np.exp(-T(.06)*95)+bp(gur(.06),2500)*np.exp(-T(.06)*150)*.35)*.3,1,(-.4,0,.4)[i])
    mu.ekle(Z('B10',g0+.6),kutu((74,77,81)[i],1.6,.75),.6,(-.4,0,.4)[i])
fx.ekle(Z('B10',2.35),E('b12p3s_surt',.3,.5));fx.ekle(Z('B10',2.85),cin(1568,1.2,.35),1,.2)
for a,m in((2.9,86),(3.05,85),(3.2,81),(3.42,74)):mu.ekle(Z('B10',a),kutu(m,1.4,.8),.6,.1)
mu.ekle(Z('B10',3.44),pizz(38,.9,1),.7);mu.ekle(Z('B10',3.44),pizz(50,.9,.9),.5)
m=mu.b
def kes(m,t0,t1,f=.012,son=0.):
    i,j,k=int(t0*SR),int(t1*SR),int(f*SR);e=np.ones(len(m));e[i:j]=son;e[i-k:i]=np.linspace(1,son,k);m*=e[:,None]
kes(m,Z('A5',3.02),S['AD']-.005,.05,.06);kes(m,Z('B4',1.93),Z('B4',3.7),.01);kes(m,Z('B9',.95),S['B10'],.02)
mus=yanki(m,IRb,.32);kes(mus,Z('B4',1.95),Z('B4',3.7),.06,.05);kes(mus,Z('A5',3.1),S['AD']-.005,.3,.05)
uz=Iz();MIKS={'c1':dict(g=1.15,uzak=.5,pes=1),'c2':dict(g=1.05,uzak=.16,pes=1)}
for id_,a,b,c,at,kim,yazi,_ in RP['replik']:
    o=MIKS.get(id_,dict(g=1.,uzak=.10));x=yukle('../../kd-yeni/b21/ses/'+id_+'.mp3')[int(a*SR):int(b*SR)];x=zar(bp(x,80),.008,.06);e=np.sqrt(fftconvolve(x*x,np.ones(2400)/2400)[:len(x)].clip(0));x=np.tanh(x/(np.percentile(e,88)+1e-9)*.34)*o['g']
    if o.get('pes'): # göğüsten gelen alt gövde: bir oktav altı, çok kısık
        q=np.interp(np.arange(len(x))*.5,np.arange(len(x)),bp(x,None,700));x=x+bp(np.sign(np.sin(np.pi*np.cumsum(np.full(len(x),58/SR*2))))*fftconvolve(np.abs(x),np.ones(960)/960)[:len(x)],None,240)*.5
    t0=S[c]+at;uz.ekle(t0,x,o['uzak']);vo.ekle(t0,x)
vv=yanki(vo.b,IRk,.09)+yanki(uz.b,IRb,1.)-uz.b
env=np.abs(vv).max(1);w=int(.12*SR);env=fftconvolve(env,np.ones(w)/w)[:len(env)];duck=1/(1+7*np.clip(env,0,.4))
f=yanki(fx.b,IRb,.2);mix=(mus*.6*duck[:,None]+f*.66*(duck[:,None]**.5)+vv*.95+am.b)[:N]
for n,x in(('müzik',mus),('efekt',f),('ses',vv)):print(n,round(20*np.log10(np.sqrt((x[:N]**2).mean())+1e-9),1),'dB')
i=int(.25*SR);mix[-i:]*=np.linspace(1,0,i)[:,None];mix=np.tanh(mix*.9)*.9;out=sys.argv[1];raw=out+'.raw.wav'
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-',raw],stdin=subprocess.PIPE);p.communicate(mix.astype(np.float32).tobytes())
lf='loudnorm=I=-14:TP=-1.2:LRA=16';r=subprocess.run(['ffmpeg','-hide_banner','-i',raw,'-af',lf+':print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):])
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',f"{lf}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar','48000',out],check=True);os.unlink(raw);print('bitti',D,j['input_i'])
