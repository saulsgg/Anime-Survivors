"Las expresiones de Itadori, numeradas, para que el dueno elija."
import itadori_cara as C,itadori_cuerpo as Y
from PIL import Image,ImageDraw,ImageFont
L=[('quieto',0,'1','QUIETO'),('corre',1,'2','CORRIENDO'),('golpe',0,'3','PREPARA EL GOLPE'),('golpe',1,'4','AL PEGAR')]
F=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
Z=14;W=48*Z;T=100; im=Image.new('RGB',(2*W+20,2*(W+T)),(14,14,20)); d=ImageDraw.Draw(im)
for i,(f,k,n,t) in enumerate(L):
    X=i%2*(W+20);V=i//2*(W+T); d.rectangle((X,V+T,X+W-1,V+T+W-1),fill=(38,40,50))
    p=Y.MOV[f][k];a=Y.dibuja(p,1);top=a.getbbox()[1];x=int(67+p['cabeza'][0])
    c=a.crop((x-24,top-2,x+24,top+46)).resize((W,W),0); im.paste(c,(X,V+T),c)
    d.text((X+44,V+50),n,font=F(68),fill=(255,217,90),anchor='mm'); d.text((X+94,V+50),t,font=F(36),fill=(235,235,240),anchor='lm')
im.save('../../assets/demos/itadori-nuevo/8-caras-nuevas.png')
