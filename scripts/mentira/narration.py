"""Genera la voz en off escena por escena, con pausas dramaticas, y alinea cada palabra (ASR CTC).
Salida: public/mentira/voz.flac (seca) y src/mentira/timeline.json"""
import json, os, sys, difflib, re
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from tts_lib import *
FPS=30; SR=44100; VOICE=int(os.environ.get('VOICE','8'))
# (texto mostrado, pausa despues en s, velocidad)
S=[
 [("En este mundo, sobre la cabeza de cada persona flota la última mentira que te dijo.",.28,1.10),
  ("Arriba de mi mamá siempre dice: “No tengo hambre.”",.28,1.08),
  ("Arriba de mi mejor amigo: “Ya voy saliendo.”",.45,1.08),
  ("Pero esta mañana desperté en un hospital,",.12,1.05),
  ("el doctor me sonrió…",.60,1.0),
  ("y arriba de su cabeza apareció:",.55,1.02),
  ("“Sobreviviste al accidente.”",.75,.95)],
 [("Me quedé helado.",.30,1.0),
  ("Me toqué el pecho: mi corazón latía normal.",.28,1.08),
  ("Me arranqué el suero y le pregunté a la enfermera qué había pasado.",.22,1.1),
  ("Me dijo: “Solo fue un golpe leve.”",.65,1.03),
  ("Y al instante, esa frase también le flotó en rojo arriba de la cabeza.",.50,1.06)],
 [("Salí corriendo del hospital hacia mi casa.",.22,1.12),
  ("Cuando mi mamá abrió la puerta, rompió a llorar, me abrazó y me dijo:",.20,1.08),
  ("“Te extrañé muchísimo.”",.45,.98),
  ("Levanté la vista con miedo…",.65,1.0),
  ("y arriba de ella no había nada.",.50,1.0),
  ("Estaba diciendo la verdad.",.55,1.0)],
 [("Respiré tranquilo, hasta que entré a mi cuarto.",.25,1.06),
  ("Mi perro me olfateó, retrocedió temblando y empezó a gruñirme como si fuera un extraño.",.35,1.08),
  ("Me encerré en el baño a echarme agua, me miré en el espejo…",.60,1.06),
  ("y detrás de mi oreja vi un número tatuado con tinta fresca:",.55,1.05),
  ("07.",.70,.95)],
 [("Algo no cuadraba.",.28,1.02),
  ("Volví al cuarto, forcé el cajón con llave de mi mamá y encontré una carpeta sellada del hospital.",.28,1.1),
  ("No era un expediente médico…",.55,1.04),
  ("era un contrato de clonación de memoria.",.55,1.0),
  ("Yo no había sobrevivido al choque.",.60,1.0),
  ("El verdadero yo había muerto en la ambulancia.",.75,.97)],
 [("Bajé temblando y le aventé la carpeta sobre la mesa.",.25,1.1),
  ("Le grité que me dijera la verdad.",.35,1.08),
  ("Ella me miró destrozada y me susurró:",.40,1.03),
  ("“No te lo dije porque, si lo descubres, tu cerebro colapsa…",.55,1.0),
  ("te juro que es la primera vez que lo intento.”",.60,.98)],
 [("Miré arriba de su cabeza…",.65,1.0),
  ("y en rojo brillante apareció:",.55,1.0),
  ("“Es la primera vez que lo intento.”",.95,.93)],
 [("En ese instante me empezó a sangrar la nariz y las piernas se me doblaron.",.28,1.08),
  ("Mientras caía al suelo, miré el calendario de la pared:",.35,1.06),
  ("habían pasado cuatro años desde mi accidente…",.60,1.0),
  ("y debajo del sofá brillaban seis brazaletes de hospital",.25,1.03),
  ("con mi nombre.",.70,.95)],
 [("Lo último que escuché, antes de que todo se pusiera negro,",.15,1.04),
  ("fue a mi mamá marcando por teléfono entre lágrimas:",.45,1.04),
  ("“Doctor… volvió a descubrirlo.",.65,.95),
  ("Prepara el número ocho.”",.95,.92)],
 [("¿Tú aceptarías volver así…",.55,1.0),
  ("o preferirías descansar?",2.4,.98)],
]
def spoken(t): return re.sub(r'[“”]','',t).replace('07','Cero siete')
def trim(x):
    e=np.abs(x); w=int(.01*SR); env=np.convolve(e,np.ones(w)/w,'same'); on=np.where(env>.006)[0]
    a,b=max(0,on[0]-int(.02*SR)),min(len(x),on[-1]+int(.07*SR)); y=x[a:b].copy(); n=int(.008*SR)
    y[:n]*=np.linspace(0,1,n); y[-n*3:]*=np.linspace(1,0,n*3); return y
