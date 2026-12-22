import itadori_cuerpo as Y, math, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
# mapa a mano: columna 0 = x-10, renglon 0 = y-6
CAB=['..uuuSSSSSSSSSSSS...',
     '.uuuuSSSSSSSSSSSSS..',
     '.uuuuSSSSSSSSSSSSS..',
     '.uuuuSSSSSSSSSSSSS..',
     '.uuuuSSSSSSSSSSSSSS.',
     '.SSSSSSSSSSSSSSSSSS.',
     'SSssSSSSSSSSSSSSSSS.',
     'SssSSSSSSSSSSSSSSSS.',
     'SSssSSSSSSSSSSSSSS..',
     '.SSSSSSSSSSSSSSSSS..',
     '..SssSSSSSSSSSSSSS..',
     '....ssSSSSSSSSSSS...',
     '.....ssSSSSSSSSSS...',
     '......ssSSSSSSSS....',
     '.......sssSSSSSS....',
     '.........sssSSS.....']
# rostros: 13 columnas desde x-4, 11 renglones desde y-3
R={
'calma':  ['..BBB..BBB...',
           '.B........B..',
           '.............',
           '..kkk..kkk...',
           '.kWWBk.WBBk..',
           '..WWBb.WBb...',
           '..WWbb.Wbb...',
           '.........s...',
           '.............',
           '.........DD..',
           '......DDDD...'],
'firme':  ['.............',
           '.BB......BB..',
           '..BBB..BBB...',
           '.kk.......k..',
           '.WWkkk.kkkk..',
           '..WWBb.WBb...',
           '..WWbb.Wbb...',
           '.............',
           '.........s...',
           '.............',
           '......DDDD...'],
'esfuerzo':['.BB.......B..',
           '..BBB..BBB...',
           '...BB..B.....',
           '.kk......kk..',
           '.WWkkk.kkk...',
           '..WWBb.WBb...',
           '..WWbb.Wbb...',
           '.............',
           '......zzzz...',
           '.....zWWWWz..',
           '......zzzz...'],
'grito':  ['.BB.......B..',
           '..BBB..BBB...',
           '...BB..B.....',
           '.kk......kk..',
           '.WWkkk.kkk...',
           '..WWBb.WBb...',
           '..WWbb.Wbb...',
           '.............',
           '......zzzz...',
           '.....zWWWWz..',
           '.....zrrrrz..',
           '......zLLz...',
           '......zzz....'],
}
# al gritar se abre la quijada: la cara crece 2 renglones y queda menton debajo de la boca
GRITO_CAB=['....ssSSSSSSSSSSS...',
           '.....ssSSSSSSSSSS...',
           '.....ssSSSSSSSSSS...',
           '......ssSSSSSSSSS...',
           '.......ssSSSSSSS....',
           '.......sssSSSSSS....',
           '.........ssssSS.....']
CORRE=1   # ojos y cejas se recorren hacia donde mira; nariz y boca no
ROSTRO={'quieto':['calma']*6,'corre':['firme']*8,'golpe':['esfuerzo','grito','grito','firme']}
for _m,_l in ROSTRO.items():
    for _p,_r in zip(Y.MOV[_m],_l): _p['rostro']=_r
_actual='calma'
LINEA=['uqqppppppPPPPPPpppp',
       'uuuuqPpppPPPPPSpppS',
       'uuuuuSpppSPPPSSSppS',
       '.....SSSSSSSSSSSSS.']
