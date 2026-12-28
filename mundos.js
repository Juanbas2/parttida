(()=>{
const $=(s,r=document)=>[...r.querySelectorAll(s)],calma=matchMedia('(prefers-reduced-motion:reduce)').matches,raton=matchMedia('(hover:hover)').matches;
const mundo=m=>{m?document.body.dataset.mundo=m:delete document.body.dataset.mundo};

// La imagen pulsada crece hasta la cubierta del proyecto
let arrastre=false;
document.addEventListener('click',e=>{const a=e.target.closest('a[data-ir]');if(!a||arrastre||e.ctrlKey||e.metaKey||e.shiftKey)return;
 $('[data-foto]').forEach(i=>{i.style.viewTransitionName='';delete i.dataset.foto});
 let i=a.querySelector('img')||document.querySelector('.visor img.activa');
 if(i&&i.offsetWidth){i.style.viewTransitionName='foto';i.dataset.foto=''}});

// Portada: cada proyecto trae su mundo
const portada=document.querySelector('.portada');
if(portada){
 const enlaces=$('.indice a'),fotos=$('.visor img');
 const ver=k=>{const m=k==null?null:enlaces[k].dataset.ir;mundo(m);portada.classList.toggle('viva',m!=null);
  enlaces.forEach((a,j)=>a.classList.toggle('elegido',j===k));
  $('[data-m]',portada).forEach(x=>x.classList.toggle('activa',x.dataset.m===m));
  if(k!=null)fotos.forEach((f,j)=>f.classList.toggle('activa',j===k))};
 enlaces.forEach((a,k)=>{if(raton)a.addEventListener('mouseenter',()=>ver(k));a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))ver(k)})});
 if(raton)portada.addEventListener('mouseleave',()=>ver(null));
 portada.addEventListener('focusout',e=>{if(!portada.contains(e.relatedTarget)&&!portada.matches(':hover'))ver(null)});
 // En el móvil, el color cambia al pasar por cada trabajo
 if(!raton||innerWidth<=760){const dentro=new Set,o=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?dentro.add(e.target):dentro.delete(e.target));const f=[...dentro].pop();mundo(f&&f.dataset.ir)},{rootMargin:'-50% 0px -50% 0px'});$('.ficha').forEach(f=>o.observe(f))}
}

// Pez, lámpara y gotas siguen al cursor
const capas=$('.mundos');
if(capas.length&&!calma){
 let mx=innerWidth*.62,my=innerHeight*.55,rueda=0,quieto=0;const pts=[...Array(5)].map((_,i)=>({x:mx+i*90,y:my}));let giro=1;
 const paso=t=>{
  if(!raton){mx=innerWidth*(.5+.32*Math.sin(t/1900));my=innerHeight*(.5+.25*Math.cos(t/2600))}
  let mov=0;pts.forEach((p,i)=>{const d=i?pts[i-1]:{x:mx,y:my},k=i?.07:.1,ox=p.x,oy=p.y;
   const sep=i>1?95:0,dx=d.x-p.x,dy=d.y-p.y,l=Math.hypot(dx,dy)||1,q=Math.max(0,l-sep)/l;p.x+=dx*q*k;p.y+=dy*q*k;mov+=Math.abs(p.x-ox)+Math.abs(p.y-oy);p.vx=p.x-ox});
  const p=pts[0];if(Math.abs(p.vx)>.4)giro=p.vx>0?-1:1;
  capas.forEach(c=>{const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
   const pez=c.querySelector('.pez');if(pez)pez.style.cssText=`translate:${p.x-r.left-pez.offsetWidth/2}px ${p.y-r.top-pez.offsetHeight/2+Math.sin(t/260)*6}px;scale:${giro} 1`;
   c.style.setProperty('--x',p.x-r.left+'px');c.style.setProperty('--y',p.y-r.top+'px');
   $('.gotas b',c).forEach((b,i)=>b.style.translate=`${pts[i+1].x-r.left}px ${pts[i+1].y-r.top}px`)});
  quieto=mov<.05?quieto+1:0;rueda=quieto>120&&raton?0:requestAnimationFrame(paso)};
 const arrancar=()=>{quieto=0;if(!rueda)rueda=requestAnimationFrame(paso)};
 addEventListener('pointermove',e=>{if(raton){mx=e.clientX;my=e.clientY}arrancar()},{passive:true});addEventListener('scroll',arrancar,{passive:true});arrancar();
}

