import itadori_cara as C,itadori_cuerpo as Y
from PIL import Image
L=[('quieto',0),('corre',1),('corre',5),('golpe',0),('golpe',1),('golpe',3)]
im=Image.new('RGB',(3*46*12,2*46*12),(38,40,50))
for i,(f,k) in enumerate(L):
    p=Y.MOV[f][k];x=int(68+p['cabeza'][0]);y=int(113+p['cabeza'][1]);t=Y.dibuja(p,1).crop((x-23,y-24,x+23,y+22)).resize((552,552),0);im.paste(t,(i%3*552,i//3*552),t)
im.save('../../assets/demos/itadori-nuevo/6-cara-de-cerca.png')
