"""Las frases muy cortas salen inestables: genera varias tomas de "cero siete" y deja la que se entiende en contexto y con ruido."""
import json, numpy as np, soundfile as sf
from tts_lib import *
T=json.load(open('src/mentira/timeline.json')); v,SR=sf.read('public/mentira/voz.flac'); s=T['scenes'][3]
w=s['segs'][-1][0]; a=int((s['from']/30+w['s'])*SR); end=(s['from']+s['dur'])*SR//30; pre=v[a-2*SR:a]
t=st(); r=asr(); rng=np.random.default_rng(1); best=(-1,None)
for txt in ('Cero siete.','Cero, siete.','El cero siete.','Número cero siete.'):
    for sp in (.85,.92,1.0):
        x,_=stgen(t,txt,8,sp); h=hear(r,np.concatenate([np.zeros(SR//3,np.float32),x,np.zeros(SR//3,np.float32)]),SR)
        if txt.startswith(('El','N')):  # recorta la palabra de arrastre
            k=[(tk,ts) for tk,ts in zip(h.tokens,h.timestamps) if tk.strip(' ▁').lower().startswith('c')]
            if not k: continue
            i=int((k[0][1]-1/3)*SR); q=x[max(0,i-SR//12):i+SR//50]; i=max(0,i-SR//12)+int(np.convolve(np.abs(q),np.ones(400),'same').argmin()); x=x[i:].copy(); x[:300]*=np.linspace(0,1,300)
        on=np.where(np.abs(x)>.01)[0]; x=x[max(0,on[0]-600):on[-1]+3000]
        if len(x)>end-a-SR//4: continue
        ok=0
        for n in (0,.004,.008,.014):
            y=np.concatenate([pre,x,np.zeros(SR//2)]); y=y+rng.standard_normal(len(y))*n; ok+=norm(hear(r,y.astype(np.float32),SR).text)[-2:]==['cero','siete']
            y=np.concatenate([np.zeros(SR//3),x,np.zeros(SR//2)]); y=y+rng.standard_normal(len(y))*n; ok+=norm(hear(r,y.astype(np.float32),SR).text)==['cero','siete']
        print(txt,sp,ok,f'{len(x)/SR:.2f}s')
        if ok>best[0]: best=(ok,x)
x=best[1]; v[a:end]=0; v[a:a+len(x)]=x; sf.write('public/mentira/voz.flac',v,SR); w['e']=round(w['s']+len(x)/SR,3)
E=[float(np.sqrt((v[i*SR//30:(i+1)*SR//30]**2).mean())) for i in range(T['total'])]; m=np.percentile(E,95); T['amp']=[round(min(1,e/m),2) for e in E]
json.dump(T,open('src/mentira/timeline.json','w'),ensure_ascii=False); print('elegida',best[0],'/8')
