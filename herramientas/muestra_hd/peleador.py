"""Peleador original (nombre provisional Kaji): cabeza, pelo y ropa propios sobre el esqueleto de itadori_cuerpo."""
import math, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import itadori_cuerpo as Y
from PIL import Image
Y.PAL.update({'1':'#123a45','2':'#1d6670','3':'#2f9a96','4':'#86e0c4','5':'#fff0c4','6':'#e2b566',       # pelo y mechon
 'A':'#d2a05e','E':'#9a663c','I':'#eabf7e','O':'#fbe2ae','e':'#5a3424',                                 # chamarra arena
 'f':'#1d1a2b','n':'#312c45','m':'#453f5e','h':'#6c658a','F':'#120f1e',                                 # pantalon
 'V':'#f4efe2','v':'#bdb3ac','l':'#7a6f75',                                                               # vendas
 'a':'#ffae2e','o':'#c8641c','G':'#fff3b0','y':'#ffcf5a','i':'#f0907a'})
Y.DENTRO.update({**{c:'1' for c in '2345'},'6':'e','1':'k',**{c:'e' for c in 'AEIO'},**{c:'l' for c in 'Vv'},'e':'k'})
TR={}
for n in('poli','disco','tramo'):
    def f(s,*a,_o=getattr(Y.CapaK,n)): return _o(s,*a[:-1],TR.get(a[-1],a[-1]))
    setattr(Y.CapaK,n,f)
ROPA={'n':'A','f':'E','m':'I','h':'O','F':'e','R':'V','r':'v'}
BOTA={'R':'E','L':'A','r':'e','z':'e','c':'k','C':'V'}
# cara: columna 0 = x-8, renglon 0 = y-5
CARA=['.SSSSSSSSSSSSSS..',
      '.SSSSSSSSSSSSSS..',
      '.SSSSSSSSSSSSSS..',
      '.SSSSSSSSSSSSSS..',
      'sSSSSSSSSSSSSSS..',
      'sSSSSSSSSSSSSSS..',
      'ssSSSSSSSSSSSSSS.',
      '.sSSSSSSSSSSSSSS.',
      '.ssSSSSSSSSSSSs..',
      '..ssSSSSSSSSSSS..',
      '..sssSSSSSSSSSS..',
      '....sssSSSSSSS...',
      '......ssssSS.....']
# gestos: columna 0 = x-5, renglon 0 = y-3
G={'calma':['.111...11....',
            '.............',
            '.kkkk..kkk...',
            '.WoBk..WoB...',
            '..oB....oB...',
            '..ao....ao...',
            '.............',
            '......ddd....'],
 'firme':  ['.............',
            '.1111..111...',
            '.kkkk..kkk...',
            '.WoBk..WoB...',
            '..ao....ao...',
            '.............',
            '.............',
            '......ddd....'],
 'fuerza': ['11........1..',
            '.111...11....',
            '..kkk..kk....',
            '.WoBk..WoB...',
            '..ao....ao...',
            '.............',
            '.............',
            '.....zzzz....',
            '.....zVVV....'],
 'grito':  ['11........1..',
            '.11k...k1....',
            '..kkk..kk....',
            '.WoBk..WoB...',
            '..ao....ao...',
            '.............',
            '......zzz....',
            '.....zVVz....',
            '.....zzzz....',
            '......ii.....']}
ROSTRO={'quieto':['calma']*6,'corre':['firme']*8,'golpe':['fuerza','grito','grito','firme']}
for m,l in ROSTRO.items():
    for p,r in zip(Y.MOV[m],l): p['rostro']=r
def mapa(D,M,x0,y0):
    X,Y0=round(D.ox+x0),round(D.oy+y0)
    for j,f in enumerate(M):
        for i,k in enumerate(f):
            if k!='.': D.L.g[Y0+j][X+i]=k
def cabeza(D,x,y,rostro,v):
    w=lambda i,a=.8: math.sin(2*math.pi*v+i)*a
    P=lambda c,q,k: c.poli([(x+a,y+b) for a,b in q],k)
    # melena de atras
    c=D.capa(); P(c,[(-6,-9),(-11,-4),(-14+w(0),3),(-10,2),(-10.6+w(1),7),(-5,7.6),(-4,-4)],'2'); P(c,[(-8,-2),(-10.6+w(1),7),(-5,7.6),(-5,-2)],'1'); D.pega(c)
    # cara
    c=D.capa(); X,Y0=round(D.ox+x-8),round(D.oy+y-5)
    for j,f in enumerate(CARA):
        for i,k in enumerate(f):
            if k!='.': c.c.poli([(X+i,Y0+j),(X+i+1,Y0+j),(X+i+1,Y0+j+1),(X+i,Y0+j+1)],k)
    D.pega(c)
    mapa(D,G[rostro],x-3.4,y-3)
    # pelo: casco redondo y mechones anchos peinados hacia atras
    c=D.capa()
    P(c,[(-8,3),(-10.6,-3),(-10.6,-8),(-7,-12.6),(-1,-14.8),(5,-14),(9,-10.4),(9.8,-6),(8.8,-1.6),(7.4,-5.4),(-3,-5.4),(-5.4,-2),(-6.4,4.6)],'2')
    P(c,[(-7,-12),(-15.6+w(2),-12.4),(-11,-8),(-17+w(3),-5.4),(-10.4,-3.4),(-14+w(1),.6),(-8,.6)],'2')
    P(c,[(-3,-13),(-10+w(4),-18.6),(-8,-10.6)],'2'); P(c,[(3.4,-13.6),(-3+w(5),-20),(-3,-12.6)],'2'); P(c,[(7.6,-11),(5.4+w(6),-18),(1,-13)],'2')
    # luz: tres mechones que siguen el peinado, no una mancha
    P(c,[(-1,-13),(-7,-12),(-12.4+w(2),-11.2),(-7,-9.4),(-3,-10)],'3'); P(c,[(-4,-9.4),(-9,-7.4),(-13+w(3),-5.6),(-8,-4.6),(-5,-6)],'3')
    P(c,[(1.6,-13),(-1.6+w(5),-17.4),(-2.4,-12.4)],'3'); P(c,[(6,-12),(5.2+w(6),-15.8),(3,-13)],'3')
    P(c,[(-2,-12),(-7,-11.4),(-9+w(2),-10.8),(-5,-10.4)],'4'); P(c,[(-5,-8),(-9,-6.6),(-6,-6)],'4')
    # fleco: puntas de distinto largo
    P(c,[(-4,-10),(1,-10),(-1.4,-5.4),(-5.4,-1.6),(-5.6,-6)],'2'); P(c,[(-1.6,-10.6),(3,-10.6),(1.8,-6),(-1.4,-3),(-1.4,-6)],'3')
    P(c,[(5.4,-11),(9,-9),(9.6,-3),(7.4,-5),(5.4,-3.6),(4,-7)],'3'); P(c,[(8,-9.4),(9.8,-6),(9.2,-1.6),(7.4,-5)],'2')
    P(c,[(-.6,-14.4),(3,-14.2),(5.6,-9),(4.2,-6),(2.4,-7),(1.6,-10)],'5'); P(c,[(3.6,-12),(5.6,-9),(4.2,-6),(3.6,-7)],'6')
    P(c,[(.6,-7.4),(4.6,-7.4),(2.6,-2.6)],'3'); P(c,[(3,-7.4),(4.8,-7.4),(2.6,-2.6)],'2')
    D.pega(c)
