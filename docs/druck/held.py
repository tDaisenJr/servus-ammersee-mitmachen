# Eigene Figur als Formel gebaut (Abstandsfeld), extrem verkürzt fotografiert, dann in Schmuckfarben gedruckt
import numpy as np, math, sys
from numba import njit, prange
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
W,H=int(sys.argv[1]),int(sys.argv[2]); OUT=sys.argv[3]
@njit(inline='always',error_model='numpy')
def rc(x,y,z,ax,ay,az,bx,by,bz,ra,rb):
    px,py,pz=x-ax,y-ay,z-az;dx,dy,dz=bx-ax,by-ay,bz-az
    h=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz);h=min(1.,max(0.,h))
    return math.sqrt((px-dx*h)**2+(py-dy*h)**2+(pz-dz*h)**2)-(ra+(rb-ra)*h)
@njit(inline='always',error_model='numpy')
def su(a,b,k):
    h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25
@njit(inline='always',error_model='numpy')
def el(x,y,z,cx,cy,cz,rx,ry,rz):
    a,b,c=(x-cx)/rx,(y-cy)/ry,(z-cz)/rz;k=math.sqrt(a*a+b*b+c*c)+1e-9;q=math.sqrt((a/rx)**2+(b/ry)**2+(c/rz)**2)+1e-9;return k*(k-1.)/q
@njit(inline='always',error_model='numpy')
def ha(i,j,k):
    n=(i*374761393+j*668265263+k*1274126177)&0x7fffffff;n=((n^(n>>13))*1274126177)&0x7fffffff;return ((n^(n>>16))&0xffff)/65535.
@njit(error_model='numpy')
def no(x,y,z):
    i,j,k=math.floor(x),math.floor(y),math.floor(z);u,v,w=x-i,y-j,z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);i,j,k=int(i),int(j),int(k)
    def l(a,b,t):return a+(b-a)*t
    return l(l(l(ha(i,j,k),ha(i+1,j,k),u),l(ha(i,j+1,k),ha(i+1,j+1,k),u),v),l(l(ha(i,j,k+1),ha(i+1,j,k+1),u),l(ha(i,j+1,k+1),ha(i+1,j+1,k+1),u),v),w)
@njit(inline='always',error_model='numpy')
def falte(x,y,z,s):
    a=no(x*s,y*s,z*s);b=1-abs(2*no(x*s*1.7+a*2.2+7,y*s*1.7+3,z*s*1.7)-1);return b*b
# Sohle: Fuß in eigenem Raum, Spitze oben, Sohle zeigt zur Kamera
C1=np.array([.98,.17,.02]);
@njit(error_model='numpy')
def schuh(x,y,z,m):
    # lokaler Raum: u quer, v Ferse->Spitze, w aus der Sohle heraus
    px,py,pz=x-.62,y-.98,z-2.72
    vx,vy,vz=.16,.93,.33;ux,uy,uz=.985,-.17,.0;wx,wy,wz=uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx
    u=px*ux+py*uy+pz*uz;v=px*vx+py*vy+pz*vz;w=px*wx+py*wy+pz*wz
    br=.175+.05*math.sin(min(1.,max(0.,(v+.5)/1.0))*2.6-.55)-.03*math.exp(-((v+.08)/.16)**2)
    q=v/.5;d2=((abs(u-.03*q)/br)**2.3+abs(q)**2.9)**.4-1.;d2*=br*.9 if d2>0 else br
    kante=max(d2,abs(w-.0)-.075)-.018
    if m==0:
        # Profil
        r=0.
        if w>.03 and d2<-.022:
            a=abs(((v*15+abs(u)*9)%1.)-.5)
            if v>.14 or v<-.2: r=.022 if a<.2 else 0.
            else: r=.022 if abs(((u*22+v*5)%1.)-.5)<.17 else 0.
            if abs(math.hypot(u-.03,(v-.27)*.9)-.08)<.013: r=.03
            if math.hypot(u-.03,(v-.27)*.9)<.034: r=.02
        elif w>.03 and d2<-.008: r=.012
        return kante+r
    o=su(rc(u,v,w,0,-.36,-.17,.02,.02,-.2,.165,.15),rc(u,v,w,.02,.02,-.17,.03,.34,-.11,.16,.13),.12)
    o=su(o,rc(u,v,w,0,-.33,-.2,0,-.3,-.48,.15,.145),.08)
    return max(o,w+.05)+.006*falte(x,y,z,9.)
