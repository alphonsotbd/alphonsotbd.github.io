const header = document.querySelector('.site-header');
const viewport = document.scrollingElement;
const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
let animationFrame = 0;

function cancelAnimation() {
  window.cancelAnimationFrame(animationFrame);
  animationFrame = 0;
}

document.documentElement.classList.add('section-scroll-js');

function scrollToSection(target, start) {
  cancelAnimation();
  const bottom = viewport.scrollHeight - viewport.clientHeight;
  const sectionTop = viewport.scrollTop + target.getBoundingClientRect().top - header.offsetHeight;
  const end = Math.max(0, Math.min(bottom, sectionTop));

  if (Math.abs(end - start) < 2) {
    viewport.scrollTop = end;
    return;
  }

  if (viewport.scrollTop !== start) {
    viewport.scrollTop = start;
  }
  const duration = Math.min(1250, 650 + Math.abs(end - start) * 0.1);
  const started = window.performance.now();
  function animate(now) {
    const progress = Math.max(0, Math.min(1, (now - started) / duration));
    const eased = (1 - Math.cos(Math.PI * progress)) / 2;
    viewport.scrollTop = start + (end - start) * eased;
    animationFrame = progress < 1 ? window.requestAnimationFrame(animate) : 0;
  }
  animationFrame = window.requestAnimationFrame(animate);
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }

  const link = event.target.closest('a[href^="#"]');
  const target = link && document.getElementById(link.hash.slice(1));
  if (!target) {
    return;
  }

  event.preventDefault();
  const start = viewport.scrollTop;
  if (window.location.hash !== link.hash) {
    try {window.history.pushState(null, '', link.hash);} catch(e){}
  }

  if (!target.hasAttribute('tabindex')) {
    target.tabIndex = -1;
  }
  target.focus({ preventScroll: true });
  scrollToSection(target, start);
});

window.addEventListener('wheel', cancelAnimation, { passive: true });
window.addEventListener('touchstart', cancelAnimation, { passive: true });
window.addEventListener('popstate', cancelAnimation);
window.addEventListener('keydown', (event) => {
  if (scrollKeys.has(event.key)) {
    cancelAnimation();
  }
});

