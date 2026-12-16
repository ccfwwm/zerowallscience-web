import {animate, inView} from 'motion';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const paused=()=>document.documentElement.classList.contains('motion-paused');
function motionControl() {
  const control=document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  if(!control || !document.querySelector('canvas[data-stream]')) return;
  const update=(stop:boolean)=>{
    document.documentElement.classList.toggle('motion-paused',stop);
    control.hidden=reduced.matches;
    control.setAttribute('aria-pressed',String(stop));
    document.dispatchEvent(new Event('motionchange'));
  };
  let saved=false;
  try {saved=localStorage.getItem('portal-pause')==='1'} catch {}
  update(saved);
  control.addEventListener('click',()=>{
    update(!paused());
    try {localStorage.setItem('portal-pause',paused()?'1':'0')} catch {}
  });
  reduced.addEventListener('change',()=>update(paused()));
}
function dataFlow(canvas:HTMLCanvasElement) {
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  let visible=false, scrolling=false, frame=0, timer=0, last=0, elapsed=0;
  let width=0,height=0;
  const kind=canvas.dataset.stream;
  const orbit=kind==='orbit', transfer=kind==='transfer';
  const count=orbit?130:transfer?64:54;
  const tau=2*Math.PI;
  const particles=Array.from({length:count},(_,i)=>({
    start:(i*.61803399)%1, lane:(i%9-4)/4, speed:.00009+(i%5)*.000028,
    tint:i%10===0?'#ffc577':'#92faff', bright:i%6===0
  }));
  function draw(time:number) {
    if(!ctx) return;
    frame=requestAnimationFrame(draw);
    if(time-last<32) return;
    elapsed+=Math.min(60,time-last);
    last=time;
    ctx.clearRect(0,0,width,height);
    const scale=Math.min(1,width/600+.26);
    // Packets travel along tilted orbits or between the two reference cells.
    for (const {start,lane,speed,tint,bright} of particles) {
      const phase=(start+elapsed*speed)%1;
      const angle=phase*tau;
      const x=orbit ? .5+(.39+.055*lane)*Math.cos(angle) : transfer ? .25+.50*phase : phase;
      const y=orbit ? .5+(.185+.065*lane)*Math.sin(angle)-.42*(x-.5) :
        .5+Math.sin(phase*Math.PI)*lane*(transfer?.11:.27)+.035*Math.sin(angle+elapsed*.001);
      if(orbit && Math.sin(angle)<0 && Math.abs(x-.5)<.245) continue;
      const alpha=orbit?1:Math.sin(phase*Math.PI);
      const radius=scale*(bright?2.75:1.25);
      ctx.fillStyle=tint;
      if(bright) {
        ctx.globalAlpha=.17*alpha;
        ctx.beginPath();ctx.arc(width*x,height*y,radius*3,0,tau);ctx.fill();
      }
      ctx.globalAlpha=(bright?1:.72)*alpha;
      ctx.beginPath();ctx.arc(width*x,height*y,radius,0,tau);ctx.fill();
    }
  }
  const sync=()=>{
    cancelAnimationFrame(frame);
    if(visible&&!scrolling&&!document.hidden&&!reduced.matches&&!paused()) frame=requestAnimationFrame(draw);
  };
  new ResizeObserver(()=>{
    const ratio=Math.min(1.5,devicePixelRatio);
    width=canvas.clientWidth;height=canvas.clientHeight;
    canvas.width=width*ratio;canvas.height=height*ratio;ctx.scale(ratio,ratio);
  }).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  document.addEventListener('motionchange',sync);
  window.addEventListener('scroll',()=>{
    if(!visible) return;
    scrolling=true;sync();clearTimeout(timer);
    timer=window.setTimeout(()=>{scrolling=false;sync()},125);
  },{passive:true});
}

