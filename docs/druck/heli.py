import numpy as np,math,sys
from held_kern import *
from numba import njit,prange
@njit(inline='always',error_model='numpy')
def bx(x,y,z,cx,cy,cz,a,b,c,r):
    p,q,s=abs(x-cx)-a+r,abs(y-cy)-b+r,abs(z-cz)-c+r;return math.sqrt(max(p,0.)**2+max(q,0.)**2+max(s,0.)**2)+min(max(p,max(q,s)),0.)-r
@njit(inline='always',error_model='numpy')
def zy(r,h,R,H): # Zylinder aus Radius- und Höhenabstand
    a,b=r-R,abs(h)-H;return math.sqrt(max(a,0.)**2+max(b,0.)**2)+min(max(a,b),0.)
@njit(inline='always',error_model='numpy')
def rad(x,y,z,cx,cy,cz,R,w): # Rad, Achse x
    return zy(math.hypot(y-cy,z-cz),x-cx,R,w)-.02
@njit(error_model='numpy')
def ding(o,x,y,z):
    D=9.;m=0
    # Rumpf: Ei, Glas vorn
    zz=z/(1.02 if z>0 else 1.15);t=(math.sqrt((x/.62)**2+((y-.72)/.58)**2+(zz/1.0)**2)-1)*.56
    gl=z>.18 and y>.55 and abs(x)>.035 and abs(z-.52)>.03
    if t<D:D=t*.8;m=7 if gl else (5 if y<.50 else 4)
    # Heck
    u=max(0.,min(1.,(-.8-z)/1.35));t=math.sqrt(x*x+(y-.86-.10*u)**2+(z+.8+1.35*u)**2)-(.17-.09*u)
    if t<D:D=t;m=4
    t=bx(x,y,z,0.,1.18,-2.18+.35*(y-1.18),.035,.34,.15,.02)
    if t<D:D=t*.9;m=5
    t=bx(x,y,z,0.,.97,-1.72,.42,.025,.12,.015)
    if t<D:D=t;m=5
    t=zy(math.hypot(y-1.02,z+2.16),x-.10,.27,.012)
    if t<D:D=t;m=2
    # Haube, Mast, Rotor
    t=(math.sqrt((x/.27)**2+((y-1.26)/.17)**2+((z+.12)/.55)**2)-1)*.17
    if t<D:D=t;m=4
    t=zy(math.hypot(x,z),y-1.50,.055,.16)
    if t<D:D=t;m=2
    t=zy(math.hypot(x,z),y-1.66,.13,.05)
    if t<D:D=t;m=2
    for i in range(3):
        a=i*2.0944+.45;c,q=math.cos(a),math.sin(a);X=x*c+z*q;Z=-x*q+z*c
        t=bx(X,y,Z,1.02,1.67-.05*max(0.,X)**2*.6,0.,.98,.018,.085,.01)
        if t<D:D=t*.9;m=6 if X>1.68 else 2
    # Kufen
    for e in (-1.,1.):
        u=max(-.85,min(.85,z));up=max(0.,z-.72)**2*.9
        t=math.sqrt((x-e*.62)**2+(y-.02-up)**2+(z-max(-.9,min(1.02,z)))**2)-.045
        if t<D:D=t;m=2
        for k in (-.42,.48):
            v=max(0.,min(1.,(y-.02)/.34));t=math.sqrt((x-e*(.62-.26*v))**2+(y-.02-.34*v)**2+(z-k)**2)-.035
            if t<D:D=t;m=2
    return D,m
@njit(error_model='numpy')
def grad(o,x,y,z):
    e=.003
    a,_=ding(o,x+e,y,z);b,_=ding(o,x-e,y,z);c,_=ding(o,x,y+e,z);d,_=ding(o,x,y-e,z);f,_=ding(o,x,y,z+e);g,_=ding(o,x,y,z-e)
    u,v,w=a-b,c-d,f-g;l=1/math.sqrt(u*u+v*v+w*w+1e-12);return u*l,v*l,w*l
@njit(parallel=True,error_model='numpy')
def male2(o,W,H,KA,F,R,U,FO,L):
    M=np.zeros((H,W),np.int32);S=np.zeros((H,W));N=np.zeros((H,W));B=np.zeros((H,W))
    for j in prange(H):
        for i in range(W):
            a=(i+.5-W/2)/W;b=-(j+.5-H/2)/W;dx,dy,dz=F[0]*FO+R[0]*a+U[0]*b,F[1]*FO+R[1]*a+U[1]*b,F[2]*FO+R[2]*a+U[2]*b;l=1/math.sqrt(dx*dx+dy*dy+dz*dz);dx*=l;dy*=l;dz*=l;t=.3;m=0
            for _ in range(300):
                x,y,z=KA[0]+dx*t,KA[1]+dy*t,KA[2]+dz*t;d,mm=ding(o,x,y,z)
                if d<.001: m=mm;break
                t+=d*.6
                if t>9: break
            if m==0: continue
            g0,g1,g2=grad(o,x,y,z)
            la=g0*L[0]+g1*L[1]+g2*L[2];q=1.;s=.02
            for _ in range(60):
                d,mm=ding(o,x+g0*.01+L[0]*s,y+g1*.01+L[1]*s,z+g2*.01+L[2]*s);q=min(q,9*d/s);s+=max(d*.8,.012)
                if q<.01 or s>4:break
            ao=1.
            for k in range(1,5):
                h=.04*k;d,mm=ding(o,x+g0*h,y+g1*h,z+g2*h);ao-=max(0.,h-d)*2.4/k
            M[j,i]=m;S[j,i]=(max(0.,la)*max(0.,q)*.82+.34*max(0.,.5-.5*(g0*dx+g1*dy+g2*dz)))*max(0.,ao);N[j,i]=-(g0*dx+g1*dy+g2*dz);B[j,i]=y
    return M,S,N,B
R1,G1,B1,Y1,P1,O1,W1,K1='#ff4b2e','#2fa45a','#4d86d8','#ffd51e','#ff8fc0','#ff8a2b','#fbf7ea','#2a2527'
L1='#8f78d8'
X=[('heli',(3.3,1.75,3.5),(-.12,.86,-.35),1.02,{2:K1,4:Y1,5:R1,6:R1,7:'#8fc3e8'})]
if __name__=='__main__':
    from druck import held as drucke
    from PIL import Image
    g=int(sys.argv[1]);nur=sys.argv[2:] ;L=norm(np.array([-.55,.72,.45]));I=[]
    for o,(n,k,z,fo,F1) in enumerate(X):
        
        if nur and n not in nur: continue
        KA=np.array(k,float);F=norm(np.array(z,float)-KA);R=norm(np.cross(F,[0,1,0]));U=np.cross(R,F);L=norm(-.42*R+.66*U-.62*F);M,S,N,B=male2(o,g,g,KA,F,R,U,fo,L);np.savez('/tmp/d.npz',M=M.astype(np.int8),S=S,N=N,B=B)
        im=drucke('/tmp/d.npz',f'd_{n}.png',F1,g*3//4,2 if n=='yacht' else 0);bb=im.getbbox();print(n,bb);
        if bb: im=im.crop(bb);im.save(f'd_{n}.png')
        I.append(im)
    s=300;T=Image.new('RGBA',(s*5,s*-(-len(I)//5)),'#fbfaf5')
    for i,m in enumerate(I): m=m.copy();m.thumbnail((s-20,s-20));T.alpha_composite(m,(i%5*s+10,i//5*s+10))
    T.convert('RGB').save('/tmp/dinge.png')