t=st(); r=asr()
def words(x):
    """palabras ASR con tiempo de inicio"""
    pad=np.concatenate([np.zeros(int(.3*SR),np.float32),x,np.zeros(int(.4*SR),np.float32)])
    h=hear(r,pad,SR); out=[]
    for tk,ts in zip(h.tokens,h.timestamps):
        if tk.startswith((' ','▁')) or not out: out.append([tk.strip(' ▁'),ts-.3])
        else: out[-1][0]+=tk
    ws=[]
    for w,ts in out:
        for q in norm(w): ws.append((q,max(0,ts)))
    return ws,h.text
def take(txt,speed):
    sp=spoken(txt); ref=norm(sp); best=None
    for k in range(6):
        x,_=stgen(t,sp,VOICE,speed,steps=16); x=trim(x); ws,heard=words(x)
        sm=difflib.SequenceMatcher(None,ref,[w for w,_ in ws],autojunk=False); score=sm.ratio()
        if best is None or score>best[0]: best=(score,x,ws,heard,sm)
        if score>=.999: break
    return best
frames=0; chunks=[]; scenes=[]
for si,segs in enumerate(S):
    cur=0.; wav=[]; W=[]; P=[]
    for txt,pause,speed in segs:
        score,x,ws,heard,sm=take(txt,speed); dur=len(x)/SR; ref=norm(spoken(txt))
        if score<.999: print(f'  ! {si+1} {score:.2f} {txt} => {heard}')
        T=[None]*len(ref)
        for a,b,n in sm.get_matching_blocks():
            for i in range(n): T[a+i]=ws[b+i][1]
        T[0]=0.
        kn=[i for i,v in enumerate(T) if v is not None]
        L=np.cumsum([0]+[len(w)+1 for w in ref])
        T=np.interp(L[:-1],[L[i] for i in kn]+[L[-1]],[T[i] for i in kn]+[dur]); T=np.maximum.accumulate(T)
        disp=txt.split(); j=0; seg=[]
        for d in disp:
            n=max(1,len(norm(spoken(d)))); s=T[j]; j+=n; e=T[j] if j<len(T) else dur
            seg.append(dict(t=d,s=round(cur+float(s),3),e=round(cur+float(e),3)))
        assert j==len(ref),(txt,j,ref)
        W.append(seg); P.append([round(cur,3),round(cur+dur,3)])
        wav+= [x,np.zeros(int(pause*SR),np.float32)]; cur+=dur+int(pause*SR)/SR
    n=int(np.ceil(cur*FPS)); y=np.concatenate(wav); y=np.pad(y,(0,max(0,n*SR//FPS-len(y))))[:n*SR//FPS]
    chunks.append(y); scenes.append(dict(id=si+1,from_=frames,dur=n,segs=W)); frames+=n
    print(si+1,'frames',n,f'{cur:.1f}s',flush=True)
v=np.concatenate(chunks); f0m,_=f0(v[:SR*20],SR)
env=[float(np.sqrt((v[i*SR//FPS:(i+1)*SR//FPS]**2).mean())) for i in range(frames)]; m=np.percentile(env,95)
sf.write('public/mentira/voz.flac',v,SR)
json.dump(dict(fps=FPS,total=frames,scenes=[{('from' if k=='from_' else k):q for k,q in s.items()} for s in scenes],amp=[round(min(1,e/m),2) for e in env]),open('src/mentira/timeline.json','w'),ensure_ascii=False)
print('total',frames,frames/FPS)
