# her ses için 50 Hz zarf (dudak açıklığı) → ses/zarf.json; k_mmm soluk/ses ayrımı raporu
import numpy as np,subprocess,glob,json,os
import sys;KL=sys.argv[1] if len(sys.argv)>1 else 'ses'
Z={}
for f in sorted(glob.glob(KL+'/*.mp3')):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32);k=320
    e=np.array([np.sqrt((x[max(0,i-160):i+k+160]**2).mean()) for i in range(0,len(x),k)]);d=20*np.log10(e+1e-6);p=np.percentile(d,95);v=np.clip((d-(p-24))/24,0,1);v=np.convolve(v,[.25,.5,.25],'same')
    Z[os.path.basename(f)[:-4]]=[round(float(a),2) for a in v]
    if 'k_mmm' in f:
        for t in np.arange(.2,8.3,.3):
            s=x[int(t*16000):int(t*16000)+800]
            if len(s)<800:break
            a=np.correlate(s,s,'full')[800:];q=a[40:230];print(f'{t:.1f}:{q.max()/(s@s+1e-9):.2f}@{16000/(41+q.argmax()):.0f}Hz',end=' ')
json.dump(Z,open(KL+'/zarf.json','w'))
