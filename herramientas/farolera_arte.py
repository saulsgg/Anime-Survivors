# Nara, la farolera: heroína original. Mapas de letras -> dibujo.
from PIL import Image
import sys
C=dict(K='#1a1420',H='#1f5a55',h='#2f8a78',i='#63c7a0',F='#c98a5b',E='#9c5f42',f='#e6b07e',Y='#d9902f',y='#f2c058',o='#a85f22',
R='#7d2e3a',r='#b5484a',T='#3a3048',t='#564a68',B='#5a3524',b='#8a5636',M='#6e4a2e',m='#a0713f',L='#fff3b0',l='#ffc24a',J='#ff7a2e',
W='#f4ead8',e='#7a2f14',S='#58606e',s='#98a3ad')
CUERPO='''
........KKKKKK........
......KKhhhhhhKK......
.....KhhiiihhhhhK.....
....KhhiihhhhhhhhK....
...KhhihhhhhhHhhhHK...
...KhhhhhhhhhhHhhHK...
..KhhhhhhHhhhhhHhHHK..
..KhhHhhhHhhhHhhHHHK..
..KhHhhHKhhhHKhhHHHK..
..KhHhHKFKhHKFKhHHHK..
..KHHhKFFFKKFFFKhHHK..
..KHHKFKKFFFFKKFKHHK..
..KHHKFWeFFFFeWFKHHK..
..KHHKFWeFffFeWFKHHK..
..KHHKEFFFFFFFFEKHHK..
...KHHKEFFFrrFEKHHK...
...KHHKKEEFFEEKKHHK...
....KKRRKKEEKKRRKK....
....KRrrRRRRRRrrRK....
...KyyRrrrrrrrrRYoK...
..KyyYYRRRRRRRRYYooK..
..KyYYYYYYYYYYYYYooK..
.KyyYYYoYYYYYYoYYYooK.
.KyYYYYoYYYYYYoYYYYoK.
.KyYYYoYYYYYYYYoYYYoK.
KyrYYrYYrYYrYYrYYrYYoK
KrRrrRrrRrrRrrRrrRrrRK
KYYYoYYYYYoYYYYoYYYooK
KKoYYooYYYYYoYYYooYoKK
..KKKoooYYYYYYoooKKK..
.....KKKooooooKKK.....
......KTtTKKTtTK......
......KTtTKKTtTK......
......KTtTKKTtTK......
......KBbBKKBbBK......
......KBbBKKBbBK......
.....KBbbBKKBbbBK.....
.....KKKKKKKKKKKK.....
'''
TRENZA='''
KhhK.
KhHHK
.KhhK
KhHK.
KhhHK
.KhHK
.KrrK
.KhHK
..KK.
'''
BASTON='''
..KKKKK....
.KmmmmmK...
KmMKKKMmK..
KmK...KSK..
KmK..KsSSK.
KmK.KsSSSSK
KmK.KSlLlSK
KmK.KSLLlSK
KmK.KSlLJSK
KmK.KSJlJSK
KmK.KsSSSSK
KmK..KKKKK.
'''
MANO='''
KKKKK
FfFFK
FFFEK
KKKKK
'''
LLAMA='''
......K......
.....KJK.....
....KJlK.....
...KJllJK....
..KJlLlJK.K..
.KJlLLlJKKJK.
.KJlLLLlJJlK.
KJllLLLLllJK.
KJlLLLLLLlJK.
KJlLLLLLLlJK.
.KJlLLLLlJK..
..KJJllJJK...
...KKKKKK....
'''
POLILLA=['''
KKK.KKK
KlJKJlK
KLlKlLK
.KJKJK.
..KKK..
''','''
.K...K.
KJK.KJK
KlJKJlK
.KlKlK.
..KKK..
''']
def L(t): return t.strip('\n').split('\n')
def pon(im,t,x,y):
    for j,f in enumerate(L(t)):
        for i,c in enumerate(f):
            if c!='.' and 0<=x+i<im.width and 0<=y+j<im.height: im.putpixel((x+i,y+j),tuple(int(C[c][k:k+2],16) for k in(1,3,5))+(255,))
AN,AL=44,56
def cuadro(alza=0,lanza=False,resp=0):
    im=Image.new('RGBA',(AN,AL)); y0=AL-38
    bx,by=26,14-alza
    largo=[ 'KmK' ]*(AL-1-by-12-alza)
    pon(im,'\n'.join(largo+['KKK']),bx,by+12)
    pon(im,BASTON,bx,by)
    pon(im,CUERPO,3,y0)
    if resp:                       # respira: la cabeza baja 1
        cab=im.crop((0,0,26,y0+17)); im.paste((0,0,0,0),(0,y0,26,y0+17)); im.alpha_composite(cab.crop((0,0,26,y0+16)),(0,1))
    pon(im,TRENZA,3,y0+15+resp)
    pon(im,MANO,24,y0+22-alza)
    if alza: pon(im,'\n'.join(['KKKKKKK','YYYYYYK','ooYYooK','KKKKKKK']),18,y0+22-alza)
    if lanza: pon(im,LLAMA,29,by-1)
    return im
fr=[cuadro(),cuadro(resp=1),cuadro(alza=6,lanza=True)]
if __name__=='__main__':
    tira=Image.new('RGBA',(AN*3,AL))
    for k,f in enumerate(fr): tira.alpha_composite(f,(AN*k,0))
    tira.save('nara.png')
    v=Image.new('RGBA',(AN*3+40,AL+8),'#39424a'); v.alpha_composite(tira,(4,4))
    for k,(x,y) in enumerate([(138,12),(150,24),(140,38)]): pon(v,POLILLA[k%2],x,y)
    v.resize((v.width*8,v.height*8),0).save('nara-grande.png')