const dark=()=>document.documentElement.dataset.theme==='night';
const field=document.querySelector('canvas'), ctx=field.getContext('2d'), TAU=Math.PI*2;
let last=0,active=true,raf=0;
function resize(){
  const scale=Math.min(2,window.devicePixelRatio||1);
  field.width=Math.round(field.clientWidth*scale);field.height=Math.round(field.clientHeight*scale);
  ctx.setTransform(field.width/650,0,0,field.height/496,field.width/2,field.height/2);
}
new ResizeObserver(resize).observe(field); resize();
const pts=[];
for(let i=1;i<94;i++){
  const v=(i/94-.5)*Math.PI;
  const n=Math.round(171*Math.cos(v));
  for(let j=0;j<n;j++){
    const u=j*TAU/n;
    const a=v+.14*Math.cos(v)*Math.sin(3*u+3.7*v)+.049*Math.cos(v)*Math.sin(5*u-6*v);
    const r=181+13*Math.cos(3*u+a*4)*Math.cos(a)+7*Math.sin(6*a-2*u)*Math.cos(a);
    pts.push([r*Math.cos(a)*Math.sin(u),r*Math.sin(a),r*Math.cos(a)*Math.cos(u),Math.cos(8*v+1.5*Math.sin(u*3))]);
  }
}
function dot(x,y,r,color){
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()
}
function orbit(time,ang,ry,rx,rate,off,tint,front){
 ctx.save();ctx.rotate(ang);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,front?0:Math.PI,front?Math.PI:TAU);
 ctx.lineWidth=1.15;ctx.strokeStyle=dark()?(front?'#b6cfff93':'#8aaeff69'):front?'#4b66ef99':'#728aea75';ctx.stroke();
 for(let j=0;j<2;j++){
   const a=off+time*rate+j*Math.PI;
   if((Math.sin(a)>=0)!==front)continue;
   const x=Math.cos(a)*rx,y=Math.sin(a)*ry;
   const size=j===0?7.8:4.7;
   dot(x,y,size+3,dark()?'#0a1023':'#fafbf9');dot(x,y,size,dark()?(tint==='#132357'?'#60f4cf':'#bbd4ff'):tint)
 }
 ctx.restore();
}
const rings=[[-.39,87,307,.405,.32,'#2649e6'],[.46,107,284,-.33,2.6,'#132357'],[-1.1,142,246,.26,4.28,'#526dfa']];
function render(ms){
 if(!active)return;
 raf=requestAnimationFrame(render);if(ms-last<32)return;last=ms;
 const t=ms/1000;ctx.clearRect(-330,-252,660,504);
 rings.forEach(r=>orbit(t,...r,false));
 ctx.save();ctx.rotate(-.39);
 const co=Math.cos(t*.135),si=Math.sin(t*.135),pitch=.29+.12*Math.sin(.31*t),pc=Math.cos(pitch),ps=Math.sin(pitch);
 const buckets=Array.from({length:8},()=>new Path2D());
 for(let k=0;k<pts.length;k++){
   const p=pts[k],x=p[0]*co-p[2]*si,z=p[2]*co+p[0]*si,y=p[1]*pc-z*ps,depth=z*pc+p[1]*ps;
   const col=Math.max(0,Math.min(7,Math.floor(4.1+depth*.019+p[3]*1.26)));
   const w=.75+col*.145;
   const path=buckets[col];path.moveTo(x+w,y);path.arc(x,y,w,0,TAU)
 }
 const shades=dark()?['#3651bb66','#425ed995','#4268efd1','#5080f7db','#6898ff','#84aaff','#b4dfff','#ccfbff']:['#a8bfff4d','#91a8ff69','#7995ff91','#637dffb0','#4262f6da','#2d4dec','#1d39dc','#1227b7'];
 buckets.forEach((path,i)=>{ctx.fillStyle=shades[i];ctx.fill(path)});ctx.restore();
 rings.forEach(r=>orbit(t,...r,true))
}
new IntersectionObserver(([e])=>{active=e.isIntersecting;cancelAnimationFrame(raf);if(active)raf=requestAnimationFrame(render)}).observe(field);
const modal=document.querySelector('dialog'), body=modal.querySelector('.story');
document.querySelectorAll('[data-show]').forEach(b=>b.addEventListener('click',()=>{
  const tpl=document.getElementById(b.dataset.show);
  body.replaceChildren(tpl.content.cloneNode(true));
  body.querySelector('h2').id='dialog-title';
  modal.querySelector('.detailbar button').setAttribute('aria-label',b.dataset.show==='cv'?'Close CV':'Close project');
  modal.classList.toggle('cv',b.dataset.show==='cv');
  modal.querySelector('.kicker').textContent=b.dataset.show==='cv'?'Curriculum vitae':'Project overview';
  modal.showModal();modal.scrollTop=0;
  setupPanel(b.dataset.start||'0');
  if(body.querySelector('.air-console'))startAir();
}));
modal.querySelector('button').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('close',()=>body.replaceChildren());