HA=np.zeros((5,4,3));
# Hand: Finger hängen zur Kamera
G=[[(-.96,.97,2.60),(-1.06,.70,2.86),(-1.07,.47,2.95),(-1.03,.28,2.95)],[(-.84,.95,2.70),(-.90,.62,2.99),(-.89,.36,3.08),(-.85,.15,3.07)],[(-.71,.96,2.72),(-.71,.64,3.02),(-.68,.39,3.10),(-.655,.19,3.08)],[(-.585,.99,2.68),(-.52,.73,2.93),(-.47,.53,3.0),(-.45,.36,2.98)],[(-.56,1.17,2.52),(-.40,1.02,2.80),(-.33,.86,2.92),(-.345,.70,2.97)]]
HA[:]=np.array(G);FR=np.array([.062,.068,.068,.058,.07])
@njit(error_model='numpy')
def hand(x,y,z,HA,FR):
    d=rc(x,y,z,-.77,1.42,2.18,-.77,1.12,2.5,.125,.15);d=su(d,el(x,y,z,-.77,1.05,2.58,.235,.2,.13),.12)
    for i in range(5):
        for j in range(3):
            a=HA[i,j];b=HA[i,j+1];r=FR[i]*(1-.09*j);q=rc(x,y,z,a[0],a[1],a[2],b[0],b[1],b[2],r*(1.12 if j==0 else 1.06),r*.94)
            d=su(d,q,.03 if j else .075)
            if j<2:
                k=b;d=su(d,math.sqrt((x-k[0])**2+(y-k[1])**2+(z-k[2]-.012)**2)-r*1.04,.02)
        if i<4:
            a=HA[i,0];b=HA[i,1];t=rc(x,y,z,a[0],a[1]+.02,a[2]+.05,-.77,1.25,2.48,.012,.02);d=su(d,t,.05)
            fx=(y-b[1])*26
            if abs(fx)<2.2 and abs(x-b[0])<.09: d+=.0035*math.cos(fx*3.1)*math.exp(-fx*fx*.5)
    return d
@njit(error_model='numpy')
def nagel(x,y,z,HA,FR):
    d=9.
    for i in range(5):
        a=HA[i,2];b=HA[i,3];r=FR[i];d=min(d,el(x,y,z,b[0]*.88+a[0]*.12,b[1]*.88+a[1]*.12-.0,b[2]+r*.62,r*.62,r*.86,r*.36))
    return d
def brez():
    t=np.linspace(0,1,64);P=[]
    for s in t:
        # klassischer Schlingenlauf
        a=(s-.5)*2;X=np.sign(a)*0
        th=a*math.pi*1.18
        x=.5*math.sin(th)*(1.0) if abs(a)<.72 else None
        P.append((a,))
    pts=[(-.16,-.40),(-.10,-.22),(.02,-.05),(.17,.10),(.33,.24),(.44,.10),(.47,-.10),(.40,-.30),(.24,-.43),(0,-.47)]
    # rechte Hälfte: Ende links unten, kreuzt Mitte, geht rechts außen herum zum Bauch
    from scipy.interpolate import splprep,splev
    e=[(-.23,.30),(-.12,.13),(.0,.0),(.10,-.03),(.02,.06),(-.1,.16)]
    R=[(-.27,.33),(-.17,.17),(-.05,.03),(.05,-.06),(.0,-.0)]
    Q=[(-.30,.30),(-.20,.12),(-.06,-.03),(.06,-.12),(.22,-.26),(.40,-.28),(.50,-.10),(.47,.14),(.32,.34),(.14,.42),(0,.44)]
    tck,_=splprep(np.array(Q).T,s=0);a=np.array(splev(np.linspace(0,1,26),tck)).T;return np.vstack([a,(a*[-1,1])[::-1]])
BZ=brez();BZ=BZ*.56
@njit(error_model='numpy')
def breze(x,y,z,BZ):
    px,py,pz=x+.72,y+.02,z-3.02
    if abs(px)>.5 or abs(py)>.45 or abs(pz)>.3: return max(abs(px)-.42,abs(py)-.38,abs(pz)-.15)+.02 if max(abs(px)-.42,abs(py)-.38,abs(pz)-.15)>.05 else .05
    c,s=math.cos(.22),math.sin(.22);u=px*c+py*s;v=-py*c+px*s;d=9.;n=len(BZ)
    for i in range(n-1):
        f=i/(n-1);r=.028+.036*math.sin(min(1.,max(0.,f))*math.pi)**1.0;dz=.03 if 2<i<6 else (-.02 if n-7<i<n-3 else 0.)
        d=min(d,rc(u,v,pz,BZ[i,0],BZ[i,1],dz,BZ[i+1,0],BZ[i+1,1],dz,r,r))
    return d+.004*no(x*30,y*30,z*30)
