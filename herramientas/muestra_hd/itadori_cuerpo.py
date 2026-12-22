"""Itadori nuevo. Un solo esqueleto en unidades finas (72 de alto); K=1 fino, K=.5 tamano de hoy."""
import math, sys
sys.path.insert(0,__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','goyo_nuevo'))
from motor import Capa, Lienzo, ik, rgb
from PIL import Image
PAL={'k':'#0b0a18','S':'#ffd9b4','s':'#f0a57c','d':'#b9605a','D':'#96434a',
'X':'#ffc4bc','P':'#f58d92','p':'#d4626f','q':'#93374f','u':'#33202e','U':'#55354a',
'F':'#0f1330','f':'#171c42','n':'#252e62','m':'#343f82','h':'#6077d2','j':'#8fa2e0',
'R':'#e0283a','r':'#a01a34','L':'#ff6a5c','z':'#5e0f2a',
'W':'#ffffff','w':'#c9d0e8','b':'#7c3f22','B':'#2a1218','c':'#17151f','C':'#34303f','g':'#ffd45a','t':'#e9e4ea'}
DENTRO={**{k:'d' for k in 'Ss'},**{k:'q' for k in 'XPp'},**{k:'z' for k in 'RrL'},**{k:'f' for k in 'nmhj'},'f':'k','q':'u','u':'k','U':'k','z':'k'}
class Dib:
    def __init__(s,w,h,ox,oy,K):
        s.w,s.h,s.ox,s.oy,s.K=w,h,ox,oy,K; s.L=Lienzo(w,h,PAL)
    def capa(s): 
        return CapaK(s)
    def pega(s,c,linea=True,duro=False):
        px=c.c.pixeles();g=s.L.g;an=[f[:] for f in g]
        if linea:
            for y in range(s.h):
                for x in range(s.w):
                    if px[y,x]: continue
                    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                        X,Y=x+dx,y+dy
                        if 0<=X<s.w and 0<=Y<s.h and px[Y,X]:
                            k=c.c.claves[px[Y,X]-1]
                            g[y][x]=('F' if an[y][x] in tuple('fnmh') else 'k') if duro or an[y][x] in(None,'k') or (k in'Ss' and an[y][x] not in('S','s','d')) else DENTRO.get(k,'k'); break
        for y in range(s.h):
            for x in range(s.w):
                if px[y,x]: g[y][x]=c.c.claves[px[y,x]-1]
    def sello(s,f,x,y): s.L.sello(f,round(s.ox+x*s.K),round(s.oy+y*s.K))
class CapaK:
    def __init__(s,d): s.d=d;s.c=Capa(d.w,d.h,PAL)
    def T(s,p): return (s.d.ox+p[0]*s.d.K+.5,s.d.oy+p[1]*s.d.K+.5)
    def poli(s,pts,k): s.c.poli([s.T(p) for p in pts],k)
    def disco(s,x,y,r,k): a=s.T((x,y)); s.c.disco(a[0],a[1],r*s.d.K,k)
    def tramo(s,a,b,ra,rb,k): s.c.tramo(s.T(a),s.T(b),ra*s.d.K,rb*s.d.K,k)
def mez(a,b,u): return (a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)

CARA={
'normal':['..................',
          '...qqq.....qqq....',
          '.....qqq..qq......',
          '..................',
          '...BBBBB..BBBB....',
          '...WWbBW..bBWB....',
          '...WWbBW..bBW.....',
          '....WbW...bWW.....',
          '..................',
          '.........dd.......',
          '..................',
          '.......dddd.d.....',
          '.........s.d......'],
'golpe': ['..................',
          '..qqq........q....',
          '...qqqqq..qqqq....',
          '......qq..qq......',
          '...BBBBB..BBBB....',
          '....WbBW..bBWB....',
          '....WbB...bBW.....',
          '.....d............',
          '..........s.......',
          '.........dd.......',
          '........zzz.......',
          '.......ztttz......',
          '..................']}
CHICA={'normal':['.qq..q..','........','.BB.BB..','.Wb.bW..','........','...dd...'],
 'golpe':['.q...q..','..q.q...','.BB.BB..','.Wb.bW..','........','...zz...']}

def cabeza(D,x,y,cara,viento=0,ang=0):
    """x,y = centro de la cara. La nuca y la capucha ya estan pintadas detras."""
    K=D.K; w=lambda i: math.sin(2*math.pi*viento+i)*.7
    c=D.capa()
    c.poli([(x-7,y-7),(x+8,y-7),(x+8.6,y+1),(x+7,y+5.5),(x+3.6,y+9.4),(x+.6,y+9.4),(x-4.6,y+6),(x-7,y+2)],'S')
    c.poli([(x-7,y-7),(x-4.4,y-7),(x-4.2,y+2),(x-2,y+6.4),(x+1.6,y+9.4),(x+.6,y+9.4),(x-4.6,y+6),(x-7,y+2)],'s')
    
    D.pega(c)
    c=D.capa(); c.poli([(x-10,y-2),(x-7,y-2.6),(x-5.4,y-.6),(x-6,y+3),(x-8,y+3.4)],'S'); c.tramo((x-8,y-.4),(x-7.2,y+1.4),.6,.6,'d'); D.pega(c)
    c=D.capa()                                                         # lado rapado
    c.poli([(x-10.6,y-7),(x-4.8,y-8),(x-5,y-.4),(x-6.2,y-.4),(x-6.4,y-2.6),(x-9.4,y-2),(x-9.6,y+3.4),(x-11,y-1)],'u')
    c.poli([(x-9.6,y-5),(x-6.2,y-5.4),(x-6.4,y-3.4),(x-9,y-3)],'U'); D.pega(c)
    # pelo: mechones largos en abanico
    c=D.capa()
    pic=[((-9.4,-2.6),(-9,-7),(-14.6,-3.4),'q'),((-10.4,-5),(-8.6,-10),(-16.4,-9),'p'),((-9.6,-8.6),(-5.4,-13),(-14.4,-15.2),'p'),
         ((9,-4.6),(8.8,-8.6),(14,-5.4),'p'),((9.4,-7),(7,-12),(15,-11.6),'p'),((-7,-11),(-1,-14.4),(-8,-19.6),'P'),
         ((7.6,-9.6),(3,-14),(11.4,-17.4),'P'),((-3,-12.6),(2.6,-14),(-1,-21),'P'),((1.6,-13),(6,-13.4),(5.6,-20),'P')]
    c.poli([(x-10,y-4.6),(x-10.8,y-8.4),(x-7.6,y-12.4),(x-1,y-14.4),(x+5,y-13.6),(x+9.4,y-9.6),(x+9.8,y-5.2),(x+4,y-6.2),(x-4,y-5.4)],'p')
    for i,(a,b,q,k) in enumerate(pic):
        c.poli([(x+a[0],y+a[1]),(x+q[0]+w(i),y+q[1]),(x+b[0],y+b[1])],k)
    c.poli([(x-7.8,y-8.4),(x-6,y-11.8),(x-.6,y-14.4),(x+5,y-13.2),(x+8,y-10),(x+8,y-7.6),(x+2,y-9.4),(x-3,y-8)],'P')
    for a,b,q in(((-8.8,-7),(-4.6,-8),(-6.8,-3)),((-5.4,-8),(-1,-8.6),(-3.4,-3.6)),((-1.6,-8.6),(2.6,-8.8),(.6,-4)),((2,-8.6),(6,-8.4),(4.8,-3.8)),((5.4,-8.4),(9.2,-7.4),(8.8,-4))):   # fleco
        c.poli([(x+a[0],y+a[1]),(x+q[0],y+q[1]),(x+b[0],y+b[1])],'p'if q[0]in(-6.8,.6)else'P')
    for a,b in(((-3.6,-13),(-6.6,-8.6)),((1.8,-13.4),(-.4,-8.4)),((6.4,-12),(4.8,-7.8))): c.tramo((x+a[0],y+a[1]),(x+b[0],y+b[1]),.55,.5,'p')
    for a,b in(((-5.8,-15.4),(-4.6,-11.4)),((-.6,-17),(-.2,-12.6)),((5.2,-16.4),(4,-12.4)),((9,-14.6),(7,-11.4))): c.tramo((x+a[0]+.6,y+a[1]),(x+b[0]+.6,y+b[1]),.6,.8,'X')
    D.pega(c)
    if K==1: D.sello(CARA[cara],x-6.6,y-5)
    else: D.sello(CHICA[cara],x-6.4,y-4)

def zapato(D,t,ang,cerca):
    c=D.capa();ca,sa=math.cos(ang),math.sin(ang);R=lambda x,y:(t[0]+x*ca-y*sa,t[1]+x*sa+y*ca)
    A,B=('R','L')if cerca else('r','R')
    c.poli([R(-3.4,-5),R(3,-5),R(3.4,-1.4),R(7,.8),R(8,3),R(8,4),R(-4,4),R(-4.2,0)],A)
    c.poli([R(-3.4,-5),R(-1.4,-5),R(-1.6,3),R(-4,3),R(-4.2,0)],'r'if cerca else'z')
    if cerca: c.poli([R(1.2,-4.6),R(3,-4.6),R(3.4,-1.4),R(6,.4),R(3.6,.6),R(1.6,-1)],'L')
    c.poli([R(-4.2,2.8),R(8,2.8),R(8,4.6),R(-4.2,4.6)],'c')
    D.pega(c)
    if cerca and D.K==1:
        c=D.capa(); c.tramo(R(-.2,-3),R(2.2,-2.2),.5,.5,'c');c.tramo(R(.6,-.8),R(3,-.2),.5,.5,'c');D.pega(c,False)
def pierna(D,cad,rod,tob,ang,cerca):
    c=D.capa(); c.tramo(mez(rod,tob,.4),tob,2.6,2.5,'C'if cerca else'c'); D.pega(c)
    zapato(D,tob,ang,cerca)
    c=D.capa(); a,b,l=('n','f','h')if cerca else('f','f','n')
    fin=mez(rod,tob,.44)
    c.tramo(cad,rod,5.2,4.8,a); c.tramo(rod,fin,4.7,3.6,a)
    vx,vy=tob[0]-rod[0],tob[1]-rod[1];n=math.hypot(vx,vy);vx/=n;vy/=n
    c.poli([(fin[0]-vy*4,fin[1]+vx*4),(fin[0]+vy*4,fin[1]-vx*4),(fin[0]+vy*4.2+vx*1.6,fin[1]-vx*4.2+vy*1.6),(fin[0]-vy*4.2+vx*1.6,fin[1]+vx*4.2+vy*1.6)],a)
    if cerca:
        c.tramo((cad[0]-3,cad[1]),(rod[0]-3.2,rod[1]),1.6,1.4,b); c.tramo((rod[0]-3,rod[1]),(fin[0]-2.8,fin[1]+2),1.5,1.3,b)
        c.tramo((cad[0]+2.8,cad[1]+2),(rod[0]+3,rod[1]-1),1.3,1.2,'m'); c.tramo((rod[0]+2.8,rod[1]+1),(fin[0]+2.4,fin[1]+1),1.2,1,'m')
        c.poli([(rod[0]+4,rod[1]-4),(rod[0]+4.4,rod[1]+1),(rod[0]+1,rod[1]+1.4)],'h')
        c.tramo((rod[0]-1,rod[1]+2),(rod[0]+2.4,rod[1]+3.2),.5,.4,'f')
    else: c.tramo((rod[0]+2.6,rod[1]-4),(fin[0]+2.4,fin[1]+1),1,.9,'n')
    D.pega(c)
def mano(D,m,a,cerca,s=1):
    """Puno cerrado, en linea con el antebrazo."""
    c=D.capa();ca,sa=math.cos(a),math.sin(a);R=lambda x,y:(m[0]+x*ca-y*s*sa,m[1]+x*sa+y*s*ca)
    c.poli([R(-1,-2.8),R(4,-3.4),R(6.2,-2.4),R(6.6,1.6),R(5,3.2),R(0,3)],'S')
    c.poli([R(-1,1),R(3,1.4),R(6.6,.8),R(6.4,2.2),R(5,3.2),R(0,3)],'s')
    D.pega(c)
    if D.K==1:
        c=D.capa(); c.tramo(R(3.4,.9),R(5.6,.7),.5,.5,'d'); D.pega(c,False)
def brazo(D,ho,co,mu,cerca,s=1):
    a=math.atan2(mu[1]-co[1],mu[0]-co[0]); ca,sa=math.cos(a),math.sin(a)
    mano(D,mu,a,cerca,s)
    c=D.capa()                                                        # puno rojo de la sudadera
    c.tramo((mu[0]-2.4*ca,mu[1]-2.4*sa),(mu[0]-.4*ca,mu[1]-.4*sa),2.7,2.7,'R'if cerca else'r'); D.pega(c)
    c=D.capa(); f=(mu[0]-3.4*ca,mu[1]-3.4*sa)
    A,B,H=('n','f','h')if cerca else('f','f','n')
    c.disco(ho[0],ho[1],4.8,A); c.tramo(ho,co,4.6,3.5,A); c.tramo(co,f,3.6,3,A)
    if cerca:
        nx,ny=(-sa,ca); 
        if ny<0: nx,ny=-nx,-ny
        b=math.atan2(co[1]-ho[1],co[0]-ho[0]); mx,my=-math.sin(b),math.cos(b)
        if my<0 or(abs(my)<.2 and mx>0): mx,my=-mx,-my
        c.tramo((ho[0]-mx*2,ho[1]-my*2),(co[0]-mx*2,co[1]-my*2),1.7,1.3,'m')
        c.tramo((co[0]-nx*1.8,co[1]-ny*1.8),(f[0]-nx*1.6,f[1]-ny*1.6),1.4,1.1,'m')
        c.tramo((ho[0]-mx*3.4+.5,ho[1]-my*3.4),(mez(ho,co,.55)[0]-mx*3.2,mez(ho,co,.55)[1]-my*3.2),.8,.5,'h')
        c.tramo((co[0]-nx*2.8,co[1]-ny*2.8),(mez(co,f,.95)[0]-nx*2.5,mez(co,f,.95)[1]-ny*2.5),.7,.5,'h')
        c.tramo((co[0]+nx*2.4,co[1]+ny*2.4),(f[0]+nx*2.2,f[1]+ny*2.2),1.1,.9,'f')
    else:
        c.tramo((ho[0]+2.2,ho[1]),(co[0]+1.8,co[1]-1),1.1,.9,'n'); c.tramo((co[0]+1.4,co[1]),(f[0]+1.2,f[1]),.9,.8,'n')
    if cerca and abs(sa)<.2 and co[0]-ho[0]>9: c.tramo((ho[0]+3.4,ho[1]-3),(ho[0]+1.6,ho[1]+3.4),.5,.5,'F')
    D.pega(c,duro=cerca)
def capucha_atras(D,x,y,cae=0):
    c=D.capa()
    c.poli([(x-10,y-5),(x-5,y-7),(x+6,y-6),(x+8,y+3),(x-6,y+6),(x-12,y+3+cae),(x-12.4,y-1+cae)],'r')
    c.poli([(x-10,y-5),(x-6,y-6),(x-8,y+3),(x-12,y+3+cae),(x-12.4,y-1+cae)],'R')
    c.poli([(x-6,y-6),(x+6,y-6),(x+6,y+2),(x-6,y+2)],'z'); D.pega(c)
def capucha(D,x,y,cae=0):
    """Cuello alto de la sudadera: abraza la barba, por eso la cabeza queda unida al cuerpo."""
    c=D.capa()
    c.poli([(x-10.6,y-2+cae*.6),(x-7,y-3.6),(x-3,y+.6),(x+2.6,y+2.2),(x+7,y+.4),(x+9,y-1.4),(x+9.6,y+1.6),(x+7,y+5),(x+3,y+7.6),(x-3,y+7.4),(x-9,y+4.6),(x-11,y+2+cae*.6)],'R')
    c.poli([(x-10.8,y+1+cae*.6),(x-4,y+4),(x+2.4,y+5.4),(x+3,y+7.6),(x-3,y+7.4),(x-9,y+4.6)],'r')
    c.poli([(x+4,y+2.4),(x+7.6,y+.2),(x+9,y-1.2),(x+9.2,y+1.2),(x+6,y+4)],'L')
    c.poli([(x-9.4,y-1.6),(x-7,y-3.2),(x-4,y),(x-6,y+1)],'L')
    c.tramo((x+3,y+2.6),(x+3.4,y+7),.55,.5,'z'); c.tramo((x-5.6,y+.6),(x-4,y+4),.5,.4,'z')
    D.pega(c)
def torso(D,ch,ca,v=0,boton=True):
    """ch = base del cuello, ca = cadera."""
    x,y=ch;X,Y=ca; c=D.capa(); o=0 if boton else 2.6; F=max(X+7.8,(x+10.4-o+X+8)/2+.6)
    c.poli([(x-7,y-1),(x-11,y+1.6),(x-11.4,y+6),(X-7.4,(y+Y)/2+2),(X-6.4+v,Y+1),(X+8+v,Y+1),(F,(y+Y)/2+2),(x+10.4-o,y+6),(x+10-o,y+1.6),(x+6,y-1)],'n')
    c.poli([(x-7,y-1),(x-11,y+1.6),(x-11.4,y+6),(X-7.4,(y+Y)/2+2),(X-6.4+v,Y+1),(X-4+v,Y+1),(X-4,(y+Y)/2+2),(x-6,y+6)],'f')
    c.poli([(x+4,y+1),(x+10-o,y+1.6),(x+10.4-o,y+6),(F,(y+Y)/2+2),(X+8+v,Y+0),(X+4.6+v,Y+0),(X+4,(y+Y)/2+2),(x+5,y+6)],'m')
    c.poli([(x+6.6,y+1.6),(x+9.8-o,y+2.4),(x+9.6-o,y+6.4),(x+7.6,y+7)],'h' if boton else 'm')
    c.poli([(X-3.4,Y-1),(X+3,Y-3.4),(X+2.4,Y-1)],'f')
    c.tramo((x+4,y+5),(X+3.4+v,Y+.6),.5,.5,'f')
    c.poli([(X-6.4+v,Y+0),(X+8+v,Y+0),(X+8+v,Y+1.4),(X-6.4+v,Y+1.4)],'f')
    D.pega(c)
    if not boton: return
    c=D.capa(); bx,by=(round(D.ox+x+6)-D.ox,round(D.oy+y+8)-D.oy); c.poli([(bx-.5,by-.5),(bx+1.4,by-.5),(bx+1.4,by+1.4),(bx-.5,by+1.4)],'g');D.pega(c,False)
def dibuja(p,K=1):
    e=1 if K==1 else .5
    D=Dib(int(144*K),int(124*K),68*K-.0,113*K,K)
    ca,ch,cb=p['cadera'],p['cuello'],p['cabeza']; v=p.get('v',0)
    capucha_atras(D,ch[0]-1,ch[1]-1,p.get('cae',0))
    if not p.get('sinL'): brazo(D,*p['bL'],False,p.get('sL',1))
    def pier(k,cerca):
        t,ang=p[k][0],p[k][1]; t=(t[0],min(t[1],-max(-4.2*math.sin(ang)+4.6*math.cos(ang),8*math.sin(ang)+4.6*math.cos(ang)))); cd=(ca[0]+(-3.6 if cerca else 3.6),ca[1]+1)
        pierna(D,cd,p[k][2] if len(p[k])>2 else ik(cd,t,13.6,13.4,1),t,ang,cerca)
    pier('pL',False); pier('pC',True)
    torso(D,ch,ca,v,not p.get('sinB'))
    if not p.get('frente'): brazo(D,*p['bC'],True,p.get('sC',1))
    cabeza(D,cb[0],cb[1],p.get('cara','normal'),p.get('viento',0))
    capucha(D,ch[0],ch[1]-1.4,p.get('cae',0))
    if p.get('frente'): brazo(D,*p['bC'],True,p.get('sC',1))
    return D.L.imagen()
QUIETO=dict(cadera=(-.4,-31.4),cuello=(.6,-48),cabeza=(2,-58.4),pC=((-7.4,-4.6),0,(-5.4,-17.6)),pL=((6.6,-4.6),0,(5.6,-17.8)),
  bC=((-9.4,-43),(-13.6,-34),(-11,-25.4)),bL=((9.6,-43),(14.2,-34.6),(12.6,-26.4)),sC=-1,sL=1)
GOLPE=dict(cadera=(1,-27.4),cuello=(8,-43.4),cabeza=(11.8,-54),cara='golpe',pC=((-20,-4.6),.0),pL=((15,-4.6),0),
  bL=((13,-37),(8,-28),(13.4,-26.6)),bC=((-.6,-36.6),(13,-35),(28.6,-37.6)),v=-1,cae=-2,viento=.3,sinL=1,sinB=1)
def corre(i,n=8):
    t=i/n; S=lambda u:math.sin(2*math.pi*u)
    def pie(u):   # u 0 = apoyo adelante
        u%=1
        if u<.4: q=u/.4; return ((11-q*27,-4.6-(q>.8)*(q-.8)*8), .0+max(0,q-.6)*1.6)
        q=(u-.4)/.6; r=q**.72; return ((-16+27*(r*r*(3-2*r)), -4.6-12.5*math.sin(math.pi*min(1,q*1.05))**1.0*(1-.45*q)), 1.15*(1-q)**1.2-.25*q*(q>.7))
    b=-1.8*abs(S(t+.05))
    ca=(-2.4,-29+b); ch=(6.6,-44.6+b); cb=(10.6,-54+b)
    s=S(t+.12)
    hc=(ch[0]-8.5+s*-1.5,ch[1]+4.4); hl=(ch[0]+7,ch[1]+4)
    # brazos doblados a 90, contrarios a las piernas
    def br(h,k):
        a=math.pi/2+ .92*k + .16; co=(h[0]+10*math.cos(a),h[1]+10*math.sin(a)); f=a-(1.3 if k>-.35 else 1.02)+.1*k; return (h,co,(co[0]+9*math.cos(f),co[1]+9*math.sin(f)))
    return dict(cadera=ca,cuello=ch,cabeza=cb,pC=pie(t),pL=pie(t+.5),bC=br(hc,s),bL=br(hl,-s),v=-1.4+.6*S(2*t),cae=-1.5+1.2*S(2*t),viento=t*2,sinL=-s>.35,sinB=s<-.35)
def quieto(i,n=6):
    t=i/n;b=math.sin(2*math.pi*t);b2=math.sin(2*math.pi*(t-.15));p=dict(QUIETO)
    p['cuello']=(.6,-48+.6*b);p['cabeza']=(2,-58.4+.9*b2)
    m=lambda q,d:(q[0],q[1]+d); p['bC']=(m(QUIETO['bC'][0],.6*b),m(QUIETO['bC'][1],.6*b2),m(QUIETO['bC'][2],.9*b2))
    p['bL']=(m(QUIETO['bL'][0],.6*b),m(QUIETO['bL'][1],.6*b2),m(QUIETO['bL'][2],.9*b2)); p['viento']=t; return p
G1=dict(cadera=(-3,-29.4),cuello=(-3.4,-46),cabeza=(-.6,-56.4),cara='golpe',pC=((-10,-4.6),0),pL=((10,-4.6),0),bL=((4,-41),(11,-33.6),(17,-41)),bC=((-13,-41),(-21,-33.4),(-11.6,-31.6)),v=1,cae=1)
G3=dict(cadera=(0,-28.4),cuello=(5,-45),cabeza=(8.4,-55.4),cara='normal',pC=((-15,-4.6),0),pL=((13,-4.6),0),bL=((13,-39),(16.6,-31),(23.4,-38)),bC=((-4,-39),(1,-30),(12,-31.4)),v=0,cae=0,sinB=1)
MOV={'quieto':[quieto(i) for i in range(6)],'corre':[corre(i) for i in range(8)],'golpe':[G1,GOLPE,GOLPE,G3]}
if __name__=='__main__':
    for n,ps in MOV.items():
        im=Image.new('RGBA',(144*len(ps),124))
        for i,p in enumerate(ps): im.paste(dibuja(p,1),(144*i,0))
        im.save(f'hd-{n}.png')
    Z=5; im=Image.new('RGB',(144*Z*4,124*Z*3),(58,60,72))
    L=[(n,i) for n,i in [('quieto',0)]+[('corre',i) for i in range(8)]+[('golpe',0),('golpe',1),('golpe',3)]]
    for j,(n,i) in enumerate(L):
        a=Image.open(f'hd-{n}.png').crop((144*i,0,144*i+144,124)).resize((144*Z,124*Z),0); im.paste(a,(j%4*144*Z,j//4*124*Z),a)
    im.save('o3.png')
    for n,ps in MOV.items():
        im=Image.new('RGBA',(72*len(ps),62))
        for i,p in enumerate(ps): im.paste(dibuja(p,.5),(72*i,0))
        im.save(f'sd-{n}.png')
