# ses klasöründeki mp3'ler → kelimeler.json (Whisper kelime anları) ; kullanım: kelime.py KLASOR
import sys,glob,json,os,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('medium',compute_type='int8');K=sys.argv[1];p=K+'/kelimeler.json';J=json.load(open(p)) if os.path.exists(p) else {}
for f in sorted(glob.glob(K+'/*.mp3')):
    a=os.path.basename(f)[:-4]
    if a in J:continue
    r,_=m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32),language='tr',word_timestamps=True,temperature=0);J[a]=[[w.word.strip(),round(w.start,2),round(w.end,2)] for s in r for w in s.words];print(a,J[a],flush=True)
json.dump(J,open(p,'w'),ensure_ascii=False)
