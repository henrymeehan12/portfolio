// Henry Meehan portfolio: small interactions, no dependencies. Every page still reads without this file.
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const swipe=(el,go)=>{let x=null,y;el.addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY});
  el.addEventListener('pointerup',e=>{if(x===null)return;const dx=e.clientX-x,dy=e.clientY-y;x=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)go(dx<0?1:-1)});
  el.addEventListener('pointercancel',()=>x=null)};

// home: tap a strip to open it, tap the open one to go there
for(const r of $$('.strips')){
  const a=$$('article',r),open=k=>a.forEach((e,i)=>{e.classList.toggle('on',i===k);$('.open',e).setAttribute('aria-expanded',i===k)});
  a.forEach((e,i)=>$('.open',e).addEventListener('click',ev=>{if(ev.metaKey||ev.ctrlKey||e.classList.contains('on'))return;ev.preventDefault();open(i)}));open(0);
}

// step through photos with a slider, buttons, arrow keys or a swipe
for(const st of $$('.stage')){
  const im=$$('.frames img',st),r=$('input',st),cap=$('.cap',st),n=$('.count',st),[p,q]=$$('button',st);
  const show=k=>{k=Math.max(0,Math.min(im.length-1,k));r.value=k;im.forEach((e,i)=>{if(Math.abs(i-k)<2)e.loading='eager';e.classList.toggle('on',i===k);e.setAttribute('aria-hidden',i!==k)});
    cap.textContent=im[k].dataset.cap;n.textContent=`${k+1} of ${im.length}`;r.setAttribute('aria-valuetext',im[k].dataset.cap);p.disabled=k===0;q.disabled=k===im.length-1};
  r.addEventListener('input',()=>show(+r.value));p.addEventListener('click',()=>show(+r.value-1));q.addEventListener('click',()=>show(+r.value+1));
  swipe($('.frames',st),d=>show(+r.value+d));st.classList.add('live');show(+r.getAttribute('value'));
}

// drag across two photos
for(const c of $$('.cmp')){const r=$('input',c),f=()=>c.style.setProperty('--x',r.value+'%');r.addEventListener('input',f);c.classList.add('live');f()}

// robot video: drag the slider to move the robot, or press play
for(const c of $$('.clip')){
  const v=$('video',c),r=$('input',c),b=$('button',c);let want=null,aim=null,whole=false;v.controls=false;c.classList.add('live');
  const seek=()=>{if(want===null||v.seeking||!v.duration)return;aim=want*v.duration;want=null;v.currentTime=aim};
  const load=()=>{if(v.readyState===0&&v.preload!=='auto'){v.preload='auto';v.load()}};
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){load();o.disconnect()}},{rootMargin:'300px'}).observe(c);
  r.addEventListener('input',()=>{load();v.pause();want=r.value/1000;seek()});
  // some hosts can't serve part of a file, so seeking snaps back to 0: fetch the whole clip once instead
  const landed=async()=>{if(!whole&&aim>1&&v.currentTime<.5){whole=true;const at=aim/v.duration,src=v.currentSrc;try{const u=URL.createObjectURL(await (await fetch(src)).blob());v.src=u;want=want??at;v.load()}catch{}}else seek()};
  v.addEventListener('seeked',landed);v.addEventListener('loadedmetadata',seek);
  const play=()=>{load();v.paused?v.play().catch(()=>{}):v.pause()};b.addEventListener('click',play);v.addEventListener('click',play);
  const sync=()=>b.textContent=v.paused?'Play':'Pause';v.addEventListener('play',sync);v.addEventListener('pause',sync);
  v.addEventListener('timeupdate',()=>{if(!v.paused)r.value=v.currentTime/v.duration*1000});
}

// YouTube loads only when someone presses play
for(const a of $$('.film[data-yt]'))a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();const f=document.createElement('iframe'),d=document.createElement('div');d.className='film';
  f.src=`https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1`;f.title=a.dataset.title;f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;d.append(f);a.replaceWith(d);f.focus()});

