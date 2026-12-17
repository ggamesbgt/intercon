"""Track visually identified examples in the 640 x 360 JICT excerpt. Run from project root."""
import numpy as np
import cv2
from pathlib import Path
import json
cap=cv2.VideoCapture('assets/terminal.mp4')
frames=[]
while True:
    ok,frame=cap.read()
    if not ok:break
    frames.append(cv2.cvtColor(frame,cv2.COLOR_BGR2GRAY))
assert len(frames)==207 and frames[0].shape==(360,640)
# Anchor boxes in pixels. The sample excludes ambiguous or hidden units.
seeds=[
 (0,'Peti kemas',[
 (229,185,267,218),(241,181,280,217),(253,178,293,220),(262,175,307,218),(272,185,325,234),
 (311,154,360,184),(320,151,373,185),(330,148,387,187),(341,158,414,194),
 (51,221,133,280),(43,216,113,267),(36,210,100,255),
 (402,217,459,267),(419,221,477,271),(436,226,497,277),(453,233,514,284),(470,241,534,293),
 (490,261,556,312)]),
 (120,'Peti kemas',[
 (74,271,152,316),(139,248,198,292),(183,237,244,275),(235,217,281,253),(276,211,329,241),
 (310,199,356,229),(347,192,391,216),(385,175,416,202),
 (351,267,436,321),(418,228,481,270),(477,206,523,236),
 (459,293,520,342),(481,270,544,316),(506,249,561,289),(529,229,580,267),
 (551,212,596,242),(567,195,614,224)]),
 (120,'Gantry crane',[(169,108,264,246),(378,109,455,208)]),
 (200,'Truk',[(457,170,499,196),(420,161,452,182)])]
# Limit intervals to the portion where each cohort is in the foreground.
tracks=[]
for anchor,kind,boxes in seeds:
    out=np.zeros((len(frames),len(boxes),4))
    out[anchor]=boxes
    for step in [-1,1]:
        pts=[]
        for a,b,c,d in boxes:
            pts.append(np.array([(u,v) for u in np.linspace(a,c,6) for v in np.linspace(b,d,5)],np.float32))
        pts=np.array(pts)
        for i in range(anchor+step,len(frames) if step>0 else -1,step):
            if anchor==0 and i>95 or anchor==120 and kind=='Peti kemas' and i<76 or anchor==200 and i<158:break
            prev=pts.reshape(-1,2)
            p,valid,_=cv2.calcOpticalFlowPyrLK(frames[i-step],frames[i],prev,None,winSize=(13,13),maxLevel=2)
            p=p.reshape(pts.shape)
            for j,(a,b,c,d) in enumerate(out[i-step]):
                if not c:continue
                mask=valid.reshape(len(pts),-1)[j].astype(bool)
                if mask.sum()<8:continue
                mat,_=cv2.estimateAffinePartial2D(pts[j][mask],p[j][mask],ransacReprojThreshold=1.25)
                if mat is None:continue
                s=np.clip(np.linalg.norm(mat[0,:2]),.974,1.026)
                dx,dy=np.median((p[j]-pts[j])[mask],axis=0)
                x,y=(a+c)/2+dx,(b+d)/2+dy
                w,h=(c-a)*s/2,(d-b)*s/2
                if x<0 or x>640 or y<0 or y>359:continue
                out[i,j]=x-w,y-h,x+w,y+h
                pts[j]=([x,y]+(pts[j]-[(a+c)/2,(b+d)/2])*s)
    for j in range(len(boxes)):
        series=[[i,*map(round,b)] for i,b in enumerate(out[:,j]) if i%3==0 and b[2] and b[3]<380]
        if series:tracks.append([kind,series])
Path('tracks.js').write_text('const tracks='+json.dumps(tracks,separators=(',',':'))+';\n')
for i in range(0,207,15):
    print(i,sum(1 for _,t in tracks if t[0][0]<=i<=t[-1][0]),[b for kind,t in tracks if kind!='Peti kemas' for b in t if b[0]==i])