def cuello(D,x,y):
    c=D.capa(); c.poli([(x-4,y-7),(x+4.4,y-7),(x+4.4,y+2),(x-4,y+2)],'s'); c.poli([(x-4,y-7),(x+4.4,y-7),(x+4.4,y-3.4),(x-4,y-3.4)],'d'); D.pega(c)
    c=D.capa(); c.poli([(x-9,y+1),(x-6,y-3.6),(x-3.4,y-1),(x+1.6,y+4.6),(x+.6,y+8),(x-5,y+5)],'I'); c.poli([(x-9,y+1),(x-5,y+2),(x+.8,y+6),(x+.6,y+8),(x-5,y+5)],'E'); D.pega(c)
    c=D.capa(); c.poli([(x+7.6,y+1),(x+5.6,y-3.4),(x+4,y-1),(x+2.4,y+4.6),(x+3.4,y+7.4),(x+7,y+4.6)],'A'); D.pega(c)
rgb=lambda h: tuple(int(h[i:i+2],16) for i in (1,3,5))
def limpia(im):
    # piel suelta entre los mechones del fleco: pasa a pelo oscuro
    px=im.load(); piel={rgb(Y.PAL[k])[:3] for k in 'Ss'}; pelo={rgb(Y.PAL[k])[:3] for k in '1234'}; W,H=im.size
    for _ in range(2):
        q=[(x,y) for y in range(1,H-1) for x in range(1,W-1) if px[x,y][:3] in piel and px[x,y-1][:3] in pelo
           and sum(px[a,b][:3] in piel for a,b in ((x-1,y),(x+1,y),(x,y+1)))<=1 and (px[x-1,y][:3] in pelo or px[x+1,y][:3] in pelo)]
        for x,y in q: px[x,y]=(*rgb(Y.PAL['1'])[:3],255)
    return im
def dibuja(p):
    global TR
    D=Y.Dib(144,124,68,113,1); ca,ch,cb=p['cadera'],p['cuello'],p['cabeza']; v=p.get('v',0)
    def T(d): TR.clear(); TR.update(d)
    T(ROPA)
    if not p.get('sinL'): Y.brazo(D,*p['bL'],False,p.get('sL',1))
    T(BOTA)
    def pier(k,cerca):
        t,ang=p[k][0],p[k][1]; t=(t[0],min(t[1],-max(-4.2*math.sin(ang)+4.6*math.cos(ang),8*math.sin(ang)+4.6*math.cos(ang)))); cd=(ca[0]+(-3.6 if cerca else 3.6),ca[1]+1)
        Y.pierna(D,cd,p[k][2] if len(p[k])>2 else Y.ik(cd,t,13.6,13.4,1),t,ang,cerca)
    pier('pL',False); pier('pC',True); T(ROPA)
    Y.torso(D,ch,ca,v,False)
    c=D.capa(); c.poli([(ca[0]-7+v,ca[1]-1.6),(ca[0]+8.6+v,ca[1]-1.6),(ca[0]+8.4+v,ca[1]+1.6),(ca[0]-6.8+v,ca[1]+1.6)],'o'); c.poli([(ca[0]-1+v,ca[1]-1.6),(ca[0]+8.6+v,ca[1]-1.6),(ca[0]+8.6+v,ca[1]),(ca[0]-1+v,ca[1])],'a'); D.pega(c)
    cuello(D,ch[0]-.4,ch[1]-1.6); 
    if not p.get('frente'): Y.brazo(D,*p['bC'],True,p.get('sC',1))
    T({}); cabeza(D,cb[0],cb[1]+p.get('dy',0),p['rostro'],p.get('viento',0))
    return limpia(D.L.imagen())
if __name__=='__main__':
    for n,ps in Y.MOV.items():
        im=Image.new('RGBA',(144*len(ps),124))
        for i,p in enumerate(ps): im.paste(dibuja(p),(144*i,0))
        im.save(f'kaji-{n}.png')
