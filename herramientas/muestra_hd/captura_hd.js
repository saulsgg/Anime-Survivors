// node hd.js PREFIJO  -> capturas del juego: hoy / A / B
const fs=require('fs'); const {abreJuego}=require('../itadori_comun');
const pre=process.argv[2]||'p';
const b=(f)=>'data:image/png;base64,'+fs.readFileSync(__dirname+'/'+f).toString('base64');
const hojas={}; for(const k of ['hd','sd']) for(const n of ['quieto','corre','golpe']) hojas[k+n]=b(k+'-'+n+'.png');
(async()=>{
 for(const modo of ['hoy','A','B']){
  const {pag,consola,cierra}=await abreJuego();
  await pag.evaluate(async([modo,hojas])=>{
   const im={}; for(const k in hojas){const i=new Image();i.src=hojas[k];await i.decode();im[k]=i;}
   if(modo!=='hoy'){
    const E=modo==='B'?2:1,k=modo==='B'?'hd':'sd',W=72*E,H=62*E,mapa={quieto:'quieto',camina:'corre',golpe1:'golpe',golpe2:'golpe'},viejo=itaDibuja;
    const cache={};
    itaDibuja=(nombre,q,mira,hx,hy,bl)=>{
      const m=nombre.replace('ita-m-',''); if(!mapa[m]) return viejo(nombre,q,mira,hx,hy,bl);
      const h=im[k+mapa[m]],n=ITA_MOVS[m].n,i=q%n,c=m+i+mira; let cv=cache[c];
      if(!cv){cv=cache[c]=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');if(mira<0){x.translate(W,0);x.scale(-1,1);}x.drawImage(h,W*i,0,W,H,0,0,W,H);cv.__no=1;}
      const ox=mira>0?68/2:(144-68)/2, oy=113/2;
      const X=E==2?hx-ox:Math.round(hx-ox),Y=E==2?hy-oy:Math.round(hy-oy);
      __pinta.call(ctx,cv,X,Y,72,62); return viejo.length?{im:ARTE[nombre].cuad[q].der,x:-999,y:-999}:0; };
   }
   window.__pinta=CanvasRenderingContext2D.prototype.drawImage;
   if(modo==='B'){
    const esc=(src)=>{const w=src.width,h=src.height,t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');__pinta.call(x,src,0,0);
      const a=new Uint32Array(x.getImageData(0,0,w,h).data.buffer),o=new Uint32Array(w*h*4);
      for(let y=0;y<h;y++)for(let X=0;X<w;X++){const P=a[y*w+X],A=y?a[(y-1)*w+X]:P,D=y<h-1?a[(y+1)*w+X]:P,C=X?a[y*w+X-1]:P,B=X<w-1?a[y*w+X+1]:P,q=(y*4*w)+X*2;
        o[q]=C===A&&C!==D&&A!==B?A:P;o[q+1]=A===B&&A!==C&&B!==D?B:P;o[q+2*w]=D===C&&D!==B&&C!==A?C:P;o[q+2*w+1]=B===D&&B!==A&&D!==C?D:P;}
      t.width=2*w;t.height=2*h;x.putImageData(new ImageData(new Uint8ClampedArray(o.buffer),2*w,2*h),0,0);return t;};
    const mapaHD=new Map(),bueno=new Set([hojaSuelo]); for(const n in ARTE)for(const c of ARTE[n].cuad)for(const v in c)bueno.add(c[v]);
    ctx.drawImage=function(s,...r){ if(!bueno.has(s))return __pinta.call(ctx,s,...r);
      let g=mapaHD.get(s);if(!g)mapaHD.set(s,g=esc(s));
      if(r.length===2)return __pinta.call(ctx,g,r[0],r[1],s.width,s.height); if(r.length===4)return __pinta.call(ctx,g,...r);
      return __pinta.call(ctx,g,r[0]*2,r[1]*2,r[2]*2,r[3]*2,r[4],r[5],r[6],r[7]);};
    const st=ctx.setTransform.bind(ctx),gt=ctx.getTransform.bind(ctx);
    ctx.setTransform=(a,b,c,d,e,f)=>st(a*2,b*2,c*2,d*2,Math.round(e*2),Math.round(f*2));
    ctx.getTransform=()=>{const m=gt();return new DOMMatrix([m.a/2,m.b/2,m.c/2,m.d/2,m.e/2,m.f/2]);};
    const cw=lienzo.style.width,ch=lienzo.style.height; lienzo.width=VW*2;lienzo.height=VH*2;ctx.imageSmoothingEnabled=false;lienzo.style.width=cw;lienzo.style.height=ch;st(2,0,0,2,0,0);
   }
  },[modo,hojas]);
  for(const esc of ['quieto','corre','golpe']){
   await pag.evaluate((esc)=>{
    __nuevo(); __avanza(.6);
    const pon=(t,x,y)=>{const e=creaEnemigo(t),h=J.heroe;Object.assign(e,{x:h.x+x,y:h.y+y,vel:0,dano:0,vida:1e6,vidaMax:1e6});return e;};
    pon('masa',-62,-34);pon('mosca',66,-62);pon('flaco',74,20);pon('masa',-50,64);pon('bestia',20,110);pon('flaco',-86,18);
    if(esc!=='golpe')J.arma.reloj=1e9;
    if(esc==='corre'){teclas.add('der');let n=0;for(let i=0;i<200;i++){__avanza(1/60);const s=itaEstado();if(++n>12&&s.mov==='camina'&&s.i===1)break;}}
    else if(esc==='golpe'){J.arma.reloj=0;const e=pon('masa',24,3);for(let i=0;i<300;i++){__avanza(1/60);const s=itaEstado();if((s.mov==='golpe1')&&s.i===1)break;}}
    else __avanza(.3);
    teclas.clear();
   },esc);
   await pag.screenshot({path:`${pre}-${modo}-${esc}.png`});
  }
  if(consola.length)console.log(modo,consola.slice(0,3)); await cierra();
 }
})();
