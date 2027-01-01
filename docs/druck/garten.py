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
    if o==0: # Tomate
        a=math.atan2(z,x);r=math.hypot(x,z);k=.055*abs(math.sin(a*2.5+.4))**.6
        t=(math.sqrt((x/.98)**2+((y-.02)/.80)**2+(z/.98)**2)-1)*.8+k*max(0.,min(1.,(y+.2)*1.1))+.16*math.exp(-(r/.26)**2)*(1. if y>0 else .5)
        if t<D:D=t*.7;m=1
        for i in range(6):
            b=i*1.0472+.25;c,q=math.cos(b),math.sin(b);X=x*c+z*q;Z=-x*q+z*c;u=max(0.,min(.78,X));yy=.70+.14*math.sin(u*4.2)-.30*u*u+.05*math.sin(i*2.)*u
            t=math.sqrt((X-u)**2+(y-yy)**2*1.0+(Z*(.45+u*.9))**2)-(.055*(1-u/.84)+.008)
            if t<D:D=t*.55;m=2
        u=max(0.,min(1.,(y-.66)/.36));t=math.sqrt((x-.10*u*u)**2+(y-.66-.36*u)**2+z*z)-(.055-.012*u)
        if t<D:D=t*.8;m=2
    elif o==1: # Gummistiefel
        for e,dz in ((-.42,.12),(.44,-.16)):
            X,Z=x-e,z-dz
            w=.245+.035*max(0.,y-.6)+.02*math.sin(y*9+e*3)*max(0.,.7-abs(y-.35))
            t=zy(math.hypot(X,Z*.92),y-.86,w,.80)-.01
            t=max(t,-zy(math.hypot(X,Z*.92),y-1.4,w-.045,.35))
            if t<D:D=t*.75;m=3
            t=zy(math.hypot(X,Z*.92),y-1.60,w+.022,.05)
            t=max(t,-zy(math.hypot(X,Z*.92),y-1.4,w-.045,.35))
            if t<D:D=t*.75;m=4
            u=max(0.,min(.52,Z));t=math.sqrt((X/1.02)**2+((y-.20-.03*u)/(1.0-.25*u))**2+(Z-u)**2)-(.265-.05*u)
            t=max(t,-y+.06)
            if t<D:D=t*.7;m=3
            t=max(math.hypot(X/1.02,Z-max(-.06,min(.54,Z)))-.285,abs(y-.045)-.05)+.012*math.sin(Z*38)
            if t<D:D=t*.7;m=4
            t=max(abs(math.sqrt((X)**2+((y-.34)*.9)**2+(Z-.05)**2)-.33)-.02,abs(Z+.1)-.17)
            if t<D:D=t*.7;m=3
    elif o==2: # Strohhut
        r=math.hypot(x,z*1.12);a=math.atan2(z,x);h=.10*math.cos(2*a)*max(0.,r-.45)**1.3*1.6+.012*math.sin(r*60)
        t=max(r-1.22,abs(y-.02-h)-.022)
        if t<D:D=t*.6;m=5
        t=max(math.hypot(x,z*1.12)-(.60-.13*max(0.,y)),abs(y-.30)-.30)-.03+.008*math.sin(y*58)
        t=max(t,-(math.sqrt((x/.16)**2+((y-.72)/.20)**2+(z/.55)**2)-1)*.16)
        if t<D:D=t*.7;m=5
        t=max(math.hypot(x,z*1.12)-(.645-.13*max(0.,y)),abs(y-.13)-.075)
        if t<D:D=t*.7;m=1
    else: # Schaufel
        c,q=math.cos(.72),math.sin(.72);X,Y=x*c-y*q,x*q+y*c
        w=.40*(1. if Y>-.55 else max(0.,(Y+1.32)/.77)**.75);zz=.16*(X/.4)**2-.05
        t=max(max(abs(X)-w,abs(z-zz)-.022),max(Y-.12,-Y-1.32))
        if t<D:D=t*.55;m=6
        u=max(0.,min(1.,(Y+.25)/.72));t=math.sqrt(X*X+(Y+.25-.72*u)**2+(z+.03-.11*math.sin(u*3.14))**2)-.05
        if t<D:D=t;m=4
        t=zy(math.hypot(X,z+.03),Y-.55,.095,.09)
        if t<D:D=t;m=5
        t=zy(math.hypot(X,z+.03),Y-1.02,.125-.03*abs(Y-1.05),.40)-.03
        if t<D:D=t*.85;m=1
        t=math.sqrt(X*X+(Y-1.40)**2)-.045
        if abs(z+.03)<.2 and t<.03: D=max(D,-t)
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
C9={1:R1,2:G1,3:'#55b168',4:'#3f9a55',5:Y1,6:'#7fbfe6'}
X=[('tomate',(1.1,1.75,3.0),(0,.06,0),1.05,C9),('stiefel',(1.9,1.35,3.3),(.02,.80,.08),1.0,C9),('hut',(.9,1.35,3.2),(0,.16,0),1.25,C9),('schaufel',(.35,.7,3.9),(.0,.0,0),1.2,C9)]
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
