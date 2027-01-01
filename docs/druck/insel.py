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
    w=.03*math.sin(x*6+z*3)
    t=(math.sqrt((x/1.45)**2+((y-.02-w)/.10)**2+(z/1.0)**2)-1)*.10
    if t<D:D=t*.7;m=7
    t=(math.sqrt((x/1.05)**2+((y-.08)/.24)**2+(z/.72)**2)-1)*.24
    if t<D:D=t*.7;m=2
    t=(math.sqrt(((x+.12)/.72)**2+((y-.18)/.26)**2+((z+.05)/.50)**2)-1)*.26+.012*math.sin(x*28)*math.sin(z*26)
    if t<D:D=t*.7;m=1
    # Haus mit Kuppel
    t=bx(x,y,z,-.30,.66,-.02,.34,.28,.26,.03)
    if t<D:D=t;m=5
    t=math.sqrt((x+.30)**2+((y-.94)/1.0)**2+(z+.02)**2)-.23
    if t<D:D=t;m=7
    t=bx(x,y,z,-.30,1.22,-.02,.02,.09,.02,.005)
    if t<D:D=t;m=5
    t=bx(x,y,z,-.30,.55,.25,.085,.17,.02,.01)
    if t<D:D=t;m=7
    t=bx(x,y,z,-.02,.70,.25,.07,.07,.02,.01)
    if t<D:D=t;m=7
    t=bx(x,y,z,-.76,.56,.06,.17,.18,.20,.02)
    if t<D:D=t;m=5
    # Palme
    u=max(0.,min(1.,(y-.3)/1.05));px=.46+.16*u*u;t=math.sqrt((x-px)**2+(z-.05)**2+(y-.3-u*1.05)**2)-.052+.008*math.sin(y*46)
    if t<D:D=t*.8;m=3
    for i in range(7):
        a=i*.8976+.3;c,q=math.cos(a),math.sin(a);X=(x-.62)*c+(z-.05)*q;Z=-(x-.62)*q+(z-.05)*c;r=max(0.,min(.58,X))
        t=math.sqrt((X-r)**2+(y-1.37-.20*r+1.25*r*r)**2+(Z*.55)**2)-(.055*(1-r*1.1)+.012)
        if t<D:D=t*.6;m=1
    for i in range(3):
        t=math.sqrt((x-.60-.07*math.sin(i*2.1))**2+(y-1.29)**2+(z-.05-.07*math.cos(i*2.1))**2)-.055
        if t<D:D=t;m=4
    # Steg
    t=bx(x,y,z,.62,.24,.78,.11,.025,.42,.01)
    if t<D:D=t;m=3
    for i in range(4):
        t=math.hypot(math.hypot(x-.52-(i&1)*.20,z-.72-(i>>1)*.40),max(abs(y-.14)-.18,0.))-.028
        if t<D:D=t;m=4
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
X=[('insel',(1.35,1.55,3.1),(-.02,.56,.0),1.05,{1:G1,2:'#f2d58a',3:'#c9803a',4:K1,5:W1,7:B1})]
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
