# Reads pixel colours from a pnpm preview PNG (8x tiles start at 12,12). Use it when a downscaled preview looks wrong.
#   python3 scripts/drafts/png_pixel.py .preview/cat.png 5,8 10,9
import zlib,struct,sys
def load(path):
    d=open(path,'rb').read(); pos=8; idat=b''
    while pos<len(d):
        ln=struct.unpack('>I',d[pos:pos+4])[0]; t=d[pos+4:pos+8]; c=d[pos+8:pos+8+ln]; pos+=12+ln
        if t==b'IHDR': W,H=struct.unpack('>II',c[:8])
        if t==b'IDAT': idat+=c
    raw=zlib.decompress(idat); bpp=4; stride=W*bpp; img=[]; prev=bytearray(stride); i=0
    for y in range(H):
        f=raw[i]; i+=1; line=bytearray(raw[i:i+stride]); i+=stride
        for x in range(stride):
            a=line[x-bpp] if x>=bpp else 0; b=prev[x]; cc=prev[x-bpp] if x>=bpp else 0
            if f==1: line[x]=(line[x]+a)&255
            elif f==2: line[x]=(line[x]+b)&255
            elif f==3: line[x]=(line[x]+(a+b)//2)&255
            elif f==4:
                p=a+b-cc; pa,pb,pc=abs(p-a),abs(p-b),abs(p-cc); pr=a if pa<=pb and pa<=pc else (b if pb<=pc else cc); line[x]=(line[x]+pr)&255
        img.append(line); prev=line
    return img
img=load(sys.argv[1])
for arg in sys.argv[2:]:
    cx,cy=map(int,arg.split(',')); r=img[12+cy*8+4][(12+cx*8+4)*4:(12+cx*8+4)*4+3]; print(arg,'%02x%02x%02x'%tuple(r))