@njit(error_model='numpy')
def szene(x,y,z,HA,FR,BZ):
    D=9.;m=0
    # Hose
    f=falte(x,y*1.0+x*.4,z,3.1)
    v=su(rc(x,y,z,.17,1.5,.0,.62,1.5,1.15,.27,.27),rc(x,y,z,.62,1.5,1.15,.60,.98,2.12,.26,.30),.12);b=su(rc(x,y,z,-.17,1.5,.0,-.36,.8,-.05,.27,.25),rc(x,y,z,-.36,.8,-.05,-.52,.14,-.5,.25,.31),.1);h=su(su(v,b,.12),el(x,y,z,0,1.58,-.02,.40,.24,.27),.1)
    kn=math.exp(-((x-.62)**2+(y-1.45)**2+(z-1.2)**2)*3.)
    h+=(.055+.05*kn)*(f-.35)+.012*(falte(x+3,y,z,8.)-.4)
    h=max(h,-(rc(x,y,z,.60,.93,2.17,.60,.88,2.3,.245,.25)))  # Hosenbein offen
    if h<D:D=h;m=1
    s=schuh(x,y,z,1)
    if s<D:D=s;m=2
    s=schuh(x,y,z,0)
    if s<D:D=s;m=3
    # Standfuß
    s=su(rc(x,y,z,-.54,-.02,-.55,-.62,-.05,-.1,.15,.13),rc(x,y,z,-.54,.1,-.58,-.54,.2,-.58,.12,.12),.08);s=max(s,-(y+.12))
    if s<D:D=s;m=2
    s=max(rc(x,y,z,-.54,-.1,-.58,-.62,-.1,-.06,.17,.15),abs(y+.12)-.045)
    if s<D:D=s;m=3
    # Mantel mit Zotteln
    c=su(rc(x,y,z,-.02,1.72,-.02,-.02,2.25,-.12,.47,.36),rc(x,y,z,-.36,2.36,-.12,.36,2.34,-.18,.21,.21),.2)
    a=su(rc(x,y,z,-.42,2.36,-.08,-1.02,2.0,1.0,.235,.27),rc(x,y,z,-1.02,2.0,1.0,-.80,1.52,2.02,.27,.265),.1);a=max(a,-rc(x,y,z,-.785,1.48,2.1,-.77,1.40,2.3,.2,.22))
    r=su(rc(x,y,z,.42,2.33,-.15,.98,1.86,-.1,.225,.235),rc(x,y,z,.98,1.86,-.1,.56,1.52,.22,.235,.2),.1)
    c=su(su(c,a,.12),r,.1)
    if c<.3:
        st=no(x*11+2*no(x*3,y*3,z*3),y*2.6,z*11);st2=no(x*26,y*5,z*26);c+=.13*(st-.55)+.05*(st2-.5)
    if c<D:D=c;m=4
    # Rollkragen
    s=rc(x,y,z,-.02,2.38,-.1,-.02,2.6,-.16,.17,.135)-.012*math.cos(y*60)
    if s<D:D=s;m=5
    # Kopf
    k=el(x,y,z,-.02,2.86,-.18,.185,.225,.195);k=su(k,el(x,y,z,-.02,2.83,.02,.035,.055,.05),.04);k=su(k,el(x,y,z,-.02,2.735,-.01,.065,.022,.03),.03);k=su(k,el(x,y,z,-.02,2.945,-.01,.14,.025,.03),.05)
    for q in (-1,1): k=max(k,-el(x,y,z,-.02+q*.075,2.895,.012,.036,.02,.03))
    if k<D:D=k;m=6
    # Mütze mit Bommel
    s=max(el(x,y,z,-.02,2.95,-.19,.225,.27,.235),-(y-2.955+.0*z));s=min(s,rc(x,y,z,-.02,2.965,-.19,-.02,2.99,-.19,.0,.0)-.0+9);s+=.008*math.cos(math.atan2(x+.02,z+.19)*34)
    if s<D:D=s;m=7
    s=math.sqrt((x+.03)**2+(y-3.27)**2+(z+.2)**2)-.075+.03*no(x*40,y*40,z*40)
    if s<D:D=s;m=8
    s=hand(x,y,z,HA,FR)
    if s<D:D=s;m=9
    s=nagel(x,y,z,HA,FR)
    if s<D-.001:D=s;m=10
    # freie Hand auf der Hüfte
    s=el(x,y,z,.47,1.47,.30,.11,.08,.085)
    if s<D:D=s;m=9
    s=breze(x,y,z,BZ)
    if s<D:D=s;m=11
    return D,m