function initViewer(dialog:HTMLDialogElement) {
  const stage=dialog.querySelector('.viewer-body')!;
  const title=dialog.querySelector('strong')!;
  const closeButton=dialog.querySelector('button')!;
  let opener:HTMLElement|null=null;
  function finish() {
    if(dialog.classList.contains('shown')||!dialog.open) return;
    dialog.close();stage.replaceChildren();opener?.focus({preventScroll:true});
  }
  const dismiss=()=>{
    dialog.classList.remove('shown');
    if(!dialog.getAnimations().length) finish();
  };
  dialog.addEventListener('transitionend',e=>{if(e.target===dialog&&e.propertyName==='opacity') finish()});
  dialog.addEventListener('transitioncancel',()=>{if(!dialog.getAnimations().length) finish()});
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  dialog.addEventListener('click',e=>{if(e.target===dialog) dismiss()});
  closeButton.addEventListener('click',dismiss);
  document.querySelectorAll<HTMLAnchorElement>('[data-zoom]').forEach(link=>{
    link.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
      e.preventDefault();opener=link;
      const kind=link.dataset.zoomKind||'image';
      title.textContent=link.dataset.zoomLabel||'FigureYa';
      dialog.dataset.kind=kind;
      const content=kind==='report'?document.createElement('iframe'):new Image();
      if(content instanceof HTMLIFrameElement) {
        content.title=title.textContent;content.setAttribute('sandbox','');content.referrerPolicy='no-referrer';
      } else content.alt=title.textContent;
      content.src=link.href;stage.replaceChildren(content);
      if(!dialog.open) dialog.showModal();
      dialog.getBoundingClientRect();
      dialog.classList.add('shown');closeButton.focus({preventScroll:true});
    });
  });
}

export function initPortal() {
  const nav=document.querySelector<HTMLElement>('#site-menu')!;
  const toggle=document.querySelector<HTMLButtonElement>('.menu-toggle')!;
  const menu=(open:boolean)=>{
    nav.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));
    if(open) nav.querySelector('a')?.focus();
  };
  toggle.addEventListener('click',()=>menu(!nav.classList.contains('is-open')));
  document.addEventListener('click',e=>{if(!(e.target as Element).closest('.menu-toggle'))menu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('is-open')){menu(false);toggle.focus()}
  });
  document.querySelectorAll<HTMLAnchorElement>('.language-link').forEach(a=>{
    a.addEventListener('click',()=>{a.search=location.search;a.hash=location.hash});
  });
  inView('[data-reveal]',el=>{
    el.classList.add('revealed');
    if(!paused()) animate(el,{opacity:[0,1],y:reduced.matches?[0,0]:[14,0]},{duration:reduced.matches?.14:.48,ease:[.22,1,.36,1]});
  },{amount:.04});
  document.documentElement.setAttribute('data-ready','');
  motionControl();
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-stream]').forEach(dataFlow);
  const meter=document.querySelectorAll<HTMLElement>('.cg-meter i');
  const tabs=[...document.querySelectorAll<HTMLButtonElement>('[data-cellgemma-tab]')];
  const panels=[...document.querySelectorAll<HTMLElement>('[data-cellgemma-panel]')];
  const select=(index:number)=>{
    meter.forEach((el,i)=>el.classList.toggle('lit',i<=index));
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(index===i));tab.tabIndex=index===i?0:-1;
      panels[i].setAttribute('aria-hidden',String(index!==i));panels[i].tabIndex=tab.tabIndex;
    });
  };
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(i));
    tab.addEventListener('keydown',e=>{
      const next:Record<string,number>={Home:0,End:tabs.length-1,ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length};
      if(!(e.key in next)) return;
      e.preventDefault();select(next[e.key]);tabs[next[e.key]].focus();
    });
  });
  initViewer(document.querySelector<HTMLDialogElement>('.viewer')!);
  const copy=document.querySelector<HTMLButtonElement>('[data-copy]');
  const cn=document.documentElement.lang==='zh-CN';
  copy?.addEventListener('click',async()=>{
    const prompt=document.getElementById('prompt')!;
    try { await navigator.clipboard.writeText(prompt.innerText); copy.textContent=cn?'已复制':'Copied' }
    catch { window.getSelection()?.selectAllChildren(prompt);copy.textContent=cn?'已选中，请手动复制':'Selected · Copy manually' }
  });
  // Animate only the case content, keeping native navigation and history intact.
  document.querySelectorAll<HTMLAnchorElement>('[data-next-module],.module-card').forEach(link=>{
    link.addEventListener('click',event=>{
      if(event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
      const outgoing=document.querySelector('.module-overview') ?? link;
      outgoing.animate({opacity:[1,.35],transform:reduced.matches?['none','none']:['none','translateX(-8px)']},{duration:145});
    });
  });
  const back=document.querySelector<HTMLAnchorElement>('[data-directory]');
  if(back && document.referrer) {
    const url=new URL(document.referrer);
    if(url.origin===location.origin && url.pathname===back.pathname) back.search=url.search;
  }
}
