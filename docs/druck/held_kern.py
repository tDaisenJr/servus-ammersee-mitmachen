# Eigene Figur als Formel gebaut (Abstandsfeld), extrem verkürzt fotografiert, dann in Schmuckfarben gedruckt
import numpy as np, math, sys
from numba import njit, prange
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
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

def norm(v):return v/np.linalg.norm(v)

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
BRZ=brez()*np.array([1.,-1.])
