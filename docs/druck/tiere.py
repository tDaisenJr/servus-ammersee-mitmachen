# Tierkörper als Formel, daraus Netze: Rumpf, vier Beine, Hals mit Kopf, Schwanz
import numpy as np,base64,json,sys
from skimage.measure import marching_cubes
import fast_simplification as fs
A=np.array
def rc(P,a,b,ra,rb):
    a,b=A(a,float),A(b,float);d=b-a;h=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-h[...,None]*d,axis=-1)-(ra+(rb-ra)*h)
def el(P,c,r):
    q=(P-A(c,float));r=A(r,float);k=np.linalg.norm(q/r,axis=-1)+1e-9;g=np.linalg.norm(q/r**2,axis=-1)+1e-9;return k*(k-1)/g
def su(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def netz(f,lo,hi,n,ziel):
    lo,hi=A(lo,float),A(hi,float);s=(hi-lo).max()/n;N=np.ceil((hi-lo)/s).astype(int)+1;g=np.stack(np.meshgrid(*[lo[i]+np.arange(N[i])*s for i in range(3)],indexing='ij'),-1);v,F,_,_=marching_cubes(f(g),0,spacing=(s,)*3);v=v+lo;F=F[:,::-1]
    if len(F)>ziel: v,F=fs.simplify(v.astype(np.float32),F.astype(np.uint32),target_count=ziel)
    v=v.astype(float);e=.004;n=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);
    if (np.einsum('ij,ij->i',c,n[F[:,0]])<0).mean()>.5:F=F[:,::-1]
    return v,n,F
