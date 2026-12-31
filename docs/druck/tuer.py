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
    s=max(bx(x,y,z,0,.75,0,.56,.85,.12,.03),-bx(x,y,z,0,.68,.02,.40,.74,.5,.01))
    if s<D:D=s;m=1
    s=bx(x,y,z,0,.70,-.07,.41,.74,.03,.005)
    if s<D:D=s;m=2
    s=min(bx(x,y,z,0,-.13,.22,.62,.07,.36,.03),bx(x,y,z,0,-.26,.32,.76,.07,.48,.03))
    if s<D:D=s;m=6
    c,q=math.cos(1.12),math.sin(1.12);X=(x+.40)*c-(z-.12)*q;Z=(x+.40)*q+(z-.12)*c;X=(x+.40)*c+(z-.12)*q;Z=-(x+.40)*q+(z-.12)*c
    s=bx(X,y,Z,.38,.68,0,.37,.72,.035,.015);s=max(s,-min(bx(X,y,Z,.38,1.02,.05,.25,.24,.035,.01),bx(X,y,Z,.38,.40,.05,.25,.26,.035,.01)));s=max(s,-min(bx(X,y,Z,.38,1.02,-.05,.25,.24,.035,.01),bx(X,y,Z,.38,.40,-.05,.25,.26,.035,.01)))
    if s<D:D=s;m=3
    s=min(math.sqrt((X-.66)**2+(y-.70)**2+(Z-.07)**2),math.sqrt((X-.66)**2+(y-.70)**2+(Z+.07)**2))-.045
    if s<D:D=s;m=4
    s=max(math.sqrt(x*x+(y-1.62)**2)-.40,abs(z)-.11);s=max(s,1.62-y);s=max(s,-max(math.sqrt(x*x+(y-1.62)**2)-.28,abs(z-.1)-.08))
    if s<D:D=s;m=1
    s=max(max(math.sqrt(x*x+(y-1.62)**2)-.29,abs(z)-.04),1.62-y)
    if s<D:D=s;m=5
    s=min(bx(x,y,z,.80,-.02,.36,.12,.16,.12,.03),9.)
    if s<D:D=s;m=3
    s=min(math.sqrt((x-.80)**2+(y-.33)**2+(z-.36)**2)-.22+.03*math.sin(x*30)*math.sin(y*30)*math.sin(z*30),9.)
    if s<D:D=s*.7;m=7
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
X=[('drin',(1.05,1.05,3.2),(.04,.66,.05),1.05,{1:L1,2:Y1,3:R1,4:Y1,5:B1,6:W1,7:G1})]
if __name__=='__main__':
    from druck import held as drucke
    from PIL import Image
    g=int(sys.argv[1]);nur=sys.argv[2:] ;L=norm(np.array([-.55,.72,.45]));I=[]
    for o,(n,k,z,fo,F1) in enumerate(X):
        
        if nur and n not in nur: continue
        KA=np.array(k,float);F=norm(np.array(z,float)-KA);R=norm(np.cross(F,[0,1,0]));U=np.cross(R,F);L=norm(-.42*R+.66*U-.62*F);M,S,N,B=male2(o,g,g,KA,F,R,U,fo,L);np.savez('/tmp/d.npz',M=M.astype(np.int8),S=S,N=N,B=B)
        im=drucke('/tmp/d.npz',f'/home/claude/druck/d_{n}.png',F1,g*3//4,2 if n=='yacht' else 0);bb=im.getbbox();print(n,bb);
        if bb: im=im.crop(bb);im.save(f'/home/claude/druck/d_{n}.png')
        I.append(im)
    s=300;T=Image.new('RGBA',(s*5,s*-(-len(I)//5)),'#fbfaf5')
    for i,m in enumerate(I): m=m.copy();m.thumbnail((s-20,s-20));T.alpha_composite(m,(i%5*s+10,i//5*s+10))
    T.convert('RGB').save('/tmp/dinge.png')
