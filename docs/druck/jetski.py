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
    # Rumpf: vorn spitz (x+), hinten breit
    f=max(0.,min(1.,(x+.1)/1.15));w=.36*(1-f*f*.90);hh=(.17+.12*f)*(1-f*f*f*.80)
    cy=.30+.30*f*f
    q=max(abs(x-.02)-1.02,0.)
    t=(math.sqrt((z/w)**4+((y-cy)/hh)**4)**.5-1)*min(w,hh)*.9
    t=max(t,abs(x-.02)-1.02)
    if t<D:D=t*.8;m=1
    t=max(abs(t)-.028,abs(y-cy+.02)-.035*(1-.5*f))
    if t<D:D=t;m=2
    # Haube
    k=math.sqrt(((x-.42)/.52)**2+((y-.62-.05*(.5-x))/.20)**2+(z/.25)**2);t=(k-1)*.20
    if t<D:D=t;m=1
    k=math.sqrt(((x-.52)/.36)**2+((y-.70)/.17)**2+(z/.12)**2);t=(k-1)*.12
    if t<D:D=t;m=2
    # Sitz
    t=bx(x,y,z,-.42,.62,0.,.42,.13,.17,.09)
    if t<D:D=t;m=4
    t=bx(x,y,z,-.62,.74,0.,.20,.08,.16,.07)
    if t<D:D=t;m=4
    t=bx(x,y,z,-.42,.47,0.,.52,.07,.20,.04)
    if t<D:D=t;m=5
    # Lenker
    a,b,c=.0,.22,0.
    u=max(0.,min(1.,((x-.22)*-.10+(y-.74)*.30)/.10));t=math.sqrt((x-.22+u*.10)**2+(y-.74-u*.30)**2+z*z)-.045
    if t<D:D=t;m=4
    t=math.hypot(math.hypot(x-.12,y-1.05),max(abs(z)-.30,0.))-.035
    if t<D:D=t;m=4
    t=math.hypot(math.hypot(x-.12,y-1.05),max(abs(abs(z)-.27)-.07,0.))-.055
    if t<D:D=t;m=3
    # Wasser: Strahl hinten und Welle unten
    for i in range(11):
        p=i/10.;t=math.sqrt((x+1.0+p*.85)**2+(y-.22-2.3*p*(1.2-p))**2+(z-.10*math.sin(i*2.3))**2)-(.07+.09*p)
        if t<D:D=t;m=6
    for i in range(5):
        p=i/4.;t=math.sqrt((x+1.30+.16*math.sin(i*3.1))**2+(y-.80-.18*math.cos(i*2.1))**2+(z-.22*math.sin(i*1.7))**2)-.045
        if t<D:D=t;m=6
    t=(math.sqrt((x/1.45)**2+((y-.09-.03*math.sin(x*7))/.10)**2+(z/.62)**2)-1)*.10
    if t<D:D=t*.7;m=7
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
X=[('jetski',(1.75,1.35,2.75),(-.25,.58,.0),.95,{1:R1,2:Y1,3:O1,4:K1,5:W1,6:'#9fd3ff',7:B1})]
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