function startAir(){
const airConsole = document.querySelector('.air-console');
const sensor = airConsole.querySelector('.sensor-orb');
const reading = sensor.querySelector('strong');
const modes = Array.from(airConsole.querySelectorAll('[data-air-mode]'));
let activeMode = 0;
let airDemoTimer;

function advanceAirDemo() {
  activeMode = (activeMode + 1) % modes.length;
  const mode = modes[activeMode];
  airConsole.dataset.airState = mode.dataset.airMode;
  reading.textContent = mode.querySelector('b').textContent;
}

const airDemoObserver = new IntersectionObserver(([entry]) => {
  window.clearInterval(airDemoTimer);
  if (entry.isIntersecting) {
    airDemoTimer = window.setInterval(advanceAirDemo, 4600);
  }
}, { threshold: .25 });

airDemoObserver.observe(sensor);

modal.addEventListener('close',()=>{airDemoObserver.disconnect();clearInterval(airDemoTimer)},{once:true});
}
const mode=document.querySelector('.mode');
function setTheme(theme) {
 document.documentElement.dataset.theme=theme;
 mode.title=dark()?'Switch to light mode':'Switch to dark mode';
 mode.setAttribute('aria-label',mode.title);
}
try { setTheme(localStorage.getItem('azTheme')==='day'?'day':'night') } catch(e){setTheme('night')}
mode.onclick=()=>{setTheme(dark()?'day':'night');try{localStorage.setItem('azTheme',document.documentElement.dataset.theme)}catch(e){}};
const reveals = new IntersectionObserver(entries=>{
 entries.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.add('entered');reveals.unobserve(e.target);
  const values=e.target.querySelectorAll('[data-end]');
  if(!values.length)return;
  const start=performance.now();
  function tick(now){
   const t=Math.max(0,Math.min(1,(now-start)/1200));
   values.forEach(el=>el.textContent=Math.round(Number(el.dataset.end)*(1-(1-t)**3)).toLocaleString('en-SG'));
   if(t<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick)
 })
},{rootMargin:'0px 0px 0px 0px'});
document.querySelectorAll('.featured article, .numbers, .more, .entry, .info, .skills, .segment>h2, footer>.wrap').forEach(el=>{
 el.classList.add('reveal');reveals.observe(el)
});
function setupPanel(initial){
 const all=s=>[...body.querySelectorAll(s)], get=s=>body.querySelector(s);
 const zoom=get('[data-act="zoom"]');
 if(zoom){
  const page=get('.pageview');
  zoom.onclick=()=>{
   const big=page.classList.toggle('zoom');
   zoom.lastChild.textContent=big?'Fit page':'Zoom in';
   zoom.querySelector('svg').style.display=big?'none':'';
   page.scrollTo(0,0);
   page.focus({preventScroll:true});
  };
  return;
 }
 if(!get('.tabs'))return;
 const film=get('video'), panelButtons=all('[data-panel]');
 function view(idx){
   panelButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.panel===idx)));
   all('[data-view]').forEach(p=>p.hidden=p.dataset.view!==idx);
   if(idx!=='2')film.pause();else if(film.paused)film.play().catch(()=>{});
   modal.scrollTop=0;
 }
 panelButtons.forEach(b=>b.onclick=()=>view(b.dataset.panel));
 modal.addEventListener('close',()=>film.pause(),{once:true});
 const message=get('.videoerror');film.onerror=()=>message.hidden=false;
 get('[data-act="full"]').onclick=async()=>{
   try{
     if(get('.movie').classList.contains('wide')){
       get('.movie').classList.remove('wide');get('[data-act="full"]').lastChild.textContent='Full screen';return;
     }
     if(film.requestFullscreen)await film.requestFullscreen();
     else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen();
     else throw Error();
   }catch(e){
     const wide=get('.movie').classList.toggle('wide');
     get('[data-act="full"]').lastChild.textContent=wide?'Exit large view':'Full screen';
   }
 };
 const choices=all('[data-opt]'), rows=all('.subject');
 function redraw(option){
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.opt===option)));
  if(rows.length){
    rows.forEach(r=>{const n=Number(r.dataset.qty);r.querySelector('b').textContent=option==='qty'?n:percent(n)});
  }else{
   const [correct,total,info]={
     all:[10,20,'The wearables detected impacts more reliably than near misses.'],
     impacts:[8,10,'Two impacts were missed or misclassified in the staged tests.'],
     misses:[2,10,'The system struggled with near misses. None was incorrectly labelled as an impact.']
   }[option];
   const pct=correct/total*100+'%';
   get('.gauge').style.setProperty('--percent',pct);
   get('.gauge b').textContent=pct;
   get('.testdata strong').textContent=correct+' of '+total+' events classified correctly';
   get('.testbar').replaceChildren(...Array.from({length:total},(_,i)=>{
     const block=document.createElement('i');block.className=i<correct?'correct':'';return block
   }));
   get('.output').textContent=info;
  }
 }
 const percent=n=>n===161?'100%':(n*100/161).toFixed(1)+'%';
 function highlight(row){
  rows.forEach(r=>r.setAttribute('aria-pressed',String(r===row)));
  const n=Number(row.dataset.qty),subject=row.querySelector('span').textContent;
  get('.output').textContent=subject+' was offered at '+n+' of 161 schools ('+percent(n)+'). '+(n===161?'It was available at every school in this group.':(161-n===1?'One school did not list it.':(161-n)+' schools did not list it.'));
 }
 rows.forEach(r=>r.onclick=()=>highlight(r));if(rows.length)highlight(rows[rows.length-1]);
 choices.forEach(b=>b.onclick=()=>redraw(b.dataset.opt));
 redraw(choices[0].dataset.opt);view(initial);
}

