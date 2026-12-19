import {animate, inView} from 'motion';
import {detectPlatformTarget} from '../lib/download-platform.mjs';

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

function initDownloads() {
  const root=document.querySelector<HTMLElement>('[data-download-root]');
  if(!root) return;
  const cards=[...root.querySelectorAll<HTMLAnchorElement>('[data-download-card]')];
  const choices=[...root.querySelectorAll<HTMLButtonElement>('[data-platform-choice]')];
  const primary=root.querySelector<HTMLAnchorElement>('[data-download-primary]');
  const status=root.querySelector<HTMLElement>('[data-download-status]');
  const primaryLabel=root.querySelector<HTMLElement>('[data-download-primary-label]');
  const primarySize=root.querySelector<HTMLElement>('[data-download-primary-size]');
  const lang=document.documentElement.lang==='zh-CN'?'zh':'en';
  const names:Record<string,string>=lang==='zh'?{'win-x64':'Windows','mac-arm64':'macOS Apple 芯片','mac-x64':'macOS Intel','linux-x64':'Linux'}:{'win-x64':'Windows','mac-arm64':'macOS Apple silicon','mac-x64':'macOS Intel','linux-x64':'Linux'};
  const choose=(target:string|null)=>{
    const card=cards.find(item=>item.dataset.platform===target);
    choices.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.platformChoice===target)));
    cards.forEach(item=>{
      const current=item===card;
      item.setAttribute('aria-current',String(current));
      const badge=item.querySelector<HTMLElement>('[data-download-recommended]');
      if(badge) badge.hidden=!current;
    });
    if(!card || !primary) {
      primary?.setAttribute('aria-disabled','true');
      if(status) status.textContent=lang==='zh'?'请选择你的设备平台':'Choose your device platform';
      return;
    }
    primary.href=card.href; primary.download=card.download;
    primary.setAttribute('aria-disabled','false');
    if(primaryLabel) primaryLabel.textContent=(lang==='zh'?'下载 ':'Download ')+names[target||''];
    if(primarySize) primarySize.textContent=card.querySelector('[data-file-size]')?.textContent||'';
    if(status) status.textContent=(lang==='zh'?'已为当前设备推荐 · ':'Recommended for this device · ')+names[target||''];
  };
  const nav=navigator as Navigator & { userAgentData?: { architecture?: string; platform?: string; getHighEntropyValues?: (hints:string[])=>Promise<{architecture?:string}> } };
  const initial=detectPlatformTarget({userAgent:navigator.userAgent,platform:navigator.platform,architecture:nav.userAgentData?.architecture});
  choose(initial);
  choices.forEach(button=>button.addEventListener('click',()=>choose(button.dataset.platformChoice||null)));
  if(initial?.startsWith('mac-') && nav.userAgentData?.getHighEntropyValues) {
    void nav.userAgentData.getHighEntropyValues(['architecture']).then(result=>choose(detectPlatformTarget({userAgent:navigator.userAgent,platform:navigator.platform,architecture:result.architecture}))).catch(()=>{});
  }
  document.querySelectorAll<HTMLAnchorElement>('[data-download-trigger]').forEach(trigger=>trigger.addEventListener('click',()=>{
    const target=detectPlatformTarget({userAgent:navigator.userAgent,platform:navigator.platform,architecture:nav.userAgentData?.architecture});
    choose(target);
    if(primary) window.setTimeout(()=>primary.focus({preventScroll:true}),0);
  }));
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
  initDownloads();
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