def tier(p):
    """p: Maße in Metern. h Hüfthöhe, l Rumpflänge, w Breite, t Brusttiefe"""
    h,l,w,t=p['h'],p['l'],p['w'],p['t'];bd=p.get('bein',.07);top=h+t*.42;T=[]
    br=lambda P:su(su(el(P,(0,h+t*.02,l*.27),(w*.50,t*.54,l*.27)),el(P,(0,h+t*.10,-l*.30),(w*.52,t*.47,l*.25)),.22*t+.05),rc(P,(0,h+t*p.get('bauch',.05),l*.2),(0,h+t*p.get('bauch',.05)+t*.05,-l*.2),t*p.get('taille',.42)*.95,t*p.get('taille',.42)),.2*t+.04)
    def rumpf(P):
        Q=P.copy();Q[...,0]*=1/(w/t) if w/t<1 else 1;d=br(P)
        for s in(-1,1):
            d=su(d,rc(P,(s*w*.30,h+t*.28,l*.30),(s*w*.36,h-t*.36,l*.24),bd*1.9,bd*1.45),.12*t+.03) # Schulter
            d=su(d,rc(P,(s*w*.27,h+t*.22,-l*.36),(s*w*.36,h-t*.42,-l*.26),bd*2.3,bd*1.5),.14*t+.03) # Keule
        d=su(d,rc(P,(0,h+t*.45,l*.30),(0,h+t*.38,l*.05),t*.13,t*.10),.15*t) # Widerrist
        if p.get('wolle'):
            q=P*p['wolle'];d-=.055*(np.sin(q[...,0]*1.1+np.sin(q[...,1]*1.3)*1.4)*np.sin(q[...,1]*1.2+np.sin(q[...,2])*1.2)*np.sin(q[...,2]*1.15+np.sin(q[...,0])*1.3))-.03
        return d
    m=.25*t+.12;T.append(('r',rumpf,(-w*.6-m,h-t*.62-m,-l*.62-m),(w*.6+m,h+t*.62+m,l*.62+m),p.get('nr',34),p.get('fr',420)))
    huf=p.get('huf',1);u=h-t*.36
    for s in(-1,1):
        x=s*w*.33
        def vorn(P,x=x,s=s):
            d=su(rc(P,(x,u+bd*1.6,l*.26),(x,u*.52,l*.275),bd*1.25,bd*.72),rc(P,(x,u*.52,l*.275),(x,u*.17,l*.265),bd*.66,bd*.56),.03);d=su(d,el(P,(x,u*.52,l*.282),(bd*.82,bd*1.05,bd*.86)),.03)
            return su(d,rc(P,(x,u*.17,l*.265),(x,bd*.62,l*.285),bd*.62,bd*.8),.03) if huf else su(d,rc(P,(x,bd*.62,l*.26),(x,bd*.55,l*.26+bd*1.5),bd*.8,bd*.72),.03)
        def hint(P,x=x,s=s):
            d=su(rc(P,(x,u+bd*1.4,-l*.27),(x,u*.60,-l*.40),bd*1.55,bd*.72),rc(P,(x,u*.60,-l*.40),(x,u*.16,-l*.345),bd*.66,bd*.56),.03);d=su(d,el(P,(x,u*.60,-l*.408),(bd*.74,bd*.95,bd*.86)),.02)
            return su(d,rc(P,(x,u*.16,-l*.345),(x,bd*.62,-l*.325),bd*.62,bd*.8),.03) if huf else su(d,rc(P,(x,bd*.62,-l*.35),(x,bd*.55,-l*.35+bd*1.5),bd*.8,bd*.72),.03)
        def flach(f):return lambda P:np.maximum(f(P),-P[...,1])
        for f,z in((vorn,l*.27),(hint,-l*.34)): T.append(('b',flach(f),(x-bd*2.4,-.03,z-l*.2-bd*2),(x+bd*2.4,u+bd*3.4,z+l*.2+bd*2.6),p.get('nb',26),p.get('fb',150)))
    # Hals und Kopf
    H=A(p['kopf'],float);n0=A((0,h+t*.22,l*.36));k=p['k'];mz=A(p['maul'],float)
    def kopf(P):
        d=rc(P,n0,H+A((0,-k*.1,-k*.25)),p['hals'][0],p['hals'][1]);d=su(d,el(P,H,(k*.62,k*.68,k*.78)),k*.3);d=su(d,rc(P,H+A((0,-k*.12,k*.3)),mz,k*.48,p.get('mr',k*.34)),k*.25);d=su(d,rc(P,H+A((0,-k*.35,k*.05)),mz+A((0,-k*.16,-k*.25)),k*.34,p.get('mr',k*.34)*.7),k*.15)
        for s in(-1,1):
            d=su(d,rc(P,H+A((s*k*.36,k*.42,-k*.18)),H+A((s*p['ohr'][0],p['ohr'][1],p['ohr'][2])),p['ohr'][3],p['ohr'][3]*.45),k*.08)
            d=su(d,el(P,H+A((s*k*.42,k*.24,k*.42)),(k*.2,k*.16,k*.2)),k*.08)
        if p.get('wolle'): d=np.minimum(d,el(P,H+A((0,k*.62,-k*.2)),(k*.62,k*.42,k*.6))-.02*np.sin(P[...,0]*46)*np.sin(P[...,2]*46))
        return d
    a=np.minimum(np.minimum(n0-p['hals'][0],H-k),mz-k*.6)-.05;b=np.maximum(np.maximum(n0+p['hals'][0],H+k),mz+k*.6)+.05;ox=abs(p['ohr'][0])+p['ohr'][3]+.03;a[0]=-max(k*.95,ox,p['hals'][0]+.03);b[0]=-a[0];b[1]=max(b[1],H[1]+p['ohr'][1]+p['ohr'][3]+.03);T.append(('h',kopf,a,b,p.get('nk',38),p.get('fk',420)))
    S=p['schwanz'] # Punkte mit Radius
    def sw(P):
        d=9.
        for q,r in zip(S,S[1:]): e=rc(P,q[:3],r[:3],q[3],r[3]);d=e if np.isscalar(d) else su(d,e,.03)
        return d
    Q=A([q[:3] for q in S]);R=max(q[3] for q in S)+.04;T.append(('s',sw,Q.min(0)-R,Q.max(0)+R,24,110))
    V,N,F,C=[],[],[],[];o=0
    for art,f,lo,hi,n,z in T:
        v,nn,ff=netz(f,lo,hi,n,z);c=np.array([p['farbe'](art,q,m) for q,m in zip(v,nn)],int);V.append(v);N.append(nn);F.append(ff+o);C.append(c);o+=len(v)
    # Augen
    ico=lambda c,r:(A([[0,0,1],[0,1,0],[1,0,0],[0,-1,0],[-1,0,0],[0,0,-1]],float)*r+c,A([[0,2,1],[0,1,4],[0,4,3],[0,3,2],[5,1,2],[5,4,1],[5,3,4],[5,2,3]]))
    for s in(-1,1):
        v,ff=ico(H+A((s*k*p.get('ax',.56),k*.2,k*.46)),k*.15);V.append(v);N.append((v-v.mean(0))/(k*.15));F.append(ff+o);C.append(np.full(6,3));o+=6
    for h1 in p.get('horn',[]):
        for q,r in zip(h1,h1[1:]):
            q,r=A(q,float),A(r,float);d=r[:3]-q[:3];d/=np.linalg.norm(d);u1=np.cross(d,(0,0,1.) if abs(d[2])<.9 else (1.,0,0));u1/=np.linalg.norm(u1);u2=np.cross(d,u1);m5=5;v=[];nn=[]
            for z in(q,r):
                for i in range(m5): w1=u1*np.cos(i*2*np.pi/m5)+u2*np.sin(i*2*np.pi/m5);v.append(z[:3]+w1*z[3]);nn.append(w1)
            ff=[]
            for i in range(m5): j=(i+1)%m5;ff+=[[i,j,i+m5],[j,j+m5,i+m5]]
            v=A(v);ff=A(ff);c=np.cross(v[ff[0,1]]-v[ff[0,0]],v[ff[0,2]]-v[ff[0,0]]);ff=ff if c@nn[0]>0 else ff[:,::-1];V.append(v);N.append(A(nn));F.append(ff+o);C.append(np.full(len(v),4));o+=len(v)
    return np.vstack(V),np.vstack(N),np.vstack(F),np.concatenate(C)