;(()=>{
  const navLinks=Array.from(document.querySelectorAll('.sections a'));
  function currentSection(){
    let selected=null;
    for(const a of navLinks){
      if(document.querySelector(a.hash).getBoundingClientRect().top<=header.offsetHeight+40)selected=a;
    }
    for(const a of navLinks){
      if(selected===a)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  currentSection();window.addEventListener('scroll',currentSection,{passive:true});
  window.addEventListener('resize',currentSection);
  const player = new MutationObserver(()=>{
    const sheets=Array.from(body.querySelectorAll('figure'));
    if(sheets.length<2||body.querySelector('.deck'))return;
    const deck=document.createElement('div');
    deck.className='deck';
    deck.innerHTML='<div class="decktools"><span aria-live="polite"></span></div>';
    const tools=deck.firstChild;
    sheets[0].before(deck);deck.append(...sheets);
    let index=0;
    const flip=(delta)=>{
      index=(index+delta+sheets.length)%sheets.length;
      tools.firstChild.textContent='Image '+(index+1)+' of '+sheets.length;
      sheets.forEach((f,i)=>f.hidden=i!==index);
    };
    for(const direction of [-1,1]){
      const btn=document.createElement('button');btn.type='button';
      btn.setAttribute('aria-label',direction===1?'Next image':'Previous image');
      btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H20M13 5L20 12L13 19"/></svg>';
      btn.onclick=()=>flip(direction);tools.append(btn);
    }
    const keys=e=>{
      if(!deck.offsetWidth || e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}
    };
    let start=null;
    deck.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
    deck.addEventListener('touchend',e=>{
      if(!start)return;
      const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5)flip(dx<0?1:-1);
      start=null;
    },{passive:true});
    modal.addEventListener('keydown',keys);
    modal.addEventListener('close',()=>modal.removeEventListener('keydown',keys),{once:true});
    flip(0);
  });
  player.observe(body,{childList:true});
  const pointer={x:0,y:0,visible:false},lens=document.querySelector('.glass'),halo=document.querySelector('.halo');
  let lx=0,ly=0,loop=0,lastMove=0,lastFrame=0,surface=null,stretch=0;
  const title=document.querySelector('h1');
  const zones=Array.from(document.querySelectorAll('.featured article,.numbers,.rest .more,.entry,.info'));
  zones.forEach(el=>el.classList.add('track'));
  // The red and green channels encode offsets to sample towards the lens centre.
  // A steep rim compresses the image back into place at the edge.
  function prepareLens(){
    const map=document.createElement('canvas'),n=288;
    map.width=map.height=n;
    const m=map.getContext('2d'),data=m.createImageData(n,n);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const u=((x+.5)/n-.5)*2,v=((y+.5)/n-.5)*2,r=Math.pow(Math.abs(u)**2.45+Math.abs(v)**2.45,1/2.45);
      const p=(y*n+x)*4, rim=Math.min(1,r);
      const offset=-(.116+.128*rim*rim+.432*Math.pow(rim,9))*72;
      data.data[p]=Math.round(127.5+255*u*offset/102);
      data.data[p+1]=Math.round(127.5+255*v*offset/102);
      data.data[p+2]=128;data.data[p+3]=255;
    }
    m.putImageData(data,0,0);
    const image=document.getElementById('fieldmap');
    image.setAttribute('width',144);image.setAttribute('height',144);
    const mapURI=map.toDataURL();image.setAttribute('href',mapURI);document.getElementById('softmap').setAttribute('href',mapURI);
    if(CSS.supports('backdrop-filter','url("#refraction")'))lens.classList.add('refract');
  }
  // Keep the real headline selectable and render the scattered tiles only while in motion.
  const output=document.createElement('canvas'),src=document.createElement('canvas');
  output.className='splash';output.setAttribute('aria-hidden','true');title.appendChild(output);
  const art=output.getContext('2d'),ink=src.getContext('2d',{willReadFrequently:true});
  const gap=90,scale=2,tile=2;
  let particles=[],loaded=false,dirty=true,animating=false,first=true,lastHit=0;
  function sample(){
    const box=title.getBoundingClientRect();
    output.width=src.width=Math.round((box.width+2*gap)*scale);
    output.height=src.height=Math.round((box.height+2*gap)*scale);
    ink.scale(scale,scale);
    for(const line of title.querySelectorAll('.typeface')){
      const css=getComputedStyle(line),base=line.querySelector('.origin').getBoundingClientRect();
      ink.font=css.fontStyle+' '+css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
      ink.textBaseline='alphabetic';ink.letterSpacing=css.letterSpacing;ink.fillStyle=css.color;
      ink.fillText(line.textContent,gap+base.left-box.left,gap+base.top-box.top);
    }
    const w=src.width,h=src.height,bytes=ink.getImageData(0,0,w,h).data;
    const step=scale*tile;particles=[];
    for(let y=gap*scale-24;y<h-gap*scale+24;y+=step)for(let x=gap*scale-36;x<w-gap*scale+36;x+=step){
      let opacity=0;
      for(let j=0;j<step;++j)for(let i=0;i<step;++i)opacity+=bytes[((y+j)*w+x+i)*4+3];
      if(opacity<40)continue;
      const jitter=Math.random(),angle=Math.random()*Math.PI*2;
      particles.push({x:x/scale,y:y/scale,dx:0,dy:0,vx:0,vy:0,jitter,c:Math.cos(angle),s:Math.sin(angle),alpha:opacity/(255*step*step),travel:0});
    }
    dirty=false;
  }
  const endScatter=()=>{title.classList.remove('awake');animating=false;dirty=true;};
  document.fonts.ready.then(()=>{loaded=true;dirty=true});
  new ResizeObserver(endScatter).observe(title);
  new MutationObserver(endScatter).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  function runType(now,dt){
    if(!loaded||!('letterSpacing' in ink))return false;
    if(animating && now-lastMove>1250){endScatter();return false}
    const bounds=title.getBoundingClientRect(),px=pointer.x-bounds.left+gap,py=pointer.y-bounds.top+gap;
    const R=Math.min(33,Math.max(22,bounds.height*.15));
    const near=pointer.visible&&!modal.open&&px>gap-9&&py>gap-8&&px<bounds.width+gap+10&&py<gap+bounds.height+8;
    const touched=near&&lastMove!==lastHit&&now-lastMove<110;
    if(!touched&&!animating)return false;
    if(dirty)sample();
    let moving=false;
    const spring=Math.pow(.865,dt);
    for(const p of particles){
      if(touched){
        const rx=p.x+1-px+tiltX*size*84,ry=p.y+1-py+tiltY*size*84,dist2=rx*rx+ry*ry;
        if(dist2<R*R){
          const d=Math.sqrt(dist2)+.001,fall=Math.pow(Math.max(0,1-d/R),.74),amp=(.42+p.jitter*.81)*fall;
          const force=(p.travel<1?4.8:.82)*amp;
          p.vx+=force*(rx/d+.95*p.c);p.vy+=force*(ry/d+.95*p.s);
        }
      }
      if(!p.travel&&p.vx===0&&p.vy===0)continue;
      p.vx=(p.vx-p.dx*.012*dt)*spring;
      p.vy=(p.vy-p.dy*.012*dt)*spring;
      p.dx+=p.vx*dt;p.dy+=p.vy*dt;
      p.travel=Math.hypot(p.dx,p.dy);
      if(p.travel>77){p.dx*=77/p.travel;p.dy*=77/p.travel;p.vx*=.25;p.vy*=.25}
      if(p.travel<.19 && Math.abs(p.vx)+Math.abs(p.vy)<.08){p.dx=p.dy=p.vx=p.vy=p.travel=0;continue;}
      moving=true;
    }
    if(touched)lastHit=lastMove;
    if(!moving){title.classList.remove('awake');animating=false;return false;}
    if(!animating){title.classList.add('awake');animating=true}
    art.setTransform(1,0,0,1,0,0);art.clearRect(0,0,output.width,output.height);
    art.drawImage(src,0,0);art.scale(scale,scale);
    for(const p of particles)if(p.travel>1.15)art.clearRect(p.x,p.y,tile,tile);
    const palette=dark()?['#dceaff','#7eefdc','#a0baff','#ffffff']:['#263169','#077777','#335bff','#4e71d1'];
    for(const p of particles){
      if(p.travel<=1.15)continue;
      const x=p.x+p.dx,y=p.y+p.dy;
      if(p.travel<2.5){
        art.fillStyle=p.y<gap+bounds.height*.48?palette[3]:palette[2];
        art.globalAlpha=p.alpha;
        art.fillRect(x,y,tile,tile);art.globalAlpha=1;
      }else{
        art.globalAlpha=p.alpha*(.98-.2*p.jitter);
        art.fillStyle=palette[Math.floor(p.jitter*4)];
        art.beginPath();art.arc(x+1,y+1,.62+p.jitter*.78,0,TAU);art.fill();art.globalAlpha=1;
      }
    }
    return true;
  }
  function illuminate(el){
    const target=el?.closest('.track');
    if(surface!==target){
      if(surface)surface.classList.remove('lit');
      surface=target;
    }
    if(surface){
      const r=surface.getBoundingClientRect();
      surface.style.setProperty('--gx',pointer.x-r.left+'px');
      surface.style.setProperty('--gy',pointer.y-r.top+'px');
      surface.classList.add('lit');
    }
  }
  // Keep the lens above the sticky bar and the browser's dialog layer.
  const root=document.documentElement;
  const canFloat=typeof lens.showPopover==='function';
  let topLayer=false,pressed=false,size=1;
  if(canFloat)lens.setAttribute('popover','manual');
  function positionLayer(){
    if(!pointer.visible)return;
    if(canFloat){
      try{
        if(lens.matches(':popover-open'))lens.hidePopover();
        lens.showPopover();
        topLayer=true;return;
      }catch(_){lens.removeAttribute('popover')}
    }
    topLayer=false;
    (modal.open?modal:document.body).append(lens);
  }
  // Treat the liquid as a damped spring. Smooth the strain independently
  // of the centre so the lens relaxes after the mouse slows or reverses.
  let vx=0,vy=0,rate=0,axial=0,shear=0,tiltX=0,tiltY=0;
  function drawLens(){
    const long=1+stretch,short=Math.pow(long,-.84);
    const mid=(long+short)*.5,gain=(long-short)*.5;
    const a=size*(mid+gain*axial),b=size*gain*shear,c=size*(mid-gain*axial);
    lens.style.transform='translate3d('+(lx-72)+'px,'+(ly-72)+'px,0) matrix('+[a,b,b,c,0,0].join(',')+')';
    lens.style.setProperty('--sx',(tiltX*6).toFixed(2)+'px');
    lens.style.setProperty('--sy',(tiltY*4).toFixed(2)+'px');
  }
  function tick(now){
    loop=0;
    const dt=Math.min(3.2,Math.max(.25,(now-lastFrame)/16.67));lastFrame=now;
    const el=pointer.visible?document.elementFromPoint(pointer.x,pointer.y):null;
    illuminate(modal.open?null:el);
    const action=!!el?.closest('a,button:not(.project),.site-header,input,video,select,summary,[role="button"]');
    const small=action||modal.open||!!document.fullscreenElement;
    const hero=!!el?.closest('.hero,h2,.art')&&!el?.closest('p,.dotline');
    const radiusFactor=Math.min(1.12,Math.max(.67,innerWidth/1320));
    const target=(small ? .225 : radiusFactor*(hero ? 1 : .745))*(pressed ? .82 : 1);
    const slices=Math.ceil(dt*3),step=dt/slices;
    for(let k=0;k<slices;k++){
      const dx=pointer.x-lx,dy=pointer.y-ly;
      const accel=small ? .34 : .19, drag=small ? .98 : .64;
      vx+=(dx*accel-vx*drag)*step;vy+=(dy*accel-vy*drag)*step;
      lx+=vx*step;ly+=vy*step;
      const dist=Math.hypot(pointer.x-lx,pointer.y-ly);
      const maxLag=target*53;
      if(dist>maxLag){
        lx=pointer.x-(pointer.x-lx)*maxLag/dist;ly=pointer.y-(pointer.y-ly)*maxLag/dist;
        const limit=Math.min(1,28/Math.max(1,Math.hypot(vx,vy)));
        vx*=limit;vy*=limit;
      }
      const mx=vx+.25*dx,my=vy+.25*dy,speed=Math.hypot(mx,my);
      if(speed>.32){
        const nx=mx/speed,ny=my/speed,blend=1-Math.exp(-.88*step);
        axial+=((nx*nx-ny*ny)-axial)*blend;
        shear+=(2*nx*ny-shear)*blend;
      }
      const strain=pressed ? 0 : (small ? .17 : .61)*(1-Math.exp(-Math.pow(speed/22,1.45)));
      rate+=((strain-stretch)*.19-rate*.42)*step;
      stretch=Math.min(.68,Math.max(-.14,stretch+rate*step));
      const mix=1-Math.exp(-.26*step);
      tiltX+=(Math.tanh(mx/20)-tiltX)*mix;tiltY+=(Math.tanh(my/20)-tiltY)*mix;
      size+=(target-size)*(1-Math.exp(-.55*step));
    }
    const moving=Math.hypot(lx-pointer.x,ly-pointer.y,vx,vy)>.08||Math.abs(stretch)+Math.abs(rate)>.0015||Math.abs(target-size)>.001||Math.abs(tiltX)+Math.abs(tiltY)>.015;
    if(!moving){
      vx=vy=stretch=rate=tiltX=tiltY=0;lx=pointer.x;ly=pointer.y;size=target;
    }
    drawLens();
    halo.style.transform='translate3d('+(pointer.x-220)+'px,'+(pointer.y-220)+'px,0)';
    lens.classList.toggle('fine',small);
    lens.classList.toggle('reading',!small&&!hero);
    halo.classList.toggle('show',pointer.visible&&!modal.open&&!surface&&!action);
    const still=runType(now,dt);
    if(still||(pointer.visible&&moving))loop=requestAnimationFrame(tick);
  }
  function wake(){if(!loop)loop=requestAnimationFrame(tick)}
  function hide(){
    pointer.visible=false;pressed=false;root.classList.remove('liquid');
    if(topLayer&&lens.matches(':popover-open'))lens.hidePopover();
    wake();
  }
  function follow(e){
    if(e.pointerType!=='mouse'){hide();return}
    if(first){prepareLens();first=false}
    pointer.x=e.clientX;pointer.y=e.clientY;
    pressed=(e.buttons&1)!==0;
    if(!pointer.visible){
      pointer.visible=true;lx=pointer.x;ly=pointer.y;stretch=rate=vx=vy=tiltX=tiltY=0;lastFrame=performance.now();
      positionLayer();drawLens();root.classList.add('liquid');
    }
    if(pressed||e.type==='pointerup'){lx=pointer.x;ly=pointer.y;vx=vy=0;drawLens()}
    if(e.type==='pointermove'&&!pressed)lastMove=performance.now();
    wake();
  }
  for(const name of ['pointermove','pointerdown','pointerup','pointerover']){
    document.addEventListener(name,follow,{passive:true,capture:true});
  }
  function refreshLayer(){if(pointer.visible){positionLayer();wake()}}
  new MutationObserver(refreshLayer).observe(modal,{attributes:true,attributeFilter:['open']});
  document.addEventListener('fullscreenchange',refreshLayer);
  document.addEventListener('scroll',()=>{if(pointer.visible)wake()},{passive:true,capture:true});
  document.documentElement.addEventListener('pointerleave',hide);
  document.addEventListener('pointercancel',hide);
  window.addEventListener('blur',hide);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
})();

// Support project links shared before the homepage redesign.
function openSharedSection(){
  const hash=location.hash==='#autoparts-sg'?'#autoparts-architecture':location.hash;
  if(!hash || document.getElementById(hash.slice(1)))return;
  const project=Array.from(document.querySelectorAll('template')).find(t=>
    t.content.querySelector('a[href^="/case-studies.html#"]')?.hash===hash);
  if(project){
    if(modal.open)modal.close();
    const button=document.querySelector('button[data-show="'+project.id+'"]');
    button.scrollIntoView({block:'center'});
    button.click();
    modal.addEventListener('close',()=>{
      if(location.hash===hash||location.hash==="#autoparts-sg")history.replaceState(null,'','#work');
    },{once:true});
  }else if(['#siteguard-test','#siteguard-slide','#data-insight-orbits'].includes(hash)){
    if(hash==='#data-insight-orbits')document.querySelector('.orbital').scrollIntoView({block:'center'});
    else location.replace('/case-studies.html'+hash);
  }
}
window.addEventListener('hashchange',openSharedSection);
openSharedSection();
