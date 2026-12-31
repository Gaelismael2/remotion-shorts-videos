"""Musica y efectos sintetizados, sincronizados a las mismas palabras que la imagen -> public/mentira/mezcla.mp3"""
import json, re, subprocess, unicodedata
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; T=json.load(open('src/mentira/timeline.json')); N=T['total']*SR//30; rng=np.random.default_rng(7)
cl=lambda s: re.sub('[^a-z0-9]','',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn'))
def at(s,w,n=0):
    sc=T['scenes'][s-1]; return sc['from']+round([x['s'] for g in sc['segs'] for x in g if cl(x['t'])==cl(w)][n]*30)
st=lambda s:T['scenes'][s-1]['from']
fx=np.zeros((N+SR*6,2)); mu=np.zeros((N+SR*6,2))
def put(b,fr,x,g=1.,pan=0.):
    i=int(max(0,fr)*SR/30); x=x*g; b[i:i+len(x),0]+=(x*np.sqrt((1-pan)/2)*1.414)[:len(b)-i]; b[i:i+len(x),1]+=(x*np.sqrt((1+pan)/2)*1.414)[:len(b)-i]
t=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=None,hi=None):
    if lo: x=sosfilt(butter(2,lo,'hp',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(2,hi,'lp',fs=SR,output='sos'),x)
    return x
nz=lambda d:rng.standard_normal(int(d*SR))
def fade(x,a=.01,b=.05):
    a,b=int(a*SR),int(b*SR); x=x.copy(); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b); return x