orig=Y.cabeza
def cabeza(D,x,y,cara,viento=0,ang=0):
    if D.K!=1: return orig(D,x,y,cara,viento,ang)
    X0,Y0=round(D.ox+x)-10,round(D.oy+y)-6
    g=D.L.g
    # cuello oscuro: tapa el azul que se asomaba bajo la barba
    c=D.capa(); c.poli([(x-7,y+4),(x+7,y+4),(x+6,y+13),(x-6,y+13)],'z'); D.pega(c,False)
    on={(X0+i,Y0+j):k for j,f in enumerate(CAB[:11]+GRITO_CAB if _actual=='grito' else CAB) for i,k in enumerate(f) if k!='.'}
    for (i,j) in on:
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            q=(i+a,j+b)
            if q not in on: g[q[1]][q[0]]='k' if g[q[1]][q[0]] in(None,'k') else ('z' if b==1 or j>Y0+8 else 'k')
    for (i,j),k in on.items(): g[j][i]=k
    pelo(D,x,y,viento)
    for j in range(Y0,Y0+7):
        for i in range(X0+5,X0+19):
            if g[j][i]=='q': g[j][i]='p'
    limpia(D,x,y)
    # nacimiento del pelo a mano: nuca solida y tres mechones con base ancha
    for j in range(Y0-4,Y0+5):
        for i in range(X0-6,X0+5):
            if g[j][i] in('q','u','p'): g[j][i]='p' if j<Y0+1 else 'q' if i<X0 else 'u'
    for j,f in enumerate(LINEA):
        for i,k in enumerate(f):
            if k!='.' and g[Y0+j+1][X0+i] not in(None,'k'): g[Y0+j+1][X0+i]=k
    for j in range(Y0-3,Y0+4):                                         # muescas negras de 1 pixel dentro del pelo
        for i in range(X0+8,X0+20):
            if g[j][i]=='k' and sum(g[b][a] in('p','P','X') for a,b in((i+1,j),(i-1,j),(i,j+1),(i,j-1)))>=3: g[j][i]='p'
    for j,f in enumerate(R[_actual]):
        for i,k in enumerate(f):
            if k!='.': g[Y0+3+j][X0+5+(CORRE if j<7 else 0)+i]=k
src=open('itadori_cuerpo.py').read(); a=src.index('    # pelo: mechones'); b=src.index('    if K==1: D.sello(CARA')
exec('import math\ndef pelo(D,x,y,viento):\n    K=D.K; w=lambda i: math.sin(2*math.pi*viento+i)*.7\n'+src[a:b])
Y.cabeza=cabeza
FLECO=[((-6,-7),(-1,-7),(-4.6,-2.6),'p'),((-2.4,-7),(3.4,-7),(1.2,-3.4),'P'),((3.6,-7),(7,-7),(5.6,-3.6),'p'),((6.4,-7),(9.8,-7),(9,-4.6),'P')]
_pelo=pelo
def pelo(D,x,y,viento):
    _pelo(D,x,y,viento)
    c=D.capa()
    for a,b,q,k in FLECO: c.poli([(x+a[0],y+a[1]),(x+q[0],y+q[1]),(x+b[0],y+b[1])],k)
    D.pega(c,False)
def limpia(D,x,y):
    'quita puntos sueltos: un pixel sin vecino de su color toma el color de alrededor'
    g=D.L.g
    for _ in range(2):
        for j in range(1,D.h-1):
            for i in range(1,D.w-1):
                k=g[j][i]
                if k in(None,'g','k','W','B','d','D','F'): continue
                v=[g[j+b][i+a] for a in(-1,0,1) for b in(-1,0,1) if a or b]
                if k in v: continue
                w=[q for q in v if q not in(None,'k')]
                if w: g[j][i]=max(sorted(set(w)),key=w.count)
_dib=Y.dibuja
def dibuja(p,K=1):
    global _actual; _actual=p.get('rostro','calma')
    if K==1:
        p=dict(p); c=p['cabeza']; p['cabeza']=(c[0]-(0 if p.get('cara')!='golpe' and p['cadera'][1]<-31 else 1.4),c[1]-(.4 if p.get('cara')=='golpe' else 1.6 if p['cadera'][1]>-31 else 1))
        if _actual=='grito': c=p['cabeza']; p['cabeza']=(c[0]+.2,c[1]-2)   # la barbilla libra la capucha
    return _dib(p,K)
Y.dibuja=dibuja
if __name__=='__main__':
    L=[('quieto',0)]+[('corre',i) for i in range(8)]+[('golpe',0),('golpe',1),('golpe',3)]
    Z=6;W=84;H=92; im=Image.new('RGB',(W*Z*4,H*Z*3),(38,40,50))
    for n,(f,k) in enumerate(L):
        t=Y.dibuja(Y.MOV[f][k],1).crop((28,30,28+W,30+H)).resize((W*Z,H*Z),0); im.paste(t,(n%4*W*Z,n//4*H*Z),t)
    im.save('c2.png')
    for n,ps in Y.MOV.items():
        im=Image.new('RGBA',(144*len(ps),124))
        for i,p in enumerate(ps): im.paste(Y.dibuja(p,1),(144*i,0))
        im.save(f'hd-{n}.png')
