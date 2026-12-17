"""Predict the class of each tracked crop, holding its entire ID out of training."""
import cv2
import numpy as np
import json
from pathlib import Path
from sklearn.ensemble import ExtraTreesClassifier
cv2.setNumThreads(1)
tracks=json.loads(Path('tracks.js').read_text().split('=',1)[1].rstrip(';\n'))
classes=['Peti kemas','Gantry crane','Truk']
cap=cv2.VideoCapture('assets/terminal.mp4')
frames=[]
while True:
    ok,img=cap.read()
    if not ok:break
    frames.append(img)
def features(row):
    t,x,y,r,b=row
    patch=frames[t][max(0,y):b,max(0,x):r]
    sample=cv2.resize(patch,(32,32),interpolation=cv2.INTER_AREA)
    hsv=cv2.cvtColor(sample,cv2.COLOR_BGR2HSV)
    grey=cv2.cvtColor(sample,cv2.COLOR_BGR2GRAY)
    edges=cv2.Canny(grey,65,135)
    hist=cv2.calcHist([hsv],[0],None,[9],[0,180]).ravel()/1024
    return np.r_[(r-x)/(b-y),hsv.mean((0,1)),hsv.std((0,1)),hist,edges.mean(),
                 cv2.resize(edges,(3,3),interpolation=cv2.INTER_AREA).ravel(),
                 cv2.resize(hsv[:,:,1],(3,3),interpolation=cv2.INTER_AREA).ravel()]
X=[]; y=[]; ids=[]
for i,(label,path) in enumerate(tracks):
    for row in path:
        X.append(features(row)); y.append(classes.index(label));ids.append(i)
X,y,ids=map(np.array,(X,y,ids))
pred=[]
for i in range(len(tracks)):
    keep=ids!=i
    clf=ExtraTreesClassifier(n_estimators=48,random_state=42,class_weight='balanced',min_samples_leaf=2)
    rng=np.random.default_rng(42)
    sample=np.concatenate([rng.choice(np.where(keep & (y==k))[0],120,replace=True) for k in range(3)])
    clf.fit(X[sample],y[sample])
    v=clf.predict(X[~keep])
    pred.append(v.tolist())
    if np.any(v!=y[~keep]):print(i+1,classes[y[~keep][0]],np.bincount(v,minlength=3))
Path('classes.js').write_text('const predicted='+json.dumps(pred,separators=(',',':'))+';\n')
