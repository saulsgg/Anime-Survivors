import sys
from PIL import Image
S=sys.argv[1]; b=Image.open(S+'/antifaz.png')
h2=lambda s:tuple(int(s[k:k+2],16) for k in(1,3,5))+(255,)
C=dict(A='#191622',B='#24212c',b='#34303d',F='#fcd2a3',E='#e79877')
for y in range(7,15): print(y,' '.join('%02x%02x%02x'%b.getpixel((x,y))[:3] if b.getpixel((x,y))[3] else '......' for x in range(18)))
def pon(filas):
    f=b.copy()
    for y,x0,t in filas:
        for i,c in enumerate(t):
            if c!=' ': f.putpixel((x0+i,y),h2(C[c]))
    return f
v3=pon([(9,3,'BBBbbbbbbbBB'),(10,3,'BBbbbBBBBBBB'),(11,3,'BBBBBBBBBbbB'),(12,3,'FEFFFFFFFFFE')])
v4=pon([(9,3,'BBBbbbbbbbBB'),(10,3,'BBbbbBBBBBBB'),(11,3,'BBBBBBBbbbBB'),(12,3,'AAAAAAAAAAAA')])
v=Image.new('RGBA',(66,30),'#39424a')
for k,i in enumerate((b,v3,v4)): v.alpha_composite(i,(2+22*k,2))
v.resize((1320,600),0).save(S+'/bandas.png'); v3.save(S+'/b3.png'); v4.save(S+'/b4.png')
