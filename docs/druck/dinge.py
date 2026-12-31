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
    if o==0: # Auster mit Perle
        r=math.sqrt(x*x+z*z);rip=.035*math.sin(math.atan2(x,z+.75)*17)+.02*no(x*9,y*9,z*9)
        s=max(el(x,y,z,0,.0,0,.95,.38,.8),y-.02-rip*.8);s=max(s,-(el(x,y,z,0,.06,.02,.84,.28,.69)))+rip*.35
        if s<D:D=s;m=1
        s=el(x,y,z,0,-.03,.02,.80,.2,.66)+.02*no(x*7,y*7,z*7)
        if s<D:D=s;m=2
        c,q=math.cos(-1.15),math.sin(-1.15);Y,Z=(y-.02)*c+(z+.72)*q,-(y-.02)*q+(z+.72)*c;Z-=.74
        s=max(el(x,Y,Z,0,.0,0,.95,.30,.8),-Y+.0);s=max(s,-el(x,Y,Z,0,-.07,.02,.84,.25,.69))+rip*.4
        if s<D:D=s;m=1
        s=max(el(x,Y,Z,0,.03,.0,.86,.2,.72),-Y-.0)
        if s<D:D=s;m=2
        s=math.sqrt((x-.12)**2+(y-.30)**2+(z-.12)**2)-.21
        if s<D:D=s;m=3
    elif o==1: # Rennauto
        s=su(rc(x,y,z,0,.32,-1.0,0,.26,1.35,.33,.15),bx(x,y,z,0,.24,-.25,.52,.14,.62,.1),.2);s=max(s,-el(x,y,z,0,.68,-.12,.2,.25,.34))
        if s<D:D=s;m=1
        s=min(bx(x,y,z,0,.13,1.45,.68,.03,.15,.02),bx(x,y,z,0,.80,-1.15,.62,.03,.17,.02));s=min(s,min(bx(x,y,z,.58,.6,-1.15,.025,.24,.17,.01),bx(x,y,z,-.58,.6,-1.15,.025,.24,.17,.01)))
        if s<D:D=s;m=2
        s=9.
        for a in(-1,1):
            s=min(s,min(rad(x,y,z,a*.62,.28,.92,.27,.13),rad(x,y,z,a*.66,.32,-.95,.32,.17)))
        if s<D:D=s;m=3
        s=9.
        for a in(-1,1): s=min(s,min(rad(x,y,z,a*.70,.28,.92,.13,.09),rad(x,y,z,a*.78,.32,-.95,.16,.1)))
        if s<D:D=s;m=2
        s=math.sqrt(x*x+(y-.68)**2+(z+.2)**2)-.17
        if s<D:D=s;m=4
        s=el(x,y,z,0,.69,-.08,.14,.05,.08)
        if s<D:D=s;m=3
        s=max(abs(math.hypot(x,(z-.55)*.9)-.0)-.13,abs(y-.42)-.1)
        if s<D:D=s;m=4
    elif o==2: # Haus
        s=max(bx(x,y,z,0,.42,0,.62,.62,.5,.01),(y-.98)+abs(x)*.95-.44);s+=.006*no(x*22,y*22,z*22)
        if s<D:D=s;m=1
        s=max(max(abs((y-1.47)+abs(x)*.95)-.05,abs(z)-.62),-y+.72)*.72
        if s<D:D=s+.012*math.cos(x*48);m=2
        s=bx(x,y,z,.32,1.42,-.1,.09,.26,.09,.01)
        if s<D:D=s;m=2
        s=bx(x,y,z,-.02,.05,.5,.14,.30,.03,.01)
        if s<D:D=s;m=3
        s=9.
        for a in(-1,1): s=min(s,bx(x,y,z,a*.37,.42,.5,.10,.13,.02,.005))
        s=min(s,bx(x,y,z,0,.95,.5,.1,.13,.02,.005))
        if s<D:D=s;m=4
        s=9.
        for a in(-1,1):
            for b in(-1,1): s=min(s,bx(x,y,z,a*.37+b*.145,.42,.52,.04,.14,.015,.004))
        if s<D:D=s;m=5
        s=bx(x,y,z,0,.72,.58,.6,.02,.1,.005);s=min(s,bx(x,y,z,0,.84,.66,.6,.02,.02,.005))
        for k in range(9): s=min(s,bx(x,y,z,-.56+k*.14,.78,.66,.018,.07,.015,.003))
        if s<D:D=s;m=6
        s=9.
        for k in range(7): s=min(s,math.sqrt((x+.5-k*.166)**2+(y-.72)**2+(z-.69)**2)-.075+.05*no(x*18,y*18,z*18))
        if s<D:D=s;m=2
    elif o==3: # Schlüssel mit Herzanhänger
        s=abs(math.hypot(x*.92,y-.62)-.27)-.075;s=max(s,abs(z)-.07)-.015;s=min(s,rc(x,y,z,0,.32,0,0,-.78,0,.075,.07));s=min(s,min(bx(x,y,z,.17,-.70,0,.15,.075,.05,.01),bx(x,y,z,.14,-.50,0,.12,.06,.05,.01)));s=min(s,zy(math.hypot(x,z),y-.25,.12,.03))
        if s<D:D=s;m=1
        X,Y=x+.52,y-.18;h=math.hypot(abs(X)-.12,Y-.08)-.155;h=su(h,(abs(X)*.78+abs(Y+.06)*.66-.235),.05);s=max(h,abs(z-.06)-.05)-.03
        if s<D:D=s;m=2
        s=abs(math.hypot(x+.33,y-.40)-.15)-.02;s=math.hypot(max(s,0),z-.03)-.02
        if s<D:D=s;m=3
    elif o==4: # Jet
        s=su(rc(x,y,z,0,0,.75,0,.03,-1.0,.19,.13),el(x,y,z,0,-.02,.95,.16,.15,.45),.1)
        if s<D:D=s;m=1
        s=max(max(abs(y+.10-abs(x)*.06)-.022,abs(z+.12+abs(x)*.62)-.26+abs(x)*.12),abs(x)-1.28)*.8;s=min(s,rc(x,y,z,1.28,-.01,-.98,1.3,.2,-1.1,.02,.015));s=min(s,rc(x,y,z,-1.28,-.01,-.98,-1.3,.2,-1.1,.02,.015))
        if s<D:D=s;m=2
        s=max(max(abs(x)-.02,abs(z+1.05+(y-.1)*.6)-.2),abs(y-.36)-.3)*.85;s=min(s,max(max(abs(y-.66)-.02,abs(z+1.32+abs(x)*.35)-.13),abs(x)-.46)*.85)
        if s<D:D=s;m=2
        s=min(rc(x,y,z,.27,.12,-.5,.27,.12,-.9,.115,.09),rc(x,y,z,-.27,.12,-.5,-.27,.12,-.9,.115,.09))
        if s<D:D=s;m=3
        s=max(el(x,y,z,0,.07,.88,.13,.13,.22),-(y-.07))
        if s<D:D=s;m=4
        for k in range(5):
            s=math.sqrt((abs(x)-.18)**2+(y-.05)**2+(z-.5+k*.2)**2)-.045
            if s<D:D=s;m=4
    elif o==5: # Schaf
        s=el(x,y,z,0,.1,-.1,.5,.45,.66)
        if s<.3:
            c=no(x*7.5,y*7.5,z*7.5);b=9.;s-=.17*(1-abs(2*c-1))-.03+.03*no(x*20,y*20,z*20)
        if s<D:D=s;m=1
        s=su(el(x,y,z,0,.42,.72,.17,.21,.28),el(x,y,z,0,.32,.93,.12,.11,.13),.08);s=su(s,min(rc(x,y,z,.12,.5,.62,.42,.42,.6,.05,.055),rc(x,y,z,-.12,.5,.62,-.42,.42,.6,.05,.055)),.04)
        if s<D:D=s;m=2
        s=el(x,y,z,0,.64,.6,.19,.13,.16)-.06*no(x*12,y*12,z*12)
        if s<D:D=s;m=1
        s=9.
        for a in(-1,1):
            for b in(-1,1): s=min(s,rc(x,y,z,a*.24,-.2,-.1+b*.34,a*.25,-.78,-.1+b*.36,.075,.06))
        if s<D:D=s;m=2
        for a in(-1,1):
            s=math.sqrt((x-a*.115)**2+(y-.48)**2+(z-.93)**2)-.055
            if s<D:D=s;m=3
            s=math.sqrt((x-a*.125)**2+(y-.485)**2+(z-.98)**2)-.024
            if s<D:D=s;m=2
    elif o==6: # Lenkrad mit Händen? nein: Reifen, der rollt
        a=math.atan2(y,x);r=math.hypot(x,y);s=math.sqrt(max(abs(r-.72)-.1,0)**2+max(abs(z)-.12,0)**2)-.13;q=(a*13)%1.
        if r>.86: s+=.035 if abs(q-.5+.25*(1 if z>0 else -1)*0+z*1.6)<.16 else 0.
        if s<D:D=s;m=1
        s=max(abs(r-.52)-.06,abs(z)-.2)-.01;s=min(s,zy(r,z-.02,.15,.17))
        t=abs(((a/(2*math.pi)*5)%1.)-.5)*2*math.pi/5*r
        s=min(s,max(max(t-.075,r-.5),abs(z-.06)-.05))
        if s<D:D=s;m=2
        s=zy(r,z-.2,.09,.03)
        if s<D:D=s;m=3
    elif o==7: # Blume
        r=math.hypot(x,y-.45);a=math.atan2(x,y-.45);k=math.cos(a*8);R=.34+.34*math.sqrt(abs(k));s=max(r-R,abs(z-.22*r+.05)-.045)*.6-.02;s+=.012*math.cos(a*48)*min(1.,r*2)
        if s<D:D=s;m=1
        s=el(x,y,z,0,.45,.05,.22,.22,.12)+.022*math.sin(x*70)*math.sin(y*70)
        if s<D:D=s;m=2
        s=min(rc(x,y,z,0,.4,-.1,.08,-.4,-.05,.04,.04),rc(x,y,z,.08,-.4,-.05,.0,-1.05,0,.04,.045))
        if s<D:D=s;m=3
        c=.72;X=(x-.36)*c+(y+.45)*.69;Y=-(x-.36)*.69+(y+.45)*c;s=max(el(X,Y,z,0,0,0,.36,.13,.09),-abs(Y)*.0-1);s=max(s,-(abs(Y)-.006)*0-1)
        if s<D:D=s;m=3
        for q in(-1,1):
            s=math.sqrt((x-q*.075)**2+(y-.50)**2+(z-.17)**2)-.03
            if s<D:D=s;m=4
        s=abs(math.hypot(x,y-.45)-.115)-.016
        if y<.42:
            s=math.hypot(max(s,0),z-.155)-.016
            if s<D:D=s;m=4
    elif o==8: # Kirchturm mit Zwiebel
        s=bx(x,y,z,0,-.35,0,.27,.75,.27,.01);s=min(s,max(bx(x,y,z,.0,-.62,-.75,.42,.45,.62,.01),(y+.35)+abs(x)*.9-.32))
        if s<D:D=s;m=1
        s=max(max(abs((y-.02)+abs(x)*.9)-.04,abs(z+.75)-.66),-y-.42)*.75;s=min(s,bx(x,y,z,0,.42,0,.31,.035,.31,.01))
        r=math.hypot(x,z);s=min(s,su(el(x,y,z,0,.68,0,.31,.25,.31),rc(x,y,z,0,.85,0,0,1.18,0,.10,.02),.16));s=min(s,zy(r,y-.47,.25,.06))
        if s<D:D=s;m=2
        s=min(rc(x,y,z,0,1.15,0,0,1.42,0,.016,.016),rc(x,y,z,-.08,1.33,0,.08,1.33,0,.016,.016));s=min(s,math.sqrt(x*x+(y-1.2)**2+z*z)-.045)
        if s<D:D=s;m=3
        for q in range(2):
            u,v=(x,z) if q==0 else(z,x)
            s=max(math.hypot(u,y-.13)-.17,abs(v)-.285)
            if s<D:D=s;m=4
            s=min(rc(u,y,v,0,.13,.29,0,.25,.29,.014,.014),rc(u,y,v,0,.13,.29,.08,.1,.29,.014,.014))
            if s<D:D=s;m=5
            s=max(max(abs(u)-.07,abs(y+.3)-.14),abs(v)-.28)
            if s<D:D=s;m=5
    elif o==9: # Wecker
        r=math.hypot(x,y);s=max(r-.6,abs(z)-.2)-.03;s=max(s,-(max(r-.53,-(z-.17))))
        if s<D:D=s;m=1
        s=max(r-.54,abs(z-.1)-.06)
        if s<D:D=s;m=2
        a=math.atan2(x,y)/(2*math.pi)*12;a=(a+.5)%1.-.5;t=a*2*math.pi/12*r;s=max(max(abs(t)-.02,abs(r-.45)-.045),abs(z-.17)-.02);s=min(s,rc(x,y,z,-.03,-.06,.2,.22,.30,.2,.028,.02));s=min(s,rc(x,y,z,.05,-.02,.2,-.25,.12,.2,.035,.03));s=min(s,zy(r,z-.2,.045,.03))
        if s<D:D=s;m=3
        s=9.
        for q in(-1,1):
            X,Y=(x-q*.36)*.8+q*(y-.72)*.0,y-.68;d=math.sqrt((x-q*.38)**2+(y-.62)**2+z*z);n=(x-q*.38)*q*.5+(y-.62)*.86;s=min(s,max(abs(d-.24)-.022,-n+.02))
        if s<D:D=s;m=1
        s=min(rc(x,y,z,.3,-.5,0,.46,-.8,.04,.05,.045),rc(x,y,z,-.3,-.5,0,-.46,-.8,.04,.05,.045));s=min(s,abs(math.hypot(x,(y-.9)*.9)-.13)-.0+math.hypot(0,z)*1.-.03);s=min(s,rc(x,y,z,0,.6,0,0,.78,0,.03,.03))
        if s<D:D=s;m=4
    elif o==10: # U-Boot
        s=su(rc(x,y,z,-.62,0,0,.55,0,0,.33,.38),rc(x,y,z,-.1,.35,0,.1,.38,0,.2,.2),.12)
        if s<D:D=s;m=1
        s=el(x,y,z,.80,.03,0,.25,.29,.29)
        if s<D-.0:D=s;m=2
        for k in range(3):
            q=math.hypot(x-.32+k*.36,y-.05);s=max(q-.105,abs(abs(z)-.345)-.035);
            if s<D:D=s;m=3
            s=max(q-.075,abs(abs(z)-.36)-.035)
            if s<D:D=s;m=2
        s=min(rc(x,y,z,.02,.5,0,.02,.9,0,.045,.045),rc(x,y,z,.02,.9,0,.2,.9,0,.05,.06));s=min(s,bx(x,y,z,-.02,.0,0,.03,.40,.40,.02) if False else 9.)
        s=min(s,abs(math.hypot(y,z)-.24)*1.+max(abs(x+1.0)-.06,0)-.02)
        if s<D:D=s;m=3
        a=math.atan2(y,z);r=math.hypot(y,z);t=abs(((a/(2*math.pi)*3)%1.)-.5)*2*math.pi/3*r;s=max(max(t-.055,r-.2),abs(x+1.0)-.02);s=min(s,rc(x,y,z,-.85,0,0,-1.03,0,0,.06,.03));s=min(s,max(max(abs(z)-.62,abs(x+.45)-.14),abs(y+.05)-.02))
        if s<D:D=s;m=3
    elif o==11: # Springer, gehechtet
        s=su(rc(x,y,z,-.10,.25,0,.12,-.06,.05,.17,.15),rc(x,y,z,-.2,.36,.0,-.12,.27,0,.12,.16),.08);g=9.
        for q in(-1,1):
            g=min(g,su(rc(x,y,z,-.2,.36,q*.17,.22,.72,q*.13,.065,.055),rc(x,y,z,.22,.72,q*.13,.62,.52,q*.06,.055,.045),.03));g=min(g,el(x,y,z,.68,.49,q*.055,.09,.045,.04))
        s=su(s,g,.05);h=9.
        for q in(-1,1): h=min(h,su(su(rc(x,y,z,.12,-.08,q*.1,.68,.05,q*.09,.105,.085),rc(x,y,z,.68,.05,q*.09,1.05,.42,q*.08,.08,.055),.04),el(x,y,z,1.14,.50,q*.08,.12,.05,.05),.05))
        s=su(s,h,.06)
        if s<D:D=s;m=1
        s=su(rc(x,y,z,.03,.04,0,.14,-.08,.0,.175,.17),min(rc(x,y,z,.12,-.08,.1,.36,-.03,.1,.13,.118),rc(x,y,z,.12,-.08,-.1,.36,-.03,-.1,.13,.118)),.05)
        if s<D:D=s;m=2
        s=math.sqrt((x+.32)**2+(y-.52)**2+z*z)-.15
        if s<D:D=s;m=1
        s=max(math.sqrt((x+.34)**2+(y-.55)**2+z*z)-.165,-(-.6*(x+.34)+.8*(y-.55))-.02)
        if s<D:D=s;m=3
    elif o==12: # Schwan
        s=el(x,y,z,-.1,-.2,0,.62,.32,.36)-.02*no(x*8,y*14,z*8);s=su(s,rc(x,y,z,-.5,-.12,0,-.86,.1,0,.17,.04),.15);s=su(s,rc(x,y,z,.34,-.12,0,.55,.25,0,.17,.1),.12);s=su(s,rc(x,y,z,.55,.25,0,.42,.62,0,.09,.075),.05);s=su(s,rc(x,y,z,.42,.62,0,.52,.84,0,.075,.075),.05);s=su(s,el(x,y,z,.63,.86,0,.15,.10,.09),.05)
        for q in(-1,1): s=su(s,el(x,y,z,-.2,-.05,q*.27,.48,.22,.10)-.03*math.sin(x*22+y*9)*.35,.05)
        if s<D:D=s;m=1
        s=rc(x,y,z,.74,.85,0,.93,.77,0,.05,.025)
        if s<D:D=s;m=2
        s=min(math.sqrt((x-.76)**2+(y-.89)**2+z*z)-.05,min(math.sqrt((x-.68)**2+(y-.89)**2+(z-.08)**2)-.02,math.sqrt((x-.68)**2+(y-.89)**2+(z+.08)**2)-.02))
        if s<D:D=s;m=3
    elif o==13: # Krone
        r=math.hypot(x,z);a=math.atan2(x,z)/(2*math.pi)*5;t=abs(a-math.floor(a+.5))*2;h=-.28+.62*(1-t);R=.52+.12*(y+.3);s=max(max(abs(r-R)-.035,y-h),-y-.42)*.62-.015
        if s<D:D=s;m=1
        s=max(abs(r-.52)-.06,abs(y+.42)-.06)-.015
        if s<D:D=s;m=2
        for k in range(5):
            w=k*2*math.pi/5;s=math.sqrt((x-.60*math.sin(w))**2+(y-.40)**2+(z-.60*math.cos(w))**2)-.085
            if s<D:D=s;m=2
            w+=math.pi/5;s=math.sqrt((x-.53*math.sin(w))**2+(y+.24)**2+(z-.53*math.cos(w))**2)-.05
            if s<D:D=s;m=3
    elif o==14: # Breze
        n=len(BRZ)
        for i in range(n-1):
            f=i/(n-1);r=.05+.062*math.sin(f*math.pi);dz=.05 if 2<i<6 else(-.03 if n-7<i<n-3 else 0.);d=rc(x,y,z,BRZ[i,0],BRZ[i,1],dz,BRZ[i+1,0],BRZ[i+1,1],dz,r,r)
            if d<D:D=d;m=1
        q=(x*9-math.floor(x*9)-.5)
        for k in range(9):
            i=9+k*4;s=bx(x,y,z,BRZ[i,0]+.03*math.sin(k*5.),BRZ[i,1],.105,.022,.02,.022,.004)
            if s<D:D=s;m=2
    elif o==15: # Yacht mit scharfem Bug
        t=min(1.,max(0.,(z+.2)/1.45));b=.36*(1-t**2.2)+.004;top=.02+.17*t*t
        s=max(max(abs(x)-b*(.72+.28*min(1.,max(0.,(y+.42)/.4))),-(z+1.25)),max(y-top,-y-.36+.12*t))*.62
        if s<D:D=s;m=1
        s=max(max(abs(x)-b-.012,-(z+1.27)),abs(y-top)-.022)*.62
        if s<D:D=s;m=2
        s=bx(x,y,z,0,.16,-.35,.27,.13,.72,.05);s=min(s,bx(x,y,z,0,.41,-.45,.23,.11,.52,.05));s=min(s,bx(x,y,z,0,.62,-.55,.17,.09,.30,.04));s=min(s,rc(x,y,z,0,.7,-.7,0,1.0,-.82,.025,.015));s=min(s,rc(x,y,z,-.12,.84,-.76,.12,.84,-.76,.02,.02))
        if s<D:D=s;m=3
        s=bx(x,y,z,0,.18,-.33,.275,.05,.71,.02);s=min(s,bx(x,y,z,0,.43,-.43,.235,.045,.51,.02));s=min(s,bx(x,y,z,0,.64,-.53,.175,.035,.29,.02))
        if s<D:D=s;m=4
        s=bx(x,y,z,0,.285,-.42,.31,.018,.80,.01);s=min(s,bx(x,y,z,0,.525,-.5,.27,.016,.56,.01));s=min(s,bx(x,y,z,0,.72,-.56,.2,.016,.34,.01))
        if s<D:D=s;m=2
        for k in range(4):
            s=math.sqrt((abs(x)-b)**2+(y+.10)**2*1.6+(z-.35+k*.26)**2)-.055
            if s<D:D=s;m=4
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
X=[('auster',(.55,1.45,2.75),(0,.22,-.2),1.1,{1:'#6fa3a0',2:'#ffd9e0',3:W1}),('rennen',(1.35,1.05,2.75),(0,.3,.15),.82,{1:R1,2:Y1,3:K1,4:W1}),('haus',(1.5,.75,2.5),(0,.55,0),1.05,{1:Y1,2:R1,3:G1,4:B1,5:G1,6:'#b5672e'}),('schluessel',(.9,.5,2.3),(-.08,-.02,0),1.05,{1:Y1,2:R1,3:'#c9c5bb'}),('jet',(1.55,.75,2.5),(0,.05,-.15),.86,{1:W1,2:L1,3:R1,4:K1}),('schaf',(1.35,.75,2.5),(0,.02,.1),.95,{1:W1,2:'#4a3b3a',3:W1}),('reifen',(1.3,.35,2.0),(0,0,0),1.02,{1:G1,2:'#e8e4da',3:R1}),('blume',(.55,.35,2.6),(.03,-.02,0),1.05,{1:P1,2:Y1,3:G1,4:K1}),('kirche',(1.25,-.55,2.6),(0,.2,-.1),1.0,{1:'#fff0c4',2:G1,3:Y1,4:W1,5:K1}),('wecker',(.75,.45,2.2),(0,.08,0),1.0,{1:R1,2:W1,3:K1,4:Y1}),('uboot',(1.2,.65,2.5),(0,.15,0),1.0,{1:Y1,2:B1,3:O1}),('springer',(.5,.3,2.6),(.28,.22,0),1.2,{1:'#d96b3f',2:B1,3:R1}),('krone',(.5,.65,2.4),(0,-.03,0),1.1,{1:Y1,2:O1,3:R1}),('breze',(.35,.3,2.3),(0,0,0),1.25,{1:'#d9742b',2:W1}),('yacht',(1.05,.18,2.75),(0,.2,-.1),1.0,{1:'#2f6fd0',2:O1,3:W1,4:K1}),('schwan',(1.1,.35,2.6),(0,.27,0),1.15,{1:W1,2:O1,3:K1})]
if __name__=='__main__':
    from druck import held as drucke
    from PIL import Image
    g=int(sys.argv[1]);nur=sys.argv[2:] ;L=norm(np.array([-.55,.72,.45]));I=[]
    for o,(n,k,z,fo,F1) in enumerate(X):
        o={12:13,13:14,14:15,15:12}.get(o,o)
        if nur and n not in nur: continue
        KA=np.array(k,float);F=norm(np.array(z,float)-KA);R=norm(np.cross(F,[0,1,0]));U=np.cross(R,F);L=norm(-.42*R+.66*U-.62*F);M,S,N,B=male2(o,g,g,KA,F,R,U,fo,L);np.savez('/tmp/d.npz',M=M.astype(np.int8),S=S,N=N,B=B)
        im=drucke('/tmp/d.npz',f'/home/claude/druck/d_{n}.png',F1,g*3//4,2 if n=='yacht' else 0);bb=im.getbbox();print(n,bb);
        if bb: im=im.crop(bb);im.save(f'/home/claude/druck/d_{n}.png')
        I.append(im)
    s=300;T=Image.new('RGBA',(s*5,s*-(-len(I)//5)),'#fbfaf5')
    for i,m in enumerate(I): m=m.copy();m.thumbnail((s-20,s-20));T.alpha_composite(m,(i%5*s+10,i//5*s+10))
    T.convert('RGB').save('/tmp/dinge.png')
