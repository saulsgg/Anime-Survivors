"Las expresiones de Itadori, numeradas, para que el dueno elija."
import itadori_cara as C,itadori_cuerpo as Y
from PIL import Image,ImageDraw,ImageFont
L=[('quieto',0,'1','QUIETO Y AL CORRER'),('golpe',1,'2','AL PEGAR')]
F=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
W=46*16; im=Image.new('RGB',(2*W+20,W+110),(14,14,20)); d=ImageDraw.Draw(im)
for i,(f,k,n,t) in enumerate(L):
    X=i*(W+20); d.rectangle((X,110,X+W-1,W+109),fill=(38,40,50))
    p=Y.MOV[f][k];x=int(68+p['cabeza'][0]);y=int(113+p['cabeza'][1])
    c=Y.dibuja(p,1).crop((x-23,y-24,x+23,y+22)).resize((W,W),0); im.paste(c,(X,110),c)
    d.text((X+50,55),n,font=F(76),fill=(255,217,90),anchor='mm'); d.text((X+105,55),t,font=F(38),fill=(235,235,240),anchor='lm')
im.save('../../assets/demos/itadori-nuevo/7-expresiones-numeradas.png')