# Farbnummern: 0 Grund, 1 dunkel, 2 hell, 3 schwarz, 4 Horn, 5 Schnauze
def fell(p,bauch=.55,socke=0,hell_maul=1,maul=2,rueck=0):
    h,t=p['h'],p['t'];H=A(p['kopf']);mz=A(p['maul'])
    def f(art,q,n):
        if art=='h':
            d=np.linalg.norm(q-mz)
            if d<p['k']*.40 and q[2]>mz[2]-p['k']*.02: return 3
            if hell_maul and d<p['k']*.75 and q[1]<mz[1]+p['k']*.12: return maul
            return 0
        if art=='b': return 1 if q[1]<h*socke else 0
        if art=='s': return p.get('sf',lambda q:0)(q)
        if n[1]<-bauch: return 2
        if rueck and n[1]>.8: return 1
        return 0
    return f
def bau(n,**p):
    p['farbe']=p.pop('ff')(p) if 'ff' in p else fell(p);v,nn,F,c=tier(p);return n,v,nn,F,c
L=[]
q=dict(h=1.28,l=1.55,w=.56,t=.66,bein=.085,kopf=(0,2.12,1.22),k=.21,maul=(0,1.86,1.60),mr=.085,hals=(.25,.15),ohr=(.10,.30,-.05,.045),schwanz=[(0,1.55,-.80,.06),(0,1.35,-.98,.10),(0,.85,-1.02,.10),(0,.55,-.98,.03)],sf=lambda q:1,horn=[])
def pf(p):
    g=fell(p,2,.16,1,2)
    def f(art,q,n):
        if art=='h' and q[2]<p['kopf'][2]-.02 and abs(q[0])<.055 and n[2]<.45 and q[1]>1.5 : return 1
        if art=='h' and abs(q[0])<.045 and n[2]>.35 and 1.95<q[1]<2.25: return 2
        return g(art,q,n)
    return f
