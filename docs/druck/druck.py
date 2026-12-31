# Druck: Fläche + schwarze Körnung, raue Kante
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates,maximum_filter
def hx(c):return np.array([int(c[i:i+2],16) for i in (1,3,5)],float)
INK=hx('#231f20')
def koern(h,w,gr=1.,seed=3):
    r=np.random.default_rng(seed);n=gaussian_filter(r.standard_normal((h,w)),.62*gr);n/=n.std();g=gaussian_filter(r.standard_normal((h,w)),5*gr);g/=g.std();return n*.86+g*.3
def rau(a,st,seed=1,o=0):
    r=np.random.default_rng(seed);h,w=a.shape;dx=gaussian_filter(r.standard_normal((h,w)),1.4);dy=gaussian_filter(r.standard_normal((h,w)),1.4);Y,X=np.mgrid[0:h,0:w].astype(float);return map_coordinates(a,[Y+dy/dy.std()*st,X+dx/dx.std()*st],order=o,mode='nearest')
def held(npz,out,F,breit,sohle=0):
    z=np.load(npz);M=rau(z['M'].astype(float),.7).round().astype(int);S=rau(z['S'].astype(float),.7,o=1);N=z['N'];B=z['B'];h,w=M.shape;n=koern(h,w,w/1500)
    rgb=np.zeros((h,w,3));al=np.zeros((h,w))
    for m,c in F.items():
        q=M==m
        if callable(c):rgb[q]=c(B[q])
        else:rgb[q]=hx(c)
    
    if sohle==1: S=np.where(M==3,S*1.35,S); X=np.linspace(0,1,w)[None,:]; S=np.where(M==-1,S+np.clip((X-.80)/.17,0,1)**1.5*.62,S)
    if sohle==2: S=np.where(M==1,S*2.1+.1,S)
    k=M>0;rand=np.clip(N*2.6,0,1)**.6
    s=S*(.45+.55*rand);t=(.40-s)/.19;ink=k&(n<t*1.0)
    # Kanten zwischen Flächen
    e=np.zeros_like(k);
    for ax in(0,1):
        d=np.roll(M,1,ax)!=M;e|=d
    e=maximum_filter(e,int(max(2,w/900)))&k&(n>-1.25);
    rgb[ink|e]=INK;al[k]=1
    # weiße Fehlstellen
    fehl=k&~ink&(n>3.1);rgb[fehl]=255
    g=M==-1;sch=g&(n<(.42-S)*6.5);rgb[sch]=INK;al[sch]=1
    im=Image.fromarray(np.dstack([rgb,al*255]).astype(np.uint8),'RGBA');im=im.resize((breit,round(h*breit/w)),Image.LANCZOS);im.save(out);return im
if __name__=='__main__':
    st=lambda y:np.where(((y-2.95)*13%1.0<.42)[:,None],hx('#ff7a2b'),hx('#2f8f57'))
    im=held(sys.argv[1],sys.argv[2],{1:'#4d86d8',2:'#f4f1e6',3:'#ffd51e',4:'#e9a92f',5:'#e8402f',6:'#c4623c',7:st,8:'#2f8f57',9:'#c4623c',10:'#ff8fb6',11:'#d9742b'},int(sys.argv[3]),1)
    b=Image.new('RGBA',im.size,'#fbfaf5');b.alpha_composite(im);b.convert('RGB').save('/tmp/held.png')
