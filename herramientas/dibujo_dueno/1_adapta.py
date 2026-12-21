import sys
from PIL import Image
S=sys.argv[1]; d=Image.open(S+'/crudo.png'); w,h=d.size
h2=lambda s:tuple(int(s[k:k+2],16) for k in(1,3,5))
# tono del dibujo -> tono del juego
M={'#101018':'#191622','#101020':'#191622','#181020':'#191622','#e4e3ea':'#e6e3f0','#bab8c8':'#b8b4cc','#fcfcfc':'#fcfbf9',
'#323252':'#363460','#1e2034':'#24233c','#34343c':'#3e3a47','#44444c':'#3e3a47','#222224':'#2c2933','#5e5c68':'#6b6680','#fcd09c':'#fcd2a3','#ea9374':'#e79877',
'#28ccdc':'#2ccfe0','#82fbfb':'#82fbfb'}
o=Image.new('RGBA',(w,h))
for y in range(h):
    for x in range(w):
        p=d.getpixel((x,y))
        if not p[3]: continue
        if x<=2 and 85<sum(p[:3])/3<125 and max(p[:3])-min(p[:3])<25: continue   # resto del fondo
        k=min(M,key=lambda m:sum((a-b)**2 for a,b in zip(h2(m),p)))
        o.putpixel((x,y),h2(M[k])+(255,))
OUT=h2('#191622'); CUELLO=15; f=o.copy()
fuera=lambda x,y: not(0<=x<w and 0<=y<h) or o.getpixel((x,y))[3]==0
for y in range(CUELLO,h):                      # filo azul de la ropa, igual que Itadori
    for x in range(w):
        if o.getpixel((x,y))[:3]==OUT and o.getpixel((x,y))[3] and any(fuera(x+a,y+b) for a,b in((1,0),(-1,0),(0,1),(0,-1))): f.putpixel((x,y),h2('#46507a')+(255,))
f.save(S+'/adaptado.png'); print(f.size)
def tira(n,fw,fh,x0,sube):
    t=Image.new('RGBA',(fw*n,fh))
    for k in range(n): t.alpha_composite(f,(fw*k+x0,fh-h-sube(k)))
    return t
reb=lambda k:0 if k<2 else k%2
tira(10,21,30,1,reb).save(S+'/goyo.png'); tira(6,33,30,6,lambda k:0).save(S+'/goyo-poses.png')
ita=Image.open('juego/arte/heroe.png').convert('RGBA').crop((0,0,18,28))
v=Image.new('RGBA',(66,34),'#39424a'); v.alpha_composite(ita,(2,4)); v.alpha_composite(d,(24,6)); v.alpha_composite(f,(46,6)); v.resize((1320,680),0).save(S+'/compara.png')