def norm(v):return v/np.linalg.norm(v)
KA=np.array([-.02,.98,4.75]);ZI=np.array([-.02,1.18,0.]);F=norm(ZI-KA);R=norm(np.cross(F,[0.04,1,0]));U=np.cross(R,F);FO=.70
L=norm(np.array([-.62,.74,.42]))
@njit(error_model='numpy')
def grad(x,y,z,HA,FR,BZ):
    e=.0022
    a,_=szene(x+e,y,z,HA,FR,BZ);b,_=szene(x-e,y,z,HA,FR,BZ);c,_=szene(x,y+e,z,HA,FR,BZ);d,_=szene(x,y-e,z,HA,FR,BZ);f,_=szene(x,y,z+e,HA,FR,BZ);g,_=szene(x,y,z-e,HA,FR,BZ)
    u,v,w=a-b,c-d,f-g;l=1/math.sqrt(u*u+v*v+w*w+1e-12);return u*l,v*l,w*l
@njit(parallel=True,error_model='numpy')
def male(W,H,KA,F,R,U,FO,L,HA,FR,BZ,asp):
    M=np.zeros((H,W),np.int32);S=np.zeros((H,W));N=np.zeros((H,W));B=np.zeros((H,W))
    for j in prange(H):
        for i in range(W):
            a=(i+.5-W/2)/W*asp;b=-(j+.5-H/2)/W*asp
            dx,dy,dz=F[0]*FO+R[0]*a+U[0]*b,F[1]*FO+R[1]*a+U[1]*b,F[2]*FO+R[2]*a+U[2]*b;l=1/math.sqrt(dx*dx+dy*dy+dz*dz);dx*=l;dy*=l;dz*=l
            t=.35;m=0
            for _ in range(260):
                x,y,z=KA[0]+dx*t,KA[1]+dy*t,KA[2]+dz*t;d,mm=szene(x,y,z,HA,FR,BZ)
                if d<.0009*(1+t*.4): m=mm;break
                t+=d*.62
                if t>9 or y<-.6: break
            if m==0:
                if dy<-1e-3:
                    t=(-.165-KA[1])/dy
                    if t>0 and t<9:
                        x,y,z=KA[0]+dx*t,-.165,KA[2]+dz*t;s=.03;q=1.
                        for _ in range(70):
                            d,mm=szene(x+L[0]*s,y+L[1]*s,z+L[2]*s,HA,FR,BZ);q=min(q,14*d/s);s+=max(d*.8,.012)
                            if q<.01 or s>5:break
                        M[j,i]=-1;S[j,i]=max(0.,q);N[j,i]=t
                continue
            g0,g1,g2=grad(x,y,z,HA,FR,BZ)
            la=g0*L[0]+g1*L[1]+g2*L[2];q=1.;s=.02
            for _ in range(60):
                d,mm=szene(x+g0*.01+L[0]*s,y+g1*.01+L[1]*s,z+g2*.01+L[2]*s,HA,FR,BZ);q=min(q,9*d/s);s+=max(d*.8,.012)
                if q<.01 or s>4:break
            ao=1.
            for k in range(1,5):
                h=.035*k;d,mm=szene(x+g0*h,y+g1*h,z+g2*h,HA,FR,BZ);ao-=max(0.,h-d)*2.6/k
            M[j,i]=m;S[j,i]=(max(0.,la)*max(0.,q)*.86+.30*max(0.,g2*.6+.4))*max(0.,ao);N[j,i]=-(g0*dx+g1*dy+g2*dz);B[j,i]=y
            if m==7: B[j,i]=y
    return M,S,N,B
M,S,N,B=male(W,H,KA,F,R,U,FO,L,HA,FR,BZ,1.0)
np.savez_compressed(OUT,M=M.astype(np.int8),S=S.astype(np.float32),N=N.astype(np.float32),B=B.astype(np.float32));print('ok',W,H)