// Mesa de trabajo
const mesa=document.querySelector('.mesa');
if(mesa){
 const tablero=mesa.querySelector('.tablero'),titulo=mesa.querySelector('.mesa-titulo'),cam={x:0,y:0,vx:0,vy:0,s:1},ancho=()=>mesa.clientWidth,alto=()=>mesa.clientHeight;
 let W,H,k,z=1,vivo=0,modo='barajar',meta=1;
 const ps=$('.pieza').map(el=>{const i=el.querySelector('img');return{el,a:el.firstElementChild,p:+el.dataset.p,w0:+el.dataset.w,f:i.getAttribute('height')/i.getAttribute('width'),x:0,y:0,r:0,vx:0,vy:0,vr:0,m:null}});
 const medir=()=>{k=Math.min(1.15,Math.max(.6,innerWidth/1440));W=Math.max(innerWidth*1.55,1050);H=Math.max(innerHeight*1.6,1250*k);ps.forEach(p=>{p.w=p.w0*k;p.h=p.w*p.f;p.el.style.width=p.w+'px'})};
 const lim=(v,max,t)=>t<=max?(max-t)/2:Math.min(0,Math.max(max-t,v));
 const tope=()=>{cam.x=lim(cam.x,ancho(),W*cam.s);cam.y=lim(cam.y,alto(),H*cam.s)};
 // Aleja o acerca la cámara sin perder el centro
 const zoom=()=>{const d=meta-cam.s;if(Math.abs(d)<.002&&cam.s===meta)return false;const a=cam.s;cam.s=calma||Math.abs(d)<.002?meta:a+d*.11;const cx=ancho()/2,cy=alto()/2,q=cam.s/a;cam.x=cx-(cx-cam.x)*q;cam.y=cy-(cy-cam.y)*q;if(modo=='ordenar'){cam.x+=((ancho()-W*cam.s)/2-cam.x)*(calma?1:.2);cam.y+=((alto()-H*cam.s)/2-cam.y)*(calma?1:.2)}else tope();return true};
 const pinta=()=>{tablero.style.transform=`translate3d(${cam.x}px,${cam.y}px,0) scale(${cam.s})`;ps.forEach(p=>p.el.style.transform=`translate3d(${p.x-p.w/2}px,${p.y-p.h/2}px,0) rotate(${p.r}deg)`)};
 const foco=p=>{mundo(p&&p.a.dataset.ir);titulo.textContent=p?p.a.dataset.t:titulo.dataset.base};
 let tomada=null,pan=null;
 const bucle=()=>{let sigue=zoom();
  ps.forEach(p=>{if(p===tomada)return;
   if(p.m){const dx=p.m.x-p.x,dy=p.m.y-p.y,dr=p.m.r-p.r;p.x+=dx*.11;p.y+=dy*.11;p.r+=dr*.11;if(Math.abs(dx)+Math.abs(dy)+Math.abs(dr)<.3)p.m=null;sigue=true;return}
   if(Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.vr)>.05){p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.vx*=.95;p.vy*=.95;p.vr*=.94;
    if(p.x<0||p.x>W){p.vx*=-.7;p.vr*=-1;p.x=Math.min(W,Math.max(0,p.x))}if(p.y<0||p.y>H){p.vy*=-.7;p.vr*=-1;p.y=Math.min(H,Math.max(0,p.y))}sigue=true}});
  if(!pan&&Math.abs(cam.vx)+Math.abs(cam.vy)>.1){cam.x+=cam.vx;cam.y+=cam.vy;cam.vx*=.94;cam.vy*=.94;tope();sigue=true}
  pinta();vivo=sigue||tomada||pan?requestAnimationFrame(bucle):0};
 const mover=()=>{if(!vivo)vivo=requestAnimationFrame(bucle)};
 const ir=(p,x,y,r)=>{p.vx=p.vy=p.vr=0;if(calma){p.x=x;p.y=y;p.r=r;p.m=null}else p.m={x,y,r}};
 const barajar=()=>{modo='barajar';meta=1;const n=ps.length,cols=Math.max(3,Math.round(Math.sqrt(n*W/H))),filas=Math.ceil(n/cols),o=[...ps].sort(()=>Math.random()-.5);
  o.forEach((p,i)=>{const f=Math.floor(i/cols),enFila=f==filas-1?n-f*cols:cols;p.el.style.zIndex=++z;ir(p,W*(i%cols+.5+(Math.random()-.5)*.55)/enFila,H*(f+.5+(Math.random()-.5)*.5)/filas,(Math.random()-.5)*34)});mover()};
 const ordenar=()=>{modo='ordenar';const cols=ancho()>900?4:2,filas=Math.ceil(7/cols);meta=ancho()>900?.6:.52;const RW=ancho()/meta,RH=(alto()-64)/meta,X0=(W-RW)/2,Y0=(H-RH-64/meta)/2;
  for(let g=0;g<7;g++){const xs=ps.filter(p=>p.p===g),cx=X0+RW*(g%cols+.5)/(g>=(filas-1)*cols?7-(filas-1)*cols:cols),cy=Y0+RH*(Math.floor(g/cols)+.5)/filas;
   xs.forEach((p,i)=>{const t=i/xs.length*6.283-.8,rx=RW/cols*.2,ry=RH/filas*.2;p.el.style.zIndex=++z;ir(p,cx+Math.cos(t)*rx,cy+Math.sin(t)*ry,(i-(xs.length-1)/2)*4)})}mover()};
 medir();cam.x=(ancho()-W)/2;cam.y=(alto()-H)/2;
 ps.forEach(p=>{p.x=W/2;p.y=calma?H/2:H/2+innerHeight;p.el.style.visibility='visible'});pinta();barajar();
 let ux,uy,ut,sx,sy;
 mesa.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button')||!e.isPrimary)return;arrastre=false;const el=e.target.closest('.pieza');ux=sx=e.clientX;uy=sy=e.clientY;ut=performance.now();mesa.classList.add('agarrada');
  if(el){tomada=ps.find(p=>p.el===el);tomada.m=null;tomada.vx=tomada.vy=tomada.vr=0;el.style.zIndex=++z;el.classList.add('arriba');foco(tomada)}else{pan=true;cam.vx=cam.vy=0;foco(null)}mover()});
 addEventListener('pointermove',e=>{if(!tomada&&!pan||!e.isPrimary)return;const dx=e.clientX-ux,dy=e.clientY-uy,t=performance.now(),dt=Math.max(8,t-ut)/16.7;ux=e.clientX;uy=e.clientY;ut=t;
  if(Math.hypot(ux-sx,uy-sy)>6)arrastre=true;const o=tomada||cam,q=tomada?cam.s:1;o.x+=dx/q;o.y+=dy/q;o.vx=o.vx*.5+dx/q/dt*.5;o.vy=o.vy*.5+dy/q/dt*.5;if(tomada){tomada.r+=dx*.04;tomada.vr=tomada.vx*.12}else tope()});
 const soltar=()=>{if(!tomada&&!pan)return;const o=tomada||cam;if(performance.now()-ut>90||calma){o.vx=o.vy=0;if(tomada)tomada.vr=0}if(tomada){tomada.vr=Math.max(-9,Math.min(9,tomada.vr));tomada.el.classList.remove('arriba')}tomada=pan=null;mesa.classList.remove('agarrada');mover()};
 addEventListener('pointerup',soltar);addEventListener('pointercancel',soltar);
 mesa.addEventListener('click',e=>{if(arrastre)e.preventDefault()});mesa.addEventListener('dragstart',e=>e.preventDefault());
 mesa.addEventListener('wheel',e=>{e.preventDefault();cam.x-=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;if(!e.shiftKey)cam.y-=e.deltaY;tope();mover()},{passive:false});
 if(raton)ps.forEach(p=>{p.el.addEventListener('mouseenter',()=>{if(!tomada&&!pan)foco(p)});p.el.addEventListener('mouseleave',()=>{if(!tomada&&!pan)foco(null)})});
 ps.forEach(p=>p.a.addEventListener('focus',()=>{if(!p.a.matches(':focus-visible'))return;mesa.scrollTo(0,0);p.el.style.zIndex=++z;const d=p.m||p;cam.x=ancho()/2-d.x*cam.s;cam.y=alto()/2-d.y*cam.s;tope();foco(p);mover()}));
 document.getElementById('barajar').onclick=barajar;document.getElementById('ordenar').onclick=ordenar;
 addEventListener('resize',()=>{const a=W,b=H;medir();tope();ps.forEach(p=>{p.x*=W/a;p.y*=H/b;if(p.m){p.m.x*=W/a;p.m.y*=H/b}});modo=='ordenar'?ordenar():mover()});
}
})();