L.append(bau('pferd',**q,ff=pf))
L.append(bau('reh',h=.98,l=1.08,w=.36,t=.44,bein=.042,kopf=(0,1.70,.80),k=.135,maul=(0,1.58,1.04),mr=.045,hals=(.13,.075),ohr=(.17,.20,-.10,.045),schwanz=[(0,1.12,-.54,.05),(0,1.02,-.62,.05),(0,.94,-.62,.03)],sf=lambda q:2,taille=.40,ff=lambda p:(lambda g:lambda a,q,n:2 if a=='r' and q[2]<-.50 and q[1]>.85 else g(a,q,n))(fell(p,.75,0,1,2))))
gw=[[(s*.07,1.93,.86,.028),(s*.22,2.18,.74,.024),(s*.36,2.46,.80,.018),(s*.34,2.72,.92,.008)] for s in(-1,1)]+[[(s*.15,2.05,.80,.018),(s*.17,2.12,1.02,.006)] for s in(-1,1)]+[[(s*.31,2.36,.78,.018),(s*.34,2.44,1.02,.006)] for s in(-1,1)]+[[(s*.35,2.52,.83,.014),(s*.50,2.66,.84,.005)] for s in(-1,1)]
L.append(bau('hirsch',h=1.12,l=1.32,w=.46,t=.56,bein=.055,kopf=(0,1.82,.94),k=.165,maul=(0,1.66,1.24),mr=.055,hals=(.21,.125),ohr=(.22,.14,-.08,.05),schwanz=[(0,1.30,-.66,.06),(0,1.16,-.74,.05),(0,1.08,-.72,.03)],horn=gw,ff=lambda p:fell(p,.8,.2,1,2)))
L.append(bau('fuchs',h=.46,l=.74,w=.25,t=.27,bein=.032,huf=0,kopf=(0,.70,.50),k=.125,maul=(0,.62,.74),mr=.032,hals=(.105,.085),ohr=(.10,.21,-.02,.045),schwanz=[(0,.52,-.38,.05),(0,.42,-.58,.10),(0,.40,-.82,.095),(0,.46,-1.02,.02)],sf=lambda q:2 if q[2]<-.88 else 0,ff=lambda p:fell(p,.6,.62,1,2)))
L.append(bau('sau',h=.62,l=1.12,w=.50,t=.62,bein=.055,bauch=0,kopf=(0,.74,.70),k=.22,maul=(0,.56,1.10),mr=.075,hals=(.27,.22),ohr=(.15,.27,-.04,.055),schwanz=[(0,.80,-.58,.03),(0,.62,-.68,.022),(0,.50,-.66,.028)],horn=[[(s*.10,.58,1.0,.016),(s*.15,.68,1.06,.004)] for s in(-1,1)],ff=lambda p:fell(p,2,.3,0,2,1)))
L.append(bau('hund',h=.50,l=.70,w=.27,t=.30,bein=.036,huf=0,kopf=(0,.82,.42),k=.145,maul=(0,.73,.64),mr=.055,hals=(.12,.095),ohr=(.19,-.02,.0,.045),schwanz=[(0,.60,-.36,.035),(0,.74,-.52,.032),(0,.92,-.56,.018)],ff=lambda p:fell(p,.7,.18,1,2)))
L.append(bau('katze',h=.34,l=.50,w=.18,t=.20,bein=.025,huf=0,kopf=(0,.56,.30),k=.115,maul=(0,.525,.415),mr=.04,hals=(.075,.07),ohr=(.085,.17,.0,.034),schwanz=[(0,.40,-.26,.024),(0,.48,-.42,.022),(0,.70,-.46,.02),(0,.82,-.38,.016)],nk=34,ff=lambda p:fell(p,.7,.2,1,2)))
L.append(bau('schaf',h=.70,l=.98,w=.60,t=.62,bein=.048,wolle=13,kopf=(0,1.02,.66),k=.155,maul=(0,.90,.90),mr=.07,hals=(.17,.14),ohr=(.25,.05,-.02,.042),schwanz=[(0,.80,-.52,.07),(0,.66,-.60,.06),(0,.56,-.58,.04)],nr=44,fr=760,ff=lambda p:lambda a,q,n:1 if a=='b' else (0 if a!='h' or q[1]>p['kopf'][1]+.075 or q[2]<.52 else 1)))
L.append(bau('schafn',h=.70,l=.92,w=.40,t=.44,bein=.046,kopf=(0,1.02,.64),k=.15,maul=(0,.90,.88),mr=.07,hals=(.13,.10),ohr=(.25,.05,-.02,.042),schwanz=[(0,.80,-.47,.05),(0,.66,-.54,.04),(0,.56,-.53,.03)],ff=lambda p:lambda a,q,n:1 if a=='b' and q[1]<.5 else (0 if a!='h' or q[2]<.50 else 1)))
def ku(p):
    def f(a,q,n):
        if a=='b': return 1 if q[1]<.10 else 0
        if a=='s': return 2 if q[1]<.72 else 0
        if a=='h':
            d=np.linalg.norm(q-A(p['maul']))
            return 5 if d<.17 and q[2]>p['maul'][2]-.02 else 2 if (abs(q[0])<.06 and n[2]>.2) or d<.24 else 0
        return 2 if n[1]<-.45 or np.sin(q[2]*4.1+1.3+q[1]*2)*np.sin(q[1]*5.3+q[2]*2.2)>.42 else 0
    return f
L.append(bau('kuh',h=1.02,l=1.62,w=.72,t=.80,bein=.072,bauch=-.02,taille=.50,kopf=(0,1.50,1.10),k=.215,maul=(0,1.24,1.42),mr=.115,hals=(.27,.17),ohr=(.38,.03,-.08,.06),schwanz=[(0,1.34,-.84,.035),(0,1.0,-.95,.026),(0,.70,-.93,.05),(0,.56,-.92,.03)],horn=[[(s*.12,1.68,1.02,.04),(s*.27,1.80,1.04,.03),(s*.30,1.95,1.10,.008)] for s in(-1,1)],ff=ku))
D={}
for n,v,nn,F,c in L:
    s=np.abs(v).max();D[n]=dict(s=round(float(s),4),p=base64.b64encode(np.round(v/s*32767).astype('<i2').tobytes()).decode(),n=base64.b64encode(np.round(nn*127).astype('i1').tobytes()).decode(),i=base64.b64encode(F.astype('<u2').tobytes()).decode(),c=base64.b64encode(c.astype('u1').tobytes()).decode());print(n,len(v),len(F))
json.dump(D,open('/tmp/tiere.json','w'));print(len(json.dumps(D))//1024,'KB')
