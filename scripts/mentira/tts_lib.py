import sherpa_onnx as so, numpy as np, glob, difflib, re, unicodedata
from scipy.signal import resample_poly
import os
# Carpeta con los modelos de sherpa-onnx (supertonic-3 en st/, ASR nemo-ctc-es en asr2/)
D=os.environ.get('TTS_MODELS','./tts-models').rstrip('/')+'/'
def st():
    d=glob.glob(D+'st/*')[0]+'/'
    c=so.OfflineTtsConfig(); m=c.model; m.num_threads=4
    m.supertonic=so.OfflineTtsSupertonicModelConfig(d+'duration_predictor.int8.onnx',d+'text_encoder.int8.onnx',d+'vector_estimator.int8.onnx',d+'vocoder.int8.onnx',d+'tts.json',d+'unicode_indexer.bin',d+'voice.bin')
    return so.OfflineTts(c)
def stgen(t,text,sid,speed=1.0,steps=16):
    g=so.GenerationConfig(); g.sid=sid; g.speed=speed; g.num_steps=steps; g.extra={'lang':'es'}
    a=t.generate(text,g); return np.array(a.samples,np.float32),a.sample_rate
def asr():
    d=glob.glob(D+'asr2/*')[0]+'/'
    return so.OfflineRecognizer.from_nemo_ctc(model=d+'model.int8.onnx',tokens=d+'tokens.txt',num_threads=4)
def hear(r,x,sr):
    y=resample_poly(x,160,sr//100) if sr!=16000 else x
    s=r.create_stream(); s.accept_waveform(16000,y.astype(np.float32)); r.decode_stream(s); return s.result
def norm(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if unicodedata.category(c)!='Mn'); return re.sub(r'[^a-z0-9 ]+',' ',s).split()
def f0(x,sr):
    y=resample_poly(x,80,sr//100); out=[]
    for i in range(0,len(y)-400,160):
        w=y[i:i+400]*np.hanning(400)
        if np.sqrt((w**2).mean())<.02: continue
        a=np.correlate(w,w,'full')[399:]; lo,hi=8000//350,8000//65
        k=lo+a[lo:hi].argmax()
        if a[k]>.45*a[0]: out.append(8000/k)
    o=np.array(out); return np.median(o), np.std(12*np.log2(o/np.median(o)))
