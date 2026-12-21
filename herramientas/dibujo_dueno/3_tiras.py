import sys
from PIL import Image
S,D=sys.argv[1:]
a=Image.open(S+'/antifaz.png'); f=Image.open(S+'/b3.png')
for x,y in((3,11),(4,11),(3,12),(4,12)): f.putpixel((x,y),a.getpixel((x,y)))   # la oreja del dibujo
f.save(D+'/dibujo-con-banda.png')
def tira(n,fw,x0,sube):
    t=Image.new('RGBA',(fw*n,30))
    for k in range(n): t.alpha_composite(f,(fw*k+x0,30-26-sube(k)))
    return t
tira(10,21,1,lambda k:0 if k<2 else k%2).save(S+'/goyo.png'); tira(6,33,6,lambda k:0).save(S+'/goyo-poses.png')
v=Image.new('RGBA',(44,30),'#39424a'); v.alpha_composite(a,(2,2)); v.alpha_composite(f,(24,2)); v.resize((1056,720),0).save(D+'/banda-antes-y-despues.png')