// cycle time race
for(const c of $$('.race')){
  const ls=$$('.bar i[data-t]',c).map(e=>({e,t:+e.dataset.t,l:e.dataset.l})),b=$('button',c),max=Math.max(...ls.map(l=>l.t));let id;b.hidden=false;
  const draw=s=>ls.forEach(l=>{const n=Math.min(s,l.t);l.e.style.width=n/max*100+'%';l.e.textContent=l.l+(n<l.t?'':', done');l.e.classList.toggle('run',n<max*.3)});
  b.addEventListener('click',()=>{cancelAnimationFrame(id);if(calm)return draw(max);const t0=performance.now();b.textContent='Restart';
    const f=t=>{const s=Math.max(0,t-t0)/100;draw(s);if(s<max)id=requestAnimationFrame(f);else b.textContent='Run it again'};id=requestAnimationFrame(f)});
}

// show how the page is put together
for(const b of $$('#bones')){b.hidden=false;b.addEventListener('click',()=>{const o=document.documentElement.classList.toggle('bones');b.setAttribute('aria-pressed',o);b.textContent=o?'Put it back together':'Show me the bones'})}

// full-screen photos
const pics=$$('.just img,.row img,[data-zoom]');
if(pics.length&&window.HTMLDialogElement){
  const d=document.createElement('dialog');d.className='box';d.setAttribute('aria-label','Photo viewer');
  d.innerHTML='<img alt=""><p></p><div><button type="button">Previous</button><button type="button">Next</button><button type="button">Close</button></div>';document.body.append(d);
  const im=$('img',d),cap=$('p',d),[a,b,x]=$$('button',d);let set=[],k=0;
  const show=n=>{k=(n+set.length)%set.length;const s=set[k];im.src=s.dataset.full||s.src;im.alt=s.alt;cap.textContent=($('figcaption',s.closest('figure')||s)?.textContent||s.alt)+`  (${k+1} of ${set.length})`};
  a.onclick=()=>show(k-1);b.onclick=()=>show(k+1);x.onclick=()=>d.close();
  d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1)});
  d.addEventListener('click',e=>{if(e.target===d)d.close()});swipe(im,n=>show(k+n));
  for(const p of pics){if(p.closest('a'))continue;const o=document.createElement('button');o.type='button';o.className='zoom';o.setAttribute('aria-label','View larger: '+p.alt);p.replaceWith(o);o.append(p);
    o.addEventListener('click',()=>{const root=p.closest('[data-page]')||document;set=$$('.zoom img',root);show(set.indexOf(p));d.showModal()})}
}

// spinner: drag it or flick it, and it keeps turning
for(const s of $$('.spin')){
  const c=$('canvas',s),g=c.getContext('2d'),im=$('img',s),r=$('input',s),N=+s.dataset.n,C=+s.dataset.cols;let a=0,v=0,x=null,id,last;
  const draw=()=>{const k=((Math.round(a)%N)+N)%N;if(im.naturalWidth)g.drawImage(im,k%C*640,Math.floor(k/C)*404,640,404,0,0,640,404);if(document.activeElement!==r)r.value=k};
  const roll=t=>{const dt=Math.min(40,t-(last??t));last=t;a+=v*dt;v*=Math.pow(.9985,dt);draw();if(Math.abs(v)>.002&&x===null)id=requestAnimationFrame(roll)};
  const go=()=>{cancelAnimationFrame(id);last=undefined;if(!calm)id=requestAnimationFrame(roll)};
  im.complete&&im.naturalWidth?draw():im.addEventListener('load',draw);
  c.addEventListener('pointerdown',e=>{x=e.clientX;v=0;s.t=e.timeStamp;cancelAnimationFrame(id);c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(x===null)return;const d=(e.clientX-x)/c.clientWidth*N*.9,dt=Math.max(1,e.timeStamp-s.t);a+=d;v=v*.6+d/dt*.4;x=e.clientX;s.t=e.timeStamp;draw()});
  const up=()=>{if(x===null)return;x=null;v=Math.max(-.12,Math.min(.12,v));go()};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  r.addEventListener('input',()=>{v=0;a=+r.value;draw()});
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&im.naturalWidth){o.disconnect();v=.035;go()}},{threshold:.5}).observe(c);
}
}
