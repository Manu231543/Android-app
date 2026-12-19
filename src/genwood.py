import numpy as np
from PIL import Image
rng=np.random.default_rng(7)
W,H=1024,640
def pnoise(sx,sy,seed):
    r=np.random.default_rng(seed)
    n=r.standard_normal((H,W))
    fx=np.fft.fftfreq(W)[None,:]; fy=np.fft.fftfreq(H)[:,None]
    f=np.fft.fft2(n)*np.exp(-((fx*sx)**2+(fy*sy)**2)/2)
    o=np.real(np.fft.ifft2(f)); o-=o.mean(); o/=o.std()
    return o
# domain warp for swirls and knots
wy=pnoise(420,70,1)*16+pnoise(900,25,2)*5
wx=pnoise(40,60,3)*0
yy,xx=np.mgrid[0:H,0:W].astype(float)
# long flowing grain: noise sampled with warped coordinates via low-freq fields
def sample(field,dy,dx):
    iy=np.clip((yy+dy).astype(int)%H,0,H-1); ix=((xx+dx).astype(int))%W
    return field[iy,ix]
base=pnoise(900,9,11)   # very long in x (sx large -> smooth along x), thin in y
g1=sample(base,wy,wx)
mid=sample(pnoise(500,5,12),wy*0.7,wx*0.7)
fine=sample(pnoise(1100,2.2,13),wy*0.4,wx*0.4)
pores=pnoise(60,60,14)
v=0.55*g1+0.35*mid+0.25*fine+0.08*pores
# ring lines
rings=np.sin((yy+wy*1.2)*0.21+mid*0.6)*0.5+np.sin((yy+wy*0.8)*0.07+g1*0.5)*0.5
v=v+0.35*rings
v=(v-v.mean())/v.std()
# palette from the user's reference photo (luminance -> mean colour)
ref=Image.open('/mnt/user-data/attachments/767a468e-eb29-5075-aeb8-37d2a8279d9b/9206c24b-image.png').convert('RGB').crop((40,40,900,880))
a=np.asarray(ref).reshape(-1,3).astype(float)
lum=a@np.array([.299,.587,.114])
order=np.argsort(lum); a=a[order]; n=len(a); bins=64
pal=np.array([a[i*n//bins:(i+1)*n//bins].mean(0) for i in range(bins)])
# smooth palette
for _ in range(3): pal[1:-1]=(pal[:-2]+2*pal[1:-1]+pal[2:])/4
rank=v.argsort(axis=None).argsort(axis=None).reshape(v.shape)/(v.size-1)
idx=rank*(bins-1)
i0=np.floor(idx).astype(int); i1=np.minimum(i0+1,bins-1); t=(idx-i0)[...,None]
img=pal[i0]*(1-t)+pal[i1]*t
Image.fromarray(img.clip(0,255).astype(np.uint8)).save('wood.jpg',quality=82)
print(img.reshape(-1,3).mean(0))