def boom(d=2.2,f=46,k=1): u=t(d); return np.tanh(2.2*np.sin(2*np.pi*(f*u+28*(1-np.exp(-u*16))/16*4))*np.exp(-u*2.3))*.8+filt(nz(d),None,900)*np.exp(-u*26)*k
def whoosh(d=.5,hi=3000): u=t(d); return filt(nz(d),300,hi)*np.sin(np.pi*u/d)**2*.5
def thud(): u=t(.4); return np.sin(2*np.pi*(80*u+30*(1-np.exp(-u*30))/30*3))*np.exp(-u*14)+filt(nz(.4),200,2500)*np.exp(-u*40)*.7
def zap(d=.55):
    u=t(d); b=np.sign(np.sin(2*np.pi*120*u))*.25+np.sin(2*np.pi*60*u)*.3; g=np.repeat(rng.random(int(d*60)+2)>.42,SR//60+1)[:len(u)]; return fade(filt(b*g+filt(nz(d),3500)*g*.12,80,6000)*np.exp(-u*1.5))
def hum(d): u=t(d); return fade(filt(np.sign(np.sin(2*np.pi*100*u)),150,900)*.05*(1+.4*np.sin(2*np.pi*7*u)),.05,.4)
def beep(f=980,d=.11): u=t(d); return fade(np.sin(2*np.pi*f*u),.004,.03)
def heart(): u=t(.6); k=lambda s:np.where(u>s,np.sin(2*np.pi*52*(u-s))*np.exp(-np.clip(u-s,0,9)*17),0); return k(0)+.7*k(.2)
def riser(d): u=t(d); return fade(filt(nz(d),600,5000)*(u/d)**3*.35+np.sin(2*np.pi*(70*u+90*u**2/d))*(u/d)**2*.25,.01,.02)
def step(): u=t(.12); return filt(nz(.12),150,1300)*np.exp(-u*45)
def ding(f,d=2.5): u=t(d); return sum(np.sin(2*np.pi*f*m*u)*np.exp(-u*(1.6+m))*a for m,a in((1,1),(2.01,.35),(3.02,.12)))*.5*np.minimum(1,u*300)
def lie(fr,big=False):
    put(fx,fr,zap(),.55); put(fx,fr,boom(3 if big else 2,38 if big else 46),1.15 if big else .6); put(fx,fr+3,hum(4 if big else 2.4),.9)
# --- 1
for w in (st(1)+4,at(1,'flota')+6): put(fx,w,ding(880),.16); put(fx,w,ding(1318),.1)
put(fx,at(1,'flota')-5,whoosh(),.35); put(fx,at(1,'Arriba')-6,whoosh(),.35); put(fx,at(1,'Arriba',1)-6,whoosh(),.35); put(fx,at(1,'saliendo')+2,ding(1318),.12)
h=at(1,'Pero'); put(fx,h-14,riser(.46),.6); put(fx,h,boom(1.6,50),.5)
for k in range(h+14,at(2,'y')-6,27): put(fx,k,beep(),.07,-.4)
put(fx,at(1,'Sobreviviste')-30,riser(1),.5); lie(at(1,'Sobreviviste'))
# --- 2
for k in range(at(2,'pecho')-10,at(2,'Me',2)-4,26): put(fx,k,heart(),.6)
put(fx,at(2,'Me',2)+8,whoosh(.3,6000),.8); put(fx,at(2,'Me',2)+9,thud(),.35)
for i in range(6): put(fx,at(2,'y')+2+i*9,step(),.35,-.2+.08*i)
lie(at(2,'instante')+2)
# --- 3
for i in range(12): put(fx,2+st(3)+i*5.7,step(),.45,-.3+.05*i)
x=at(3,'abrio'); u=t(.7); put(fx,x-3,filt(np.sin(2*np.pi*np.cumsum(260+130*np.sin(u*9)+60*u)/SR)*(rng.random(len(u))*.4+.6),200,2500)*np.sin(np.pi*u/.7)**2,.06); put(fx,x-5,thud(),.25); put(fx,at(3,'me')+2,filt(whoosh(.5,900)),.5)
put(fx,at(3,'Levante')+10,riser(2.0),.22); put(fx,at(3,'nada')+2,ding(659,3),.13); put(fx,at(3,'nada')+8,ding(988,3),.09)
# --- 4
for i in range(3):
    for j in range(3): put(fx,at(4,'Mi',1)+8+i*13+j*3,filt(nz(.07),900,5000)*np.hanning(int(.07*SR)),.16,.2)
u=t(3.0); g=np.sign(np.sin(2*np.pi*np.cumsum(62+7*np.sin(2*np.pi*3.1*u)+rng.standard_normal(len(u)).cumsum()*.002)/SR)); g=filt(g*(.6+.4*np.sin(2*np.pi*24*u))+nz(3)*.35,70,850); put(fx,at(4,'empezo'),fade(g*np.sin(np.pi*np.clip(u/3,0,1))**.6,.2,.4),.34,.15)
put(fx,at(4,'Me',1)-5,whoosh(),.35); w=filt(nz(2.0),700,7000)*(.5+.5*np.abs(filt(nz(2.0),None,9))/.03).clip(0,1.4); put(fx,at(4,'Me',1),fade(w,.1,.5),.11)
put(fx,at(4,'y',1)-4,riser(4.0),.4); put(fx,at(4,'07')-1,boom(2.6,42,.2),.4); put(fx,at(4,'07')+26,ding(233,3),.35)
# --- 5
for i in range(5): put(fx,at(5,'forcé')+i*4,filt(nz(.05),1500,7000)*np.exp(-t(.05)*60),.4)
c=at(5,'cajon')+6; put(fx,c,thud(),.5); put(fx,c+2,fade(filt(nz(.7),180,1100),.05,.2),.22); put(fx,c+22,thud(),.35)
put(fx,at(5,'No',1)-3,whoosh(.35,5000),.3); put(fx,at(5,'era',1)-14,fade(filt(nz(.6),1800,8000)*np.abs(np.sin(t(.6)*19)),.05,.2),.13)
for w in (at(5,'clonacion')-2,at(5,'muerto')-6): put(fx,w,fade(filt(nz(.6),2500,9000),.03,.1),.06)
put(fx,at(5,'clonacion'),boom(2,48),.45); put(fx,at(5,'muerto'),boom(3,40),.85); put(fx,at(5,'muerto'),ding(196,3.4),.3)
# --- 6
for i in range(3): put(fx,st(6)+i*7,step(),.35)
put(fx,at(6,'aventé')+2,whoosh(.4,5000),.5); k=at(6,'sobre')+3; put(fx,k,thud(),1.2); put(fx,k,filt(nz(.25),1200,8000)*np.exp(-t(.25)*22),.45); put(fx,k,boom(1.6,55),.6)
for k in range(at(6,'Ella'),st(7)+at(7,'aparecio')-st(7),32): put(fx,k,heart(),.32)
# --- 7
a=at(7,'arriba'); i7=at(7,'Es'); put(fx,a-4,whoosh(.9,2200),.7); put(fx,i7-62,riser(2.06),1.0); lie(i7,True); put(fx,i7,thud(),.9); put(fx,i7,ding(110,4),.6)
# --- 8
u=t(6.5); put(fx,at(8,'empezo'),fade(np.sin(2*np.pi*3150*u)*.5+np.sin(2*np.pi*3162*u)*.4,1.5,2.5),.032)
for i,k in enumerate(range(st(8)+8,at(8,'y',1),23)): put(fx,k,heart(),.4+.02*i)
put(fx,at(8,'doblaron')+6,thud(),.6); put(fx,at(8,'Mientras'),whoosh(1.4,1400),.6); put(fx,at(8,'cuatro'),boom(2.2,44),.55); put(fx,at(8,'y',1)-20,whoosh(.7,1800),.7); put(fx,at(8,'y',1),thud(),1.2); put(fx,at(8,'y',1),boom(2,50),.6)
for i in range(6): put(fx,at(8,'brillaban')+i*5,ding(1174*2**(i/12),1.2),.07,-.4+.16*i)
put(fx,at(8,'con'),boom(2.4,42),.6)
# --- 9: marcado y tono
for i,(p,q) in enumerate([(770,1336),(697,1209),(852,1477),(941,1336),(770,1477),(697,1336),(852,1209)]): u=t(.1); put(fx,at(9,'marcando')-4+i*4.4,filt(fade(np.sin(2*np.pi*p*u)+np.sin(2*np.pi*q*u),.005,.02),500,2500),.05,.25)
u=t(.8); put(fx,at(9,'lagrimas')+4,filt(fade(np.sin(2*np.pi*425*u)),300,2500),.06,.25)
for i,k in enumerate(range(st(9)+4,at(9,'ocho')+30,34+2)): put(fx,k,heart(),max(.08,.5-.045*i))
e=at(9,'ocho')+18; put(fx,e,boom(3.4,36),1.0)
# --- 10
put(fx,st(10)+4,ding(220,4),.22); put(fx,at(10,'descansar')+22,heart(),.6); put(fx,at(10,'descansar')+48,heart(),.5)
# === MUSICA: colchon oscuro + piano
NOTE=lambda m:440*2**((m-69)/12)
def pad(ms,d):
    u=t(d); x=np.zeros((len(u),2))
    for m in ms:
        for k,dt in enumerate((-.09,.0,.08)):
            f=NOTE(m+dt); s=sum(np.sin(2*np.pi*f*n*u+rng.random()*6)/n**1.7 for n in range(1,6)); x[:,0]+=s*(1-.35*k/2); x[:,1]+=s*(.65+.35*k/2)
    e=np.minimum(1,u/1.6)*np.minimum(1,(d-u)/1.8); return x*e[:,None]*(1+.12*np.sin(2*np.pi*.17*u))[:,None]/len(ms)/3
def piano(m,g,fr):
    u=t(3.6); f=NOTE(m); x=sum(np.sin(2*np.pi*f*n*np.sqrt(1+.0004*n*n)*u)*np.exp(-u*(.9+.55*n))/n**1.25 for n in range(1,9))*np.minimum(1,u*260); put(mu,fr,x,g,(m-60)/50)
AM,DM,F,E_=(45,57,60,64),(38,57,62,65),(41,57,60,65),(40,56,59,64); WARM=(48,60,64,67); LOW=(33,45,52)
plan=[(0,at(1,'Pero'),[WARM,F],.5,[72,76,79,76]),(at(1,'Pero'),st(3),[AM,DM,E_],.55,[69,72,76]),(st(3),at(3,'Levante'),[F,WARM],.6,[69,72,77,76]),(at(3,'Levante'),at(3,'nada'),[E_],.4,[]),(at(3,'nada'),at(4,'retrocedio'),[WARM,F],.6,[72,76,79,84]),
 (at(4,'retrocedio'),st(5),[DM,E_],.6,[62,65]),(st(5),st(6),[AM,DM,F,E_],.6,[69,72,76,71]),(st(6),at(7,'Mire'),[DM,AM],.6,[65,69,74]),(at(7,'Mire'),at(7,'Es'),[LOW],.9,[]),(at(7,'Es'),st(8),[(33,45,46,52)],1.2,[]),(st(8),st(9),[AM,E_,DM],.7,[69,68,65]),(st(9),st(10),[F,AM],.65,[69,72,64]),(st(10),T['total'],[AM],.6,[76,72,69])]
for a,b,ch,g,mel in plan:
    d=(b-a)/30; n=max(1,round(d/5)); L=d/n
    for i in range(n):
        q=int((a/30+i*L)*SR); p=pad(ch[i%len(ch)],L+1.6)*g; p=np.stack([filt(p[:,0],35,1500),filt(p[:,1],35,1500)],1); mu[q:q+len(p)]+=p[:len(mu)-q]
    if mel:
        k=a+10; i=0
        while k<b-20: piano(mel[i%len(mel)],.13 if i%4==0 else .09,k); k+=33 if i%4<3 else 52; i+=1
def verb(x,d,g):
    n=int(d*SR); ir=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR*6.9/d)[:,None]; ir=np.stack([filt(ir[:,c],250,5000) for c in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); return x+g*np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
v,_=sf.read('public/mentira/voz.flac'); v=np.pad(v,(0,max(0,N-len(v))))[:N]; v=filt(v,75); v=v+.22*filt(v,3200)+.12*filt(v,90,260)
env=np.sqrt(np.convolve(v**2,np.ones(2205)/2205,'same')); lev=np.percentile(env[env>.01],80); v=v/lev*.16; env=env/lev*.16
v*=np.where(env>.13,(np.maximum(env,1e-4)/.13)**-.4,1); V=verb(np.stack([v,v],1),.7,.055)
duck=1-.5*np.clip(np.convolve(env,np.ones(8820)/8820,'same')/.1,0,1)
silence=np.ones(N)
for a,b in [(at(1,'Sobreviviste')-11,at(1,'Sobreviviste')),(at(7,'Es')-9,at(7,'Es')),(at(4,'07')-14,at(4,'07'))]: i,j=int(a*SR/30),int(b*SR/30); silence[i:j]=.12
silence=np.convolve(silence,np.ones(1200)/1200,'same')
M=verb(mu,3.0,.5)[:N]; M*=.11/np.sqrt((M**2).mean())*.42; X=verb(fx,1.6,.2)[:N]*.34
out=V+M*(duck*silence)[:,None]+X*(1-.25*np.clip(env/.1,0,1))[:,None]
n=int(.5*SR); out[-n:]*=np.linspace(1,0,n)[:,None]
sf.write('/tmp/_mix.wav',np.tanh(out*1.1)/1.1,SR)
db=lambda x:20*np.log10(np.sqrt((x[env>.05]**2).mean())+1e-9); print('voz %.1f  musica %.1f  sfx %.1f dB (mientras habla)'%(db(V),db(M*duck[:,None]),db(X)))
subprocess.run('ffmpeg -v error -y -i /tmp/_mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 -b:a 256k public/mentira/mezcla.mp3',shell=True,check=True)
